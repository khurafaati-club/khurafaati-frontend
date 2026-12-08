import type { Metadata } from "next";
import { PreviewNotice } from "@/components/PreviewNotice";
import { TrackOrderView } from "@/components/TrackOrderView";
import { ui } from "@/lib/ui";

export const metadata: Metadata = { title: "Track your order", description: "Track a Khurafaati order with your order ID. No login needed." };

export default function TrackOrderPage() {
  return (
    <section className={`${ui.page} pt-8 pb-20 lg:pt-12`}>
      <PreviewNotice>Tracking shows sample orders until orders are connected. Try order ID KH100231.</PreviewNotice>
      <h1 className={ui.h1}>Track your order</h1>
      <p className="mt-2 mb-8 text-lg text-muted">No login needed.</p>
      <TrackOrderView />
    </section>
  );
}
