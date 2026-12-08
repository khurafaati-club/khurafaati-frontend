import type { Metadata } from "next";
import { PolicyLayout, PolicySection } from "@/components/PolicyLayout";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Cancellations & refunds", description: "How to cancel a Khurafaati order and when refunds arrive." };

const p = site.policy;

export default function RefundsPolicyPage() {
  return (
    <PolicyLayout slug="refunds">
      <PolicySection title="Cancelling an order">
        <p>You can cancel for free until your order ships: WhatsApp us or use the contact form with your order ID. Once it has shipped, you can return it after delivery instead.</p>
        <p>We may cancel an order if an item turns out to be out of stock or a price was listed wrongly. If that happens, we refund you in full.</p>
      </PolicySection>
      <PolicySection title="When refunds arrive">
        <ul>
          <li>Cancelled prepaid orders: refunded to the original payment method within {p.refundDays} working days.</li>
          <li>Returns: within {p.refundDays} working days of the item passing a quick check.</li>
          <li>Cash-on-delivery orders: refunded to a UPI ID or bank account you share with us.</li>
          <li>A failed payment that still took money from your account is usually reversed by your bank within [5–7] working days.</li>
        </ul>
      </PolicySection>
      <PolicySection title="Fees">
        <p>Shipping charges and the cash-on-delivery fee are [not refundable], except when an item arrives damaged or wrong.</p>
      </PolicySection>
      <PolicySection title="Payments">
        <p>
          Payments are processed securely by {p.paymentPartner}. We accept UPI, debit and credit cards, netbanking, wallets and cash on delivery. All prices include taxes.
        </p>
      </PolicySection>
    </PolicyLayout>
  );
}
