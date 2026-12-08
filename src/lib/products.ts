/**
 * Product catalogue.
 *
 * DRAFT DATA — the names below are drafts and the sizes are a guess. Check
 * them before launch (or load products from Shopify /
 * your backend later). Leave `price` as null until you have real prices:
 * the site shows "Price TBA" for those products.
 */

export type Category = "tee" | "hoodie" | "sweatshirt";
export type Size = "S" | "M" | "L" | "XL" | "XXL";

export type Product = {
  slug: string;
  name: string;
  category: Category;
  /** Garment colour: the colour-filter swatch, and the drawing when there's no photo */
  color: string;
  colorName: string;
  /** Photo in public/, e.g. "/products/hey-duck.jpg"; shown uncropped. Without one, a drawn garment stands in */
  image?: string;
  /** Colour of the print word on the drawn garment */
  ink?: string;
  /** Background colour of the product tile; for a photo, match its backdrop so the photo's edges don't show */
  tint: string;
  /** Short word printed on the drawn garment */
  word?: string;
  sizes: Size[];
  /** Price in rupees; null until set */
  price: number | null;
  description: string;
  isNew?: boolean;
};

export const ALL_SIZES: Size[] = ["S", "M", "L", "XL", "XXL"];

export const CATEGORIES: { id: Category; label: string; plural: string; blurb: string }[] = [
  { id: "tee", label: "T-shirt", plural: "T-shirts", blurb: "Doodles, desi jokes and pure nonsense, printed big." },
  { id: "hoodie", label: "Hoodie", plural: "Hoodies", blurb: "Cosy pullovers for chilly-day mischief." },
  { id: "sweatshirt", label: "Sweatshirt", plural: "Sweatshirts", blurb: "Crewnecks for the in-between weather." },
];

const DESCRIPTION = "[Product description — fabric, GSM, fit and print method.]";

export const PRODUCTS: Product[] = [
  { slug: "wtf-squad", name: "WTF Squad", category: "tee", color: "#4B4F57", colorName: "Charcoal", image: "/products/wtf-squad.jpg", tint: "#F9F9F9", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION },
  { slug: "khurafaati-signature-hoodie", name: "Khurafaati Signature Hoodie", category: "hoodie", color: "#1A1A1A", colorName: "Black", image: "/products/khurafaati-signature-hoodie.jpg", tint: "#FFFFFF", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION },
  { slug: "little-warrior", name: "Little Warrior", category: "tee", color: "#EE6B1E", colorName: "Orange", image: "/products/little-warrior.jpg", tint: "#FEFEFE", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION },
  { slug: "power-up", name: "Power Up", category: "tee", color: "#EE6B1E", colorName: "Orange", image: "/products/power-up.jpg", tint: "#F2F2F2", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION },
  { slug: "hey-duck", name: "Hey Duck", category: "tee", color: "#4A3B30", colorName: "Brown", image: "/products/hey-duck.jpg", tint: "#FFFFFF", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION },
  { slug: "nap-mode", name: "Nap Mode", category: "tee", color: "#1A1A1A", colorName: "Black", image: "/products/nap-mode.jpg", tint: "#FFFFFF", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION },
  { slug: "flex-mode", name: "Flex Mode", category: "tee", color: "#D6C2A0", colorName: "Beige", image: "/products/flex-mode.jpg", tint: "#A8A59F", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION },
  { slug: "kuch-bhi-karu", name: "Kuch Bhi Karu", category: "tee", color: "#1A1A1A", colorName: "Black", image: "/products/kuch-bhi-karu.jpg", tint: "#FFFFFF", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION },
  // Original designs; the photos are rendered mockups on a #F5F3EE backdrop
  { slug: "thoda-khurafaati-hoodie", name: "Thoda Khurafaati", category: "hoodie", color: "#1E1F24", colorName: "Black", image: "/products/thoda-khurafaati-hoodie.jpg", tint: "#F5F3EE", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION, isNew: true },
  { slug: "aalsi-club-hoodie", name: "Aalsi Club", category: "hoodie", color: "#5B6638", colorName: "Olive", image: "/products/aalsi-club-hoodie.jpg", tint: "#F5F3EE", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION, isNew: true },
  { slug: "chai-over-everything-hoodie", name: "Chai > Everything", category: "hoodie", color: "#E4D8BF", colorName: "Oat", image: "/products/chai-over-everything-hoodie.jpg", tint: "#F5F3EE", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION, isNew: true },
  { slug: "jugaad-certified-sweatshirt", name: "Jugaad Certified", category: "sweatshirt", color: "#A9ABAF", colorName: "Grey Melange", image: "/products/jugaad-certified-sweatshirt.jpg", tint: "#F5F3EE", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION, isNew: true },
  { slug: "overthinker-pro-max-sweatshirt", name: "Overthinker Pro Max", category: "sweatshirt", color: "#24304D", colorName: "Navy", image: "/products/overthinker-pro-max-sweatshirt.jpg", tint: "#F5F3EE", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION, isNew: true },
  { slug: "pagalpanti-dept-sweatshirt", name: "Pagalpanti Dept.", category: "sweatshirt", color: "#D49B2C", colorName: "Mustard", image: "/products/pagalpanti-dept-sweatshirt.jpg", tint: "#F5F3EE", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION, isNew: true },
];

export const COLOURS = Array.from(
  new Map(PRODUCTS.map((p) => [p.colorName, p.color])).entries(),
).map(([name, hex]) => ({ name, hex }));

export function getProduct(slug: string) {
  return PRODUCTS.find((p) => p.slug === slug);
}

export function categoryLabel(c: Category) {
  return CATEGORIES.find((x) => x.id === c)?.label ?? c;
}

export function formatPrice(price: number | null) {
  if (price == null) return "Price TBA";
  return `₹${price.toLocaleString("en-IN")}`;
}

export function isCategory(value: string | null | undefined): value is Category {
  return value === "tee" || value === "hoodie" || value === "sweatshirt";
}
