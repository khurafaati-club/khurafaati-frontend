"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cart } from "@/lib/cart";
import { categoryLabel, defaultSize, formatPrice, type Product, type Size } from "@/lib/products";
import { Icon } from "./Icons";
import { ProductImage } from "./ProductImage";
import { SizePicker } from "./SizePicker";

type Props = { product: Product | null; onClose: () => void };

/** Quick-view popup built on the native <dialog> element (focus + Esc handled by the browser). */
export function QuickView({ product, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (product && !d.open) d.showModal();
    if (!product && d.open) d.close();
  }, [product]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-label={product ? `Quick view: ${product.name}` : "Quick view"}
      className="m-auto w-[min(920px,calc(100vw-24px))] max-h-[calc(100dvh-24px)] overflow-auto rounded-3xl border-[2.5px] border-ink bg-paper text-ink shadow-[8px_8px_0_#1F2233] backdrop:bg-ink/55"
    >
      {product ? <Body key={product.slug} product={product} onDone={onClose} /> : null}
    </dialog>
  );
}

function Body({ product: p, onDone }: { product: Product; onDone: () => void }) {
  const [size, setSize] = useState<Size | null>(defaultSize(p) ?? null);

  return (
    <div className="relative grid md:grid-cols-2">
      <div className="relative grid min-h-[300px] place-items-center p-10 md:min-h-[460px]" style={{ background: p.tint }}>
        <ProductImage product={p} sizes="(width < 48rem) 100vw, 460px" label={p.name} garmentClassName="w-full max-w-[320px]" />
      </div>
      <div className="flex flex-col gap-4 p-7 md:p-10">
        <span className="text-sm font-extrabold text-muted">
          {categoryLabel(p.category)} · {p.colorName}
        </span>
        <h2 className="font-display text-4xl leading-tight font-bold">{p.name}</h2>
        <span className="text-[22px] font-extrabold">{formatPrice(p.price)}</span>
        <p className="leading-relaxed text-muted">{p.description}</p>
        <div className="flex items-baseline justify-between">
          <span className="font-extrabold">Size</span>
          <Link href={`/product/${p.slug}#size-guide`} className="text-sm underline">
            Size guide
          </Link>
        </div>
        <SizePicker available={p.inStock} value={size} onChange={setSize} name={`qv-size-${p.slug}`} />
        <button
          type="button"
          disabled={!size}
          onClick={() => {
            if (!size) return;
            cart.add(p.slug, size);
            onDone();
          }}
          className="pop mt-2 min-h-[54px] rounded-full border-[2.5px] border-ink bg-sun text-[17px] font-extrabold disabled:opacity-50"
        >
          {p.inStock.length === 0 ? "Sold out" : `Add to cart${size ? ` · size ${size}` : ""}`}
        </button>
        <Link href={`/product/${p.slug}`} className="text-center font-extrabold underline">
          See full details
        </Link>
      </div>
      <button
        type="button"
        onClick={onDone}
        aria-label="Close quick view"
        className="absolute top-3 right-3 grid size-11 place-items-center rounded-full border-[2.5px] border-ink bg-paper"
      >
        <Icon name="close" />
      </button>
    </div>
  );
}
