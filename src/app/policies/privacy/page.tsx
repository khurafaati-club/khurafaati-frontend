import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout, PolicySection } from "@/components/PolicyLayout";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy", description: "What data Khurafaati collects and how it's used." };

// OUTLINE — fill in every [bracket] and have a lawyer review this page before launch.
export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout slug="privacy">
      <p className="font-bold">[Draft outline. Have this reviewed by a lawyer before launch.]</p>
      <PolicySection title="Who we are">
        <p>
          This website is run by {site.business.legalName}, {site.business.address}.
        </p>
      </PolicySection>
      <PolicySection title="What we collect">
        <ul>
          <li>Details you give us: name, phone number, email and delivery address when you order, log in or contact us.</li>
          <li>When you log in: your phone number, the network (IP) address and browser you asked from, and when. We keep each code request for 30 days, to stop abuse, then delete it.</li>
          <li>Google reCAPTCHA checks that a person, not a bot, asks for a login code. It works under Google&apos;s Privacy Policy and Terms.</li>
          <li>Order and payment details. Card and UPI details are handled by {site.policy.paymentPartner}; we never see or store them.</li>
          <li>[Basic usage data from analytics tools, if you add any.]</li>
        </ul>
      </PolicySection>
      <PolicySection title="Stored on your device">
        <p>
          Your cart and wishlist are saved in your browser (local storage) so they survive a refresh. When you log in, a cookie keeps you logged in: it holds only a random code, lasts until you log out or 90 days pass without a visit, and page scripts can&apos;t read it. Clearing your browser data removes all of these. [List any other cookies or analytics you add.]
        </p>
      </PolicySection>
      <PolicySection title="How we use it">
        <p>To deliver your orders, send order updates on WhatsApp, SMS or email, handle exchanges and refunds, answer your messages and, [if you opt in], tell you about new drops.</p>
      </PolicySection>
      <PolicySection title="Who we share it with">
        <p>Only the partners needed to run your order: our payment partner, courier partners, our SMS partner for login codes (Message Central) and [messaging provider]. We don&apos;t sell your data.</p>
      </PolicySection>
      <PolicySection title="Your choices">
        <p>
          You can see and change your name, email and saved addresses any time under{" "}
          <Link href="/account/profile" className="underline">
            My account
          </Link>
          . You can also ask us to show, correct or delete your data, or to stop marketing messages, by writing to {site.contact.email}. [How long you keep data and your legal basis go here.]
        </p>
      </PolicySection>
      <PolicySection title="Questions or complaints">
        <p>
          Contact our <Link href="/contact#grievance" className="underline">grievance officer</Link>, {site.grievance.name}, at {site.grievance.email}.
        </p>
      </PolicySection>
    </PolicyLayout>
  );
}
