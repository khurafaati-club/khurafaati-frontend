"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { categoryLabel, formatPrice } from "@/lib/products";
import { useCatalog } from "./CatalogProvider";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";
import { Icon } from "./Icons";
import { ProductImage } from "./ProductImage";

type Pay = "upi" | "card" | "netbanking" | "cod";
type Speed = "standard" | "express";

const PAY: { id: Pay; title: string; note: string }[] = [
  { id: "upi", title: "UPI", note: "GPay, PhonePe, Paytm, BHIM or any UPI app" },
  { id: "card", title: "Debit / credit card", note: "Visa, Mastercard, RuPay" },
  { id: "netbanking", title: "Netbanking & wallets", note: "All major banks and wallets" },
  { id: "cod", title: "Cash on delivery", note: `${site.policy.codFee} handling fee · we confirm on WhatsApp before shipping` },
];

const SPEEDS: { id: Speed; title: string; note: string; price: string }[] = [
  { id: "standard", title: "Standard", note: `${site.policy.metroDays} days in metros, ${site.policy.restDays} elsewhere`, price: `Free above ${site.policy.freeShippingAbove}` },
  { id: "express", title: "Express", note: "[1–2] days in metros", price: site.policy.expressFee },
];

const tile = (on: boolean) => `rounded-2xl border-[2.5px] border-ink px-4 py-3.5 ${on ? "bg-[#FFF6DA]" : "bg-paper"}`;
const option = (on: boolean) => `flex cursor-pointer items-center gap-3 ${tile(on)}`;

export function CheckoutView() {
  const { getProduct } = useCatalog();
  const lines = useCart()
    .map((l) => ({ ...l, product: getProduct(l.slug) }))
    .filter((l) => l.product);
  const [pay, setPay] = useState<Pay>("upi");
  const [speed, setSpeed] = useState<Speed>("standard");

  if (!lines.length) {
    return (
      <section className={`${ui.page} py-16`}>
        <h1 className={ui.h1}>Checkout</h1>
        <div className="mt-8 flex flex-col items-start gap-5 rounded-[28px] border-[2.5px] border-dashed border-ink bg-paper p-10">
          <p className="font-display text-3xl font-bold">Your cart is empty, so there&apos;s nothing to check out yet.</p>
          <Link href="/shop" className={ui.btnInk}>
            Add some nonsense
          </Link>
        </div>
      </section>
    );
  }

  const count = lines.reduce((n, l) => n + l.qty, 0);
  const allPriced = lines.every((l) => l.product!.price != null);
  const subtotal = lines.reduce((sum, l) => sum + (l.product!.price ?? 0) * l.qty, 0);

  return (
    <section className={`${ui.page} pt-8 pb-20 lg:pt-12`}>
      <Link href="/cart" className="font-extrabold underline">
        ← Back to cart
      </Link>
      <h1 className={`${ui.h1} mt-3 mb-8`}>Checkout</h1>

      <form onSubmit={(e) => e.preventDefault()} className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_400px]">
        <div className="flex min-w-0 flex-col gap-6">
          <fieldset className={`${ui.card} p-6 sm:p-7`}>
            <legend className="sr-only">Contact</legend>
            <h2 className="mb-4 font-display text-2xl font-bold">1 · Contact</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={ui.label}>
                Mobile number
                <span className="flex items-center gap-2">
                  <span className="font-extrabold">+91</span>
                  <input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" required pattern="[6-9][0-9]{9}" maxLength={10} className={ui.input} />
                </span>
              </label>
              <label className={ui.label}>
                Email for order updates (optional)
                <input name="email" type="email" autoComplete="email" placeholder="you@example.com" className={ui.input} />
              </label>
            </div>
          </fieldset>

          <fieldset className={`${ui.card} p-6 sm:p-7`}>
            <legend className="sr-only">Delivery address</legend>
            <h2 className="mb-4 font-display text-2xl font-bold">2 · Delivery address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className={`${ui.label} sm:col-span-2`}>
                Full name
                <input name="name" autoComplete="name" required className={ui.input} />
              </label>
              <label className={`${ui.label} sm:col-span-2`}>
                Flat / house no. and building
                <input name="address1" autoComplete="address-line1" required className={ui.input} />
              </label>
              <label className={`${ui.label} sm:col-span-2`}>
                Street, area or landmark
                <input name="address2" autoComplete="address-line2" className={ui.input} />
              </label>
              <label className={ui.label}>
                PIN code
                <input name="pin" inputMode="numeric" autoComplete="postal-code" required pattern="[1-9][0-9]{5}" maxLength={6} className={ui.input} />
              </label>
              <label className={ui.label}>
                City
                <input name="city" autoComplete="address-level2" required className={ui.input} />
              </label>
              <label className={`${ui.label} sm:col-span-2`}>
                State
                <input name="state" autoComplete="address-level1" required className={ui.input} />
              </label>
            </div>

            <h3 className="mt-6 mb-3 font-extrabold">Delivery speed</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {SPEEDS.map((s) => (
                <label key={s.id} className={option(speed === s.id)}>
                  <input type="radio" name="speed" checked={speed === s.id} onChange={() => setSpeed(s.id)} className="size-5 accent-ink" />
                  <span className="flex-1">
                    <strong>{s.title}</strong>
                    <span className="block text-sm text-muted">{s.note}</span>
                  </span>
                  <strong className="text-sm">{s.price}</strong>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className={`${ui.card} p-6 sm:p-7`}>
            <legend className="sr-only">Payment</legend>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold">3 · Payment</h2>
              <span className="-rotate-2 rounded-full border-2 border-ink bg-sun px-3 py-1 text-sm font-extrabold">
                Extra {site.policy.prepaidDiscount} off on prepaid orders
              </span>
            </div>
            <div className="flex flex-col gap-3">
              {PAY.map((p) => (
                <div key={p.id} className={tile(pay === p.id)}>
                  <label className="flex cursor-pointer items-center gap-3">
                    <input type="radio" name="pay" checked={pay === p.id} onChange={() => setPay(p.id)} className="size-5 accent-ink" />
                    <span className="flex-1">
                      <strong>{p.title}</strong>
                      <span className="block text-sm text-muted">{p.note}</span>
                    </span>
                  </label>
                  {p.id === "upi" && pay === "upi" ? (
                    <label className={`${ui.label} mt-3 sm:ml-8 sm:max-w-sm`}>
                      UPI ID
                      <input name="upi" placeholder="yourname@bank" autoComplete="off" className={ui.input} />
                    </label>
                  ) : null}
                </div>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className={`${ui.card} p-6 shadow-[8px_8px_0_#1F2233] lg:sticky lg:top-6`}>
          <h2 className="mb-4 font-display text-2xl font-bold">
            Order summary <span className="font-body text-base font-bold text-muted">({count} {count === 1 ? "item" : "items"})</span>
          </h2>
          <ul className="flex flex-col gap-3.5">
            {lines.map(({ product: p, size, qty }) => (
              <li key={`${p!.slug}-${size}`} className="flex items-center gap-3.5">
                <span className="relative grid aspect-[4/5] w-16 shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-ink" style={{ background: p!.tint }}>
                  <ProductImage product={p!} sizes="64px" garmentClassName="w-[85%]" />
                </span>
                <span className="min-w-0 flex-1">
                  <strong className="block font-display text-lg leading-tight font-semibold">{p!.name}</strong>
                  <span className="text-sm text-muted">
                    {categoryLabel(p!.category)} · {size} · Qty {qty}
                  </span>
                </span>
                <strong>{p!.price == null ? "TBA" : formatPrice(p!.price * qty)}</strong>
              </li>
            ))}
          </ul>

          <div className="my-5 flex gap-2">
            <label className="flex-1">
              <span className="sr-only">Coupon code</span>
              <input name="coupon" placeholder="Coupon code" className={ui.input} />
            </label>
            <button type="button" className="min-h-12 rounded-2xl border-[2.5px] border-ink bg-ink px-5 font-extrabold text-cream">
              Apply
            </button>
          </div>

          <dl className="grid grid-cols-[1fr_auto] gap-y-2 text-[15px]">
            <dt>Subtotal</dt>
            <dd className="text-right font-bold">{allPriced ? formatPrice(subtotal) : "Price TBA"}</dd>
            {pay === "cod" ? (
              <>
                <dt>COD handling fee</dt>
                <dd className="text-right font-bold">{site.policy.codFee}</dd>
              </>
            ) : (
              <>
                <dt>Prepaid discount</dt>
                <dd className="text-right font-bold text-[#2E5E2C]">−{site.policy.prepaidDiscount}</dd>
              </>
            )}
            <dt>Shipping</dt>
            <dd className="text-right font-bold">{speed === "express" ? site.policy.expressFee : `Free above ${site.policy.freeShippingAbove}`}</dd>
          </dl>
          <div className="mt-4 flex items-baseline justify-between border-t-2 border-dashed border-ink pt-4">
            <span>
              <strong className="text-lg">Total</strong>
              <span className="block text-[13px] text-muted">Incl. of all taxes</span>
            </span>
            <strong className="font-display text-3xl">{allPriced ? formatPrice(subtotal) : "Price TBA"}</strong>
          </div>

          {/* TODO: create the order and open the payment window (Razorpay or Shopify) once a backend exists. */}
          <button type="submit" disabled className="mt-5 min-h-14 w-full cursor-not-allowed rounded-full border-[2.5px] border-ink bg-sun text-lg font-extrabold opacity-60">
            {pay === "cod" ? "Place order" : "Pay securely"}
          </button>
          <p className="mt-3 text-center text-sm font-bold">
            Checkout goes live once {site.policy.paymentPartner} is connected. Your cart is saved.
          </p>
          <p className="mt-2 text-center text-[13px] text-muted">
            By placing an order you agree to our{" "}
            <Link href="/policies/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/policies/privacy" className="underline">
              Privacy policy
            </Link>
            .
          </p>
          <ul className="mt-4 flex flex-col gap-2 border-t-2 border-sand pt-4 text-sm font-bold">
            <li className="flex items-center gap-2">
              <Icon name="lock" size={18} /> Secure payments by {site.policy.paymentPartner}
            </li>
            <li className="flex items-center gap-2">
              <Icon name="truck" size={18} /> Ships within {site.policy.dispatchHours} hours
            </li>
            <li className="flex items-center gap-2">
              <Icon name="swap" size={18} /> {site.policy.exchangeDays}-day free size exchange
            </li>
          </ul>
        </aside>
      </form>
    </section>
  );
}
