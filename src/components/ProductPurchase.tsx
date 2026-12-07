"use client";

import Link from "next/link";
import { useState } from "react";
import { cart } from "@/lib/cart";
import type { Product, Size } from "@/lib/products";
import { Icon } from "./Icons";
import { SizePicker } from "./SizePicker";

export function ProductPurchase({ product: p }: { product: Product }) {
  const [size, setSize] = useState<Size | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [needSize, setNeedSize] = useState(false);

  function add() {
    if (!size) {
      setNeedSize(true);
      return;
    }
    cart.add(p.slug, size, qty);
    setAdded(true);
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-3">
        <span className="font-extrabold">Pick a size</span>
        <SizePicker
          available={p.sizes}
          value={size}
          onChange={(s) => {
            setSize(s);
            setNeedSize(false);
            setAdded(false);
          }}
          name={`size-${p.slug}`}
        />
        {needSize ? (
          <p role="alert" className="font-bold text-[#B3261E]">
            Choose a size first.
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap items-stretch gap-3">
        <div className="flex items-center rounded-full border-[2.5px] border-ink bg-paper">
          <button type="button" aria-label="Decrease quantity" onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-12 place-items-center">
            <Icon name="minus" />
          </button>
          <span className="min-w-8 text-center font-extrabold" aria-live="polite">
            <span className="sr-only">Quantity </span>
            {qty}
          </span>
          <button type="button" aria-label="Increase quantity" onClick={() => setQty((q) => Math.min(10, q + 1))} className="grid size-12 place-items-center">
            <Icon name="plus" />
          </button>
        </div>
        <button
          type="button"
          onClick={add}
          className="pop min-h-[54px] flex-1 rounded-full border-[2.5px] border-ink bg-sun px-8 text-lg font-extrabold"
        >
          Add to cart{size ? ` · size ${size}` : ""}
        </button>
      </div>
      {added ? (
        <p role="status" className="flex flex-wrap items-center gap-3 rounded-3xl border-[2.5px] border-ink bg-mint px-5 py-3 font-bold">
          Added to your cart.
          <Link href="/cart" className="underline">
            View cart →
          </Link>
        </p>
      ) : null}
    </div>
  );
}
