import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout, PolicySection } from "@/components/PolicyLayout";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of use", description: "The terms for using the Khurafaati website and buying from it." };

// OUTLINE — fill in every [bracket] and have a lawyer review this page before launch.
export default function TermsPage() {
  return (
    <PolicyLayout slug="terms">
      <p className="font-bold">[Draft outline. Have this reviewed by a lawyer before launch.]</p>
      <PolicySection title="About these terms">
        <p>
          These terms cover using this website and buying from {site.business.legalName} (GSTIN {site.business.gstin}). By placing an order you agree to them.
        </p>
      </PolicySection>
      <PolicySection title="Products and prices">
        <p>
          Prices are in Indian rupees and include all taxes. Colours can look slightly different on screen. Every product page shows its size chart and country of origin. [Add manufacturer or
          marketer details as the Legal Metrology rules require.]
        </p>
      </PolicySection>
      <PolicySection title="Orders">
        <p>
          An order is confirmed once payment goes through, or once we confirm a cash-on-delivery order on WhatsApp. We may cancel an order if an item is out of stock or a price was listed wrongly,
          and refund you in full.
        </p>
      </PolicySection>
      <PolicySection title="Shipping, returns and refunds">
        <p>
          See <Link href="/policies/shipping" className="underline">Shipping &amp; delivery</Link>, <Link href="/policies/returns" className="underline">Returns &amp; exchanges</Link> and{" "}
          <Link href="/policies/refunds" className="underline">Cancellations &amp; refunds</Link>.
        </p>
      </PolicySection>
      <PolicySection title="Our designs">
        <p>All designs, artwork, photos and text on this site belong to Khurafaati. Please don&apos;t copy or sell them without permission.</p>
      </PolicySection>
      <PolicySection title="Liability and disputes">
        <p>[Limits of liability.] These terms follow Indian law, and courts in [City] handle any disputes.</p>
      </PolicySection>
    </PolicyLayout>
  );
}
