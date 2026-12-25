import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { ui } from "@/lib/ui";
import { AccountNav, type AccountSection } from "./AccountNav";

/**
 * The frame of every account page: title, club link and menu. The frame is static and shows at
 * once; `children` reads the session, so it's filled in per request (logged-out visitors go to
 * /login from there).
 */
export function AccountFrame({ active, title, intro, children }: { active: AccountSection; title: string; intro: string; children: ReactNode }) {
  return (
    <section className={`${ui.page} pt-8 pb-20 lg:pt-12`}>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className={ui.h1}>{title}</h1>
          <p className="mt-1 text-muted">{intro}</p>
        </div>
        <Link href="/club" className={ui.btnSun}>
          Club points
        </Link>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
        <AccountNav active={active} />
        <Suspense fallback={<div className={`${ui.card} h-40`} />}>{children}</Suspense>
      </div>
    </section>
  );
}
