import { expect, type Page } from "@playwright/test";

/** Fills in the number on /login and presses "Send code". */
export async function requestCode(page: Page, phone: string) {
  await page.getByRole("textbox", { name: /Mobile number/ }).fill(phone);
  await page.getByRole("button", { name: "Send code" }).click();
}

/** Logs in with the mock backend's code and lands on My account. Needs stubRecaptcha first. */
export async function login(page: Page, phone = "9876543210") {
  await page.goto("/login");
  await requestCode(page, phone);
  await page.getByRole("textbox", { name: "Digit 1" }).waitFor();
  await page.keyboard.type("123456");
  await page.getByRole("button", { name: "Verify & continue" }).click();
  await expect(page).toHaveURL(/\/account$/);
}
