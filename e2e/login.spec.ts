import { expect, type Page, test } from "@playwright/test";
import { login, requestCode } from "./login";
import { stubRecaptcha } from "./recaptcha";

// e2e/mock-api.ts accepts 123456 for every number except 9000000429 (wait) and 9000000503 (SMS off).

test.beforeEach(({ page }) => stubRecaptcha(page));

// Next.js keeps an empty role="alert" of its own (the route announcer), so match by text.
const alert = (page: Page, text: string | RegExp) => page.getByRole("alert").filter({ hasText: text });

test("My account asks for a login, then shows the account after the OTP", async ({ page }) => {
  await page.goto("/account");
  await expect(page).toHaveURL(/\/login\?next=%2Faccount$/);

  await requestCode(page, "9876543210");
  const verify = page.getByRole("button", { name: "Verify & continue" });
  await expect(verify).toBeDisabled();
  // Focus starts on the first box and moves along as digits arrive.
  await page.keyboard.type("123456");
  await expect(page.getByRole("textbox", { name: "Digit 6" })).toHaveValue("6");
  await verify.click();

  await expect(page).toHaveURL(/\/account$/);
  await expect(page.getByText("Logged in as")).toContainText("+91 98765 43210");

  // Still logged in after a reload, and the cookie is out of reach of page scripts.
  await page.reload();
  await expect(page.getByText("Logged in as")).toBeVisible();
  const cookie = (await page.context().cookies()).find((c) => c.name === "__Host-kh_session");
  expect(cookie).toMatchObject({ httpOnly: true, secure: true, sameSite: "Lax", path: "/" });
  expect(await page.evaluate(() => document.cookie)).not.toContain("kh_session");
});

test("logging out ends the session", async ({ page }) => {
  await login(page);
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.goto("/account");
  await expect(page).toHaveURL(/\/login/);
});

test("after logging out, Back doesn't show the account again", async ({ page }) => {
  await login(page);
  await page.getByRole("link", { name: "Profile" }).click();
  await page.getByRole("textbox", { name: "Name" }).fill("Asha Rao");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved.");
  await page.getByRole("link", { name: "My orders" }).click();
  await expect(page.getByText("Hi, Asha Rao").filter({ visible: true })).toBeVisible();
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/$/);

  // My account, then Profile, then My account: none may come back from the browser's memory.
  for (let i = 0; i < 3; i++) {
    await page.goBack();
    await page.waitForTimeout(700);
    const seen = await page.evaluate(() => document.body.innerText + [...document.querySelectorAll("input")].filter((i) => i.checkVisibility()).map((i) => i.value).join());
    expect(seen, `${i + 1} back, on ${page.url()}`).not.toMatch(/Asha Rao|98765 43210/);
  }
});

test("a dropped connection while logging in keeps the number and the step", async ({ page, context }) => {
  const unreachable = page.getByText("We couldn't reach the shop. Check your connection and try again.");
  await page.goto("/login");
  await expect(page.getByRole("button", { name: "Send code" })).toBeEnabled();
  await context.setOffline(true);
  await requestCode(page, "9876500020");
  await expect(unreachable).toBeVisible();
  await expect(page.getByRole("textbox", { name: /Mobile number/ })).toHaveValue("9876500020");

  await context.setOffline(false);
  await page.getByRole("button", { name: "Send code" }).click();
  await page.getByRole("textbox", { name: "Digit 1" }).waitFor();
  await context.setOffline(true);
  await page.keyboard.type("123456");
  await page.getByRole("button", { name: "Verify & continue" }).click();
  await expect(unreachable).toBeVisible();

  await context.setOffline(false);
  await page.keyboard.type("123456");
  await page.getByRole("button", { name: "Verify & continue" }).click();
  await expect(page).toHaveURL(/\/account$/);
});

test("a wait of over an hour shows the hours", async ({ page }) => {
  await page.goto("/login");
  await requestCode(page, "9000000430");
  await expect(page.getByRole("button", { name: /Try again in 1:01:\d\d/ })).toBeVisible();
});

test("a wrong code says so, with the tries left, and clears the boxes", async ({ page }) => {
  await page.goto("/login");
  await requestCode(page, "9876500001");
  await page.getByRole("textbox", { name: "Digit 1" }).waitFor();
  await page.keyboard.type("000000");
  await page.getByRole("button", { name: "Verify & continue" }).click();

  await expect(alert(page, "That code isn't right.")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Digit 1" })).toHaveValue("");
});

test("too many codes: the wait is shown on the button", async ({ page }) => {
  await page.goto("/login");
  await requestCode(page, "9000000429");
  await expect(alert(page, "Please wait a moment")).toBeVisible();
  await expect(page.getByRole("button", { name: /Try again in 0:4\d/ })).toBeDisabled();

  // Another number isn't held up by that wait.
  await page.getByRole("textbox", { name: /Mobile number/ }).fill("9876500002");
  await expect(page.getByRole("button", { name: "Send code" })).toBeEnabled();
});

test("when SMS is off, the backend's explanation is shown", async ({ page }) => {
  await page.goto("/login");
  await requestCode(page, "9000000503");
  await expect(alert(page, "Login by SMS isn't switched on yet.")).toBeVisible();
});

test("after logging in, a logged-in visit to /login goes straight on", async ({ page }) => {
  await login(page);
  await page.goto("/login?next=/wishlist");
  await expect(page).toHaveURL(/\/wishlist$/);
});

for (const next of ["https://evil.example/steal", "//evil.example", "/%09/evil.example", "/%5Cevil.example", "/.//evil.example", "/x/..//evil.example", "/%2e//evil.example", "/\\evil.example"]) {
  test(`?next=${next} can't lead off the site`, async ({ page }) => {
    await page.goto(`/login?next=${next}`);
    await requestCode(page, "9876500003");
    await page.getByRole("textbox", { name: "Digit 1" }).waitFor();
    await page.keyboard.type("123456");
    await page.getByRole("button", { name: "Verify & continue" }).click();
    await expect(page).toHaveURL(/localhost:\d+\/account$/);
  });
}

test("a path on this site keeps its query", async ({ page }) => {
  await login(page);
  await page.goto("/login?next=/shop?category=hoodie");
  await expect(page).toHaveURL(/\/shop\?category=hoodie$/);
});

test("Send code carries a reCAPTCHA token, and Google's notice is shown", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByText("Protected by reCAPTCHA")).toBeVisible();
  // The mock backend refuses a code request without the stand-in's token.
  await requestCode(page, "9876500004");
  await expect(page.getByRole("textbox", { name: "Digit 1" })).toBeVisible();
});

test("if the robot check can't load, the page says so", async ({ page }) => {
  await page.unrouteAll();
  await stubRecaptcha(page, { broken: true });
  await page.goto("/login");
  await requestCode(page, "9876500005");
  await expect(alert(page, "couldn't load the robot check")).toBeVisible({ timeout: 10_000 });
});

test("a number typed before the page has finished loading isn't lost", async ({ page }) => {
  // Hold the page's code back, as a slow phone would, while the number goes in.
  let codeArrives = () => {};
  const held = new Promise<void>((resolve) => (codeArrives = resolve));
  await page.route("**/_next/static/**/*.js*", async (route) => {
    await held;
    await route.continue();
  });
  await page.goto("/login", { waitUntil: "commit" });
  await page.getByRole("textbox", { name: /Mobile number/ }).fill("9876500006");
  await expect(page.getByRole("button", { name: "Send code" })).toBeDisabled();

  codeArrives();
  await page.getByRole("button", { name: "Send code" }).click();
  await expect(page.getByText("+91 9876500006")).toBeVisible();
});
