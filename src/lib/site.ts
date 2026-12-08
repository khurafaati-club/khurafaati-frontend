/**
 * Site-wide copy in one place. Replace every [BRACKETED] value before launch.
 */
export const site = {
  name: "Khurafaati",
  tagline: "Wear the nonsense.",
  description: "Tees, hoodies and sweatshirts for people who take fun very seriously.",
  announcement: "[Announcement — launch offer, free shipping above ₹X, etc.]",
  dropName: "[DROP NAME]",
  instagram: { handle: "@khurafaati_club", url: "https://instagram.com/khurafaati_club" },
  heroNotes: ["[Shipping info]", "[Returns policy]", "[COD / UPI]"],
  perks: [
    { icon: "truck", title: "Shipping", text: "[Delivery time & charges]" },
    { icon: "swap", title: "Easy exchanges", text: "[Your exchange policy]" },
    { icon: "lock", title: "Secure checkout", text: "[UPI · cards · COD]" },
    { icon: "chat", title: "Need help?", text: "[WhatsApp / email]" },
  ],
  marquee: ["WEAR THE NONSENSE", "THODA KHURAFAATI", "DOODLES ON COTTON"],

  /** How customers reach you. `whatsappUrl` is https://wa.me/ followed by the number with country code, digits only. */
  contact: {
    whatsapp: "[+91 XXXXX XXXXX]",
    whatsappUrl: "https://wa.me/91XXXXXXXXXX",
    email: "[hello@khurafaati.in]",
    hours: "[Mon–Sat, 10 am–7 pm]",
    replyTime: "[2] hours",
  },

  /** Shown in the footer and on Contact, as the Consumer Protection (E-Commerce) Rules, 2020 require. */
  business: {
    legalName: "[LEGAL ENTITY NAME]",
    address: "[Registered address, City, State – PIN]",
    gstin: "[XXXXXXXXXXXXXXX]",
  },
  grievance: {
    name: "[Name]",
    designation: "[Designation]",
    email: "[grievance@khurafaati.in]",
    phone: "[+91 XXXXX XXXXX]",
  },

  /** The numbers your policies, checkout and help pages quote. */
  policy: {
    dispatchHours: "[48]",
    metroDays: "[2–4]",
    restDays: "[4–7]",
    freeShippingAbove: "₹[X]",
    expressFee: "₹[X]",
    prepaidDiscount: "[5]%",
    codFee: "₹[X]",
    exchangeDays: "[7]",
    refundDays: "[5–7]",
    damageReportHours: "[48]",
    paymentPartner: "[Razorpay]",
    lastUpdated: "[1 Dec 2026]",
  },
} as const;
