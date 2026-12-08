import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/ProductCard";
import { ProductImage } from "@/components/ProductImage";
import { ProductPurchase } from "@/components/ProductPurchase";
import { categoryLabel, CATEGORIES, formatPrice, getProduct, PRODUCTS } from "@/lib/products";

export function generateStaticParams() {
  return PRODUCTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = getProduct(slug);
  if (!p) return { title: "Not found" };
  return { title: p.name, description: `${p.name} — ${p.colorName} ${categoryLabel(p.category)} by Khurafaati.` };
}

export default async function ProductPage(props: PageProps<"/product/[slug]">) {
  const { slug } = await props.params;
  const p = getProduct(slug);
  if (!p) notFound();

  const cat = CATEGORIES.find((c) => c.id === p.category)!;
  const related = PRODUCTS.filter((x) => x.slug !== p.slug)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, 3);

  return (
    <>
      <section className="mx-auto max-w-[1344px] px-4 pt-6 pb-16 sm:px-8 lg:pt-10">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
          <Link href="/" className="hover:text-ink">Home</Link> /{" "}
          <Link href={`/shop?category=${p.category}`} className="hover:text-ink">{cat.plural}</Link> /{" "}
          <span className="text-ink">{p.name}</span>
        </nav>
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="relative grid aspect-square place-items-center overflow-hidden rounded-[32px] border-[2.5px] border-ink p-10 lg:sticky lg:top-6" style={{ background: p.tint }}>
            <ProductImage
              product={p}
              sizes="(width < 64rem) 100vw, 640px"
              label={`${p.name}, ${p.colorName} ${cat.label}`}
              garmentClassName="w-[78%]"
              preload
            />
          </div>
          <div className="flex flex-col gap-5">
            <span className="font-extrabold text-muted">
              {p.isNew ? "New · " : ""}
              {cat.label} · {p.colorName}
            </span>
            <h1 className="font-display text-5xl leading-none font-bold tracking-tight sm:text-6xl">{p.name}</h1>
            <span className="text-2xl font-extrabold">{formatPrice(p.price)}</span>
            <p className="max-w-[55ch] text-lg leading-relaxed text-muted">{p.description}</p>
            <ProductPurchase product={p} />
            <details id="size-guide" className="rounded-3xl border-[2.5px] border-ink bg-paper p-5">
              <summary className="cursor-pointer font-display text-xl font-bold">Size guide</summary>
              <p className="mt-3 text-muted">[Add a size chart — chest, length and sleeve for S to XXL.]</p>
            </details>
            <details className="rounded-3xl border-[2.5px] border-ink bg-paper p-5">
              <summary className="cursor-pointer font-display text-xl font-bold">Shipping & exchanges</summary>
              <p className="mt-3 text-muted">[Delivery time, charges and your exchange policy.]</p>
            </details>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1344px] px-4 pb-20 sm:px-8">
        <h2 className="mb-7 font-display text-4xl font-bold tracking-tight">More nonsense you&apos;ll like</h2>
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {related.map((r) => (
            <ProductCard key={r.slug} product={r} />
          ))}
        </div>
      </section>
    </>
  );
}
