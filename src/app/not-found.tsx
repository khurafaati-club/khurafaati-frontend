import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto flex max-w-[1344px] flex-col items-start gap-5 px-4 py-24 sm:px-8">
      <h1 className="font-display text-6xl font-bold">404 — pure nonsense.</h1>
      <p className="text-lg text-muted">This page wandered off. Even the bandar can&apos;t find it.</p>
      <Link href="/" className="pop rounded-full border-[2.5px] border-ink bg-ink px-7 py-4 font-extrabold text-cream">
        Back home
      </Link>
    </section>
  );
}
