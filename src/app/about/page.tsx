import type { Metadata } from "next";
import { Marquee } from "@/components/Hero";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

export const metadata: Metadata = { title: "Our story", description: "Why Khurafaati exists: desi jokes, drawn by hand, printed on cotton you'll live in." };

const VALUES = [
  { title: "Desi jokes, drawn by hand", text: "Every print starts as a doodle and an inside joke. No stock art.", tone: "bg-peach" },
  { title: "Cotton you'll live in", text: "[GSM] [combed cotton] that gets softer with every wash.", tone: "bg-sky" },
  { title: "Small batches", text: "We print in small drops, so less ends up unsold and wasted.", tone: "bg-mint" },
];

const STEPS = [
  { title: "A shower thought", text: "Usually at 2 am." },
  { title: "The doodle", text: "Sketched, argued over, redrawn." },
  { title: "Sample print", text: "Washed [5] times before we say yes." },
  { title: "The drop", text: "Club members see it first." },
];

export default function AboutPage() {
  return (
    <>
      <section className={`${ui.page} grid items-center gap-12 py-12 lg:grid-cols-2 lg:py-16`}>
        <div className="flex flex-col items-start gap-5">
          <span className="-rotate-2 rounded-full border-2 border-ink bg-sun px-4 py-1.5 text-sm font-extrabold">Est. [2026] · [City]</span>
          <h1 className="font-display text-[clamp(44px,6vw,72px)] leading-[1.02] font-bold tracking-tight">Made for people who take fun very seriously.</h1>
          <p className="text-lg text-muted">[Two or three lines on why Khurafaati exists: the joke that started it, who&apos;s behind it, and what “khurafaat” means to you.]</p>
          <p className="text-lg text-muted">[One line on what you&apos;re building next.]</p>
        </div>
        {/* TODO: replace with a founder or team photo (next/image), keeping this frame. */}
        <div className="mx-auto grid aspect-[4/5] w-full max-w-[420px] rotate-2 place-items-center rounded-[28px] border-[3px] border-ink bg-peach font-extrabold text-muted shadow-[12px_12px_0_#5C8A5A]">
          [Founder or team photo]
        </div>
      </section>

      <Marquee />

      <div className={`${ui.page} flex flex-col gap-14 py-14`}>
        <section>
          <h2 className={`${ui.h2} mb-5`}>What we stand for</h2>
          <div className="grid gap-5 md:grid-cols-3">
            {VALUES.map((v) => (
              <div key={v.title} className={`rounded-3xl border-[2.5px] border-ink p-6 ${v.tone}`}>
                <h3 className="font-display text-2xl font-bold">{v.title}</h3>
                <p className="mt-1">{v.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className={`${ui.h2} mb-5`}>How a design happens</h2>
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

        <section className="flex flex-wrap items-center justify-between gap-5 rounded-[30px] border-[2.5px] border-ink bg-forest p-7 text-paper shadow-[10px_10px_0_#1F2233] sm:p-9">
          <div>
            <h2 className="font-display text-4xl font-bold">Made in India</h2>
            <p className="mt-1">Designed in [City], printed in [City]. Country of origin: India.</p>
          </div>
          <a href={site.instagram.url} className={ui.btnSun}>
            Follow {site.instagram.handle}
          </a>
        </section>
      </div>
    </>
  );
}
