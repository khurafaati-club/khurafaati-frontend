"use client";

import Link from "next/link";
import { ui } from "@/lib/ui";

/** Shown when an account page can't load, e.g. the backend is down or too slow. */
export default function AccountError({ retry }: { retry: () => void }) {
  return (
    <section className={`${ui.page} flex flex-col items-start gap-5 py-24`}>
      <h1 className={ui.h1}>We couldn&apos;t load this page.</h1>
      <p className="text-lg text-muted">Nothing is lost. Give it a moment and try again.</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => retry()} className={ui.btnInk}>
          Try again
        </button>
        <Link href="/help" className={ui.btnPaper}>
          Help centre
        </Link>
      </div>
    </section>
  );
}
