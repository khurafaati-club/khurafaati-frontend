import Link from "next/link";
import { CATEGORIES } from "@/lib/products";
import { Garment } from "./Garment";

const LOOK = {
  tee: { tint: "bg-peach", color: "#E8833A" },
  hoodie: { tint: "bg-sky", color: "#2F6FB0" },
  sweatshirt: { tint: "bg-mint", color: "#5C8A5A" },
} as const;

export function CategoryCards() {
  return (
    <section id="categories" className="mx-auto max-w-[1344px] scroll-mt-6 px-4 pt-16 sm:px-8 lg:pt-20">
      <div className="mb-4 flex items-baseline justify-between gap-4 sm:mb-8">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Pick your vibe</h2>
        <Link href="/shop" className="text-sm font-extrabold whitespace-nowrap sm:text-base">
          See everything →
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-1 sm:gap-6 md:grid-cols-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            href={`/shop?category=${c.id}`}
            className={`lift grid justify-items-center gap-1.5 rounded-[20px] border-[2.5px] border-ink px-2 py-3 text-center sm:grid-cols-[120px_1fr] sm:items-center sm:justify-items-stretch sm:gap-5 sm:rounded-[28px] sm:p-6 sm:text-left md:grid-cols-1 xl:grid-cols-[140px_1fr] ${LOOK[c.id].tint}`}
          >
            <Garment kind={c.id} color={LOOK[c.id].color} className="size-16 sm:size-[120px] md:justify-self-center xl:size-[140px]" />
            <span className="flex flex-col gap-2">
              <span className="font-display text-lg font-bold sm:text-3xl">{c.plural}</span>
              <span className="hidden leading-relaxed text-muted sm:block">{c.blurb}</span>
              <span className="mt-1 hidden font-extrabold sm:block">Shop now →</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
