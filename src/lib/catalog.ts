import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { BUILTIN_PRODUCTS } from "./builtin-catalog";
import type { ApiProduct, ApiProductList } from "./catalog-api-types";
import type { Product } from "./products";

/**
 * Every product on sale, in display order, from the backend's catalogue API.
 *
 * Cached for a minute and refreshed in the background, so pages stay fast and the API
 * sees about one request a minute, not one per visitor. Stock is checked again at checkout.
 * If the API fails, the last good list keeps being served; at build time the build fails
 * rather than publish a shop without products.
 *
 * Until CATALOG_API_URL is set (the backend isn't deployed yet), the built-in list is used.
 */
export async function getCatalog(): Promise<Product[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("catalog");

  const base = process.env.CATALOG_API_URL;
  if (!base) return BUILTIN_PRODUCTS;

  const res = await fetch(`${base.replace(/\/$/, "")}/products`);
  if (!res.ok) throw new Error(`Catalogue API answered ${res.status} for GET /products`);
  const body = (await res.json()) as ApiProductList;
  return body.items.map(fromApi);
}

export async function getProduct(slug: string) {
  return (await getCatalog()).find((p) => p.slug === slug);
}

function fromApi(p: ApiProduct): Product {
  return {
    slug: p.slug,
    name: p.name,
    category: p.category,
    color: p.colorHex,
    colorName: p.colorName,
    image: p.image ?? undefined,
    tint: p.tint,
    sizes: p.sizes.map((s) => s.size),
    inStock: p.sizes.filter((s) => s.inStock).map((s) => s.size),
    price: p.pricePaise == null ? null : p.pricePaise / 100,
    description: p.description,
    isNew: p.isNew,
  };
}
