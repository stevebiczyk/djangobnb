const { test, expect } = require("@playwright/test");

test.use({
  baseURL: process.env.BNB_BASE_URL || "http://127.0.0.1:3000",
  ...(process.env.BNB_BROWSER ? { channel: process.env.BNB_BROWSER } : {}),
});

const title = "Baseline Cottage";

async function clickAndReturnHome(page, label) {
  const redirected = page.waitForEvent("framenavigated", frame => frame === page.mainFrame() && new URL(frame.url()).pathname === "/");
  await page.getByText(label, {exact:true}).click();
  await redirected;
  await page.waitForLoadState("load");
}

async function signIn(page, email = "guest@example.test") {
  await page.goto("/");
  await page.locator("nav button").last().click();
  await page.getByText("Log In", { exact: true }).click();
  await page.getByPlaceholder("Your e-mail address").fill(email);
  await page.getByPlaceholder("Your password").fill("Synthetic-Only-248!");
  await clickAndReturnHome(page, "Submit");
  await expect.poll(async () => (await page.context().cookies()).some(
    c => c.name === "session_access_token" && !!c.value
  )).toBe(true);
  await expect(page.getByText(title)).toBeVisible();
}

test("browse public home and open detail", async ({ page }) => {
  await page.goto("/");
  await page.getByText(title).click();
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
  await expect(page.getByRole("button", { name: "Next month" })).toBeVisible();
});

test("sign in and view trips", async ({ page }) => {
  await signIn(page);
  const response = page.waitForResponse(r => r.url().endsWith("/reservations/mine/") && r.request().method() === "GET");
  await page.goto("/myreservations");
  expect((await response).status()).toBe(200);
});

test("saved home persists in My Favorites", async ({ page }) => {
  await signIn(page);
  const toggle = page.waitForResponse(r => r.url().endsWith("/toggle_favorite/") && r.request().method() === "POST");
  const heart = page.getByRole("button", { name: "Save home" }).first();
  await heart.click();
  const result = await toggle;
  expect(result.status()).toBe(200);
  if (!(await result.json()).is_favorite) {
    const again = page.waitForResponse(r => r.url().endsWith("/toggle_favorite/") && r.request().method() === "POST");
    await heart.click();
    expect((await (await again).json()).is_favorite).toBe(true);
  }
  await page.locator("nav button").last().click();
  await clickAndReturnHome(page, "Log Out");
  await expect.poll(async () => (await page.context().cookies()).some(c => c.name === "session_refresh_token")).toBe(false);
  await signIn(page);
  await page.goto("/myfavorites");
  await expect(page.getByRole("heading", { name: /My favorites/i })).toBeVisible();
  await page.reload();
  await expect(page.getByText(title)).toBeVisible();
});

async function twoNights(page) {
  const calendar = page.locator("aside");
  await calendar.getByRole("button", { name: "Next month" }).click();
  await calendar.getByRole("button", { name: /^Check in / }).nth(2).click();
  await calendar.getByRole("button", { name: /^Check out / }).nth(1).click();
  return calendar;
}

test("book two nights and cancel from trips", async ({ page }) => {
  await signIn(page);
  await page.getByText(title).click();
  const calendar = await twoNights(page);
  await expect(calendar.getByText("$264.00", { exact: true })).toBeVisible();
  // Simulate an expired quote on the first attempt. A refresh must never auto-book.
  await page.route("**/booking/", route => route.continue({
    postData: JSON.stringify({ ...route.request().postDataJSON(), quote: "expired" }),
  }), { times: 1 });
  await calendar.getByRole("button", { name: "Confirm booking" }).click();
  await expect(calendar.getByRole("alert")).toContainText("confirm again");
  await expect(calendar.getByText("$264.00", { exact: true })).toBeVisible();
  await calendar.getByRole("button", { name: "Confirm booking" }).click();
  await expect(calendar.getByText("Booking confirmed")).toBeVisible();
  await calendar.getByText("View my trips").click();
  const trip = page.getByRole("region", { name: "upcoming" }).getByRole("article").filter({hasText:title}).first();
  await trip.getByText("Cancel booking").click();
  await trip.getByText("Confirm cancellation").click();
  await expect(page.getByText(/Booking cancelled/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("region", { name: "cancelled" }).getByText(title).first()).toBeVisible();
});

test("host can block and release nights on mobile", async ({ page }) => {
  await signIn(page, "host@example.test");
  await page.setViewportSize({width:390, height:844});
  await page.getByText(title).click();
  const calendar = await twoNights(page);
  await calendar.getByText("Block dates").click();
  await calendar.getByText("Release").click();
  await expect(calendar.getByText("Block dates")).toBeVisible();
  await expect(calendar.getByText("Release")).toHaveCount(0);
});

test("cookie refresh, origin checks and logout", async ({ page }) => {
  await signIn(page);
  const context = page.context();
  const session = async name => (await context.cookies()).find(c => c.name === name);
  const refresh = await session("session_refresh_token");
  expect(refresh.httpOnly).toBe(true);
  expect(refresh.sameSite).toBe("Lax");
  expect((await session("session_access_token")).httpOnly).toBe(true);
  const blocked = await page.request.post("/api/auth/logout/", {
    headers: { Origin: "https://unrelated.example", "X-BnB-Request": "1" }, data: {},
  });
  expect(blocked.status()).toBe(403);
  await context.clearCookies({ name: "session_access_token" });
  await page.goto("/myfavorites");
  await expect(page.getByRole("heading", { name: /My favorites/i })).toBeVisible();
  expect(Boolean(await session("session_access_token"))).toBe(true);
  expect((await session("session_refresh_token")).value !== refresh.value).toBe(true);
  await page.locator("nav button").last().click();
  await clickAndReturnHome(page, "Log Out");
  await expect.poll(async () => Boolean(await session("session_refresh_token"))).toBe(false);
  await page.goto("/myproperties");
  await expect(page.getByText(/Please log in to view/)).toBeVisible();
});

test("sign up, verify email and recover password with the local outbox", async ({ page }) => {
  test.skip(!process.env.EMAIL_FILE_PATH, "Requires the disposable Django file outbox");
  const fs = require("node:fs");
  const path = require("node:path");
  const email = "phase4-" + Date.now() + "@example.test";
  const password = "First-Stay-Only-245!";
  const replacement = "Second-Stay-Only-678!";
  function link(purpose) {
    const prefix = new URL("/account/" + purpose + "#", page.url()).href;
    for (const file of fs.readdirSync(process.env.EMAIL_FILE_PATH)) {
      if (!file.endsWith(".log")) continue;
      const msg = fs.readFileSync(path.join(process.env.EMAIL_FILE_PATH, file), "utf8");
      if (msg.includes(email)) {
        const found = msg.split(/\s+/).find(word => word.startsWith(prefix));
        if (found) return found;
      }
    }
    throw new Error("No matching test email");
  }
  await page.goto("/");
  await page.locator("nav button").last().click();
  await page.getByText("Sign Up", {exact:true}).click();
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("New password", {exact:true}).fill(password);
  await page.getByLabel("Confirm password").fill(password);
  await page.getByRole("button", {name:"Create account"}).click();
  await expect(page.getByRole("status")).toContainText("Check your email");
  await page.goto(link("verify"));
  await page.getByRole("button", {name:"Verify email"}).click();
  await expect(page.getByRole("status")).toContainText("Email verified");
  await page.getByText("Forgot password?").click();
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("button", {name:"Send reset link"}).click();
  await expect(page.getByRole("status")).toContainText("check your email");
  await page.goto(link("reset"));
  await page.getByLabel("New password", {exact:true}).fill(replacement);
  await page.getByLabel("Confirm password").fill(replacement);
  await page.getByRole("button", {name:"Save new password"}).click();
  await expect(page.getByRole("status")).toContainText("Password updated");
  await page.getByPlaceholder("Your e-mail address").fill(email);
  await page.getByPlaceholder("Your password").fill(replacement);
  await clickAndReturnHome(page, "Submit");
  await expect(page.getByText(title)).toBeVisible();
});
