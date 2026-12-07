import { CategoryCards } from "@/components/CategoryCards";
import { Newsletter, Perks } from "@/components/Footer";
import { Hero, Marquee } from "@/components/Hero";
import { ProductBrowser } from "@/components/ProductBrowser";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <CategoryCards />
      <ProductBrowser id="fresh" title="Fresh nonsense" />
      <Perks />
      <Newsletter />
    </>
  );
}
