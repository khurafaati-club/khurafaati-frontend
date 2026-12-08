import type { Metadata } from "next";
import Link from "next/link";
import { AccountNav } from "@/components/AccountNav";
import { OrderItem, StatusPill } from "@/components/OrderParts";
import { PreviewNotice } from "@/components/PreviewNotice";
import { SAMPLE_ORDERS } from "@/lib/sample-orders";
import { ui } from "@/lib/ui";

export const metadata: Metadata = { title: "My orders", robots: { index: false } };

export default function AccountPage() {
  return (
    <section className={`${ui.page} pt-8 pb-20 lg:pt-12`}>
      <PreviewNotice>
        Accounts aren&apos;t live yet, so these are sample orders. <Link href="/login" className="underline">Login</Link> switches on with your backend.
      </PreviewNotice>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={ui.h1}>Hi there</h1>
          <p className="mt-1 text-muted">Your orders, exchanges and saved stuff in one place.</p>
        </div>
        <Link href="/club" className={ui.btnSun}>
          Club points
        </Link>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <AccountNav active="orders" />
        <div className="flex min-w-0 flex-col gap-4">
          <h2 className="font-display text-3xl font-bold">My orders</h2>
          {SAMPLE_ORDERS.map((o) => (
            <article key={o.id} className={`${ui.card} flex flex-col gap-4 p-5 sm:p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong>Order #{o.id}</strong>
                  <span className="text-muted">
                    {" "}
                    · Placed {o.placedOn} · {o.items.length} {o.items.length === 1 ? "item" : "items"}
                  </span>
                </span>
                <StatusPill order={o} />
              </div>
              {o.items.map((i) => (
                <OrderItem key={i.slug} {...i} />
              ))}
              <div className="flex flex-wrap items-center gap-3">
                <Link href={`/account/orders/${o.id}`} className={ui.btnInk}>
                  {o.step === "delivered" ? "View order" : "Track order"}
                </Link>
                {o.exchangeUntil ? (
                  <>
                    <Link href={`/account/orders/${o.id}/return`} className={ui.btnSun}>
                      Exchange or return
                    </Link>
                    <span className="text-sm text-muted">Open till {o.exchangeUntil}</span>
                  </>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
