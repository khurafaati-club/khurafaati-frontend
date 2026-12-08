import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout, PolicySection, PolicySummary } from "@/components/PolicyLayout";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Returns & exchanges", description: "How exchanges and returns work at Khurafaati." };

const p = site.policy;

export default function ReturnsPolicyPage() {
  return (
    <PolicyLayout
      slug="returns"
      summary={
        <PolicySummary
          items={[
            { big: `${p.exchangeDays} days`, small: "to exchange or return, from delivery", tone: "bg-sun" },
            { big: "Free pickup", small: "from your doorstep", tone: "bg-mint" },
            { big: `${p.refundDays} days`, small: "for refunds after pickup", tone: "bg-sky" },
          ]}
        />
      }
    >
      <PolicySection title="What you can send back">
        <p>
          Unworn, unwashed items with the tags still on, within {p.exchangeDays} days of delivery. Custom and bulk orders, and items marked <strong>final sale</strong>, can&apos;t be returned unless they
          arrive damaged or wrong.
        </p>
      </PolicySection>
      <PolicySection title="How to ask for an exchange or return">
        <ol>
          <li>
            Go to <Link href="/account" className="underline">My orders</Link>, or <Link href="/track-order" className="underline">Track order</Link> if you checked out as a guest.
          </li>
          <li>Pick the item, choose exchange or return, and tell us why.</li>
          <li>Our courier picks it up in [2–3] days. Keep the tags on.</li>
          <li>Once it passes a quick check, we ship your new size or start your refund.</li>
        </ol>
      </PolicySection>
      <PolicySection title="Exchanges">
        <p>Size exchanges are free, [once per item], and depend on stock. If your size is gone, we refund you instead.</p>
      </PolicySection>
      <PolicySection title="Refunds">
        <p>
          Prepaid orders are refunded to the original payment method within {p.refundDays} working days of the check. For cash-on-delivery orders we refund to a UPI ID or bank account you share.
          Shipping and COD fees are [not refundable].
        </p>
      </PolicySection>
      <PolicySection title="Damaged or wrong item">
        <p>Tell us within {p.damageReportHours} hours of delivery with a photo, and we&apos;ll replace it or refund you in full, including shipping.</p>
      </PolicySection>
    </PolicyLayout>
  );
}
