import { ALL_SIZES, type Category, type Size } from "./products";

export type Measure = "chest" | "length" | "shoulder" | "sleeve";

export const MEASURES: { id: Measure; label: string; how: string }[] = [
  { id: "chest", label: "A · Chest", how: "Chest: armpit to armpit" },
  { id: "length", label: "B · Length", how: "Length: top of shoulder to hem" },
  { id: "shoulder", label: "C · Shoulder", how: "Shoulder: seam to seam" },
  { id: "sleeve", label: "D · Sleeve", how: "Sleeve: shoulder seam to cuff" },
];

type Row = Record<Measure, number | null>;
const blank = (): Record<Size, Row> =>
  Object.fromEntries(ALL_SIZES.map((s) => [s, { chest: null, length: null, shoulder: null, sleeve: null }])) as Record<Size, Row>;

/**
 * Garment measurements in INCHES, laid flat. FILL THESE IN from your tech pack:
 * a null shows as [00] on the size guide. The page converts to cm itself.
 */
export const SIZE_CHART: Record<Category, { fit: string; rows: Record<Size, Row> }> = {
  tee: { fit: "Our tees are an [oversized] fit. Want it closer to the body? Go one size down.", rows: blank() },
  hoodie: { fit: "Hoodies are a [relaxed] fit with room for a layer underneath.", rows: blank() },
  sweatshirt: { fit: "Sweatshirts are a [regular] fit. Size up for a slouchy look.", rows: blank() },
};

/** The size most people pick; it gets a "Most picked" tag. */
export const POPULAR_SIZE: Size = "M";
