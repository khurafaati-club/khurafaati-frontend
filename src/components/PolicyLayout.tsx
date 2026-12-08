import Link from "next/link";
import type { ReactNode } from "react";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

export const POLICIES = [
  { slug: "shipping", label: "Shipping & delivery" },
  { slug: "returns", label: "Returns & exchanges" },
  { slug: "refunds", label: "Cancellations & refunds" },
  { slug: "privacy", label: "Privacy policy" },
  { slug: "terms", label: "Terms of use" },
] as const;

type Slug = (typeof POLICIES)[number]["slug"];

/** Shared frame for the policy pages: side menu, title, last-updated date and the body. */
export function PolicyLayout({ slug, children, summary }: { slug: Slug; children: ReactNode; summary?: ReactNode }) {
  const title = POLICIES.find((p) => p.slug === slug)!.label;
  return (
    <section className={`${ui.page} grid items-start gap-8 pt-10 pb-20 lg:grid-cols-[240px_minmax(0,1fr)] lg:pt-14`}>
      <nav aria-label="Policies" className="flex flex-col gap-1 rounded-3xl border-[2.5px] border-ink bg-paper p-3 lg:sticky lg:top-6">
        <strong className="px-4 pt-2 pb-1 text-sm text-muted">POLICIES</strong>
        {POLICIES.map((p) => (
          <Link
            key={p.slug}
            href={`/policies/${p.slug}`}
            aria-current={p.slug === slug ? "page" : undefined}
            className={`rounded-2xl px-4 py-2.5 font-bold ${p.slug === slug ? "bg-ink text-cream" : "hover:bg-sand"}`}
          >
            {p.label}
          </Link>
        ))}
        <Link href="/contact#grievance" className="rounded-2xl px-4 py-2.5 font-bold hover:bg-sand">
          Grievance redressal
        </Link>
      </nav>

      <article className="flex min-w-0 max-w-3xl flex-col gap-6">
        <div>
          <nav aria-label="Breadcrumb" className="text-sm text-muted">
            <Link href="/help" className="hover:text-ink">
              Help
            </Link>{" "}
            / Policies
          </nav>
          <h1 className="mt-1 font-display text-4xl font-bold tracking-tight sm:text-5xl">{title}</h1>
          <p className="mt-1 text-sm text-muted">Last updated {site.policy.lastUpdated}</p>
        </div>
        {summary}
        <div className={`${ui.card} flex flex-col gap-7 p-6 leading-relaxed sm:p-8`}>{children}</div>
        <p className="rounded-2xl border-[2.5px] border-dashed border-ink bg-[#FFF6DA] px-5 py-4">
          Still have a question?{" "}
          <Link href="/contact" className="font-extrabold underline">
            Contact us
          </Link>{" "}
          or write to our{" "}
          <Link href="/contact#grievance" className="font-extrabold underline">
            grievance officer
          </Link>
          .
        </p>
      </article>
    </section>
  );
}

export function PolicySection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_ul]:list-disc [&_ul]:pl-6">
      <h2 className="font-display text-2xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

/** Three headline facts shown above a policy. */
export function PolicySummary({ items }: { items: { big: string; small: string; tone: string }[] }) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      {items.map((i) => (
        <div key={i.big} className={`rounded-2xl border-[2.5px] border-ink p-4 ${i.tone}`}>
          <strong className="block font-display text-2xl leading-tight">{i.big}</strong>
          {i.small}
        </div>
      ))}
    </div>
  );
}
