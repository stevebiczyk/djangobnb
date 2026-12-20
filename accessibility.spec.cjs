const {test,expect} = require("@playwright/test");
const {source} = require("axe-core");

function audit(page) {
  return async function check(label) {
    await page.addScriptTag({content:source});
    const violations = await page.evaluate(async () => (await window.axe.run(document,{
      runOnly: {type:"tag", values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]},
    })).violations.map(v=>({rule:v.id,count:v.nodes.length,element:v.nodes[0].target,
      reason:v.nodes[0].failureSummary.slice(0,300)})));
    expect.soft(violations,label).toEqual([]);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label).toBe(true);
  };
}

test("mobile, keyboard and WCAG A/AA smoke", async ({page})=>{
  const check=audit(page);
  await page.setViewportSize({width:390,height:844});
  await page.goto("/?q=Newquay");
  const link=page.getByRole("link",{name:/Driftwood Deck/});
  await expect(link).toBeVisible();
  await check("Search");
  await page.getByRole("button",{name:"Account menu"}).click();
  await page.getByRole("button",{name:"Log In"}).click();
  await check("Login");
  await page.keyboard.press("Escape");
  await link.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button",{name:"Next month"})).toBeVisible();
  await check("Home and calendar");
  await page.getByRole("link",{name:/is your host/}).click();
  await expect(page.getByRole("heading",{name:/Homes hosted by/})).toBeVisible();
  await check("Host profile");
  await page.setViewportSize({width:1440,height:950});
  await page.goto("/");
  await expect(page.locator("main img")).toHaveCount(10);
  await check("Desktop catalogue");

});

test.describe("compact touch screens",()=>{
  test.use({viewport:{width:320,height:568},hasTouch:true,isMobile:true,reducedMotion:"reduce"});

  test("touch search, dialog focus and landscape reflow",async({page})=>{
    const check=audit(page);
    const button=name=>page.getByRole("button",{name,exact:true});
    await page.goto("/");
    await expect(page.locator("main img").first()).toBeVisible();
    await expect(button("Tiny homes")).toBeInViewport({ratio:0.99});
    await button("Filters").tap();
    await check("Expanded filters");
    await page.getByRole("searchbox").fill("Newquay");
    await button("Search").tap();
    await expect(page.getByRole("heading",{name:/matching.*Newquay/})).toBeFocused();
    const save=page.locator('button[aria-describedby^="stay-"]').first();
    await expect(save).toHaveAccessibleDescription(/\S+/);
    for (const control of [save,button("Account menu"),button("Filters")]) {
      const rect=await control.boundingBox();
      expect(Math.min(rect.height,rect.width)).toBeGreaterThanOrEqual(44);
    }
    await page.setViewportSize({width:568,height:320});
    for(const name of ["Log In","Sign Up"]){
      await button("Account menu").tap();
      await button(name).tap();
      const dialog=page.getByRole("dialog");
      await expect(dialog).toBeVisible();
      await check(name+" landscape");
      await dialog.locator("input").last().focus();
      await expect(dialog.locator("input").last()).toBeInViewport();
      if(name==="Log In") await page.keyboard.press("Escape");
      else await button("Close dialog").tap();
      await expect(button("Account menu")).toBeFocused();
    }
  });

  test("mobile availability link, arrow navigation and accessible quote",async({page})=>{
    const check=audit(page);
    await page.goto("/?q=Driftwood");
    await page.getByRole("link",{name:/Driftwood Deck/}).tap();
    await page.getByRole("link",{name:"Check availability"}).tap();
    const booking=page.locator("#availability");
    await expect(booking).toBeFocused();
    const next=booking.getByRole("button",{name:"Next month"});
    await next.tap();
    await next.tap();
    await next.focus();
    await page.keyboard.press("Tab");
    const stop=booking.locator('button[data-date][tabindex="0"]');
    await expect(stop).toBeFocused();
    await expect(stop).toHaveAccessibleDescription(/left and right arrows/);
    const date=async()=>Date.parse(await stop.getAttribute("data-date"));
    const start=await date();
    await page.keyboard.press("ArrowDown");
    await expect(stop).toBeFocused();
    expect(await date()).toBe(start+7*86400000);
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("Enter");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");
    await expect(stop).toHaveAccessibleName(/^Check out /);
    await page.keyboard.press("Enter");
    await expect(stop).toHaveAccessibleName(/^Check out /);
    await expect(stop).toHaveAttribute("aria-pressed","true");
    await expect(booking.getByRole("status")).toContainText("Total $264.00 USD for 2 nights");
    const login=booking.getByRole("button",{name:"Log in to book"});
    await expect(login).toHaveAccessibleDescription(/Total .*264/);
    await login.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(login).toBeFocused();
    await check("Selected dates and price");
    await booking.getByRole("button",{name:"Clear dates"}).tap();
    await expect(booking.getByRole("status")).toBeEmpty();
    await booking.locator("button[data-date]:enabled").last().focus();
    const last=await date();
    await page.keyboard.press("ArrowRight");
    await expect(stop).toBeFocused();
    expect(await date()).toBe(last+86400000);
    await page.emulateMedia({forcedColors:"active"});
    await check("Forced colors calendar");
  });
});
