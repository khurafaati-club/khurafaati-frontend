/**
 * A stand-in for the backend's API, answering in the same format, for the e2e tests.
 * Run with `node e2e/mock-api.ts` (Node strips the types). Port: MOCK_API_PORT, default 4100.
 *
 * The data covers the cases the shop must handle: a size out of stock (WTF Squad XXL),
 * a product sold out in every size (Power Up), and a priced product (Hey Duck, ₹799).
 *
 * Login: every number gets the code 123456, except 9000000429 (too many codes: wait 42 s)
 * and 9000000503 (SMS switched off). reCAPTCHA is on: "Send code" needs the token the tests'
 * stand-in for Google's script hands out (e2e/recaptcha.ts).
 *
 * 9000000430 has used up its codes for the day (a wait of over an hour).
 *
 * Account: each login starts with an empty profile and no addresses, so tests don't share data.
 * Up to 3 addresses (the backend allows 10). Like the backend, it refuses an email without a dot
 * in its domain, which the browser's own check lets through.
 */
import { randomUUID } from "node:crypto";
import { createServer, type IncomingMessage } from "node:http";
import type { ApiProduct, ApiProductList } from "../src/lib/catalog-api-types";

const all = (except: string[] = []) =>
  (["S", "M", "L", "XL", "XXL"] as const).map((size) => ({ size, inStock: !except.includes(size) }));

const base = { description: "Mock product", image: null, tint: "#FFFFFF", pricePaise: null, isNew: false };

const PRODUCTS: ApiProduct[] = [
  { ...base, slug: "wtf-squad", name: "WTF Squad", category: "tee", colorName: "Charcoal", colorHex: "#4B4F57", image: "/products/wtf-squad.jpg", sizes: all(["XXL"]) },
  { ...base, slug: "hey-duck", name: "Hey Duck", category: "tee", colorName: "Brown", colorHex: "#4A3B30", image: "/products/hey-duck.jpg", pricePaise: 79900, sizes: all() },
  { ...base, slug: "power-up", name: "Power Up", category: "tee", colorName: "Orange", colorHex: "#EE6B1E", image: "/products/power-up.jpg", sizes: all(["S", "M", "L", "XL", "XXL"]) },
  { ...base, slug: "kuch-bhi-karu", name: "Kuch Bhi Karu", category: "tee", colorName: "Black", colorHex: "#1A1A1A", image: "/products/kuch-bhi-karu.jpg", sizes: all() },
  { ...base, slug: "khurafaati-signature-hoodie", name: "Khurafaati Signature Hoodie", category: "hoodie", colorName: "Black", colorHex: "#1A1A1A", image: "/products/khurafaati-signature-hoodie.jpg", sizes: all() },
  { ...base, slug: "thoda-khurafaati-hoodie", name: "Thoda Khurafaati", category: "hoodie", colorName: "Black", colorHex: "#1E1F24", image: "/products/thoda-khurafaati-hoodie.jpg", tint: "#F5F3EE", isNew: true, sizes: all() },
  { ...base, slug: "aalsi-club-hoodie", name: "Aalsi Club", category: "hoodie", colorName: "Olive", colorHex: "#5B6638", image: "/products/aalsi-club-hoodie.jpg", tint: "#F5F3EE", isNew: true, sizes: all() },
  { ...base, slug: "jugaad-certified-sweatshirt", name: "Jugaad Certified", category: "sweatshirt", colorName: "Grey Melange", colorHex: "#A9ABAF", image: "/products/jugaad-certified-sweatshirt.jpg", tint: "#F5F3EE", isNew: true, sizes: all() },
  { ...base, slug: "overthinker-pro-max-sweatshirt", name: "Overthinker Pro Max", category: "sweatshirt", colorName: "Navy", colorHex: "#24304D", image: "/products/overthinker-pro-max-sweatshirt.jpg", tint: "#F5F3EE", isNew: true, sizes: all() },
];

const port = Number(process.env.MOCK_API_PORT ?? 4100);

const MOCK_CODE = "123456";
const requests = new Map<string, { phone: string; attemptsLeft: number }>();
type Address = { id: number; isDefault: boolean } & Record<string, unknown>;
type Account = { phone: string; name: string | null; email: string | null; addresses: Address[]; broken?: boolean };
const sessions = new Map<string, Account>(); // by token
let lastAddressId = 0;

async function readJson(req: IncomingMessage) {
  let raw = "";
  for await (const chunk of req) raw += chunk;
  try {
    return JSON.parse(raw) as Record<string, string | null>;
  } catch {
    return {};
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  const send = (status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };

  if (req.method === "GET" && url.pathname === "/auth/settings") return send(200, { recaptchaSiteKey: "mock-site-key" });
  if (req.method === "POST" && url.pathname === "/auth/otp") {
    const body = await readJson(req);
    if (body.captchaToken !== "mock-captcha-token") {
      return send(400, { statusCode: 400, message: "We couldn't confirm you're a person. Please refresh the page and try again." });
    }
    const digits = String(body.phone ?? "").replace(/\D/g, "").slice(-10);
    if (!/^[6-9]\d{9}$/.test(digits)) return send(400, { statusCode: 400, message: ["phone: Enter a 10-digit Indian mobile number"] });
    if (digits === "9000000429") return send(429, { statusCode: 429, message: "Please wait a moment before asking for another code.", retryAfterSeconds: 42 });
    if (digits === "9000000430") return send(429, { statusCode: 429, message: "Too many codes for this number today. Please try again later.", retryAfterSeconds: 3700 });
    if (digits === "9000000503") return send(503, { statusCode: 503, message: "Login by SMS isn't switched on yet." });
    const requestId = randomUUID();
    requests.set(requestId, { phone: `+91${digits}`, attemptsLeft: 5 });
    return send(201, { requestId, resendAfterSeconds: 60 });
  }
  if (req.method === "POST" && url.pathname === "/auth/otp/verify") {
    const { requestId, code } = await readJson(req);
    const request = requests.get(String(requestId));
    if (!request || request.attemptsLeft === 0) return send(410, { statusCode: 410, message: "This code has expired. Please ask for a new one." });
    if (code !== MOCK_CODE) {
      request.attemptsLeft--;
      return send(400, { statusCode: 400, message: "That code isn't right.", attemptsLeft: request.attemptsLeft });
    }
    requests.delete(String(requestId));
    const token = randomUUID().replaceAll("-", "") + "abcdefghijk"; // 43 characters, like the real ones
    sessions.set(token, { phone: request.phone, name: null, email: null, addresses: [] });
    return send(200, { token, expiresAt: new Date(Date.now() + 90 * 86_400_000).toISOString(), customer: { phone: request.phone, isNew: true } });
  }
  const token = /^Bearer (\S+)$/.exec(req.headers.authorization ?? "")?.[1] ?? "";
  if (url.pathname === "/me" || url.pathname.startsWith("/me/")) {
    const account = sessions.get(token);
    if (!account) return send(401, { statusCode: 401, message: "Please log in." });
    // Only here, not in the backend: a test breaks and mends its own account.
    if (url.pathname === "/me/broken") {
      account.broken = req.method === "PUT";
      return send(200, {});
    }
    if (account.broken) return send(500, { statusCode: 500, message: "Internal server error" });
    const profile = () => send(200, { phone: account.phone, name: account.name, email: account.email, memberSince: "2026-12-21T10:00:00.000Z" });
    if (url.pathname === "/me") {
      if (req.method === "GET") return profile();
      const { name, email } = await readJson(req);
      if (email && !/@.+\../.test(email)) return send(400, { statusCode: 400, message: ["email: Enter a valid email address"] });
      Object.assign(account, { name, email });
      return profile();
    }

    const [, id, action] = /^\/me\/addresses(?:\/(\d+)(?:\/(default))?)?$/.exec(url.pathname) ?? [];
    const { addresses } = account;
    const setDefault = (chosen?: Address) => addresses.forEach((a) => (a.isDefault = a === chosen));
    if (!id && req.method === "GET") {
      const items = [...addresses].sort((a, b) => Number(b.isDefault) - Number(a.isDefault) || b.id - a.id);
      return send(200, { items, limit: 3, states: ["Delhi", "Goa", "Karnataka", "Maharashtra"] });
    }
    if (!id && req.method === "POST") {
      const address = { ...(await readJson(req)), id: ++lastAddressId, isDefault: addresses.length === 0 };
      addresses.push(address);
      return send(201, address);
    }
    const address = addresses.find((a) => a.id === Number(id));
    if (!address) return send(404, { statusCode: 404, message: "That address no longer exists." });
    if (action === "default") setDefault(address);
    else if (req.method === "PUT") Object.assign(address, await readJson(req));
    else if (req.method === "DELETE") {
      addresses.splice(addresses.indexOf(address), 1);
      if (address.isDefault) setDefault(addresses.at(-1));
      res.writeHead(204).end();
      return;
    }
    return send(200, address);
  }
  if (req.method === "POST" && url.pathname === "/auth/logout") {
    if (!sessions.delete(token)) return send(401, { statusCode: 401, message: "Please log in." });
    res.writeHead(204).end();
    return;
  }

  if (req.method === "GET" && url.pathname === "/products") {
    const category = url.searchParams.get("category");
    const items = category ? PRODUCTS.filter((p) => p.category === category) : PRODUCTS;
    return send(200, { items } satisfies ApiProductList);
  }
  const product = url.pathname.startsWith("/products/") && PRODUCTS.find((p) => `/products/${p.slug}` === url.pathname);
  if (req.method === "GET" && product) return send(200, product);
  send(404, { statusCode: 404, message: "Not found" });
}).listen(port, () => console.log(`Mock catalogue API on http://localhost:${port}`));
