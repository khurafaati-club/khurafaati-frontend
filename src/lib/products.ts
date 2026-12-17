/**
 * Product types and helpers. The products themselves come from the backend's
 * catalogue API (see catalog.ts); builtin-catalog.ts is the fallback until it's connected.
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
  /** Every size the product is made in */
  sizes: Size[];
  /** The sizes that can be bought right now */
  inStock: Size[];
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

/** The size to offer first: M when it's in stock, else the first in-stock size; none when sold out. */
export function defaultSize(p: Product): Size | undefined {
  return p.inStock.includes("M") ? "M" : p.inStock[0];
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
