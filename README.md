# khurafaati-frontend

Storefront for **Khurafaati — Wear the nonsense.** T-shirts, hoodies and sweatshirts.
Design: Theme 1 "Doodle Bazaar" (cream paper, hand-drawn borders, Fredoka + Nunito, colours from the logo).

Built with Next.js 16 (App Router, TypeScript) and Tailwind CSS 4.

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build` (production build), `npm start` (serve the build), `npm run lint`.

## What's in it

| Page | Path | Notes |
|---|---|---|
| Home | `/` | Hero, category cards, product grid with filters + quick view, club signup |
| Shop | `/shop` | Same grid; `?category=tee\|hoodie\|sweatshirt` and `?q=search` work |
| Product | `/product/[slug]` | Size picker, quantity, add to cart, size guide, related products |
| Cart | `/cart` | Change quantities, remove items, order summary |

Works on phone and PC: on large screens you get the hover **Shop** mega menu, search bar and filter sidebar; on phones a menu button, category tabs and a filters drawer.

```
src/
  app/            pages (layout, home, shop, product/[slug], cart, 404) + global styles
  components/     Header, Hero, CategoryCards, ProductBrowser, ProductCard, QuickView, …
  lib/products.ts product catalogue (DRAFT DATA)
  lib/site.ts     site-wide copy: announcement, perks, Instagram, drop name
  lib/cart.ts     cart stored in the browser (localStorage)
public/brand/     logo + mascot
public/products/  product photos, one per product (named after its slug)
```

## Before launch — replace the placeholders

- [ ] **Products** (`src/lib/products.ts`): the names are drafts. Add real names, sizes, prices (`price: null` shows "Price TBA") and descriptions.
- [ ] **Photos** (`public/products/`): each product's `image` is shown uncropped on a tile coloured `tint`; set `tint` to the photo's background colour. For a tidy grid, export every photo at the same size and backdrop (e.g. 1200×1500). A product without `image` shows a drawn garment (`components/Garment.tsx`).
- [ ] **Copy** (`src/lib/site.ts`): every `[BRACKETED]` value — announcement, drop name, shipping, exchanges, payments, contact.
- [ ] **Size guide & policy pages**: Privacy, Terms, Refund/Exchange, Shipping, Contact (payment gateways like Razorpay usually require these).
- [ ] **Newsletter**: connect the club form in `components/Footer.tsx` to your email tool.
- [ ] **Checkout**: the cart's checkout button is disabled until a backend is chosen — Shopify (Storefront API) or Razorpay + your own backend.
- [ ] **Domain**: set `NEXT_PUBLIC_SITE_URL` to your live address (used for social share previews).

## Deploy

Import this repo on [Vercel](https://vercel.com/new) — it detects Next.js automatically. Every pull request gets its own preview link.
