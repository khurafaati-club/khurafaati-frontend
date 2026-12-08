"use client";

import { useState } from "react";
import { FAQS } from "@/lib/faqs";
import { Icon } from "./Icons";

/** Searchable FAQ list; the first question starts open. */
export function FaqList() {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? FAQS.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q)) : FAQS;

  return (
    <div className="flex flex-col gap-4">
      <label className="flex h-14 max-w-xl items-center gap-2.5 rounded-full border-[2.5px] border-ink bg-paper px-5 shadow-[5px_5px_0_#1F2233]">
        <Icon name="search" />
        <span className="sr-only">Search help</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Try “exchange” or “COD”"
          className="w-full bg-transparent text-[17px] font-semibold outline-none placeholder:text-muted"
        />
      </label>
      {shown.length ? (
        shown.map((f, i) => (
          <details key={f.q} open={!q && i === 0} className="rounded-2xl border-[2.5px] border-ink bg-paper px-5 py-4">
            <summary className="cursor-pointer text-lg font-extrabold">{f.q}</summary>
            <p className="mt-2 text-muted">{f.a}</p>
          </details>
        ))
      ) : (
        <p className="rounded-2xl border-[2.5px] border-dashed border-ink p-5 font-bold">No answers match that. Ask us directly below.</p>
      )}
    </div>
  );
}
