import { generateKeyPairSync, sign } from "node:crypto";
import { expect, test } from "@playwright/test";
import { createCallerVerifier } from "../src/lib/revalidate-auth";

// The backend calls POST /api/revalidate after a product changes. Only its Google ID token may.

const CALLER = "api-runtime@test.iam.gserviceaccount.com"; // playwright.config.ts sets it
const AUDIENCE = "khurafaati-shop-revalidate";

test.describe("refresh endpoint", () => {
  test.skip(({ isMobile }) => isMobile, "No page involved: once is enough");

  test("refuses calls without a valid token", async ({ request }) => {
    expect((await request.post("/api/revalidate")).status()).toBe(401);
    const forged = await request.post("/api/revalidate", {
      headers: { authorization: "Bearer eyJhbGciOiJSUzI1NiJ9.e30.c2ln" },
    });
    expect(forged.status()).toBe(401);
  });

  test("only takes POST", async ({ request }) => {
    expect((await request.get("/api/revalidate")).status()).toBe(405);
  });
});

test.describe("who may refresh", () => {
  test.skip(({ isMobile }) => isMobile, "No page involved: once is enough");

  const google = generateKeyPairSync("rsa", { modulusLength: 2048 });
  const certs = { k1: google.publicKey.export({ type: "spki", format: "pem" }).toString() };
  const isAllowed = createCallerVerifier({ fetchCerts: async () => certs });
  const b64 = (v: object) => Buffer.from(JSON.stringify(v)).toString("base64url");

  function token(claims: Record<string, unknown> = {}, key = google.privateKey) {
    const now = Math.floor(Date.now() / 1000);
    const head = b64({ alg: "RS256", typ: "JWT", kid: "k1" });
    const body = b64({
      iss: "https://accounts.google.com",
      aud: AUDIENCE,
      iat: now,
      exp: now + 600,
      email: CALLER,
      email_verified: true,
      ...claims,
    });
    return `${head}.${body}.${sign("sha256", Buffer.from(`${head}.${body}`), key).toString("base64url")}`;
  }
  const check = (t: string) => isAllowed(t, { caller: CALLER, audience: AUDIENCE });

  test("the backend's own token", async () => {
    expect(await check(token())).toBe(true);
  });

  test("not another account, another purpose, or an old or forged token", async () => {
    expect(await check(token({ email: "someone@else.iam.gserviceaccount.com" }))).toBe(false);
    expect(await check(token({ email_verified: false }))).toBe(false);
    expect(await check(token({ aud: "khurafaati-api-admin" }))).toBe(false);
    expect(await check(token({ iss: "https://evil.example" }))).toBe(false);
    const past = Math.floor(Date.now() / 1000) - 3600;
    expect(await check(token({ iat: past - 600, exp: past }))).toBe(false);
    const stranger = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;
    expect(await check(token({}, stranger))).toBe(false);
    expect(await check("not-a-token")).toBe(false);
  });
});
