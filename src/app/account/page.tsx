import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AccountNav } from "@/components/AccountNav";
import { formatPhone, requireCustomer } from "@/lib/session";
import { ui } from "@/lib/ui";
import { logout } from "./actions";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default function AccountPage() {
  return (
    <section className={`${ui.page} pt-8 pb-20 lg:pt-12`}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={ui.h1}>My account</h1>
          <p className="mt-1 text-muted">Your orders, exchanges and saved stuff in one place.</p>
        </div>
        <Link href="/club" className={ui.btnSun}>
          Club points
        </Link>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <AccountNav active="orders" />
        {/* Reads the session, so it renders per request; logged-out visitors go to /login. */}
        <Suspense fallback={<div className={`${ui.card} h-40`} />}>
          <AccountHome />
        </Suspense>
      </div>
    </section>
  );
}

async function AccountHome() {
  const customer = await requireCustomer("/account");

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className={`${ui.card} flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6`}>
        <p>
          Logged in as <strong>{formatPhone(customer.phone)}</strong>
        </p>
        <form action={logout}>
          <button type="submit" className={ui.btnPaper}>
            Log out
          </button>
        </form>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="font-display text-3xl font-bold">My orders</h2>
        <div className={`${ui.card} flex flex-col items-start gap-3 p-5 sm:p-6`}>
          <p>No orders yet. Once checkout opens, everything you order shows up here, with tracking and exchanges.</p>
          <Link href="/shop" className={ui.btnInk}>
            Browse the shop
          </Link>
        </div>
      </div>
    </div>
  );
}
