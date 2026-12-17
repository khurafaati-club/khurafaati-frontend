import { expect, test } from "@playwright/test";

// These run against the mock catalogue API (e2e/mock-api.ts), which stands in for the backend.

test("the shop lists the products the API returns", async ({ page }) => {
  await page.goto("/shop");
  // The mock has 9 products; the built-in fallback list has 14.
  await expect(page.getByText("9 products", { exact: true })).toBeVisible();
});

test("a size that's out of stock can't be picked", async ({ page }) => {
  await page.goto("/product/wtf-squad");

  await expect(page.getByRole("radio", { name: "XXL", exact: true })).toBeDisabled();
  await expect(page.getByRole("radio", { name: "M", exact: true })).toBeEnabled();
});

test("a product sold out in every size can't be added to the cart", async ({ page }) => {
  await page.goto("/product/power-up");
  await expect(page.getByRole("button", { name: "Sold out" }).first()).toBeDisabled();

  await page.goto("/shop");
  const card = page.getByRole("article").filter({ has: page.getByRole("link", { name: "Power Up" }) });
  await expect(card.getByRole("button", { name: "Sold out" })).toBeDisabled();
});

test("prices come from the API, converted from paise", async ({ page }) => {
  await page.goto("/product/hey-duck");
  await expect(page.getByText("₹799").first()).toBeVisible();
});

test("filtering by size only shows products with that size in stock", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === "phone", "the size filter sits in the laptop sidebar");
  await page.goto("/shop");
  await page.getByRole("complementary", { name: "Filters" }).getByRole("button", { name: "XXL", exact: true }).click();

  await expect(page.getByRole("link", { name: "WTF Squad", exact: true })).toBeHidden();
  await expect(page.getByRole("link", { name: "Hey Duck", exact: true })).toBeVisible();
});
