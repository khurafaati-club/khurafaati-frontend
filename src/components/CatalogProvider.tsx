"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Product } from "@/lib/products";

type Catalog = {
  products: Product[];
  getProduct: (slug: string) => Product | undefined;
  /** Each colour on sale once, for the colour filter */
  colours: { name: string; hex: string }[];
};

const CatalogContext = createContext<Catalog | null>(null);

/** Hands the catalogue, loaded once on the server by the root layout, to client components. */
export function CatalogProvider({ products, children }: { products: Product[]; children: ReactNode }) {
  const catalog = useMemo<Catalog>(() => {
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    return {
      products,
      getProduct: (slug) => bySlug.get(slug),
      colours: Array.from(new Map(products.map((p) => [p.colorName, p.color])), ([name, hex]) => ({ name, hex })),
    };
  }, [products]);
  return <CatalogContext value={catalog}>{children}</CatalogContext>;
}

export function useCatalog() {
  const catalog = useContext(CatalogContext);
  if (!catalog) throw new Error("useCatalog() needs a <CatalogProvider> above it");
  return catalog;
}
