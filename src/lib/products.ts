/**
 * Product catalogue.
 *
 * SAMPLE DATA — the names, colours and sizes below are placeholders from the
 * design. Replace them with your real products (or load them from Shopify /
 * your backend later). Leave `price` as null until you have real prices:
 * the site shows "Price TBA" for those products.
 */

export type Category = "tee" | "hoodie" | "sweatshirt";
export type Size = "S" | "M" | "L" | "XL" | "XXL";

export type Product = {
  slug: string;
  name: string;
  category: Category;
  /** Garment colour shown in the illustration */
  color: string;
  colorName: string;
  /** Colour of the print word on the garment */
  ink: string;
  /** Background colour of the product tile */
  tint: string;
  /** Short word printed on the illustrated garment */
  word: string;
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
  { slug: "bandar-mode-on", name: "Bandar Mode On", category: "tee", color: "#E8833A", colorName: "Orange", ink: "#1F2233", tint: "#FCE3CF", word: "BANDAR", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION, isNew: true },
  { slug: "chai-over-everything", name: "Chai > Everything", category: "tee", color: "#FBF8F1", colorName: "Cream", ink: "#1F2233", tint: "#F5E6B8", word: "CHAI", sizes: ["S", "M", "L", "XL"], price: null, description: DESCRIPTION },
  { slug: "jugaad-certified", name: "Jugaad Certified", category: "tee", color: "#1F2233", colorName: "Navy", ink: "#F5C542", tint: "#E3DDF0", word: "JUGAAD", sizes: ["M", "L", "XL", "XXL"], price: null, description: DESCRIPTION },
  { slug: "overthinker-pro-max", name: "Overthinker Pro Max", category: "tee", color: "#F5C542", colorName: "Yellow", ink: "#1F2233", tint: "#DCE9D6", word: "OVERTHINK", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION, isNew: true },
  { slug: "pagalpanti-hoodie", name: "Pagalpanti Hoodie", category: "hoodie", color: "#2F6FB0", colorName: "Blue", ink: "#FBF8F1", tint: "#D6E4F5", word: "PAGAL", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION, isNew: true },
  { slug: "aalsi-club", name: "Aalsi Club", category: "hoodie", color: "#5C8A5A", colorName: "Green", ink: "#FBF8F1", tint: "#F5E6B8", word: "AALSI", sizes: ["M", "L", "XL"], price: null, description: DESCRIPTION },
  { slug: "thoda-khurafaati", name: "Thoda Khurafaati", category: "sweatshirt", color: "#E8833A", colorName: "Orange", ink: "#1F2233", tint: "#D6E4F5", word: "THODA", sizes: ["S", "M", "L", "XL"], price: null, description: DESCRIPTION },
  { slug: "nonsense-dept", name: "Nonsense Dept.", category: "sweatshirt", color: "#3A3E52", colorName: "Charcoal", ink: "#F5C542", tint: "#FCE3CF", word: "NONSENSE", sizes: ["S", "M", "L", "XL", "XXL"], price: null, description: DESCRIPTION },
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
