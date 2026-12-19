import { ALL_SIZES, type Product } from "./products";

/**
 * The website's first 14 products, used only while CATALOG_API_URL isn't set (before the
 * backend is connected). The backend seeds the same list into its database.
 */
const DESCRIPTION = "[Product description — fabric, GSM, fit and print method.]";

export const BUILTIN_PRODUCTS: Product[] = [
  { slug: "wtf-squad", name: "WTF Squad", category: "tee", color: "#4B4F57", colorName: "Charcoal", image: "/products/wtf-squad.jpg", tint: "#F9F9F9", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION },
  { slug: "khurafaati-signature-hoodie", name: "Khurafaati Signature Hoodie", category: "hoodie", color: "#1A1A1A", colorName: "Black", image: "/products/khurafaati-signature-hoodie.jpg", tint: "#FFFFFF", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION },
  { slug: "little-warrior", name: "Little Warrior", category: "tee", color: "#EE6B1E", colorName: "Orange", image: "/products/little-warrior.jpg", tint: "#FEFEFE", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION },
  { slug: "power-up", name: "Power Up", category: "tee", color: "#EE6B1E", colorName: "Orange", image: "/products/power-up.jpg", tint: "#F2F2F2", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION },
  { slug: "hey-duck", name: "Hey Duck", category: "tee", color: "#4A3B30", colorName: "Brown", image: "/products/hey-duck.jpg", tint: "#FFFFFF", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION },
  { slug: "nap-mode", name: "Nap Mode", category: "tee", color: "#1A1A1A", colorName: "Black", image: "/products/nap-mode.jpg", tint: "#FFFFFF", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION },
  { slug: "flex-mode", name: "Flex Mode", category: "tee", color: "#D6C2A0", colorName: "Beige", image: "/products/flex-mode.jpg", tint: "#A8A59F", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION },
  { slug: "kuch-bhi-karu", name: "Kuch Bhi Karu", category: "tee", color: "#1A1A1A", colorName: "Black", image: "/products/kuch-bhi-karu.jpg", tint: "#FFFFFF", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION },
  // Original designs; the photos are rendered mockups on a #F5F3EE backdrop
  { slug: "thoda-khurafaati-hoodie", name: "Thoda Khurafaati", category: "hoodie", color: "#1E1F24", colorName: "Black", image: "/products/thoda-khurafaati-hoodie.jpg", tint: "#F5F3EE", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION, isNew: true },
  { slug: "aalsi-club-hoodie", name: "Aalsi Club", category: "hoodie", color: "#5B6638", colorName: "Olive", image: "/products/aalsi-club-hoodie.jpg", tint: "#F5F3EE", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION, isNew: true },
  { slug: "chai-over-everything-hoodie", name: "Chai > Everything", category: "hoodie", color: "#E4D8BF", colorName: "Oat", image: "/products/chai-over-everything-hoodie.jpg", tint: "#F5F3EE", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION, isNew: true },
  { slug: "jugaad-certified-sweatshirt", name: "Jugaad Certified", category: "sweatshirt", color: "#A9ABAF", colorName: "Grey Melange", image: "/products/jugaad-certified-sweatshirt.jpg", tint: "#F5F3EE", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION, isNew: true },
  { slug: "overthinker-pro-max-sweatshirt", name: "Overthinker Pro Max", category: "sweatshirt", color: "#24304D", colorName: "Navy", image: "/products/overthinker-pro-max-sweatshirt.jpg", tint: "#F5F3EE", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION, isNew: true },
  { slug: "pagalpanti-dept-sweatshirt", name: "Pagalpanti Dept.", category: "sweatshirt", color: "#D49B2C", colorName: "Mustard", image: "/products/pagalpanti-dept-sweatshirt.jpg", tint: "#F5F3EE", sizes: ALL_SIZES, inStock: ALL_SIZES, price: null, description: DESCRIPTION, isNew: true },
];
