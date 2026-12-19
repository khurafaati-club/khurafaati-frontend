import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getCatalog } from "@/lib/catalog";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

export const metadata: Metadata = { title: "The Khurafaati Club", description: "Early access to drops, members-only prices and points on every order." };

const PERKS = [
  { title: "Early access", text: "Shop every drop [24 hours] before everyone else." },
  { title: "Members-only prices", text: "[X]% off selected styles, every month." },
  { title: "Points on every order", text: "[X] points per ₹100, used at checkout." },
  { title: "Lower free-shipping bar", text: `Free shipping above ₹[X] instead of ${site.policy.freeShippingAbove}.` },
  { title: "Birthday nonsense", text: "A surprise in your birthday month." },
  { title: "Vote on designs", text: "Pick which doodles get printed next." },
];

const HOW = [
  { title: "Join with your phone", text: "One OTP and you're in.", tone: "bg-peach" },
  { title: "Shop and earn points", text: "Points land once your order is delivered.", tone: "bg-sky" },
  { title: "Use them at checkout", text: "[100] points = ₹[X] off.", tone: "bg-mint" },
];

const COLLAGE = [
  { slug: "thoda-khurafaati-hoodie", className: "left-[4%] top-8 -rotate-6" },
  { slug: "overthinker-pro-max-sweatshirt", className: "right-[4%] top-2 rotate-6" },
  { slug: "aalsi-club-hoodie", className: "left-[29%] top-16 shadow-[8px_8px_0_#1F2233]" },
];

export default async function ClubPage() {
  const catalog = await getCatalog();
  return (
    <>
      <section className="border-b-[2.5px] border-ink bg-forest text-paper">
        <div className={`${ui.page} grid items-center gap-10 py-12 lg:grid-cols-2 lg:py-16`}>
          <div className="flex flex-col items-start gap-5">
            <span className="-rotate-2 rounded-full border-2 border-ink bg-sun px-4 py-1.5 text-sm font-extrabold text-ink">[Free] to join · no spam</span>
            <h1 className="font-display text-[clamp(44px,6vw,72px)] leading-[1.02] font-bold tracking-tight">Join the Khurafaati Club</h1>
            <p className="text-lg">First dibs on every drop, members-only prices and points on every order.</p>
            <Link href="/login" className={`${ui.btnSun} min-h-14 text-lg`}>
              Join with your phone
            </Link>
          </div>
          <div aria-hidden="true" className="relative h-[320px] sm:h-[380px]">
            {COLLAGE.map(({ slug, className }) => {
              const p = catalog.find((x) => x.slug === slug);
              return p?.image ? (
                <div key={slug} className={`absolute aspect-[4/5] w-[42%] overflow-hidden rounded-3xl border-[3px] border-ink ${className}`} style={{ background: p.tint }}>
                  <Image src={p.image} alt="" fill sizes="(width < 64rem) 40vw, 260px" className="object-contain" />
                </div>
              ) : null;
            })}
          </div>
        </div>
      </section>

      <div className={`${ui.page} flex flex-col gap-14 py-14`}>
        <section>
          <h2 className={`${ui.h2} mb-5`}>What members get</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PERKS.map((p) => (
              <div key={p.title} className={`${ui.card} p-5`}>
                <h3 className="font-display text-xl font-bold">{p.title}</h3>
                <p className="text-muted">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className={`${ui.h2} mb-5`}>How it works</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {HOW.map((h, i) => (
              <li key={h.title} className={`flex items-start gap-4 rounded-3xl border-[2.5px] border-ink p-5 ${h.tone}`}>
                <span className="grid size-11 shrink-0 place-items-center rounded-full border-[2.5px] border-ink bg-paper font-display text-xl font-bold">{i + 1}</span>
                <span>
                  <strong className="text-lg">{h.title}</strong>
                  <span className="block">{h.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="max-w-3xl">
          <h2 className={`${ui.h2} mb-5`}>Club questions</h2>
          <div className="flex flex-col gap-3">
            <details open className="rounded-2xl border-[2.5px] border-ink bg-paper px-5 py-4">
              <summary className="cursor-pointer text-lg font-extrabold">Is it really free?</summary>
              <p className="mt-2 text-muted">[Yes. No fee and no card needed.]</p>
            </details>
            <details className="rounded-2xl border-[2.5px] border-ink bg-paper px-5 py-4">
              <summary className="cursor-pointer text-lg font-extrabold">Do points expire?</summary>
              <p className="mt-2 text-muted">[Points last 12 months from the order they came from.]</p>
            </details>
            <details className="rounded-2xl border-[2.5px] border-ink bg-paper px-5 py-4">
              <summary className="cursor-pointer text-lg font-extrabold">Can I leave any time?</summary>
              <p className="mt-2 text-muted">Yes. Message us and we&apos;ll remove you, no questions asked.</p>
            </details>
          </div>
        </section>
      </div>
    </>
  );
}
