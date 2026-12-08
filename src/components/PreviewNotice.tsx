import type { ReactNode } from "react";

/** Marks a page whose data or final action isn't live until a backend is connected. */
export function PreviewNotice({ children }: { children: ReactNode }) {
  return (
    <p role="note" className="mb-6 rounded-2xl border-[2.5px] border-dashed border-ink bg-sun/40 px-5 py-3 text-[15px] font-bold">
      <span className="mr-2 rounded-full bg-ink px-2.5 py-0.5 text-xs tracking-wide text-cream">PREVIEW</span>
      {children}
    </p>
  );
}
