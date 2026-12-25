import type { Metadata } from "next";
import Link from "next/link";
import { AccountFrame } from "@/components/AccountFrame";
import { formatPhone, requireCustomer } from "@/lib/session";
import { ui } from "@/lib/ui";
import { logout } from "./actions";

export const metadata: Metadata = { title: "My account", robots: { index: false } };

export default function AccountPage() {
  return (
    <AccountFrame active="orders" title="My account" intro="Your orders, exchanges and saved stuff in one place.">
      <AccountHome />
    </AccountFrame>
  );
}

async function AccountHome() {
  const customer = await requireCustomer("/account");

  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className={`${ui.card} flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6`}>
        <div className="min-w-0">
          {customer.name ? <p className="font-display text-2xl font-bold break-words">Hi, {customer.name}</p> : null}
          <p>
            Logged in as <strong>{formatPhone(customer.phone)}</strong>
          </p>
        </div>
        <form action={logout}>
          <button type="submit" className={ui.btnPaper}>
            Log out
          </button>
        </form>
      </div>

      {customer.name ? null : (
        <p className="rounded-2xl border-[2.5px] border-dashed border-ink px-5 py-4">
          Save your{" "}
          <Link href="/account/profile" className="font-extrabold underline">
            name
          </Link>{" "}
          and a{" "}
          <Link href="/account/addresses" className="font-extrabold underline">
            delivery address
          </Link>{" "}
          now, and checkout will be quicker later.
        </p>
      )}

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
