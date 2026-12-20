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


test("restored catalogue, media, history and cookies",async({page})=>{
  await login(page,"guest");
  const cookies=(await page.context().cookies()).filter(c=>c.name.startsWith("session_"));
  expect(cookies).toHaveLength(2);
  expect(cookies.every(c=>c.httpOnly && c.secure && c.sameSite==="Lax")).toBe(true);
  await page.goto("/?q=Driftwood");
  await expect(page.getByText("★ 5.0 · 1 review",{exact:true})).toBeVisible();
  await expect.poll(()=>page.locator("main img").first().evaluate(el=>el.naturalWidth)).toBeGreaterThan(0);
  await page.goto("/myreservations");
  await expect(page.getByRole("region",{name:"cancelled"}).getByText("Driftwood Deck").first()).toBeVisible();
  await page.goto("/inbox");
  await page.locator('main a[href^="/inbox/"]').first().click();
  await expect(page.getByText("Live",{exact:true})).toBeVisible();
  await expect(page.getByText(/You can leave wetsuits/).first()).toBeVisible();
});
