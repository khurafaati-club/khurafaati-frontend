import { expect, type Page, test } from "@playwright/test";
import { login, requestCode } from "./login";
import { stubRecaptcha } from "./recaptcha";

test.beforeEach(({ page }) => stubRecaptcha(page));

const sideways = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

async function fillAddress(page: Page, { city = "Bengaluru", state = "Karnataka", pin = "560001" } = {}) {
  await page.getByRole("textbox", { name: "Full name" }).fill("Asha Rao");
  await page.getByRole("textbox", { name: "Flat / house no. and building" }).fill("Flat 4B, Sunrise Apartments");
  await page.getByRole("textbox", { name: "PIN code" }).fill(pin);
  await page.getByRole("textbox", { name: "City" }).fill(city);
  await page.getByRole("combobox", { name: "State" }).selectOption(state);
}

async function addAddress(page: Page, city: string, state: string) {
  await page.getByRole("button", { name: "Add an address" }).click();
  await fillAddress(page, { city, state });
  await page.getByRole("button", { name: "Save address" }).click();
  await expect(page.getByRole("article", { name: `Asha Rao, ${city}` })).toBeVisible();
}

test("save a name and email, and My account greets you by name", async ({ page }) => {
  await login(page);
  await page.getByRole("link", { name: "Profile" }).click();
  await expect(page.getByRole("heading", { name: "Profile", level: 1 })).toBeVisible();
  // Next.js keeps the page before this one hidden in the DOM, and it shows the number too.
  await expect(page.getByText("+91 98765 43210").filter({ visible: true })).toBeVisible();

  // The browser lets this one through; the backend doesn't. What was typed stays.
  await page.getByRole("textbox", { name: "Name" }).fill("Asha Rao");
  await page.getByRole("textbox", { name: /Email/ }).fill("asha@example");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("textbox", { name: /Email.*Enter a valid email address/ })).toHaveValue("asha@example");
  await expect(page.getByRole("textbox", { name: "Name" })).toHaveValue("Asha Rao");

  await page.getByRole("textbox", { name: /Email/ }).fill("asha@example.com");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved.");
  await page.reload();
  await expect(page.getByRole("textbox", { name: /Email/ })).toHaveValue("asha@example.com");

  await page.getByRole("link", { name: "My orders" }).click();
  await expect(page.getByText("Hi, Asha Rao")).toBeVisible();
});

test("add, edit, choose the default and delete addresses", async ({ page }) => {
  await login(page);
  await page.getByRole("link", { name: "Saved addresses" }).click();
  await expect(page.getByText("No addresses yet")).toBeVisible();

  // The courier's number starts as the login number; the first address is the default.
  await page.getByRole("button", { name: "Add an address" }).click();
  await expect(page.getByRole("textbox", { name: "Mobile number for the courier" })).toHaveValue("9876543210");
  await fillAddress(page);
  expect(await sideways(page), "the form scrolls sideways").toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Save address" }).click();
  const bengaluru = page.getByRole("article", { name: "Asha Rao, Bengaluru" });
  await expect(bengaluru).toContainText("Default");
  await expect(bengaluru).toContainText("Bengaluru, Karnataka – 560001");

  await addAddress(page, "Panaji", "Goa");
  const panaji = page.getByRole("article", { name: "Asha Rao, Panaji" });
  await panaji.getByRole("button", { name: "Make default" }).click();
  await expect(panaji).toContainText("Default");
  await expect(bengaluru).not.toContainText("Default");
  await expect(page.getByRole("article").first()).toHaveAccessibleName("Asha Rao, Panaji");

  await bengaluru.getByRole("button", { name: "Edit" }).click();
  await expect(page.getByRole("combobox", { name: "State" })).toHaveValue("Karnataka");
  await page.getByRole("textbox", { name: "City" }).fill("Mysuru");
  await page.getByRole("button", { name: "Save address" }).click();
  const mysuru = page.getByRole("article", { name: "Asha Rao, Mysuru" });
  await expect(mysuru).toBeVisible();

  // Delete asks first; deleting the default hands it to the one left.
  await panaji.getByRole("button", { name: "Delete" }).click();
  await panaji.getByRole("button", { name: "Keep it" }).click();
  await panaji.getByRole("button", { name: "Delete" }).click();
  await panaji.getByRole("button", { name: "Yes, delete" }).click();
  await expect(panaji).toHaveCount(0);
  await expect(mysuru).toContainText("Default");
  expect(await sideways(page), "the list scrolls sideways").toBeLessThanOrEqual(0);
});

test("at the limit, the Add button gives way to an explanation", async ({ page }) => {
  await login(page);
  await page.goto("/account/addresses");
  await addAddress(page, "Panaji", "Goa");
  await addAddress(page, "Pune", "Maharashtra");
  await addAddress(page, "New Delhi", "Delhi");
  await expect(page.getByText("You've saved 3 addresses, the most we keep.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add an address" })).toHaveCount(0);
});

test("saved addresses ask for a login and come back after it", async ({ page }) => {
  await page.goto("/account/addresses");
  await expect(page).toHaveURL(/\/login\?next=%2Faccount%2Faddresses$/);
  await requestCode(page, "9876500010");
  await page.getByRole("textbox", { name: "Digit 1" }).waitFor();
  await page.keyboard.type("123456");
  await page.getByRole("button", { name: "Verify & continue" }).click();
  await expect(page).toHaveURL(/\/account\/addresses$/);
  await expect(page.getByRole("button", { name: "Add an address" })).toBeVisible();
});

test("a session that ended elsewhere sends you to log in, not to an error", async ({ page, request }) => {
  await login(page);
  await page.goto("/account/addresses");
  const token = (await page.context().cookies()).find((c) => c.name === "__Host-kh_session")!.value;
  await request.post("http://localhost:4100/auth/logout", { headers: { authorization: `Bearer ${token}` } });

  await page.getByRole("button", { name: "Add an address" }).click();
  await fillAddress(page);
  await page.getByRole("button", { name: "Save address" }).click();
  await expect(page).toHaveURL(/\/login\?next=%2Faccount%2Faddresses$/);
});

test("an account page that can't load says so, and Try again brings it back", async ({ page, request }) => {
  await login(page);
  const token = (await page.context().cookies()).find((c) => c.name === "__Host-kh_session")!.value;
  const headers = { authorization: `Bearer ${token}` };
  await request.put("http://localhost:4100/me/broken", { headers });

  await page.goto("/account/addresses");
  await expect(page.getByRole("heading", { name: "We couldn't load this page." })).toBeVisible();
  expect(await sideways(page), "the error page scrolls sideways").toBeLessThanOrEqual(0);

  await request.delete("http://localhost:4100/me/broken", { headers });
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.getByRole("button", { name: "Add an address" })).toBeVisible();
});

test("a form opened before a new version went live says to refresh", async ({ page }) => {
  await login(page);
  await page.goto("/account/profile");
  // What an older page sends: an action the running version doesn't know.
  await page.route("**/account/profile", (route) => {
    const headers = route.request().headers();
    return headers["next-action"] ? route.continue({ headers: { ...headers, "next-action": `40${"0".repeat(40)}` } }) : route.fallback();
  });
  await page.getByRole("textbox", { name: "Name" }).fill("Asha Rao");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("The shop was just updated. Please refresh the page and try again.")).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Name" })).toHaveValue("Asha Rao");
});

const UNREACHABLE = "We couldn't reach the shop. Check your connection and try again.";

test("a dropped connection keeps what was typed", async ({ page, context }) => {
  await login(page);
  await page.goto("/account/profile");
  await page.getByRole("textbox", { name: "Name" }).fill("Asha Rao");
  await context.setOffline(true);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(UNREACHABLE)).toBeVisible();
  await expect(page.getByRole("textbox", { name: "Name" })).toHaveValue("Asha Rao");
  await context.setOffline(false);
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("status")).toHaveText("Saved.");

  await page.goto("/account/addresses");
  await page.getByRole("button", { name: "Add an address" }).click();
  await fillAddress(page);
  await context.setOffline(true);
  await page.getByRole("button", { name: "Save address" }).click();
  await expect(page.getByText(UNREACHABLE)).toBeVisible();
  await expect(page.getByRole("textbox", { name: "City" })).toHaveValue("Bengaluru");
  await context.setOffline(false);
  await page.getByRole("button", { name: "Save address" }).click();
  const address = page.getByRole("article", { name: "Asha Rao, Bengaluru" });
  await expect(address).toBeVisible();

  await context.setOffline(true);
  await address.getByRole("button", { name: "Delete" }).click();
  await address.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page.getByText(UNREACHABLE)).toBeVisible();
  await expect(address).toBeVisible();
});
