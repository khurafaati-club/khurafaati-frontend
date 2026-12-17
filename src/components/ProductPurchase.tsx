"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cart } from "@/lib/cart";
import { formatPrice, type Product, type Size } from "@/lib/products";
import { Icon } from "./Icons";
import { SizePicker } from "./SizePicker";

export function ProductPurchase({ product: p }: { product: Product }) {
  const [size, setSize] = useState<Size | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [needSize, setNeedSize] = useState(false);
  const [barShown, setBarShown] = useState(false);
  const sizesRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  // The phone buy bar shows whenever the inline add-to-cart row is off screen.
  useEffect(() => {
    const el = actionsRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setBarShown(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const soldOut = p.inStock.length === 0;

  function add() {
    if (!size) {
      setNeedSize(true);
      return;
    }
    cart.add(p.slug, size, qty);
    setAdded(true);
  }

  function addFromBar() {
    if (size) {
      add();
      return;
    }
    setNeedSize(true);
    sizesRef.current?.scrollIntoView({ block: "center" });
    sizesRef.current?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus({ preventScroll: true });
  }

  return (
    <div className="flex flex-col gap-5">
      <div ref={sizesRef} className="flex flex-col gap-3">
        <span className="font-extrabold">Pick a size</span>
        <SizePicker
          available={p.inStock}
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
      <div ref={actionsRef} className="flex flex-wrap items-stretch gap-3">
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
          disabled={soldOut}
          className="pop min-h-[54px] flex-1 rounded-full border-[2.5px] border-ink bg-sun px-8 text-lg font-extrabold disabled:cursor-not-allowed disabled:opacity-50"
        >
          {soldOut ? "Sold out" : `Add to cart${size ? ` · size ${size}` : ""}`}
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

      {/* Phone buy bar, pinned to the bottom; globals.css pads the page so it never covers the footer */}
      <div
        id="buy-bar"
        inert={!barShown}
        className={`fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t-[2.5px] border-ink bg-paper px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-200 motion-reduce:transition-none sm:hidden ${barShown ? "" : "translate-y-full"}`}
      >
        <div className="flex min-w-0 grow flex-col">
          <span className="truncate font-display text-lg leading-tight font-semibold">{p.name}</span>
          <span className="text-sm text-muted">
            {added ? `Added · size ${size} ✓` : `${formatPrice(p.price)} · ${size ? `Size ${size}` : "Pick a size"}`}
          </span>
        </div>
        {added ? (
          <Link href="/cart" className="pop grid min-h-12 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-ink px-5 font-extrabold text-cream">
            View cart →
          </Link>
        ) : (
          <button
            type="button"
            onClick={addFromBar}
            disabled={soldOut}
            className="pop min-h-12 shrink-0 rounded-full border-[2.5px] border-ink bg-sun px-5 font-extrabold disabled:opacity-50"
          >
            {soldOut ? "Sold out" : size ? "Add to cart" : "Choose size"}
          </button>
        )}
      </div>
    </div>
  );
}
