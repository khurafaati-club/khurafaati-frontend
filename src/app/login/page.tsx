import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/LoginForm";
import { getCustomer, getRecaptchaSiteKey, safeNext } from "@/lib/session";
import { ui } from "@/lib/ui";

export const metadata: Metadata = { title: "Login or sign up", robots: { index: false } };

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <section className="mx-auto max-w-[480px] px-4 pt-8 pb-20 sm:pt-12">
      <span className="inline-block -rotate-3 rounded-full border-2 border-ink bg-sun px-3 py-1 text-sm font-extrabold">No passwords. Just one OTP.</span>
      <h1 className="mt-3 font-display text-5xl leading-[1.05] font-bold tracking-tight">Login or sign up</h1>
      <div className="mt-3 flex flex-wrap gap-2 text-sm font-extrabold">
        <span className="rounded-full border-2 border-ink bg-sky px-3 py-0.5">Track orders</span>
        <span className="rounded-full border-2 border-ink bg-peach px-3 py-0.5">Faster checkout</span>
        <span className="rounded-full border-2 border-ink bg-mint px-3 py-0.5">Club points</span>
      </div>

      {/* Reads the session cookie and ?next=, so it renders per request. */}
      <Suspense fallback={<div className={`${ui.card} mt-6 h-[188px] shadow-[6px_6px_0_#1F2233]`} />}>
        <Form searchParams={props.searchParams} />
      </Suspense>

      <p className="mt-5 text-center text-[13px] text-muted">
        By continuing you agree to our{" "}
        <Link href="/policies/terms" className="underline">
          Terms
        </Link>{" "}
        and{" "}
        <Link href="/policies/privacy" className="underline">
          Privacy policy
        </Link>
        . We never post or share your number.
      </p>
      <p className="mt-6 rounded-2xl border-[2.5px] border-dashed border-ink p-4 text-center">
        Just browsing?{" "}
        <Link href="/shop" className="font-extrabold underline">
          Keep shopping
        </Link>
      </p>
    </section>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const next = safeNext((await searchParams).next);
  // Already logged in: nothing to do here. If the backend can't say, show the form anyway.
  if (await getCustomer().catch(() => null)) redirect(next);
  return <LoginForm next={next} recaptchaSiteKey={await getRecaptchaSiteKey()} />;
}
