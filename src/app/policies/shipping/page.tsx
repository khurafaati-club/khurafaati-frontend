import type { Metadata } from "next";
import { PolicyLayout, PolicySection, PolicySummary } from "@/components/PolicyLayout";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Shipping & delivery", description: "Khurafaati delivery times, charges and cash on delivery." };

const p = site.policy;

export default function ShippingPolicyPage() {
  return (
    <PolicyLayout
      slug="shipping"
      summary={
        <PolicySummary
          items={[
            { big: `${p.dispatchHours} hours`, small: "to pack and ship your order", tone: "bg-sun" },
            { big: `${p.metroDays} days`, small: `to metros · ${p.restDays} days elsewhere`, tone: "bg-sky" },
            { big: `Free above ${p.freeShippingAbove}`, small: "on standard delivery", tone: "bg-mint" },
          ]}
        />
      }
    >
      <PolicySection title="Where we deliver">
        <p>Anywhere in India that our courier partners reach. Enter your PIN code at checkout to check. [We don&apos;t ship outside India yet.]</p>
      </PolicySection>
      <PolicySection title="How long it takes">
        <p>
          We pack and ship within {p.dispatchHours} hours of your order (not counting Sundays and public holidays). Delivery then takes {p.metroDays} days to metro cities and {p.restDays} days to the
          rest of India. Express delivery ({p.expressFee}) takes [1–2] days in metros.
        </p>
      </PolicySection>
      <PolicySection title="Charges">
        <ul>
          <li>Standard delivery is free on orders above {p.freeShippingAbove}; below that it costs ₹[X].</li>
          <li>Express delivery costs {p.expressFee}.</li>
          <li>Cash on delivery has a {p.codFee} handling fee. Prepaid orders get {p.prepaidDiscount} off instead.</li>
        </ul>
      </PolicySection>
      <PolicySection title="Tracking">
        <p>The moment your order ships, we send a tracking link on WhatsApp and SMS. You can also track it any time from Track order.</p>
      </PolicySection>
      <PolicySection title="Delays and failed deliveries">
        <p>
          Weather, strikes or festival rushes can slow couriers down; we&apos;ll keep you posted. If a delivery fails because nobody was available or the address was wrong, the courier tries [2] more times
          before returning it to us. [Re-shipping a returned order costs ₹[X].]
        </p>
      </PolicySection>
    </PolicyLayout>
  );
}
