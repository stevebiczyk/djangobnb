const {test,expect}=require("@playwright/test");
test.use({baseURL:process.env.BNB_BASE_URL,channel:process.env.BNB_BROWSER});
const button=(p,name)=>p.getByRole("button",{name,exact:true});
async function login(page,role) {
  await page.goto("/");
  await button(page,"Account menu").click();
  await page.getByText("Log In",{exact:true}).click();
  await page.getByPlaceholder("Your e-mail address").fill(role+"1@demo.example.test");
  await page.getByPlaceholder("Your password").fill(process.env.BNB_DEMO_PASSWORD);
  const loaded=page.waitForEvent("framenavigated",f=>f===page.mainFrame());
  await page.getByText("Submit",{exact:true}).click();
  await loaded;
  await expect(page.getByRole("searchbox")).toBeVisible();
}


async function listing(page) {
  await page.goto("/?q=Driftwood");
  await page.getByText("Driftwood Deck",{exact:true}).click();
  await expect(page.getByRole("heading",{name:"Driftwood Deck"})).toBeVisible();
}
async function send(page, text) {
  await page.getByLabel("Message",{exact:true}).fill(text);
  await button(page,"Send").click();
  await expect(page.getByText(text,{exact:true})).toBeVisible();
}

test("private live chat, reconnect and reuse",async({browser,page})=>{
  const host=await browser.newPage({baseURL:process.env.BNB_BASE_URL});
  try {
    await page.setViewportSize({width:390,height:844});
    await login(page,"guest");
    await listing(page);
    await button(page,"Contact host").click();
    await expect(page.getByText("Live",{exact:true})).toBeVisible({timeout:15000});
    const url=page.url();
    const first="Is there space for surfboards? "+Date.now();
    await send(page,first);
    await login(host,"host");
    await button(host,"Account menu").click();
    await button(host,"Inbox").click();
    await host.locator('main a[href^="/inbox/"]').first().click();
    await expect(host).toHaveURL(url);
    await expect(host.getByText(first,{exact:true})).toBeVisible();
    const reply="Yes, there is a rack by the deck. "+Date.now();
    await send(host,reply);
    await expect(page.getByText(reply,{exact:true})).toBeVisible({timeout:7000});
    await page.context().setOffline(true);
    const missed="You can leave wetsuits there too. "+Date.now();
    await send(host,missed);
    await page.context().setOffline(false);
    await expect(page.getByText(missed,{exact:true})).toBeVisible({timeout:15000});
    await page.reload();
    await expect(page.getByText(first,{exact:true})).toBeVisible();
    await listing(page);
    await button(page,"Contact host").click();
    await expect(page).toHaveURL(url);
    await expect(page.getByText(missed,{exact:true})).toBeVisible();
  } finally {await host.close();}
});

test("completed booking, rating, report and admin visibility",async({browser,page})=>{
  await login(page,"guest");
  await page.goto("/myreservations");
  const past=page.getByRole("region",{name:"past"});
  const text="A lovely stay. The outdoor shower was handy after surfing.";
  await expect(past).toBeVisible();
  if(await button(past,"Write a review").count()){
    await button(past,"Write a review").click();
    await past.locator('[name="rating"]').selectOption("5");
    await past.getByLabel("Your review").fill(text);
    await button(past,"Submit review").click();
  }
  await expect(past.getByText("Review submitted")).toBeVisible();
  await page.goto("/?q=Driftwood");
  await expect(page.getByText("★ 5.0 · 1 review",{exact:true})).toBeVisible();
  const host=await browser.newPage({baseURL:process.env.BNB_BASE_URL});
  const staff=await browser.newPage();
  try {
    await login(host,"host");
    await listing(host);
    await expect(host.getByText(text)).toBeVisible();
    await button(host,"Report review").click();
    await host.getByLabel("Reason for reporting").fill("Demo moderation check");
    const response=host.waitForResponse(r=>r.url().endsWith("/report/"));
    await button(host,"Send report").click();
    const id=new URL((await response).url()).pathname.split("/").at(-3);
    await expect(host.getByText(/Report received/)).toBeVisible();
    const admin=process.env.NEXT_PUBLIC_API_HOST+"/admin/";
    await staff.goto(admin);
    await staff.locator('[name="username"]').fill("moderator@demo.example.test");
    await staff.locator('[name="password"]').fill(process.env.BNB_DEMO_PASSWORD);
    await staff.locator('[type="submit"]').click();
    await expect(staff.getByText("Log out",{exact:true}).first()).toBeVisible();
    await staff.goto(admin+"property/reviewreport/");
    await expect(staff.getByText("Demo moderation check",{exact:true})).toBeVisible();
    for (const hide of [true,false]) {
      await staff.goto(admin+"property/review/"+id+"/change/");
      await staff.locator('[name="hidden"]').setChecked(hide);
      await staff.locator('[name="_save"]').click();
      await expect(staff.locator(".success")).toBeVisible();
      await host.reload();
      await expect(host.getByText(hide?"No reviews yet":text,{exact:true})).toBeVisible();
    }
  } finally {await host.close();await staff.close();}
});
