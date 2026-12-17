import type { Metadata } from "next";
import Link from "next/link";
import { BulkQuoteForm } from "@/components/BulkQuoteForm";
import { ProductImage } from "@/components/ProductImage";
import { getCatalog } from "@/lib/catalog";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Custom & bulk orders",
  description: "Custom tees, hoodies and sweatshirts for colleges, fests, teams and events. Free mockup, from [25] pieces.",
};

const STEPS = [
  { title: "Share your idea", text: "A sketch, a logo or just a vibe." },
  { title: "Free mockup", text: "Within [48 hours], with a quote." },
  { title: "Approve & pay [50]%", text: "GST invoice for your company." },
  { title: "Delivered", text: "In [10–14] days, anywhere in India." },
];

const MAKE = [
  { slug: "kuch-bhi-karu", title: "T-shirts", text: "From ₹[X] a piece · regular or oversized" },
  { slug: "khurafaati-signature-hoodie", title: "Hoodies", text: "From ₹[X] a piece · [GSM] fleece" },
  { slug: "jugaad-certified-sweatshirt", title: "Sweatshirts", text: "From ₹[X] a piece · crew neck" },
];

export default async function BulkOrdersPage() {
  const catalog = await getCatalog();
  return (
    <>
      <section className="border-b-[2.5px] border-ink bg-peach">
        <div className={`${ui.page} flex flex-col items-start gap-5 py-12 lg:py-16`}>
          <span className="-rotate-2 rounded-full border-2 border-ink bg-sun px-4 py-1.5 text-sm font-extrabold">From [25] pieces</span>
          <h1 className={ui.h1}>Custom &amp; bulk orders</h1>
          <p className="max-w-[44ch] text-lg">Merch for your college fest, team offsite, café or wedding gang. Your idea, our doodles, or both.</p>
          <div className="flex flex-wrap gap-2 text-sm font-extrabold">
            {["Colleges & fests", "Startups & teams", "Cafés & brands", "Weddings & trips"].map((t) => (
              <span key={t} className="rounded-full border-2 border-ink bg-paper px-3 py-0.5">
                {t}
              </span>
            ))}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="#quote" className={ui.btnInk}>
              Get a free mockup
            </Link>
            <a href={site.contact.whatsappUrl} className={ui.btnPaper}>
              WhatsApp us
            </a>
          </div>
        </div>
      </section>

      <div className={`${ui.page} flex flex-col gap-14 py-14`}>
        <section>
          <h2 className={`${ui.h2} mb-5`}>How it works</h2>
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className={`${ui.card} p-5`}>
                <span className="mb-3 grid size-10 place-items-center rounded-full border-[2.5px] border-ink bg-sun font-display font-bold">{i + 1}</span>
                <strong className="block">{s.title}</strong>
                <span className="text-muted">{s.text}</span>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className={`${ui.h2} mb-5`}>What we can make</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {MAKE.map((m) => {
              const p = catalog.find((x) => x.slug === m.slug);
              return (
                <div key={m.title} className={`${ui.card} overflow-hidden`}>
                  {p ? (
                    <div className="relative grid aspect-[4/3] place-items-center border-b-[2.5px] border-ink" style={{ background: p.tint }}>
                      <ProductImage product={p} sizes="(width < 48rem) 100vw, 400px" garmentClassName="w-1/2" />
                    </div>
                  ) : null}
                  <div className="p-5">
                    <strong className="font-display text-2xl">{m.title}</strong>
                    <span className="block text-muted">{m.text}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-muted">Print on the front, back or sleeve. [Screen print or DTG], depending on quantity and colours.</p>
        </section>

        <BulkQuoteForm />
      </div>
    </>
  );
}
