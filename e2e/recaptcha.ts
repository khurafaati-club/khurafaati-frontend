import type { Page } from "@playwright/test";

/**
 * Stands in for Google's reCAPTCHA script, so tests never call Google: it hands out the token
 * e2e/mock-api.ts accepts. `broken` makes the script fail to load.
 */
export async function stubRecaptcha(page: Page, { broken = false } = {}) {
  await page.route("https://www.google.com/recaptcha/enterprise.js*", (route) =>
    broken
      ? route.abort()
      : route.fulfill({
          contentType: "text/javascript",
          body: `window.grecaptcha = { enterprise: { ready: (cb) => cb(), execute: async () => "mock-captcha-token" } };`,
        }),
  );
}
