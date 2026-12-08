"use client";

import Link from "next/link";
import { useState } from "react";
import { getSampleOrder, type SampleOrder } from "@/lib/sample-orders";
import { ui } from "@/lib/ui";
import { OrderTimeline, StatusPill } from "./OrderParts";

/** Guest order tracking by order ID + phone. Looks up sample orders until real orders are connected. */
export function TrackOrderView() {
  const [result, setResult] = useState<SampleOrder | null | undefined>(undefined);

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[400px_minmax(0,1fr)]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          // TODO: look the order up in your backend and check the phone or email matches.
          setResult(getSampleOrder(String(data.get("order") ?? "")) ?? null);
        }}
        className={`${ui.card} flex flex-col gap-4 p-6`}
      >
        <label className={ui.label}>
          Order ID
          <input name="order" required placeholder="KH100231" className={ui.input} />
        </label>
        <label className={ui.label}>
          Phone or email used for the order
          <input name="contact" required className={ui.input} />
        </label>
        <button type="submit" className={ui.btnInk}>
          Track
        </button>
        <p className="text-sm text-muted">
          Have an account?{" "}
          <Link href="/login" className="font-bold underline">
            Log in
          </Link>{" "}
          to see all your orders.
        </p>
      </form>

      {result ? (
        <div className={`${ui.card} p-6 shadow-[6px_6px_0_#2F6FB0]`}>
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <strong>#{result.id}</strong>
            <StatusPill order={result} />
          </div>
          <p className="mb-5 font-display text-2xl font-bold">{result.step === "delivered" ? `Delivered ${result.timeline.delivered}` : `Arriving by ${result.eta}`}</p>
          <OrderTimeline order={result} />
          <Link href={`/account/orders/${result.id}`} className="mt-2 inline-block font-extrabold underline">
            See order details
          </Link>
        </div>
      ) : result === null ? (
        <p role="status" className="rounded-3xl border-[2.5px] border-ink bg-peach p-6 font-bold">
          We couldn&apos;t find that order. Check the ID in your confirmation message, or{" "}
          <Link href="/contact" className="underline">
            contact us
          </Link>
          .
        </p>
      ) : null}
    </div>
  );
}
