"use client";

import Link from "next/link";
import { useState } from "react";
import { cart } from "@/lib/cart";
import { categoryLabel, defaultSize, formatPrice, type Product, type Size } from "@/lib/products";
import { useWishlist, wishlist } from "@/lib/wishlist";
import { Icon } from "./Icons";
import { ProductImage } from "./ProductImage";
import { SizeSheet } from "./SizeSheet";

/** Below Tailwind's `sm` breakpoint: phones pick a size in a sheet instead of getting the default. */
const PHONE = "(width < 40rem)";

type Props = {
  product: Product;
  onQuickView?: (p: Product) => void;
};

export function ProductCard({ product: p, onQuickView }: Props) {
  const [added, setAdded] = useState<Size | null>(null);
  const saved = useWishlist().includes(p.slug);
  const [picking, setPicking] = useState(false);
  const firstSize = defaultSize(p);

  function add(size: Size) {
    cart.add(p.slug, size);
    setAdded(size);
    window.setTimeout(() => setAdded(null), 1600);
  }

  return (
    <article className="group lift flex flex-col overflow-hidden rounded-[20px] border-[2.5px] border-ink bg-paper sm:rounded-3xl">
      <div className="relative border-b-[2.5px] border-ink" style={{ background: p.tint }}>
        <Link href={`/product/${p.slug}`} className="relative grid aspect-square place-items-center p-2.5 sm:p-6">
          <ProductImage
            product={p}
            sizes="(width < 80rem) 50vw, 340px"
            label={`${p.name}, ${p.colorName} ${categoryLabel(p.category)}`}
            garmentClassName="w-[88%] sm:w-[72%]"
          />
        </Link>
        <span className="pointer-events-none absolute top-2 left-2 rounded-full border-2 border-ink bg-cream px-2 py-0.5 text-[11px] font-extrabold sm:top-3.5 sm:left-3.5 sm:px-2.5 sm:py-1 sm:text-xs">
          {p.isNew ? "New · " : ""}
          {categoryLabel(p.category)}
        </span>
        <button
          type="button"
          onClick={() => wishlist.toggle(p.slug)}
          aria-pressed={saved}
          aria-label={`Save ${p.name} to wishlist`}
          className={`absolute top-1.5 right-1.5 grid size-10 place-items-center rounded-full border-[2.5px] border-ink sm:top-3 sm:right-3 sm:size-11 ${saved ? "bg-orange" : "bg-paper"}`}
        >
          <Icon name="heart" size={18} fill={saved ? "currentColor" : "none"} />
        </button>
        {onQuickView ? (
          <button
            type="button"
            onClick={() => onQuickView(p)}
            className="absolute inset-x-3.5 bottom-3.5 hidden min-h-11 rounded-full border-[2.5px] border-ink bg-paper font-extrabold opacity-100 transition sm:block lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:focus-visible:translate-y-0 lg:focus-visible:opacity-100"
          >
            Quick view
          </button>
        ) : null}
      </div>
      <div className="flex grow flex-col gap-1 px-3 pt-2.5 pb-3 sm:gap-1.5 sm:px-5 sm:pt-4 sm:pb-5">
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
          <h3 className="font-display text-[17px] leading-tight font-semibold sm:text-[21px]">
            <Link href={`/product/${p.slug}`} className="hover:underline">
              {p.name}
            </Link>
          </h3>
          <span className="shrink-0 text-[15px] font-extrabold sm:text-base">{formatPrice(p.price)}</span>
        </div>
        <span className="text-xs text-muted sm:text-sm">
          {p.colorName} · {p.sizes[0]}–{p.sizes[p.sizes.length - 1]}
        </span>
        <button
          type="button"
          disabled={!firstSize}
          onClick={() => {
            if (!firstSize) return;
            if (window.matchMedia(PHONE).matches) setPicking(true);
            else add(firstSize);
          }}
          className="pop mt-auto min-h-10 rounded-full border-[2.5px] border-ink bg-sun text-sm font-extrabold disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-12 sm:text-base"
        >
          <span aria-live="polite">{added ? `Added · size ${added} ✓` : firstSize ? "Add to cart" : "Sold out"}</span>
        </button>
      </div>
      {picking ? <SizeSheet product={p} onPick={add} onClose={() => setPicking(false)} /> : null}
    </article>
  );
}
