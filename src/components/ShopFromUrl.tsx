"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { isCategory } from "@/lib/products";
import { ProductBrowser, type CatFilter } from "./ProductBrowser";

/** Reads ?category= and ?q= from the address bar. Must sit inside <Suspense>. */
export function ShopFromUrl() {
  const params = useSearchParams();
  const router = useRouter();
  const raw = params.get("category");
  const category: CatFilter = isCategory(raw) ? raw : "all";
  const q = params.get("q") ?? "";

  function changeCategory(next: CatFilter) {
    const sp = new URLSearchParams(params.toString());
    if (next === "all") sp.delete("category");
    else sp.set("category", next);
    const qs = sp.toString();
    router.replace(qs ? `/shop?${qs}` : "/shop", { scroll: false });
  }

  return (
    <ProductBrowser
      key={q}
      title={q ? "Search" : "Shop all"}
      category={category}
      onCategoryChange={changeCategory}
      initialQuery={q}
      breadcrumb
    />
  );
}
