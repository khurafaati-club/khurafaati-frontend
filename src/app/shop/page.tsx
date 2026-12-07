import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductBrowser } from "@/components/ProductBrowser";
import { ShopFromUrl } from "@/components/ShopFromUrl";

export const metadata: Metadata = {
  title: "Shop all",
  description: "All Khurafaati T-shirts, hoodies and sweatshirts.",
};

export default function ShopPage() {
  return (
    <Suspense fallback={<ProductBrowser title="Shop all" breadcrumb />}>
      <ShopFromUrl />
    </Suspense>
  );
}
