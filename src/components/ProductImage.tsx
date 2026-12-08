import Image from "next/image";
import type { Product } from "@/lib/products";
import { Garment } from "./Garment";

type Props = {
  product: Product;
  /** How wide the photo renders, so the browser picks a fitting file (next/image `sizes`) */
  sizes: string;
  /** Accessible name; leave it out when the product name is already next to the picture */
  label?: string;
  /** Classes for the drawn garment shown while the product has no photo */
  garmentClassName?: string;
  preload?: boolean;
};

/**
 * The product photo, scaled to fit without cropping. It fills its parent, which must be
 * positioned and sized (e.g. `relative aspect-square`). Products without a photo show the
 * drawn garment instead.
 */
export function ProductImage({ product: p, sizes, label, garmentClassName, preload }: Props) {
  if (!p.image) {
    return <Garment kind={p.category} color={p.color} ink={p.ink} word={p.word} label={label} className={garmentClassName} />;
  }
  return <Image src={p.image} alt={label ?? ""} fill sizes={sizes} preload={preload} className="object-contain" />;
}
