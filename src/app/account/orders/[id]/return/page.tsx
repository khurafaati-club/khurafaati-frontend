import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PreviewNotice } from "@/components/PreviewNotice";
import { ReturnRequestForm } from "@/components/ReturnRequestForm";
import { getSampleOrder, SAMPLE_ORDERS } from "@/lib/sample-orders";

export const metadata: Metadata = { title: "Exchange or return", robots: { index: false } };

// After the product list (the root layout reads it) is refreshed, the first visitor waits a moment while the page is rebuilt.
// Without this, Next.js refuses to rebuild a page with a [part] in its address on a visit: a 500.
export const instant = false;

export function generateStaticParams() {
  return SAMPLE_ORDERS.map((o) => ({ id: o.id }));
}

export default function ReturnPage(props: PageProps<"/account/orders/[id]/return">) {
  return (
    <section className="mx-auto max-w-[640px] px-4 pt-8 pb-20 sm:pt-12">
      <PreviewNotice>Requests can&apos;t be sent yet. They switch on once orders are connected.</PreviewNotice>
      <Suspense fallback={<p className="text-muted">Loading order…</p>}>
        <ReturnRequest params={props.params} />
      </Suspense>
    </section>
  );
}

async function ReturnRequest({ params }: { params: PageProps<"/account/orders/[id]/return">["params"] }) {
  const { id } = await params;
  const order = getSampleOrder(id);
  if (!order) notFound();

  return (
    <>
      <Link href={`/account/orders/${order.id}`} className="font-extrabold underline">
        ← Order #{order.id}
      </Link>
      <h1 className="mt-3 mb-6 font-display text-4xl font-bold tracking-tight sm:text-5xl">Exchange or return</h1>
      {order.exchangeUntil ? (
        <ReturnRequestForm order={order} />
      ) : (
        <p className="rounded-3xl border-[2.5px] border-ink bg-paper p-6 text-lg">
          {order.step === "delivered" ? "The exchange window for this order has closed." : "Exchanges and returns open once your order is delivered."}{" "}
          <Link href="/contact" className="font-extrabold underline">
            Contact us
          </Link>{" "}
          if something&apos;s wrong.
        </p>
      )}
    </>
  );
}
