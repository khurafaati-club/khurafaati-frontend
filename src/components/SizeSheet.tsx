"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { categoryLabel, formatPrice, type Product, type Size } from "@/lib/products";
import { Icon } from "./Icons";
import { ProductImage } from "./ProductImage";
import { SizePicker } from "./SizePicker";

type Props = { product: Product; onPick: (size: Size) => void; onClose: () => void };

/**
 * Phone bottom sheet for choosing a size before adding from a product card.
 * Mount it to open; built on the native <dialog> like QuickView, so focus and Esc come free.
 */
export function SizeSheet({ product: p, onPick, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [size, setSize] = useState<Size | null>(null);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) ref.current.close();
      }}
      aria-label={`Choose a size: ${p.name}`}
      className="mx-0 mt-auto mb-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-3xl border-[2.5px] border-b-0 border-ink bg-paper px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] text-ink transition-transform duration-200 backdrop:bg-ink/55 starting:translate-y-full motion-reduce:transition-none"
    >
      <div aria-hidden="true" className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-sand" />
      <div className="flex items-center gap-3">
        <div className="relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-ink" style={{ background: p.tint }}>
          <ProductImage product={p} sizes="64px" garmentClassName="w-[82%]" />
        </div>
        <div className="flex min-w-0 grow flex-col">
          <span className="truncate font-display text-xl leading-tight font-semibold">{p.name}</span>
          <span className="text-sm text-muted">
            {formatPrice(p.price)} · {p.colorName} {categoryLabel(p.category)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => ref.current?.close()}
          aria-label="Close"
          className="grid size-11 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-paper"
        >
          <Icon name="close" />
        </button>
      </div>
      <div className="mt-5 mb-3 flex items-baseline justify-between">
        <span className="font-extrabold">Pick a size</span>
        <Link href={`/product/${p.slug}#size-guide`} className="text-sm underline">
          Size guide
        </Link>
      </div>
      <SizePicker available={p.inStock} value={size} onChange={setSize} name={`sheet-size-${p.slug}`} />
      <button
        type="button"
        disabled={!size}
        onClick={() => {
          if (!size) return;
          onPick(size);
          ref.current?.close();
        }}
        className="pop mt-4 min-h-[54px] w-full rounded-full border-[2.5px] border-ink bg-sun text-[17px] font-extrabold disabled:opacity-50"
      >
        {size ? `Add to cart · size ${size}` : "Pick a size to add"}
      </button>
    </dialog>
  );
}
