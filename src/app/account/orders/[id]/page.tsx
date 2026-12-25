import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { OrderItem, OrderTimeline, StatusPill } from "@/components/OrderParts";
import { PreviewNotice } from "@/components/PreviewNotice";
import { getSampleOrder, SAMPLE_ORDERS } from "@/lib/sample-orders";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

export const metadata: Metadata = { title: "Order details", robots: { index: false } };

// After the product list (the root layout reads it) is refreshed, the first visitor waits a moment while the page is rebuilt.
// Without this, Next.js refuses to rebuild a page with a [part] in its address on a visit: a 500.
export const instant = false;

export function generateStaticParams() {
  return SAMPLE_ORDERS.map((o) => ({ id: o.id }));
}

export default function OrderPage(props: PageProps<"/account/orders/[id]">) {
  return (
    <section className="mx-auto max-w-[1180px] px-4 pt-8 pb-20 sm:px-8 lg:pt-12">
      <PreviewNotice>This is a sample order. Real orders and live tracking appear once orders are connected.</PreviewNotice>
      <Suspense fallback={<p className="text-muted">Loading order…</p>}>
        <OrderDetails params={props.params} />
      </Suspense>
    </section>
  );
}

async function OrderDetails({ params }: { params: PageProps<"/account/orders/[id]">["params"] }) {
  const { id } = await params;
  const order = getSampleOrder(id);
  if (!order) notFound();
  const delivered = order.step === "delivered";

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-2 text-sm text-muted">
        <Link href="/account" className="hover:text-ink">
          My orders
        </Link>{" "}
        / #{order.id}
      </nav>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">Order #{order.id}</h1>
          <p className="mt-1 text-muted">
            Placed on {order.placedOn} · Paid by {order.payment}
          </p>
        </div>
        <StatusPill order={order} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <div className={`${ui.card} p-6 shadow-[8px_8px_0_#2F6FB0] sm:p-7`}>
            <div className="mb-5 flex flex-wrap justify-between gap-3">
              <div>
                <span className="text-sm font-extrabold">{delivered ? "Delivered" : "Arriving by"}</span>
                <h2 className="font-display text-3xl font-bold">{delivered ? order.timeline.delivered : order.eta}</h2>
              </div>
              {order.courier ? (
                <p className="text-sm text-muted sm:text-right">
                  {order.courier.name} · AWB <strong className="text-ink">{order.courier.awb}</strong>
                  <br />
                  Live tracking link comes on WhatsApp
                </p>
              ) : null}
            </div>
            <OrderTimeline order={order} />
          </div>

          <div className={`${ui.card} flex flex-col gap-4 p-6`}>
            <h2 className="font-display text-2xl font-bold">Items</h2>
            {order.items.map((i) => (
              <OrderItem key={i.slug} {...i} thumb={80}>
                {order.exchangeUntil ? (
                  <Link href={`/account/orders/${order.id}/return`} className={ui.btnSun}>
                    Exchange or return
                  </Link>
                ) : null}
              </OrderItem>
            ))}
            <p className="text-sm text-muted">
              {order.exchangeUntil
                ? `Exchanges and returns are open till ${order.exchangeUntil}. Free pickup from your address.`
                : delivered
                  ? "The exchange window for this order has closed."
                  : `Exchanges and returns open once it's delivered, for ${site.policy.exchangeDays} days.`}
            </p>
          </div>
        </div>

        <aside className="flex flex-col gap-6">
          <div className={`${ui.card} p-6`}>
            <h2 className="mb-2 font-display text-xl font-bold">Delivery address</h2>
            <p className="text-muted">
              {order.address.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </p>
          </div>
          <div className="flex flex-col gap-3 rounded-3xl border-[2.5px] border-ink bg-peach p-6">
            <h2 className="font-display text-xl font-bold">Something not right?</h2>
            <p className="text-[15px]">Orders can&apos;t be cancelled once shipped. You can still return it after delivery.</p>
            <a href={site.contact.whatsappUrl} className={ui.btnInk}>
              Chat with us on WhatsApp
            </a>
          </div>
        </aside>
      </div>
    </>
  );
}
