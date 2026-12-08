import type { Metadata } from "next";
import Link from "next/link";
import { OrderItem } from "@/components/OrderParts";
import { PreviewNotice } from "@/components/PreviewNotice";
import { SAMPLE_ORDERS } from "@/lib/sample-orders";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

export const metadata: Metadata = { title: "Order confirmed", robots: { index: false } };

const PROGRESS = [
  { label: "Placed", note: "Just now", done: true },
  { label: "Packed", note: `Within ${site.policy.dispatchHours} hours`, done: false },
  { label: "Shipped", note: "Tracking link on WhatsApp", done: false },
  { label: "Delivered", note: "By the date above", done: false },
];

export default function OrderConfirmedPage() {
  const order = SAMPLE_ORDERS[0];
  return (
    <section className="mx-auto max-w-[1100px] px-4 pt-8 pb-20 sm:px-8 lg:pt-12">
      <PreviewNotice>This is how the page looks after a real order. It shows a sample order until checkout is live.</PreviewNotice>

      <div className="flex flex-col gap-6">
        <div className="flex flex-wrap items-center gap-6 rounded-[32px] border-[2.5px] border-ink bg-paper p-7 shadow-[10px_10px_0_#5C8A5A] sm:p-10">
          <svg aria-hidden="true" width="88" height="88" viewBox="0 0 100 100" className="shrink-0 -rotate-6">
            <polygon points="50,6 61,36 94,38 68,58 77,91 50,72 23,91 32,58 6,38 39,36" fill="#F5C542" stroke="#1F2233" strokeWidth="5" strokeLinejoin="round" />
            <path d="M37 50l9 9 17-19" fill="none" stroke="#1F2233" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <div className="flex min-w-[260px] flex-1 flex-col gap-2">
            <h1 className={ui.h1}>Order placed!</h1>
            <p className="text-lg">
              Order <strong>#{order.id}</strong> is confirmed.
            </p>
            <p className="text-muted">We&apos;ll send every update on WhatsApp and SMS.</p>
          </div>
          <div className="rounded-2xl border-[2.5px] border-ink bg-mint px-5 py-3.5">
            <span className="block text-sm font-extrabold">Arriving by</span>
            <span className="font-display text-2xl font-bold">{order.eta}</span>
          </div>
        </div>

        <ol aria-label="Order progress" className={`${ui.card} grid grid-cols-2 gap-4 p-5 sm:grid-cols-4`}>
          {PROGRESS.map((s) => (
            <li key={s.label} className="flex flex-col gap-2">
              <span className={`h-2.5 rounded-full border-2 border-ink ${s.done ? "bg-green" : "bg-sand"}`} />
              <strong>{s.label}</strong>
              <span className="text-sm text-muted">{s.note}</span>
            </li>
          ))}
        </ol>

        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className={`${ui.card} flex flex-col gap-4 p-6`}>
            <h2 className="font-display text-2xl font-bold">Your nonsense ({order.items.length})</h2>
            {order.items.map((i) => (
              <OrderItem key={i.slug} {...i} thumb={80} />
            ))}
          </div>
          <div className={`${ui.card} flex flex-col gap-4 p-6`}>
            <div>
              <strong className="text-sm">Delivering to</strong>
              <p className="text-muted">{order.address.join(", ")}</p>
            </div>
            <div>
              <strong className="text-sm">Payment</strong>
              <p className="text-muted">Paid by {order.payment}</p>
            </div>
            <Link href={`/account/orders/${order.id}`} className={ui.btnInk}>
              Track this order
            </Link>
            <Link href="/shop" className={ui.btnPaper}>
              Keep shopping
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-[2.5px] border-ink bg-forest p-6 text-paper sm:p-8">
          <div>
            <h2 className="font-display text-2xl font-bold sm:text-3xl">Earn Club points on every order</h2>
            <p>Club members get early access to drops and members-only prices.</p>
          </div>
          <Link href="/club" className={ui.btnSun}>
            See Club perks
          </Link>
        </div>
      </div>
    </section>
  );
}
