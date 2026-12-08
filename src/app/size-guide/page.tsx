import type { Metadata } from "next";
import { SizeGuideView } from "@/components/SizeGuideView";
import { site } from "@/lib/site";
import { ui } from "@/lib/ui";

export const metadata: Metadata = { title: "Size guide", description: "Khurafaati size charts for T-shirts, hoodies and sweatshirts, in inches and cm." };

export default function SizeGuidePage() {
  return (
    <section className={`${ui.page} flex flex-col gap-8 pt-10 pb-20 lg:pt-14`}>
      <div>
        <h1 className={ui.h1}>Size guide</h1>
        <p className="mt-2 text-lg text-muted">Measurements are of the garment laid flat, not your body.</p>
      </div>
      <SizeGuideView />
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-[2.5px] border-ink bg-mint p-6 sm:p-8">
        <div>
          <h2 className="font-display text-3xl font-bold">Still unsure?</h2>
          <p className="mt-1">Send us your height and usual size on WhatsApp. We&apos;ll pick for you, and size exchanges are free.</p>
        </div>
        <a href={site.contact.whatsappUrl} className={ui.btnInk}>
          Ask on WhatsApp
        </a>
      </div>
    </section>
  );
}
