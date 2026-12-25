import { defineConfig, devices } from "@playwright/test";

// 3100 so the tests never collide with `npm run dev` on 3000.
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;
const MOCK_API = "http://localhost:4100";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "laptop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    // 360px wide: the narrowest common Android phone in India.
    { name: "phone", use: { ...devices["Pixel 7"], viewport: { width: 360, height: 800 } } },
  ],
  // The production build, as customers get it, reading products from the mock catalogue API.
  // Build it first with `npm run build:e2e`, which fetches from the same mock.
  webServer: [
    {
      command: `node e2e/mock-api.ts`,
      url: `${MOCK_API}/products`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "npm run start",
      // As on Cloud Run: drops the pages made at build time, so the tests open refreshed ones.
      url: `${baseURL}/api/ready`,
      env: { PORT: String(PORT), CATALOG_API_URL: MOCK_API, REVALIDATE_CALLER: "api-runtime@test.iam.gserviceaccount.com" },
      reuseExistingServer: !process.env.CI,
      timeout: 60_000,
    },
  ],
});
