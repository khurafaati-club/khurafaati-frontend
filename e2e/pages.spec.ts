import { expect, test } from "@playwright/test";
import { stubRecaptcha } from "./recaptcha";

// /login loads Google's reCAPTCHA script; tests never call Google.
test.beforeEach(({ page }) => stubRecaptcha(page));

const PAGES = [
  "/",
  "/shop",
  "/product/wtf-squad",
  "/cart",
  "/checkout",
  "/checkout/confirmed",
  "/login",
  "/account",
  "/account/profile",
  "/account/addresses",
  "/account/orders/KH100231",
  "/account/orders/KH100198/return",
  "/track-order",
  "/wishlist",
  "/help",
  "/contact",
  "/size-guide",
  "/policies/shipping",
  "/policies/returns",
  "/policies/refunds",
  "/policies/privacy",
  "/policies/terms",
  "/about",
  "/club",
  "/bulk-orders",
];

for (const path of PAGES) {
  test(`${path} loads without errors and fits the screen`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });

    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "the page scrolls sideways").toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test("unknown pages, products and orders show the not-found page", async ({ page }) => {
  for (const path of ["/no-such-page", "/product/no-such-product", "/account/orders/NOPE"]) {
    const response = await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }), path).toHaveText(/404/);
    // A page that starts streaming before it knows the product is missing can't change its
    // status any more; Next then sends 200 with a noindex tag so search engines skip it.
    if (response?.status() !== 404) {
      await expect(page.locator('meta[name="robots"]').first(), path).toHaveAttribute("content", /noindex/);
    }
  }
});
