/**
 * The backend's catalogue API (khurafaati-backend, GET /products), as it answers.
 * Types only, so the e2e mock API can use them too.
 */
import type { Category, Size } from "./products";

export type ApiProduct = {
  slug: string;
  name: string;
  category: Category;
  description: string;
  colorName: string;
  colorHex: string;
  image: string | null;
  tint: string;
  /** Paise (₹999 = 99900); null until priced */
  pricePaise: number | null;
  isNew: boolean;
  sizes: { size: Size; inStock: boolean }[];
};

export type ApiProductList = { items: ApiProduct[] };
