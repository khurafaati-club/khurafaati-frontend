import { expect, test, type Locator, type Page } from "@playwright/test";

const cartLink = (page: Page, count: number) =>
  page.getByRole("link", { name: `Cart, ${count} ${count === 1 ? "item" : "items"}` });

// Each size is a visually hidden radio inside a pill-shaped label; people tap the label.
const pickSize = (scope: Page | Locator, size: string) =>
  scope.getByRole("radio", { name: size, exact: true }).locator("xpath=..").click();

test("pick a size, add to cart, and carry it through to checkout", async ({ page }) => {
  await page.goto("/product/khurafaati-signature-hoodie");
  await pickSize(page, "L");
  await page.getByRole("button", { name: "Add to cart · size L" }).click();

  await expect(page.getByRole("status")).toContainText("Added to your cart");
  await expect(cartLink(page, 1)).toBeVisible();

  // Phones also show "View cart" in the sticky buy bar; use the one in the confirmation.
  await page.getByRole("status").getByRole("link", { name: "View cart →" }).click();
  await expect(page.getByRole("heading", { name: "Your cart" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Khurafaati Signature Hoodie" })).toBeVisible();

  // The cart lives in the browser, so it survives a reload.
  await page.reload();
  await expect(page.getByRole("link", { name: "Khurafaati Signature Hoodie" })).toBeVisible();

  await page.getByRole("link", { name: "Checkout" }).click();
  await expect(page.getByRole("heading", { name: "Checkout", level: 1 })).toBeVisible();
  await expect(page.getByRole("heading", { name: /Order summary \(1 item\)/ })).toBeVisible();
});

test("quantity carries into the cart count", async ({ page }) => {
  await page.goto("/product/wtf-squad");
  await pickSize(page, "M");
  await page.getByRole("button", { name: "Increase quantity" }).click();
  await page.getByRole("button", { name: "Add to cart · size M" }).click();

  await expect(cartLink(page, 2)).toBeVisible();
});

test("removing the last item leaves an empty cart", async ({ page }) => {
  await page.goto("/product/wtf-squad");
  await pickSize(page, "M");
  await page.getByRole("button", { name: "Add to cart · size M" }).click();
  await page.goto("/cart");

  await page.getByRole("button", { name: "Remove" }).click();
  await expect(page.getByText("Your cart is empty")).toBeVisible();
  await expect(cartLink(page, 0)).toBeVisible();
});

test("adding from the shop grid: laptops add the default size, phones ask first", async ({ page }, testInfo) => {
  await page.goto("/shop");
  await page.getByRole("button", { name: "Add to cart" }).first().click();

  if (testInfo.project.name === "phone") {
    const sheet = page.getByRole("dialog", { name: /Choose a size/ });
    await expect(sheet).toBeVisible();
    await pickSize(sheet, "L");
    await sheet.getByRole("button", { name: "Add to cart · size L" }).click();
    await expect(sheet).toBeHidden();
  }

  await expect(cartLink(page, 1)).toBeVisible();
});

test("save to wishlist, then move it to the cart", async ({ page }) => {
  await page.goto("/shop");
  const heart = page.getByRole("button", { name: "Save WTF Squad to wishlist" });
  await heart.click();
  await expect(heart).toHaveAttribute("aria-pressed", "true");

  await page.goto("/wishlist");
  await expect(page.getByRole("heading", { name: /Wishlist/ })).toBeVisible();
  await page.getByRole("button", { name: "Move to cart" }).click();

  await expect(cartLink(page, 1)).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove WTF Squad from wishlist" })).toBeHidden();
});
