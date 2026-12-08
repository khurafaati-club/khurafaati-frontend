"use client";

import Link from "next/link";
import { cart, useCart } from "@/lib/cart";
import { categoryLabel, formatPrice, getProduct } from "@/lib/products";
import { Icon } from "./Icons";
import { ProductImage } from "./ProductImage";

export function CartView() {
  const lines = useCart()
    .map((l) => ({ ...l, product: getProduct(l.slug) }))
    .filter((l) => l.product);
  const count = lines.reduce((n, l) => n + l.qty, 0);
  const allPriced = lines.every((l) => l.product!.price != null);
  const subtotal = lines.reduce((sum, l) => sum + (l.product!.price ?? 0) * l.qty, 0);

  return (
    <section className="mx-auto max-w-[1344px] px-4 pt-8 pb-20 sm:px-8 lg:pt-12">
      <h1 className="mb-8 font-display text-5xl font-bold tracking-tight">Your cart</h1>

      {lines.length === 0 ? (
        <div className="flex flex-col items-start gap-5 rounded-[28px] border-[2.5px] border-dashed border-ink bg-paper p-10">
          <p className="font-display text-3xl font-bold">Your cart is empty. Suspiciously sensible.</p>
          <Link href="/shop" className="pop rounded-full border-[2.5px] border-ink bg-ink px-7 py-4 font-extrabold text-cream">
            Add some nonsense
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
          <ul className="flex flex-col gap-5">
            {lines.map(({ product: p, size, qty }) => (
              <li
                key={`${p!.slug}-${size}`}
                className="grid grid-cols-[96px_1fr] gap-4 rounded-3xl border-[2.5px] border-ink bg-paper p-4 sm:grid-cols-[120px_1fr_auto] sm:items-center sm:gap-6"
              >
                <Link href={`/product/${p!.slug}`} className="relative grid aspect-square place-items-center overflow-hidden rounded-2xl border-2 border-ink" style={{ background: p!.tint }}>
                  <ProductImage product={p!} sizes="120px" garmentClassName="w-[80%]" />
                </Link>
                <div className="flex flex-col gap-1">
                  <Link href={`/product/${p!.slug}`} className="font-display text-xl font-semibold hover:underline">
                    {p!.name}
                  </Link>
                  <span className="text-sm text-muted">
                    {categoryLabel(p!.category)} · {p!.colorName} · Size {size}
                  </span>
                  <span className="font-extrabold">{formatPrice(p!.price)}</span>
                </div>
                <div className="col-span-2 flex items-center justify-between gap-4 sm:col-span-1 sm:flex-col sm:items-end">
                  <div className="flex items-center rounded-full border-[2.5px] border-ink">
                    <button type="button" aria-label={`Decrease ${p!.name} quantity`} onClick={() => cart.setQty(p!.slug, size, qty - 1)} className="grid size-11 place-items-center">
                      <Icon name="minus" size={18} />
                    </button>
                    <span className="min-w-7 text-center font-extrabold">{qty}</span>
                    <button type="button" aria-label={`Increase ${p!.name} quantity`} onClick={() => cart.setQty(p!.slug, size, qty + 1)} className="grid size-11 place-items-center">
                      <Icon name="plus" size={18} />
                    </button>
                  </div>
                  <button type="button" onClick={() => cart.remove(p!.slug, size)} className="min-h-11 text-sm font-bold underline">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className="sticky top-6 flex flex-col gap-4 rounded-[28px] border-[2.5px] border-ink bg-paper p-7">
            <h2 className="font-display text-2xl font-bold">Order summary</h2>
            <div className="flex justify-between">
              <span>Items</span>
              <span className="font-bold">{count}</span>
            </div>
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-bold">{allPriced ? formatPrice(subtotal) : "Price TBA"}</span>
            </div>
            <div className="flex justify-between text-muted">
              <span>Shipping</span>
              <span>Calculated at checkout</span>
            </div>
            {/* TODO: connect checkout (Shopify Storefront API or Razorpay) */}
            <button
              type="button"
              disabled
              className="mt-2 min-h-[54px] cursor-not-allowed rounded-full border-[2.5px] border-ink bg-sun text-lg font-extrabold opacity-60"
            >
              Checkout — coming soon
            </button>
            <Link href="/shop" className="text-center font-bold underline">
              Keep shopping
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}
