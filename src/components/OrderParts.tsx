"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { categoryLabel } from "@/lib/products";
import { useCatalog } from "./CatalogProvider";
import { STEPS, type SampleOrder } from "@/lib/sample-orders";
import { ProductImage } from "./ProductImage";

const TONES = { sky: "bg-sky", mint: "bg-mint", peach: "bg-peach" } as const;

export function StatusPill({ order }: { order: SampleOrder }) {
  return <span className={`rounded-full border-2 border-ink px-3 py-0.5 text-sm font-extrabold ${TONES[order.status.tone]}`}>{order.status.label}</span>;
}

/** One product line of an order: thumbnail, name and details, plus optional actions on the right. */
export function OrderItem({ slug, size, qty, children, thumb = 72 }: { slug: string; size: string; qty: number; children?: ReactNode; thumb?: number }) {
  const p = useCatalog().getProduct(slug);
  if (!p) return null;
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Link
        href={`/product/${p.slug}`}
        className="relative grid aspect-[4/5] shrink-0 place-items-center overflow-hidden rounded-xl border-2 border-ink"
        style={{ background: p.tint, width: thumb }}
      >
        <ProductImage product={p} sizes={`${thumb}px`} garmentClassName="w-[85%]" />
      </Link>
      <span className="min-w-[160px] flex-1">
        <Link href={`/product/${p.slug}`} className="block font-display text-lg leading-tight font-semibold hover:underline">
          {p.name}
        </Link>
        <span className="text-sm text-muted">
          {categoryLabel(p.category)} · {p.colorName} · Size {size}
          {qty > 1 ? ` · Qty ${qty}` : ""}
        </span>
      </span>
      {children}
    </div>
  );
}

/** Vertical tracking timeline; the current step is highlighted. */
export function OrderTimeline({ order }: { order: SampleOrder }) {
  const current = STEPS.findIndex((s) => s.id === order.step);
  return (
    <ol aria-label="Order progress" className="flex flex-col">
      {STEPS.map((s, i) => {
        const done = i < current || (i === current && order.step === "delivered");
        const now = i === current && !done;
        const last = i === STEPS.length - 1;
        return (
          <li key={s.id} className="grid grid-cols-[32px_1fr] gap-x-3.5">
            <span className="flex flex-col items-center">
              <span className={`grid size-7 place-items-center rounded-full border-[2.5px] border-ink ${done ? "bg-green" : now ? "bg-sun" : "bg-paper"}`}>
                {done ? (
                  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#FBF8F1" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12l5 5 9-10" />
                  </svg>
                ) : null}
              </span>
              {last ? null : <span className={`w-[3px] flex-1 ${i < current ? "bg-green" : "bg-[repeating-linear-gradient(#1F2233_0_6px,transparent_6px_12px)]"}`} />}
            </span>
            <span className={last ? "" : "pb-6"}>
              <strong className={done || now ? "" : "text-muted"}>{s.label}</strong>
              {now ? <span className="ml-2 rounded-full bg-sun px-2 text-xs font-extrabold">NOW</span> : null}
              {order.timeline[s.id] ? <span className="block text-sm text-muted">{order.timeline[s.id]}</span> : null}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
