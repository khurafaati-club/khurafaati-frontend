import { expect, test } from "@playwright/test";

test("track an order with its ID and phone number", async ({ page }) => {
  await page.goto("/track-order");
  await page.getByRole("textbox", { name: "Order ID" }).fill("KH100231");
  await page.getByRole("textbox", { name: /Phone or email/ }).fill("98765 43210");
  await page.getByRole("button", { name: "Track" }).click();

  await expect(page.getByText(/Arriving by/)).toBeVisible();
  await expect(page.getByRole("list", { name: "Order progress" })).toBeVisible();
});

test("an unknown order ID says so", async ({ page }) => {
  await page.goto("/track-order");
  await page.getByRole("textbox", { name: "Order ID" }).fill("KH000000");
  await page.getByRole("textbox", { name: /Phone or email/ }).fill("98765 43210");
  await page.getByRole("button", { name: "Track" }).click();

  await expect(page.getByText(/couldn't find that order/)).toBeVisible();
});

test("OTP login: send a code, type six digits, verify", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("textbox", { name: /Mobile number/ }).fill("9876543210");
  await page.getByRole("button", { name: "Send code" }).click();

  const verify = page.getByRole("button", { name: "Verify & continue" });
  await expect(verify).toBeDisabled();
  // Focus starts on the first box and moves along as digits arrive.
  await page.keyboard.type("482913");
  await expect(page.getByRole("textbox", { name: "Digit 6" })).toHaveValue("3");
  await expect(verify).toBeEnabled();

  await verify.click();
  await expect(page.getByRole("status")).toContainText("Login switches on once accounts are connected");
});
