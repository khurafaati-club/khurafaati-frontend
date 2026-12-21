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
