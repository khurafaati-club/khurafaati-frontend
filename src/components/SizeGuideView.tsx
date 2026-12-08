"use client";

import { useState } from "react";
import { ALL_SIZES, CATEGORIES, type Category } from "@/lib/products";
import { MEASURES, POPULAR_SIZE, SIZE_CHART } from "@/lib/size-chart";
import { Garment } from "./Garment";

const pill = (on: boolean) => `min-h-11 rounded-full border-[2.5px] border-ink px-5 font-extrabold ${on ? "bg-ink text-cream" : "bg-paper"}`;

export function SizeGuideView() {
  const [cat, setCat] = useState<Category>("tee");
  const [unit, setUnit] = useState<"in" | "cm">("in");
  const chart = SIZE_CHART[cat];
  const show = (v: number | null) => (v == null ? "[00]" : unit === "in" ? String(v) : (v * 2.54).toFixed(1));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Product type" className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={pill(cat === c.id)}>
              {c.plural}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Units" className="flex overflow-hidden rounded-full border-[2.5px] border-ink">
          {(["in", "cm"] as const).map((u) => (
            <button
              key={u}
              type="button"
              aria-pressed={unit === u}
              onClick={() => setUnit(u)}
              className={`min-h-11 px-5 font-extrabold ${unit === u ? "bg-sun" : "bg-paper"} ${u === "cm" ? "border-l-[2.5px] border-ink" : ""}`}
            >
              {u === "in" ? "inches" : "cm"}
            </button>
          ))}
        </div>
      </div>

      <p className="rounded-2xl border-[2.5px] border-ink bg-peach px-5 py-3.5 font-bold">{chart.fit}</p>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="overflow-x-auto rounded-3xl border-[2.5px] border-ink bg-paper">
          <table className="w-full min-w-[520px] border-collapse text-center text-[17px]">
            <caption className="sr-only">
              {CATEGORIES.find((c) => c.id === cat)?.label} measurements in {unit === "in" ? "inches" : "centimetres"}
            </caption>
            <thead>
              <tr className="bg-ink text-cream">
                <th scope="col" className="p-4 text-left">
                  Size
                </th>
                {MEASURES.map((m) => (
                  <th key={m.id} scope="col" className="p-4">
                    {m.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ALL_SIZES.map((s) => (
                <tr key={s} className={`border-b-2 border-sand last:border-0 ${s === POPULAR_SIZE ? "bg-[#FFF6DA]" : ""}`}>
                  <th scope="row" className="p-4 text-left">
                    {s}
                    {s === POPULAR_SIZE ? <span className="ml-2 rounded-full border-2 border-ink px-2 text-xs font-extrabold">MOST PICKED</span> : null}
                  </th>
                  {MEASURES.map((m) => (
                    <td key={m.id} className="p-4">
                      {show(chart.rows[s][m.id])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <section className="rounded-3xl border-[2.5px] border-ink bg-paper p-6">
          <h2 className="mb-2 font-display text-2xl font-bold">How to measure</h2>
          <div className="relative mx-auto w-full max-w-[260px]">
            <Garment kind={cat} color="#FCE3CF" className="w-full" />
            {/* Measurement guides drawn over the garment (same 200×200 grid as Garment) */}
            <svg aria-hidden="true" viewBox="0 0 200 200" className="absolute inset-0 size-full" fill="none" strokeWidth="3" strokeDasharray="6 5">
              <path d="M58 98H142" stroke="#2F6FB0" />
              <path d="M120 40V176" stroke="#E8833A" />
              <path d="M70 24H130" stroke="#3F6B3E" />
              <path d="M152 44L176 66" stroke="#1F2233" />
            </svg>
          </div>
          <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
            {MEASURES.map((m) => (
              <div key={m.id} className="contents">
                <dt className="font-extrabold">{m.label.split(" · ")[0]}</dt>
                <dd className="text-muted">{m.how}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </div>
  );
}
