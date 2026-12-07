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
      <div className="mb-8 flex items-baseline justify-between gap-4">
        <h2 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Pick your vibe</h2>
        <Link href="/shop" className="font-extrabold">
          See everything →
        </Link>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        {CATEGORIES.map((c) => (
          <Link
            key={c.id}
            href={`/shop?category=${c.id}`}
            className={`lift grid grid-cols-[120px_1fr] items-center gap-5 rounded-[28px] border-[2.5px] border-ink p-6 md:grid-cols-1 xl:grid-cols-[140px_1fr] ${LOOK[c.id].tint}`}
          >
            <Garment kind={c.id} color={LOOK[c.id].color} className="size-[120px] md:justify-self-center xl:size-[140px]" />
            <span className="flex flex-col gap-2">
              <span className="font-display text-3xl font-bold">{c.plural}</span>
              <span className="leading-relaxed text-muted">{c.blurb}</span>
              <span className="mt-1 font-extrabold">Shop now →</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
