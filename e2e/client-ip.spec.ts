import { expect, test } from "@playwright/test";
import { clientIp } from "../src/lib/client-ip";

// The login limits count codes per address, so a browser must not be able to choose its own.
test.describe("the visitor's address", () => {
  test.skip(({ viewport }) => viewport!.width < 1000, "no browser involved: once is enough");
  test.afterEach(() => {
    delete process.env.VERCEL;
  });

  const claimed = { "x-real-ip": "1.1.1.1", "x-forwarded-for": "1.1.1.1, 2.2.2.2, 203.0.113.7" };

  test("on Cloud Run is the one Google added last, whatever the browser claims", () => {
    expect(clientIp(new Headers(claimed))).toBe("203.0.113.7");
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.7" }))).toBe("203.0.113.7");
    expect(clientIp(new Headers({ "x-real-ip": "1.1.1.1" }))).toBe("");
  });

  test("on Vercel is the one Vercel sets", () => {
    process.env.VERCEL = "1";
    expect(clientIp(new Headers({ ...claimed, "x-real-ip": "203.0.113.7" }))).toBe("203.0.113.7");
  });
});
