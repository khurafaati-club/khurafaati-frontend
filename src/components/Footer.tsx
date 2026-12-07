"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { site } from "@/lib/site";
import { Icon, type IconName } from "./Icons";

export function Perks() {
  return (
    <section className="mx-auto max-w-[1344px] px-4 pb-16 sm:px-8">
      <ul className="grid grid-cols-2 gap-5 rounded-[28px] border-[2.5px] border-ink bg-paper p-5 text-sm sm:gap-6 sm:p-7 sm:text-base lg:grid-cols-4 lg:p-9">
        {site.perks.map((p) => (
          <li key={p.title} className="flex flex-col items-start gap-2 sm:flex-row sm:gap-4">
            <Icon name={p.icon as IconName} size={28} className="shrink-0" />
            <span className="flex flex-col gap-1">
              <strong>{p.title}</strong>
              <span className="text-muted">{p.text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Newsletter() {
  const [done, setDone] = useState(false);

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // TODO: send the email to your newsletter tool (Mailchimp, Brevo, Shopify, …) before launch.
    setDone(true);
  }

  return (
    <section id="club" className="mx-auto max-w-[1344px] scroll-mt-6 px-4 pb-20 sm:px-8">
      <div className="grid items-center gap-8 rounded-[36px] border-[3px] border-ink bg-forest p-6 text-paper shadow-[10px_10px_0_#1F2233] sm:p-12 lg:grid-cols-[minmax(0,1fr)_520px]">
        <div className="flex flex-col gap-3">
          <h2 className="font-display text-4xl leading-none font-bold sm:text-5xl">Join the Khurafaati Club</h2>
          <p className="text-lg">First dibs on new drops, restocks and members-only nonsense.</p>
        </div>
        {done ? (
          <p role="status" className="rounded-3xl border-[2.5px] border-ink bg-paper p-5 text-lg font-bold text-ink">
            Thanks! Signups open soon — follow{" "}
            <a href={site.instagram.url} className="underline">
              {site.instagram.handle}
            </a>{" "}
            meanwhile.
          </p>
        ) : (
          <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
            <label className="flex flex-[1_1_220px] flex-col gap-2 font-extrabold">
              Email
              <input
                type="email"
                required
                placeholder="you@example.com"
                className="min-h-[54px] rounded-full border-[2.5px] border-ink bg-paper px-5 font-semibold text-ink"
              />
            </label>
            <button type="submit" className="pop min-h-[54px] rounded-full border-[2.5px] border-ink bg-sun px-7 font-extrabold text-ink">
              Count me in
            </button>
          </form>
        )}
      </div>
    </section>
  );
}

const COLS = [
  { title: "Shop", links: [["T-shirts", "/shop?category=tee"], ["Hoodies", "/shop?category=hoodie"], ["Sweatshirts", "/shop?category=sweatshirt"], ["Shop all", "/shop"]] },
  { title: "Help", links: [["Size guide", "#"], ["Shipping", "#"], ["Returns & exchanges", "#"], ["Contact", "#"]] },
  { title: "Company", links: [["Our story", "#"], ["Custom & bulk orders", "#"], ["Privacy", "#"], ["Terms", "#"]] },
] as const;

export function Footer() {
  return (
    <footer className="border-t-[3px] border-ink bg-paper">
      <div className="mx-auto grid max-w-[1344px] grid-cols-2 gap-8 px-4 py-10 sm:gap-10 sm:py-14 sm:px-8 lg:grid-cols-[2fr_repeat(4,minmax(0,1fr))]">
        <div className="col-span-2 flex flex-col gap-3 sm:col-span-1">
          <span className="font-display text-3xl font-bold">Khurafaati</span>
          <span className="max-w-[32ch] leading-relaxed text-muted">
            Wear the nonsense. Tees, hoodies and sweatshirts with a mischievous streak.
          </span>
        </div>
        {COLS.map((c) => (
          <nav key={c.title} aria-label={c.title} className="flex flex-col gap-3">
            <strong>{c.title}</strong>
            {c.links.map(([label, href]) => (
              <Link key={label} href={href} className="text-muted hover:text-ink">
                {label}
              </Link>
            ))}
          </nav>
        ))}
        <div className="flex flex-col gap-3">
          <strong>Follow</strong>
          <a href={site.instagram.url} className="text-muted hover:text-ink">
            Instagram {site.instagram.handle}
          </a>
        </div>
      </div>
      <div className="mx-auto flex max-w-[1344px] flex-wrap justify-between gap-3 border-t-2 border-sand px-4 py-6 text-sm text-muted sm:px-8">
        <span>© Khurafaati</span>
        <span>[Payment methods]</span>
      </div>
    </footer>
  );
}
