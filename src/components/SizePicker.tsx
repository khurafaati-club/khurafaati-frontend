"use client";

import { ALL_SIZES, type Size } from "@/lib/products";

type Props = {
  available: Size[];
  value: Size | null;
  onChange: (s: Size) => void;
  name: string;
};

/** Radio-style size selector. Sizes a product doesn't come in are shown crossed out. */
export function SizePicker({ available, value, onChange, name }: Props) {
  return (
    <fieldset>
      <legend className="sr-only">Size</legend>
      <div className="flex flex-wrap gap-2">
        {ALL_SIZES.map((s) => {
          const ok = available.includes(s);
          const on = value === s;
          return (
            <label
              key={s}
              className={`grid min-h-12 min-w-14 flex-1 cursor-pointer place-items-center rounded-full border-[2.5px] border-ink px-3 font-extrabold transition has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-blue ${
                on ? "bg-ink text-cream" : "bg-paper"
              } ${ok ? "" : "cursor-not-allowed text-muted line-through opacity-50"}`}
            >
              <input
                type="radio"
                name={name}
                value={s}
                checked={on}
                disabled={!ok}
                onChange={() => onChange(s)}
                className="sr-only"
              />
              {s}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
