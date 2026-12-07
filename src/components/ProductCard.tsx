"use client";

import Link from "next/link";
import { useState } from "react";
import { cart } from "@/lib/cart";
import { categoryLabel, formatPrice, type Product } from "@/lib/products";
import { Garment } from "./Garment";
import { Icon } from "./Icons";

type Props = {
  product: Product;
  onQuickView?: (p: Product) => void;
};

export function ProductCard({ product: p, onQuickView }: Props) {
  const [added, setAdded] = useState(false);
  const [saved, setSaved] = useState(false);
  const defaultSize = p.sizes.includes("M") ? "M" : p.sizes[0];

  function add() {
    cart.add(p.slug, defaultSize);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <article className="group lift flex flex-col overflow-hidden rounded-3xl border-[2.5px] border-ink bg-paper">
      <div className="relative border-b-[2.5px] border-ink" style={{ background: p.tint }}>
        <Link href={`/product/${p.slug}`} className="grid aspect-square place-items-center p-6">
          <Garment kind={p.category} color={p.color} ink={p.ink} word={p.word} label={`${p.name}, ${p.colorName} ${categoryLabel(p.category)}`} className="w-[72%]" />
        </Link>
        <span className="pointer-events-none absolute top-3.5 left-3.5 rounded-full border-2 border-ink bg-cream px-2.5 py-1 text-xs font-extrabold">
          {p.isNew ? "New · " : ""}
          {categoryLabel(p.category)}
        </span>
        <button
          type="button"
          onClick={() => setSaved((s) => !s)}
          aria-pressed={saved}
          aria-label={`Save ${p.name} to wishlist`}
          className={`absolute top-3 right-3 grid size-11 place-items-center rounded-full border-[2.5px] border-ink ${saved ? "bg-orange" : "bg-paper"}`}
        >
          <Icon name="heart" size={18} fill={saved ? "currentColor" : "none"} />
        </button>
        {onQuickView ? (
          <button
            type="button"
            onClick={() => onQuickView(p)}
            className="absolute inset-x-3.5 bottom-3.5 min-h-11 rounded-full border-[2.5px] border-ink bg-paper font-extrabold opacity-100 transition lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:focus-visible:translate-y-0 lg:focus-visible:opacity-100"
          >
            Quick view
          </button>
        ) : null}
      </div>
      <div className="flex grow flex-col gap-1.5 px-5 pt-4 pb-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-[21px] leading-tight font-semibold">
            <Link href={`/product/${p.slug}`} className="hover:underline">
              {p.name}
            </Link>
          </h3>
          <span className="shrink-0 font-extrabold">{formatPrice(p.price)}</span>
        </div>
        <span className="text-sm text-muted">
          {p.colorName} · {p.sizes[0]}–{p.sizes[p.sizes.length - 1]}
        </span>
        <button
          type="button"
          onClick={add}
          className="pop mt-auto min-h-12 rounded-full border-[2.5px] border-ink bg-sun font-extrabold"
        >
          <span aria-live="polite">{added ? `Added · size ${defaultSize} ✓` : "Add to cart"}</span>
        </button>
      </div>
    </article>
  );
}
