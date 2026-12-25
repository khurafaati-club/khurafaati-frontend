# khurafaati-frontend

Storefront for **Khurafaati — Wear the nonsense.** T-shirts, hoodies and sweatshirts.
Design: Theme 1 "Doodle Bazaar" (cream paper, hand-drawn borders, Fredoka + Nunito, colours from the logo).

Built with Next.js 16 (App Router, TypeScript) and Tailwind CSS 4.
The agreed stack for the whole store (backend, database, hosting, security) is in [docs/tech-stack.md](docs/tech-stack.md).

## Run it locally

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build` (production build), `npm start` (serve the build), `npm run lint`, `npm run typecheck`.

## Tests

Playwright smoke tests in `e2e/` run against the production build, on a laptop (1440px) and a 360px phone:

- every page loads with no errors, has a title (`h1`) and doesn't scroll sideways
- unknown pages, products and orders show the not-found page
- size → add to cart → cart → checkout, quantity, removing items, adding from the shop grid (phones get the size sheet), wishlist → cart
- the Shop menu and search on laptops, the menu on phones
- order tracking
- phone login: `/account` sends you to log in and back, the code boxes, a wrong code, a wait between codes, SMS switched off, logout, the cookie being `httpOnly`, and `?next=` never leading off the site
- account: save a name and email, an email the backend refuses, add / edit / delete addresses and move the default, the address limit, a login that ended elsewhere
- the catalogue from the API: the listed products, a size out of stock, a product sold out in every size, prices from paise, the in-stock size filter

The tests read products and log in through `e2e/mock-api.ts`, a stand-in for the backend that answers in the same format (every number gets the code `123456`). `build:e2e` builds against it:

```bash
npm run build:e2e
npm run test:e2e        # or test:e2e:ui to watch them run
```

CI runs lint, type check, this build and these tests on every pull request.

## Products come from the backend

Pages read the catalogue from the backend's API (`GET /products` in khurafaati-backend) through `src/lib/catalog.ts`. It's cached for a minute and refreshed in the background, so pages stay fast; stock is checked again at checkout.

| Setting | Where | Value |
|---|---|---|
| `CATALOG_API_URL` | Set by Terraform on Cloud Run; on Vercel, its environment variables (server-only, not `NEXT_PUBLIC_`) | The backend's URL, e.g. `https://api.khurafaati.in`. Products and login both use it |

Until it's set, the site uses the built-in list in `src/lib/builtin-catalog.ts`, so it works before the backend is deployed. When it's set, a build fails if the API is unreachable, rather than publish a shop without products. To run against a local backend: `CATALOG_API_URL=http://localhost:4000 npm run dev`, then log in with the backend's test number (`9999900001`, code `123456` in its `.env.example`). Login needs the backend: without `CATALOG_API_URL` it says it isn't connected.

## What's in it

| Page | Path | Notes |
|---|---|---|
| Home | `/` | Hero, category cards, product grid with filters + quick view, club signup |
| Shop | `/shop` | Same grid; `?category=tee\|hoodie\|sweatshirt` and `?q=search` work |
| Product | `/product/[slug]` | Size picker, quantity, add to cart, size guide, related products |
| Cart | `/cart` | Change quantities, remove items, order summary |
| Wishlist | `/wishlist` | Hearts on product cards save here (in the browser); move to cart |
| Checkout | `/checkout` | Contact, address, delivery speed, UPI / card / netbanking / COD, summary. **Pay button is off until a backend is connected** |
| Order confirmed | `/checkout/confirmed` | Preview with a sample order |
| Login | `/login` | Phone + 6-digit code, sent and checked by the backend. Logged-in visitors go straight on to `?next=` |
| My account | `/account` | Login required: your name and number, Log out, and your orders once checkout is live |
| Profile | `/account/profile` | Name and email (both optional); the number is the account, so it's fixed |
| Saved addresses | `/account/addresses` | Up to 10: add, edit, delete, choose the default |
| An order | `/account/orders/[id]` | Details and tracking timeline. **Preview: sample orders** |
| Exchange / return | `/account/orders/[id]/return` | Exchange size or refund, reason, free pickup. **Preview: requests aren't sent yet** |
| Track order | `/track-order` | Order ID + phone, no login. **Preview: finds sample orders (try KH100231)** |
| Help centre | `/help` | Quick fixes and searchable FAQs |
| Contact | `/contact` | WhatsApp, email, a message form (opens the visitor's email app), business details, grievance officer |
| Size guide | `/size-guide` | Charts per category, inches ↔ cm, how to measure |
| Policies | `/policies/shipping`, `returns`, `refunds`, `privacy`, `terms` | Shared layout; numbers come from `site.policy` |
| Our story | `/about` | Brand story, values, how a design happens |
| The Club | `/club` | Membership perks and how it works |
| Custom & bulk orders | `/bulk-orders` | Process, products, quote form (opens the visitor's email app) |

Works on phone and PC: on large screens you get the hover **Shop** mega menu, search bar and filter sidebar; on phones a menu button, category tabs and a filters drawer.

Pages marked **Preview** show their full UI with a notice on top; they go live when the backend (orders, accounts, payments) is connected.

```
src/
  app/                  pages + global styles
  components/           Header, Footer, ProductCard, CheckoutView, PolicyLayout, OrderParts, …
  lib/products.ts       product types and helpers (price formatting, categories)
  lib/catalog.ts        loads the catalogue from the backend API (server only)
  lib/builtin-catalog.ts  fallback product list until CATALOG_API_URL is set
  lib/site.ts           site-wide copy, contact and business details, policy numbers
  lib/size-chart.ts     size chart measurements (fill in)
  lib/faqs.ts           help-centre FAQs
  lib/sample-orders.ts  SAMPLE orders for the preview pages (delete once orders are live)
  lib/cart.ts           cart stored in the browser (localStorage)
  lib/wishlist.ts       wishlist stored in the browser (localStorage)
public/brand/           logo + mascot
public/products/        product photos, one per product (named after its slug)
```

## Before launch — replace the placeholders

- [ ] **Products** live in the backend's database now: set real names, prices (`null` shows "Price TBA"), stock and descriptions there (through the admin, once it exists).
- [ ] **Photos** (`public/products/`): each product's `image` is shown uncropped on a tile coloured `tint`; set `tint` to the photo's background colour. For a tidy grid, export every photo at the same size and backdrop (e.g. 1200×1500). A product without `image` shows a drawn garment (`components/Garment.tsx`).
- [ ] **Copy** (`src/lib/site.ts`): every `[BRACKETED]` value — announcement, drop name, contact (WhatsApp number and `wa.me` link, email, hours), legal name, address, GSTIN, grievance officer, and the policy numbers (delivery days, fees, exchange window, refund time).
- [ ] **Bracketed text on pages**: search `src/app` for `[` — story, Club perks, bulk-order prices, policy details.
- [ ] **Size chart** (`src/lib/size-chart.ts`): fill in the measurements; empty ones show as `[00]`.
- [ ] **Privacy and Terms**: they are outlines. Have a lawyer complete and review them.
- [ ] **Newsletter**: connect the club form in `components/Footer.tsx` to your email tool.
- [ ] **Backend**: products and login come from [khurafaati-backend](https://github.com/khurafaati-club/khurafaati-backend). Checkout, orders, tracking and exchange requests come next (Razorpay and Shiprocket, see `docs/tech-stack.md`). Then delete `src/lib/sample-orders.ts` and the preview notices.
- [x] **Login SMS** on staging: real numbers get a code by SMS through Message Central (khurafaati-infra README, "Turning on login SMS").
- [ ] **Login SMS in production**: the same steps in the prod project before launch, then top up Message Central (credit expires 30 days after a top-up) and set the brand name shown in the SMS.
- [ ] **Forms**: Contact and bulk-order forms open the visitor's email app; switch them to a form service or your backend if you prefer.
- [ ] **Domain**: `NEXT_PUBLIC_SITE_URL` (social share previews) comes from Terraform; point it at your own domain at launch.

## Deploy

`.github/workflows/deploy.yml`: a merge to `main` → the `web` Cloud Run service in staging; a published release → production (after approval). It runs the CI checks first and stops if they fail. The image is built with the API address and site address set on the service by Terraform (khurafaati-infra, `modules/environment/web.tf`), so change them there.

Try the image locally: `docker build -t web . && docker run -p 8080:8080 web` (built-in products, since no `CATALOG_API_URL`).

Vercel still builds a preview for every pull request, and `main` at khurafaati-frontend.vercel.app, until the Cloud Run shop is proven.
