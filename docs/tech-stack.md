# Tech stack decisions

**Status:** Accepted · **Decided:** 17 Dec 2026 · **Owner:** Gaurav Upadhyay

This is the agreed stack for the Khurafaati store. Build new work against it.
When a situation calls for something different, change this file first, in the same PR as the work: update the decision and add a line to the [change log](#change-log) with the date and the reason.

## Principles

1. **Browsing is served from the CDN.** Most traffic is people looking at products. Those pages come cached from the edge, so traffic spikes barely reach our servers.
2. **The money path is small and correct.** Cart, stock, payment and orders run through one backend and one Postgres database. Every step is atomic, a payment is never recorded twice, and payment notifications are verified.
3. **Slow work runs in the background.** WhatsApp messages, invoices and courier bookings go through a queue that retries, so a slow outside service never slows checkout.

## Decisions

| Layer | Choice | Why |
|---|---|---|
| Frontend | Next.js 16 (this repo) | Fast cached pages; dynamic parts stream in |
| Frontend hosting | **Until launch:** Vercel, where `khurafaati-frontend.vercel.app` is the staging shop, reading the staging API; its server code runs in Mumbai (`vercel.json`), next to the API. **From launch:** Cloud Run in Mumbai behind a global load balancer with Cloud CDN, on our own domain ([details](#frontend-hosting-from-launch)) | Vercel keeps things simple while we build; at launch everything runs in one GCP account: one bill, one console, one set of logs |
| Backend API | Node + TypeScript, NestJS 12 on its Node adapter, Cloud Run in Mumbai | Same language as the frontend; clear structure for many modules |
| Database | Cloud SQL PostgreSQL, high availability, private IP only | Transactions for money and stock, SQL for reports |
| Database code & migrations | Drizzle | Stays close to SQL, which matters for stock locking |
| Cache & rate limits | Memorystore (Redis/Valkey), from launch. **Until then:** OTP limits are counted in Postgres | Stock counters on drop day, the shop's shared cache, API rate limits. Login traffic is small enough for Postgres, which already records every code sent; Memorystore would cost more than staging's whole budget |
| Background jobs | Pub/Sub + Cloud Tasks + Cloud Scheduler | Retries and rate control for outside services |
| Login | **Phone OTP only**, India-only. Codes sent and checked by **Message Central VerifyNow** behind a swappable provider in the backend; **sessions in our own Postgres** (90 days, extended on each visit); Google **reCAPTCHA** in front of "Send code". **Login is required to place an order** (no guest checkout) | Message Central sends under its own DLT registration, so it works before we have business documents, at about ₹0.30 a code (Firebase: about ₹6). Our own sessions keep customers logged in for months and end instantly on logout. Every order has a verified phone number, which cuts fake and refused cash-on-delivery orders |
| Payments | Razorpay hosted checkout | Card data never reaches our servers; UPI, cards, netbanking |
| Shipping | Shiprocket | Courier booking, tracking updates, COD settlements |
| Messages | WhatsApp Business API through a provider; email through Resend or SES | Order updates |
| Admin panel | Separate Next.js app on an admin subdomain, behind Identity-Aware Proxy | Only staff Google accounts can even open it |
| Protection at the edge | Load balancer + Cloud Armor in front of the API | Firewall, DDoS protection, rate limits |
| Monitoring | Sentry + Cloud Logging/Monitoring, uptime alerts | We hear about problems before customers do |
| Infrastructure & deploys | Terraform; separate dev, staging and prod projects; GitHub Actions | Repeatable setup; no Google keys stored in GitHub |

All GCP resources live in `asia-south1` (Mumbai).

## Rules that follow from these decisions

- **Production database** runs on a dedicated-core Cloud SQL instance (start at 2 vCPU) with high availability. Shared-core sizes (`db-f1-micro`, `db-g1-small`) are for dev and staging only; they are outside Cloud SQL's uptime guarantee.
- **The backend is its own service**, separate from this frontend. Payment secrets and webhooks never live in the frontend.
- **Prices, discounts, stock and totals are calculated on the server.** Never trust values sent by the browser.
- **Payments:** verify Razorpay signatures and webhooks. Every request that creates an order carries an idempotency key, so a double tap never creates two orders.
- **Stock** is reserved in one atomic step (`UPDATE skus SET stock = stock - 1 WHERE id = $1 AND stock > 0`), held for about 10 minutes during payment, and released when payment fails or times out.
- **Cloud Run:** the API keeps at least one instance running, so checkout never waits for a cold start. Maximum instances are capped to fit the database's connection limit.
- **API traffic only through the load balancer** (Cloud Run ingress: internal + load balancer), so nothing bypasses Cloud Armor.
- **Access:** database on private IP only, each service account gets only the permissions it needs, all keys in Secret Manager. Each repo deploys with its own account, which can change only that repo's services.
- **Deploys** run only after the CI checks pass on the same commit. Production deploys come from a release or from `main`, never another branch.
- **OTP abuse:** India-only numbers, reCAPTCHA before a code is sent, limits per phone number and per IP address, a daily cap on codes sent to new numbers with a separate one for existing customers (so a bot can't lock customers out), an alert when a cap is reached, and at most 5 tries per code.
- **Sessions:** a random token in an `httpOnly`, `Secure`, `SameSite=Lax` cookie on the shop's domain; the database stores only its SHA-256 hash. Logging out deletes the session at once.
- **OTP provider:** behind one interface in the backend. Once we have business registration (Udyam/GST), move to 2Factor or MSG91 with our own DLT sender (about ₹0.16 a code, branded "Khurafaati") or WhatsApp codes, without changing the shop.
- **Admin:** behind Identity-Aware Proxy with 2-step verification; every admin action is logged.
- **Backups:** point-in-time recovery on, and a restore tested before launch.
- **Privacy:** consent, deletion requests and breach reporting handled as India's DPDP Act requires. Login records (phone number, IP address) are deleted after 30 days, and the privacy page lists what we keep.
- **Frontend ↔ backend:** the backend publishes an OpenAPI spec and the frontend uses a typed client generated from it.

## Frontend hosting from launch

Until launch, the shop stays on Vercel and its main address is the **staging** shop (`CATALOG_API_URL` points at the staging API for both Production and Preview deployments). It never takes real orders, so no Vercel Pro plan is needed.

Before launch, the shop moves to GCP, in each environment's project like the API and admin:

- A Cloud Run service `web` in Mumbai, built from this repo as a standalone Next.js image, deployed by GitHub Actions like the backend and admin. In prod, at least one instance always runs.
- A global HTTPS load balancer with Cloud CDN and Cloud Armor in front, a Google-managed certificate for our own domain, and Cloud Run accepting traffic only from the load balancer.
- A shared cache handler for Next.js on Memorystore. Without it, each instance keeps its own cache, a refresh reaches only one of them, and customers see different versions of a page.
- PR previews as tagged Cloud Run revisions that get no traffic (`--tag pr-<n> --no-traffic`), in the staging project.
- Image optimisation runs on our instances (sharp); the CDN caches the results.

## Build order

1. **Foundation:** GCP projects, Terraform, CI/CD, Cloud SQL, staging environment.
2. **Catalogue and stock:** admin can add products and sizes; the site reads real data.
3. **Accounts:** phone OTP login (required before ordering), profile, saved addresses.
4. **Money path:** cart, checkout, Razorpay, order, order history on the account page, with automated tests.
5. **Shipping and messages:** Shiprocket booking, order tracking, WhatsApp notifications.
6. **After-sales and loyalty:** returns, exchanges, club points.
7. **Launch:** move the shop to Cloud Run on our own domain, k6 load test simulating a drop, security review, go live.

## When to revisit

| Signal | Likely change |
|---|---|
| Database CPU above ~60% at peak, or slow queries | Read replica for reads and reports; later AlloyDB |
| Catalogue grows past a few hundred products, or search feels weak | Dedicated search (Typesense, Meilisearch or Algolia) |
| Drops sell out in seconds with large crowds | Waiting room in front of checkout |
| Razorpay outages cost sales | Second payment gateway as a fallback |
| Mobile app planned | Same API, with versioning |
| One module gets heavy (e.g. marketplace stock sync) | Split it into its own service; Go is fine there |

## Change log

| Date | Change | Why |
|---|---|---|
| 2026-12-17 | Initial decisions | Planning the production backend and launch |
| 2026-12-17 | NestJS on its Node adapter instead of Fastify | Nest 12 recommends it: about 5% faster than Fastify, and the default from Nest 13 |
| 2026-12-19 | Shop on Vercel until launch, as the staging shop; moves to Cloud Run + Cloud CDN on our own domain at launch | Keep everything in one GCP account (one bill, console and set of logs), as the API and admin already are |
| 2026-12-19 | Accounts (OTP login) moved before the money path; login required to order; phone OTP is the only login | Every order belongs to a verified phone number from day one (fewer fake COD orders), and checkout can use saved addresses |
| 2026-12-21 | Login codes through Message Central VerifyNow instead of Firebase phone auth; our own sessions in Postgres instead of Firebase; reCAPTCHA instead of App Check; OTP limits in Postgres until Memorystore arrives at launch | Firebase SMS costs about ₹6 a code; the cheaper Indian providers need DLT registration, which needs business documents we don't have yet. Without Firebase sending codes, its sessions only added hops and capped a login at 14 days |
| 2026-12-21 | From the four-repo code review: reCAPTCHA built with login, not after; a separate daily SMS allowance for existing customers; deploys wait for CI; one deploy account per repo; login records kept 30 days | A bot could otherwise use up the daily cap and stop every customer from logging in (and so from ordering); untested code and one-way migrations could reach staging; a break-in on one repo could reach the other's services |
