"use client";

import Link from "next/link";
import { useState } from "react";
import { type Size } from "@/lib/products";
import { useCatalog } from "./CatalogProvider";
import type { SampleOrder } from "@/lib/sample-orders";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";
import { OrderItem } from "./OrderParts";
import { SizePicker } from "./SizePicker";

const REASONS = ["Too small", "Too big", "Didn't like the fit", "Damaged or wrong item", "Something else"];

export function ReturnRequestForm({ order }: { order: SampleOrder }) {
  const item = order.items[0];
  const product = useCatalog().getProduct(item.slug);
  const [kind, setKind] = useState<"exchange" | "return">("exchange");
  const [size, setSize] = useState<Size | null>(null);
  const [sent, setSent] = useState(false);
  if (!product) return null;

  const tile = (on: boolean) => `flex cursor-pointer items-center gap-3 rounded-2xl border-[2.5px] border-ink px-4 py-3 ${on ? "bg-[#FFF6DA]" : "bg-paper"}`;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        // TODO: create the pickup request with your courier (e.g. Shiprocket) once orders are connected.
        setSent(true);
      }}
      className="flex flex-col gap-5"
    >
      <div className={`${ui.card} p-4`}>
        <OrderItem {...item} thumb={64} />
        <p className="mt-2 text-sm text-muted">Exchange open till {order.exchangeUntil}</p>
      </div>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2 font-extrabold">What would you like?</legend>
        <label className={tile(kind === "exchange")}>
          <input type="radio" name="kind" checked={kind === "exchange"} onChange={() => setKind("exchange")} className="size-5 accent-ink" />
          <span>
            <strong>Exchange for another size</strong>
            <span className="block text-sm text-muted">Free · the new size ships when we pick this one up</span>
          </span>
        </label>
        <label className={tile(kind === "return")}>
          <input type="radio" name="kind" checked={kind === "return"} onChange={() => setKind("return")} className="size-5 accent-ink" />
          <span>
            <strong>Return for a refund</strong>
            <span className="block text-sm text-muted">To your UPI or bank in {site.policy.refundDays} working days</span>
          </span>
        </label>
      </fieldset>

      {kind === "exchange" ? (
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between">
            <span className="font-extrabold">Pick your new size</span>
            <Link href="/size-guide" className="text-sm font-bold underline">
              Size guide
            </Link>
          </div>
          <SizePicker available={product.inStock.filter((s) => s !== item.size)} value={size} onChange={setSize} name="new-size" />
        </div>
      ) : null}

      <label className={ui.label}>
        Reason
        <select name="reason" className={ui.input}>
          {REASONS.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
      </label>

      <p className="flex flex-wrap justify-between gap-2 rounded-2xl border-2 border-dashed border-ink px-4 py-3 text-[15px]">
        <span>
          <strong>Free pickup</strong> from {order.address[1]}, {order.address[2]}
        </span>
      </p>

      <button type="submit" disabled={kind === "exchange" && !size} className={`${ui.btnSun} min-h-14 text-lg disabled:cursor-not-allowed disabled:opacity-50`}>
        Request pickup
      </button>
      <p className="text-center text-sm text-muted">Keep the tags on. We check items at pickup.</p>
      {sent ? (
        <p role="status" className="rounded-2xl border-2 border-ink bg-peach px-4 py-3 font-bold">
          Requests can&apos;t be sent yet. Until orders are connected, WhatsApp us at {site.contact.whatsapp} and we&apos;ll sort it out.
        </p>
      ) : null}
    </form>
  );
}
