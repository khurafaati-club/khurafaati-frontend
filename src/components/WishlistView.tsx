"use client";

import Link from "next/link";
import { useState } from "react";
import { cart } from "@/lib/cart";
import { categoryLabel, defaultSize, formatPrice, type Product, type Size } from "@/lib/products";
import { useCatalog } from "./CatalogProvider";
import { ui } from "@/lib/ui";
import { useWishlist, wishlist } from "@/lib/wishlist";
import { ProductImage } from "./ProductImage";

export function WishlistView() {
  const { getProduct } = useCatalog();
  const products = useWishlist()
    .map(getProduct)
    .filter((p): p is Product => !!p);

  return (
    <section className={`${ui.page} pt-8 pb-20 lg:pt-12`}>
      <h1 className={`${ui.h1} mb-8`}>
        Wishlist <span className="text-3xl text-muted">({products.length})</span>
      </h1>
      {products.length === 0 ? (
        <div className="flex flex-col items-start gap-5 rounded-[28px] border-[2.5px] border-dashed border-ink bg-paper p-10">
          <p className="font-display text-3xl font-bold">Nothing saved yet. Tap the heart on anything you like.</p>
          <Link href="/shop" className={ui.btnInk}>
            Browse the shop
          </Link>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <WishlistCard key={p.slug} product={p} />
          ))}
        </ul>
      )}
    </section>
  );
}

function WishlistCard({ product: p }: { product: Product }) {
  const [size, setSize] = useState<Size | undefined>(defaultSize(p));

  return (
    <li className="flex flex-col overflow-hidden rounded-[20px] border-[2.5px] border-ink bg-paper sm:rounded-3xl">
      <div className="relative border-b-[2.5px] border-ink" style={{ background: p.tint }}>
        <Link href={`/product/${p.slug}`} className="relative grid aspect-square place-items-center p-2.5 sm:p-6">
          <ProductImage product={p} sizes="(width < 64rem) 50vw, 300px" label={p.name} garmentClassName="w-[85%] sm:w-[72%]" />
        </Link>
        <button
          type="button"
          onClick={() => wishlist.remove(p.slug)}
          aria-label={`Remove ${p.name} from wishlist`}
          className="absolute top-1.5 right-1.5 grid size-10 place-items-center rounded-full border-[2.5px] border-ink bg-paper text-xl font-extrabold sm:top-3 sm:right-3 sm:size-11"
        >
          ×
        </button>
      </div>
      <div className="flex grow flex-col gap-1 px-3 pt-2.5 pb-3 sm:gap-1.5 sm:px-5 sm:pt-4 sm:pb-5">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
          <Link href={`/product/${p.slug}`} className="font-display text-[17px] leading-tight font-semibold hover:underline sm:text-[21px]">
            {p.name}
          </Link>
          <span className="shrink-0 text-[15px] font-extrabold sm:text-base">{formatPrice(p.price)}</span>
        </div>
        <span className="text-xs text-muted sm:text-sm">
          {categoryLabel(p.category)} · {p.colorName}
        </span>
        <div className="mt-auto flex flex-col gap-2 pt-2 sm:flex-row">
          <label>
            <span className="sr-only">Size for {p.name}</span>
            <select
              value={size ?? ""}
              disabled={!size}
              onChange={(e) => setSize(e.target.value as Size)}
              className="min-h-10 w-full rounded-xl border-[2.5px] border-ink bg-white px-1.5 text-sm font-bold sm:min-h-12 sm:w-auto sm:px-2"
            >
              {p.inStock.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <button
            type="button"
            disabled={!size}
            onClick={() => {
              if (!size) return;
              cart.add(p.slug, size);
              wishlist.remove(p.slug);
            }}
            className="pop min-h-10 flex-1 rounded-full border-[2.5px] border-ink bg-sun px-3 text-sm font-extrabold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-12 sm:text-base"
          >
            {size ? "Move to cart" : "Sold out"}
          </button>
        </div>
      </div>
    </li>
  );
}
