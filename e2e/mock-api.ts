/**
 * A stand-in for the backend's catalogue API, answering in the same format, for the e2e tests.
 * Run with `node e2e/mock-api.ts` (Node strips the types). Port: MOCK_API_PORT, default 4100.
 *
 * The data covers the cases the shop must handle: a size out of stock (WTF Squad XXL),
 * a product sold out in every size (Power Up), and a priced product (Hey Duck, ₹799).
 */
import { createServer } from "node:http";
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

createServer((req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  const send = (status: number, body: unknown) => {
    res.writeHead(status, { "content-type": "application/json" });
    res.end(JSON.stringify(body));
  };

  if (req.method === "GET" && url.pathname === "/products") {
    const category = url.searchParams.get("category");
    const items = category ? PRODUCTS.filter((p) => p.category === category) : PRODUCTS;
    return send(200, { items } satisfies ApiProductList);
  }
  const product = url.pathname.startsWith("/products/") && PRODUCTS.find((p) => `/products/${p.slug}` === url.pathname);
  if (req.method === "GET" && product) return send(200, product);
  send(404, { statusCode: 404, message: "Not found" });
}).listen(port, () => console.log(`Mock catalogue API on http://localhost:${port}`));
