const {test, expect} = require("@playwright/test");
test.use({baseURL:process.env.BNB_BASE_URL,channel:process.env.BNB_BROWSER});

test("catalogue and host expansion", async ({page}) => {
  test.setTimeout(90000);
  await page.goto("/");
  const search=page.getByRole("searchbox");
  await expect(search).toBeVisible();
  const cards=page.locator("main img");
  await expect(cards).toHaveCount(10);
  const count=(await (await page.request.get("/api/properties/")).json()).count;
  expect([20,21]).toContain(count);
  await expect.poll(() => cards.first().evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
  await expect.poll(() => cards.evaluateAll(images => images.slice(0, 10).every(img => img.complete && img.naturalWidth > 0))).toBe(true);
  await page.screenshot({path:test.info().outputPath("catalogue.png")});
  await search.fill("Newquay");
  await search.press("Enter");
  await expect(cards).toHaveCount(2);
  await search.fill("Driftwood Deck");
  await search.press("Enter");
  await page.getByText("Driftwood Deck",{exact:true}).click();
  await expect(page.getByText(/Illustrative photography/)).toBeVisible();
  await expect(page.locator("main img")).toHaveCount(4);
  await page.goto("/");
  if(count===20){
    await page.locator("nav button").last().click();
    await page.getByText("Log In", {exact:true}).click();
    await page.getByPlaceholder("Your e-mail address").fill("host1@demo.example.test");
    await page.getByPlaceholder("Your password").fill(process.env.BNB_DEMO_PASSWORD);
    const redirected=page.waitForEvent("framenavigated", f=>f===page.mainFrame());
    await page.getByText("Submit",{exact:true}).click();
    await redirected;
    await page.getByText(/List a home/i).click();
    const form=page.locator("section").filter({hasText:"Choose Category"});
    await form.getByText("Beach",{exact:true}).click();
    const next=()=>page.locator("section").getByText("Next",{exact:true}).click();
    await next();
    await page.locator("section input[type=text]").fill("Harbour View Annex");
    await page.locator("section textarea").fill("An extra demonstration listing added from the host form.");
    await next();
    for(const [index,value] of ["135","3","2","1"].entries())
      await page.locator("section input[type=number]").nth(index).fill(value);
    await next();
    await page.getByRole("combobox",{name:"Country"}).fill("United Kingdom");
    await page.getByRole("option",{name:"United Kingdom"}).click();
    await next();
    await page.locator("input[type=file]").setInputFiles("public/beach_1.jpg");
    const created=page.waitForResponse(r=>r.url().endsWith("/create/"));
    const redirectedAfterCreate=page.waitForEvent("framenavigated", f=>f===page.mainFrame());
    await page.getByText("Publish listing",{exact:true}).click();
    await redirectedAfterCreate;
    expect((await created).ok()).toBe(true);
    await page.waitForLoadState("load");
  }
  await expect(cards).toHaveCount(10);
  const homes=(await (await page.request.get("/api/properties/")).json()).data;
  expect(homes.length).toBe(21);
  for(const home of homes){
    await search.fill(home.title);
    await search.press("Enter");
    await expect(page.getByText(home.title,{exact:true})).toBeVisible();
    await expect(cards).toHaveCount(1);
    await expect.poll(()=>cards.first().evaluate(el=>el.naturalWidth)).toBeGreaterThan(0);
  }
  await search.fill("");
  await page.getByRole("button",{name:"Cabins",exact:true}).click();
  await expect(cards).toHaveCount(5);
});
