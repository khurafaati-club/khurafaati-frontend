import { site } from "./site";

const p = site.policy;

/** Help-centre FAQs. Numbers come from `site.policy`, so they stay in step with the policy pages. */
export const FAQS: { q: string; a: string }[] = [
  {
    q: "When will my order arrive?",
    a: `We ship within ${p.dispatchHours} hours. Metro cities usually get it in ${p.metroDays} days, the rest of India in ${p.restDays} days. You'll get the tracking link on WhatsApp and SMS the moment it ships.`,
  },
  {
    q: "Do you have cash on delivery?",
    a: `Yes, on most PIN codes. COD has a ${p.codFee} handling fee and we confirm COD orders on WhatsApp before shipping. Prepaid orders get an extra ${p.prepaidDiscount} off.`,
  },
  {
    q: "How do size exchanges work?",
    a: `Ask for an exchange from My orders, or from Track order if you checked out as a guest, within ${p.exchangeDays} days of delivery. We pick up the old one for free and ship the new size while it's in stock.`,
  },
  {
    q: "Can I return something for a refund?",
    a: `Yes, within ${p.exchangeDays} days of delivery, unworn and with the tags on. Custom and bulk orders and final-sale items can't be returned unless they arrive damaged or wrong.`,
  },
  {
    q: "When will I get my refund?",
    a: `Within ${p.refundDays} working days of the returned item passing a quick check. Prepaid orders go back to the original payment method; cash-on-delivery orders to a UPI ID or bank account you share.`,
  },
  { q: "Can I cancel my order?", a: "Yes, for free until it ships. After that, you can return it once it's delivered." },
  {
    q: "My item arrived damaged or wrong",
    a: `Send us a photo within ${p.damageReportHours} hours of delivery and we'll replace it or refund you in full, including shipping.`,
  },
  { q: "How do I wash it so the print lasts?", a: "[Your care instructions, e.g. wash inside out in cold water, don't bleach, don't iron on the print.]" },
];
