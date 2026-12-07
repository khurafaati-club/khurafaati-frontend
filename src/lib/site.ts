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
} as const;
