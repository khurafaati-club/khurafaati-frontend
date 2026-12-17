import { expect, test } from "@playwright/test";

test.describe("laptop", () => {
  test.skip(({ isMobile }) => isMobile, "laptop navigation");

  test("the Shop menu opens on hover and lists every category", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Shop", exact: true }).hover();

    for (const category of ["T-shirts", "Hoodies", "Sweatshirts"]) {
      await expect(page.getByRole("link", { name: new RegExp(`^${category} .*styles`) })).toBeVisible();
    }
  });

  test("search goes to the shop with the query", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("searchbox", { name: "Search products" }).fill("hoodie");
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/shop\?q=hoodie/);
  });
});

test.describe("phone", () => {
  test.skip(({ isMobile }) => !isMobile, "phone navigation");

  test("the menu opens and reaches the account and help pages", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();

    const menu = page.getByRole("navigation", { name: "Mobile" });
    for (const name of ["My account", "Wishlist", "Track an order", "Help"]) {
      await expect(menu.getByRole("link", { name: new RegExp(name) })).toBeVisible();
    }

    await menu.getByRole("link", { name: "Track an order" }).click();
    await expect(page).toHaveURL(/\/track-order$/);
    await expect(page.getByRole("heading", { name: "Track your order" })).toBeVisible();
  });
});
