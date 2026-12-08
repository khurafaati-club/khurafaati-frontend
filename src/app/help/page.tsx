import type { Metadata } from "next";
import Link from "next/link";
import { FaqList } from "@/components/FaqList";
import { Icon, type IconName } from "@/components/Icons";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Help centre",
  description: "Track orders, exchanges, sizes, shipping, payments and COD: answers to common questions about Khurafaati orders.",
};

const QUICK: { href: string; icon: IconName; title: string; text: string }[] = [
  { href: "/track-order", icon: "truck", title: "Track an order", text: "Order ID and phone, no login needed" },
  { href: "/account", icon: "swap", title: "Exchange or return", text: `Free pickup within ${site.policy.exchangeDays} days of delivery` },
  { href: "/size-guide", icon: "user", title: "Find your size", text: "Charts for tees, hoodies and sweatshirts" },
  { href: "/policies/shipping", icon: "bag", title: "Shipping & delivery", text: "Timelines, charges and PIN codes" },
  { href: "/policies/refunds", icon: "lock", title: "Payments & refunds", text: "UPI, cards, COD fee and refund times" },
  { href: "/policies/refunds", icon: "close", title: "Cancel an order", text: "Free until it ships" },
];

export default function HelpPage() {
  return (
    <>
      <section className="border-b-[2.5px] border-ink bg-sky">
        <div className={`${ui.page} py-12 text-center sm:py-16`}>
          <h1 className={ui.h1}>How can we help?</h1>
          <p className="mt-3 text-lg">Quick fixes first, real humans after.</p>
        </div>
      </section>

      <div className={`${ui.page} flex flex-col gap-14 py-12 sm:py-16`}>
        <section aria-labelledby="quick">
          <h2 id="quick" className={`${ui.h2} mb-5`}>
            Quick fixes
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK.map((q) => (
              <Link key={q.title} href={q.href} className={`${ui.card} lift flex items-start gap-4 p-5`}>
                <Icon name={q.icon} size={28} className="shrink-0" />
                <span>
                  <strong className="text-lg">{q.title}</strong>
                  <span className="block text-muted">{q.text}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="faq" className="max-w-4xl">
          <h2 id="faq" className={`${ui.h2} mb-5`}>
            Frequently asked
          </h2>
          <FaqList />
        </section>

        <section className="flex flex-wrap items-center justify-between gap-5 rounded-3xl border-[2.5px] border-ink bg-peach p-6 sm:p-8">
          <div>
            <h2 className="font-display text-3xl font-bold">Still stuck? Talk to a human.</h2>
            <p className="mt-1 text-muted">
              {site.contact.hours} · replies within {site.contact.replyTime}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href={site.contact.whatsappUrl} className={ui.btnInk}>
              WhatsApp us
            </a>
            <Link href="/contact" className={ui.btnPaper}>
              Email or form
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
