# Khurafaati code guide

What every repo, folder and file does, in plain words. Last updated 25 Dec 2026.
Keep this file current: update it in the same pull request as each build step.

## The big picture

Khurafaati is four code repositories on GitHub:
- two websites: the shop and the admin
- one backend that keeps all the data
- one infra repo that builds the Google Cloud setup they run on

```mermaid
flowchart TD
    C[Customers] -->|browse, log in, buy| S["Shop website<br/>Cloud Run · khurafaati-frontend"]
    Y["You (admin)"] -->|sign in with Google| G["Google sign-in gate (IAP)<br/>only khurafaati.club@gmail.com"]
    G -->|allowed list only| A["Admin site<br/>Cloud Run · khurafaati-admin"]
    S -->|asks for products| B["Backend<br/>Cloud Run · the only way to the data"]
    A -->|edits products| B
    B -.->|refresh now, after a change| S
    B -->|reads and saves| D[("Database<br/>Cloud SQL Postgres, private")]
    B -->|send and check login codes| M["Message Central<br/>texts the 6-digit code"]
    A -->|uploads photos| P["Photo storage<br/>media bucket, public can only view"]
```

Customers reach the shop. You reach the admin site through Google sign-in. Both websites ask the backend, the only part that touches the database. When a customer logs in, the backend asks Message Central to text them a code.

| Repo | What it is | Who uses it | Where it runs | Address today |
| --- | --- | --- | --- | --- |
| `khurafaati-frontend` | The shop website | Customers | Google Cloud Run | web-707263684286.asia-south1.run.app (and khurafaati-frontend.vercel.app until the switch) |
| `khurafaati-admin` | The admin website: products, prices, stock, photos | You | Google Cloud Run, behind Google sign-in | admin-dbbln4njpa-el.a.run.app |
| `khurafaati-backend` | The backend: keeps products, stock and the change log, and answers both websites | The two websites, not people | Google Cloud Run | api-dbbln4njpa-el.a.run.app |
| `khurafaati-infra` | The Google Cloud setup itself, written as code: servers, database, storage, sign-in, alerts | Us, when something about the servers changes | Your laptop or GitHub; it creates things in Google Cloud | — |

Three rules hold it all together:

- **Only the backend touches the database.** The websites ask the backend, and the backend checks every request first.
- **Every change goes through a pull request.** Code, settings and servers are all changed in a repo, reviewed, then deployed automatically.
- **Each environment is its own Google Cloud project.** Practice and real data never mix.

| | Staging (exists today) | Production (before launch) |
| --- | --- | --- |
| Google Cloud project | `khurafaati-staging` | `khurafaati-prod` |
| Data | Test data, safe to experiment | Real products, prices and orders |
| Shop address | web-707263684286.asia-south1.run.app | Your own domain |
| Database | Smallest shared machine | 2 vCPU / 8 GB, with a standby copy in another zone |
| Backend copies running | 0 to 3 (sleeps when idle) | 1 to 20 (always awake) |

## Infra (`khurafaati-infra`)

The infra repo is the written recipe for everything on Google Cloud. A tool called **Terraform** reads the recipe and builds or updates the real servers, database and storage until they match it.

### Why it is needed

- **Without it**, everything would be clicked together in the Google Cloud console. Steps get forgotten, production would never match staging exactly, and nobody could see who changed what.
- **With it**, one recipe builds dev, staging and production the same way, only with different sizes. Every change is a pull request that can be read and undone.
- **It shows before it acts.** `terraform plan` lists exactly what will be added, changed or deleted. Nothing happens until `terraform apply`.
- **It remembers what it built.** Terraform keeps a record (the "state") in a storage bucket per project, for example `khurafaati-staging-tfstate`.

### How the folders fit together

```
khurafaati-infra/
├── bootstrap/create-project.sh    one-time: creates a new Google Cloud project
├── modules/environment/           THE RECIPE: everything one environment needs
│   └── tests/                     safety checks for the recipe
├── envs/
│   ├── dev/                       the order form for dev (sizes, names)
│   ├── staging/                   the order form for staging
│   └── prod/                      the order form for production
├── .github/workflows/terraform.yml  checks every pull request
└── README.md                      how to set up and change things
```

Think of `modules/environment` as the **recipe** and each `envs/<name>` folder as an **order form** that says how big to make it.

### The recipe: `modules/environment`

| File | What it builds | In simple words |
| --- | --- | --- |
| `apis.tf` | Turns on 17 Google services: Cloud Run, Cloud SQL, Secret Manager, IAP, Storage, Monitoring, reCAPTCHA and others | A new project has every product switched off. This switches on the ones we use. |
| `network.tf` | A private network (VPC), a subnet for Cloud Run, and a private link to Cloud SQL | A private road system. The database lives only here and has no public address. |
| `database.tf` | Cloud SQL Postgres 17, the `shop` database, the `migrator` user (password kept in Secret Manager) and the backend's login | The database server, the database inside it, and who may log in. Daily backups and point-in-time recovery are on. |
| `run.tf` | Cloud Run service `api`, the `migrate` job, and the backend's settings list | Runs the backend. Its "settings card" lives here, including the login settings (SMS provider, test numbers, daily cap): database address, admin account, photo address, shop address. |
| `login.tf` | The empty safe `message-central-password` in Secret Manager and the backend's permission to read it; a reCAPTCHA key for the shop's domain; an alert when the daily SMS cap is reached | Where the Message Central password lives. Terraform makes the safe but never sees the password: you put it in by hand (infra README, "Turning on login SMS"). On staging it's set up, so real numbers get an SMS; in an environment without it, no SMS goes out and only test numbers can log in. The reCAPTCHA key and the cap alert need nothing by hand. |
| `web.tf` | Cloud Run service `web`: the shop, open to everyone | Runs the shop next to the backend. It sleeps when nobody visits, and runs as one copy until the shared cache comes at launch |
| `admin.tf` | Cloud Run service `admin` with Google sign-in (IAP) switched on, and the list of allowed people | Runs the admin site behind the Google sign-in gate. Only `admin_users` get in. |
| `storage.tf` | The photo bucket `<project>-media` | Photo storage. Anyone may open a photo but nobody can list the bucket, so hidden products stay hidden. Only the admin site may upload; replaced photos are kept 30 days. |
| `registry.tf` | Artifact Registry `apps` and `web` | Two warehouses for packaged versions: one for the backend and admin, one for the shop. The shop's is apart because its repo is public. Each keeps the newest 20. |
| `iam.tf` | Seven service accounts and their permissions | An ID badge for each program. `api-runtime` is the backend, `db-migrator` updates tables, `admin-runtime` is the admin site. `github-deployer` deploys the backend and may change only the backend and the `migrate` job; `github-deployer-admin` deploys the admin and may change only the admin site; `github-deployer-web` does the same for the shop. `web-runtime` is the shop itself, and may do nothing at all in Google Cloud. Each badge opens only its own doors. |
| `github.tf` | Workload Identity Federation for GitHub | Lets GitHub deploy without any stored password. The backend repo may use only its deploy badge and the admin repo only its own, and only from the matching GitHub environment. |
| `edge.tf` | Load balancer, HTTPS certificate, Cloud Armor rules, fixed IP address | The security gate in front of the backend: rate limits and attack protection. Switches on only when the backend gets its own domain (production). |
| `monitoring.tf` | Alert email, uptime check, three alerts, monthly budget | The alarm system. It emails you if the backend is down, gives more than 5 server errors in 5 minutes, the database is overloaded, or spending passes the budget. |
| `variables.tf` | Every blank in the recipe | The questions each environment must answer: project name, sizes, admin users, shop address, login settings. |
| `outputs.tf` | Values printed after an apply | Answers you copy elsewhere: the shop, backend and admin addresses, and the GitHub deploy settings. |
| `versions.tf` | Required Terraform and Google provider versions | Which tool versions the recipe is written for. |
| `tests/environment.tftest.hcl` | 26 checks, run against a fake Google Cloud | Safety checks before anything is real: the database is private, the admin is behind sign-in, photos are view-only for the public. |
| `.terraform.lock.hcl` | Exact versions of the Google plugins | Makes every computer use the very same tool versions. |

### The order forms: `envs/dev`, `envs/staging`, `envs/prod`

Each environment folder has the same five files.

| File | What it holds | Staging example |
| --- | --- | --- |
| `main.tf` | Uses the recipe with this environment's sizes | Smallest database, 0–3 backend copies, deletion protection off |
| `variables.tf` | The blanks this environment fills in | `admin_users`, `cors_origins`, `shop_url` |
| `terraform.tfvars` | The answers to those blanks | Project `khurafaati-staging`, alert email, billing account, ₹2,000 budget, the Vercel shop address, the test login number and its code, at most 200 login SMS a day |
| `backend.hcl` | Where Terraform keeps its record of what it built | Bucket `khurafaati-staging-tfstate` |
| `.terraform.lock.hcl` | Exact plugin versions | Same as above |

Production differs only in its answers: a bigger database with a standby copy, always-on backend copies, 30 days of backups and deletion protection on.

### The other files

| File | Role |
| --- | --- |
| `bootstrap/create-project.sh` | Run once per environment. Creates the Google Cloud project inside `khurafaati-club-org`, links billing and makes the bucket for Terraform's record. |
| `.github/workflows/terraform.yml` | Runs on every pull request: checks formatting, runs the 26 safety checks, and validates all three environments. |
| `README.md` | First-time setup, the manual sign-in steps for the admin, and how to change things. |
| `.gitignore` | Keeps Terraform's local working files out of the repo. |

Two things are done by hand, outside Terraform, because Google offers no way to code them:
- the admin sign-in screen (External audience, test users, custom sign-in client), written down in the infra README
- the environment variables on Vercel, until it is switched off

## Backend (`khurafaati-backend`)

The backend is the shop's brain: it keeps products, stock and the change log in the database, and answers both websites. It is written in TypeScript with **NestJS**, a framework that sorts the code into clear areas.

### What it answers

| Address | Who calls it | What it does |
| --- | --- | --- |
| `GET /products` | The shop | Every product shown in the shop, with only "in stock yes/no" per size (exact stock stays private) |
| `GET /products/<slug>` | The shop | One product, e.g. `/products/wtf-squad` |
| `/admin/...` | The admin site only | List, add and edit products, set stock, read the change log |
| `POST /auth/otp` | The shop's server | "Text a login code to this number", unless a limit says wait |
| `POST /auth/otp/verify` | The shop's server | "Is this the right code?" If yes, logs the customer in and hands back a session token |
| `GET /auth/settings` | The shop's server | The reCAPTCHA key the login page needs |
| `GET /me`, `PATCH /me` | The shop's server, with the session token | "Who is logged in?" and "Save this name and email" |
| `/me/addresses...` | The shop's server, with the session token | List, add, edit and delete the customer's own saved addresses, and choose the default |
| `POST /auth/logout` | The shop's server, with the session token | Ends that login at once |
| `GET /health` | Google Cloud | "Am I running?" |
| `GET /ready` | Google Cloud | "Can I reach the database?" Traffic arrives only after this says yes |
| `/docs` | Developers, staging and local only | An interactive description of every endpoint |

### How a request travels inside

1. **Front desk (controller)** receives the request, e.g. "change the price of wtf-squad".
2. **Guard** checks who is calling: for `/admin`, the Google-signed pass from the admin site and the signed-in email; for a customer's own pages, their session token.
3. **Schema** checks the input: a price must be whole paise between ₹1 and ₹1,00,000, a colour must look like `#1A1A1A`.
4. **Service** does the work in the database, in one transaction, and writes the change log.
5. After the change is saved, the backend tells the shop to refresh.

### The database tables

| Table | One row per | Holds |
| --- | --- | --- |
| `products` | Design | Name, type, colour, description, price in paise, photo, shown or hidden, "New" badge, position |
| `product_sizes` | Size of a design | Stock count, e.g. WTF Squad, size M, 25 pieces |
| `admin_audit_log` | Admin change | Who, when, what changed, from what to what |
| `customers` | Customer | Their phone number (the phone number is the account), name and email if they gave them, when they joined, last login |
| `customer_addresses` | Saved delivery address | Who receives it, the number the courier calls, the address, and whether it's the default. Up to 10 per customer |
| `otp_requests` | Login code asked for | Which number, from which network, when, whether it was already a customer, how many tries, whether it was used. The limits count these rows; they are deleted after 30 days |
| `customer_sessions` | Logged-in browser | A fingerprint (SHA-256) of the session token, never the token itself, and when it runs out |

### Every folder and file

**Starting up**

| File | Role |
| --- | --- |
| `src/main.ts` | Starts the backend on its port (4000 on a laptop, 8080 on Cloud Run), with Google-style logs |
| `src/instrument.ts` | Loaded first: connects Sentry, which reports errors to us. It never sends what customers typed (names, addresses, login codes) |
| `src/setup-app.ts` | Security headers, which websites may call it (CORS), input checking, clean shutdown, the `/docs` page |
| `src/app.module.ts` | The table of contents: plugs in settings, database, health, catalogue, admin, login and account |
| `src/config/env.ts` | Every setting the backend reads, checked at start-up. A missing or wrong setting stops it before it serves anyone |

**Database: `src/db/`**

| File | Role |
| --- | --- |
| `schema.ts` | The shape of the seven tables, their columns and rules (stock can't go below 0, price above 0, phone numbers are Indian mobiles) |
| `relations.ts` | How tables link: a product has many sizes |
| `pool.ts` | Opens connections to Cloud SQL over the private network, logging in with Google identity, no password. The backend gives up on a slow database after a few seconds instead of piling up waiting customers |
| `database.ts`, `database.module.ts` | Makes the database available to the rest of the code |
| `migrate.ts` | Updates the tables to the latest shape. Runs as the `migrate` job before each deploy, never inside the live backend |
| `seed.ts`, `seed-catalogue.ts` | Fills a new database with the 14 starting products. Refuses to run on production, and only adds what is missing |

**Shop pages: `src/catalog/`**

| File | Role |
| --- | --- |
| `catalog.controller.ts` | Front desk for `/products`, and sets how long the answer may be cached (60 seconds) |
| `catalog.service.ts` | Reads visible products and turns exact stock into "in stock yes/no" |
| `catalog.schemas.ts` | What a valid request and answer look like |
| `shop-revalidator.ts` | After a change, tells the shop "refresh now" with the backend's Google pass. Never blocks a save |
| `*.spec.ts` | Small automatic tests for the files above |

**Admin: `src/admin/`**

| File | Role |
| --- | --- |
| `admin.controller.ts` | Front desk for every `/admin/...` address |
| `admin-auth.guard.ts` | The guard: only the admin site's Google account, plus the signed-in person's email |
| `id-token-verifier.ts` | Checks Google's signature on the admin site's pass |
| `admin.schemas.ts` | The rules for product fields, prices and stock |
| `admin-products.service.ts` | Adds and edits products, sets stock, writes the change log, then triggers the shop refresh |
| `admin.module.ts` | Plugs the admin pieces together |

**Login: `src/auth/`**

| File | Role |
| --- | --- |
| `auth.controller.ts` | Front desk for `/auth/settings`, `/auth/otp`, `/auth/otp/verify` and `/auth/logout` |
| `otp.service.ts` | The login rules: asks reCAPTCHA, checks the limits, asks for the SMS, counts tries, and on the right code finds or creates the customer and starts a session. Now and then it deletes old records |
| `recaptcha.ts` | Asks Google whether "Send code" was pressed by a person: a score from 0 (bot) to 1 (person); below 0.5 is refused |
| `otp-provider.ts` | The plug that any SMS company fits into. Today Message Central; 2Factor, MSG91 or WhatsApp codes can replace it later without touching the shop |
| `message-central.ts` | Talks to Message Central: sign in, "send a code to this number", "is this code right?" |
| `sessions.service.ts` | Creates, finds, extends (90 days after the last visit, at most a year) and ends sessions |
| `customer-auth.guard.ts` | The guard for customers' own pages: no valid session token, no entry |
| `phone.ts` | Reads a phone number however it was typed ("98765 43210", "+91…") and hides most digits in logs |
| `auth.schemas.ts` | What a valid request looks like: an Indian mobile number, a 6-digit code |
| `auth.module.ts` | Plugs the login pieces together; picks Message Central or "no SMS" from the settings |

The protections, so nobody can run up the SMS bill or lock customers out:
- reCAPTCHA before every SMS
- one code per number per minute, 5 per number and 20 per network per hour, and 10 SMS per number per day
- a daily cap on SMS to new numbers, and a separate one for existing customers, so a bot trying random numbers can only block sign-ups, never customers logging in
- 5 tries per code, which expires after 5 minutes

Test numbers (staging only) log in with a fixed code and never get an SMS. Code requests are deleted after 30 days, expired sessions straight away.

Real SMS never runs without reCAPTCHA: Terraform won't switch SMS on without the shop's address (which the reCAPTCHA key needs), and the backend won't start with SMS on and no reCAPTCHA key.

**The customer's own account: `src/account/`**

| File | Role |
| --- | --- |
| `account.controller.ts` | Front desk for `/me` and `/me/addresses`. No request says which customer it's for: it always means whoever is logged in |
| `addresses.service.ts` | The address rules: at most 10, always exactly one default, and never anyone else's. Two taps at once are handled one after the other |
| `account.schemas.ts` | What a valid name, email and address look like: a 6-digit PIN code, an Indian mobile number, a state from the list |
| `states.ts` | India's 28 states and 8 union territories. The shop's form gets its list from here |
| `account.module.ts` | Plugs the account pieces together |

**Health and logs**

| File | Role |
| --- | --- |
| `src/health/` | `/health` and `/ready`, including a quick database check |
| `src/common/gcp-logger.ts` | Writes logs in the format Google Cloud Logging understands, with a severity level |

**Outside `src/`**

| File or folder | Role |
| --- | --- |
| `drizzle/` | One folder per database change, oldest first: `init`, `catalogue`, `admin_audit_log`, `customer_login`, `profile_and_addresses`. Each holds the exact SQL that ran |
| `drizzle.config.ts` | Settings for the tool that writes those SQL changes |
| `test/` | End-to-end tests against a real local database: health, catalogue, admin, login, account, database limits (82 tests) |
| `Dockerfile` | Packs the backend into a container image for Cloud Run. The same image runs the `migrate` job |
| `compose.yaml` | Starts a local Postgres in Docker for development |
| `.env.example` | The settings to copy into `.env` on a laptop |
| `.github/workflows/ci.yml` | On every pull request: lint, type check, tests, database migrations twice, Docker build |
| `.github/workflows/deploy.yml` | On merge to `main`: run the CI checks again on that commit and stop if they fail, then build the image, run `migrate`, deploy to staging. A release goes to production |
| `package.json`, `package-lock.json` | The libraries used and the commands (`npm test`, `npm run db:generate`…) |
| `tsconfig*.json`, `nest-cli.json`, `vitest.config*.ts`, `.oxlintrc.json`, `.prettierrc` | Settings for TypeScript, NestJS, the test runner, the code checker and the formatter |
| `.nvmrc` | Node.js version 24 |
| `AGENTS.md`, `CLAUDE.md` | Rules for AI coding assistants working in this repo |
| `README.md` | How to run it, every endpoint, the settings |
| `.gitignore`, `.dockerignore`, `.gitattributes` | Which files git and Docker leave out |

## Admin site (`khurafaati-admin`)

The admin site is your control panel: products, prices, stock, photos, show or hide, and a log of every change. It is a **Next.js** website that runs on Cloud Run behind Google sign-in, and it never touches the database itself: it asks the backend.

### How Next.js organises pages

In Next.js, **folders under `src/app/` are web addresses**. Inside a folder:

- `page.tsx` = the page itself
- `loading.tsx` = what shows for a moment while the page loads
- `layout.tsx` = the frame around every page (header and menu)
- a folder in square brackets, like `[slug]`, = "any product", e.g. `/products/wtf-squad`

### Pages and the files behind them

| You see | Address | Files |
| --- | --- | --- |
| Header: Khurafaati Admin, Products, Activity, your email | every page | `src/app/layout.tsx` |
| Products list with the show/hide switch | `/products` | `src/app/products/page.tsx`, `ShowHideButton.tsx` |
| Add product | `/products/new` | `src/app/products/new/page.tsx`, `NewProductForm.tsx` |
| One product: Photo, Stock, Details, Recent changes | `/products/<slug>` | `src/app/products/[slug]/page.tsx`, `forms.tsx` |
| Activity (change log) | `/activity` | `src/app/activity/page.tsx` |
| Home sends you to Products | `/` | `src/app/page.tsx` |
| "Not found" and "Something went wrong" pages | any | `src/app/not-found.tsx`, `src/app/error.tsx` |

### What happens when you click Save on a price

1. **The door check** (`src/proxy.ts`) confirms the request came through Google sign-in. Anything else gets "Sign-in required".
2. **The save action** (`src/app/products/actions.ts`) checks your sign-in again, checks the form (`src/lib/product-form.ts`) and keeps only the fields you changed.
3. **The backend call** (`src/lib/api.ts`) sends the change with the admin site's Google pass and your email.
4. The backend saves it, logs it, and tells the shop to refresh. The page shows "Saved".

### Every folder and file

**`src/app/`: pages and saving**

| File | Role |
| --- | --- |
| `layout.tsx` | The header and menu around every page, and your email at the top right |
| `page.tsx` | Sends `/` to `/products` |
| `products/page.tsx` | The products table: photo, name, type, price, stock per size, shown or hidden, position |
| `products/ShowHideButton.tsx` | The green switch that shows or hides a product in the shop |
| `products/new/page.tsx`, `NewProductForm.tsx` | The "Add product" form. The web address fills itself in from the name |
| `products/[slug]/page.tsx` | One product's page, with its recent changes |
| `products/[slug]/forms.tsx` | Its three forms: Photo (upload or remove), Stock (S to XXL), Details (name, price, colours, badges, position) |
| `products/actions.ts` | What each Save button does on the server. Each one checks your sign-in first |
| `activity/page.tsx` | The full change log, or one product's with `?product=<slug>` |
| `loading.tsx` files | The short "Loading…" line while a page fetches data |
| `error.tsx`, `not-found.tsx` | Friendly pages when something fails or a product doesn't exist |
| `globals.css`, `favicon.ico` | Base styles and the browser-tab icon |

**`src/components/`: reusable pieces of the screen**

| File | Role |
| --- | --- |
| `ui.tsx` | Buttons, input boxes, cards, the "Saved" message, small badges |
| `DetailsFields.tsx` | The product fields shared by "Add" and "Edit" |
| `StockFields.tsx` | The five stock boxes, S to XXL |
| `Thumb.tsx` | A product photo, or "No photo" |
| `ActivityList.tsx` | One entry of the change log in plain words |
| `use-form-action.ts` | Keeps what you typed in the form when a save fails, so you can fix it |

**`src/lib/`: the logic behind the screens**

| File | Role |
| --- | --- |
| `env.ts` | Reads the settings. Refuses to run the "no sign-in" laptop mode on Cloud Run |
| `iap.ts` | Checks Google's signature on the sign-in header, with Google's public keys |
| `auth.ts` | "Who is using the admin?" Used by every page and every save |
| `api.ts` | Talks to the backend: adds the Google pass and your email to each call |
| `storage.ts` | Uploads a photo to the photo bucket under a new name, never overwriting |
| `photo.ts` | Checks a file really is a JPG, PNG or WebP under 8 MB, by its content |
| `money.ts` | Turns "₹1,299" into 129900 paise and back |
| `product-form.ts` | Checks the forms, explains mistakes in plain words, finds what changed |
| `form-state.ts` | The "Saved" or "Fix the marked fields" message a form shows |
| `activity.ts` | Turns the change log into sentences like "Price: Price TBA → ₹799" |
| `types.ts` | The shape of a product, the sizes and types |
| `*.test.ts` | 49 small automatic tests for the files above |

**Outside `src/`**

| File | Role |
| --- | --- |
| `src/proxy.ts` | The first door check on every request (see step 1 above) |
| `src/instrumentation.ts`, `src/instrumentation-node.ts` | Check the settings when the server starts, and stop it if one is missing or wrong, so a bad deploy never goes live |
| `e2e/admin.spec.ts` | 18 browser tests that click through the site on a laptop and a phone screen |
| `e2e/mock-api.ts` | A pretend backend the browser tests talk to, so they need no database |
| `next.config.ts` | Builds a self-contained server, allows photo uploads up to 9 MB, adds security headers |
| `Dockerfile` | Packs the site into a container image for Cloud Run |
| `.github/workflows/ci.yml` | On every pull request: lint, types, unit tests, build, browser tests, Docker build |
| `.github/workflows/deploy.yml` | On merge to `main`: run the CI checks again and stop if they fail, then build the image and deploy it to the `admin` service on staging, with the admin's own deploy badge |
| `playwright.config.ts`, `vitest.config.ts`, `eslint.config.mjs`, `tsconfig.json` | Settings for browser tests, unit tests, the code checker and TypeScript |
| `package.json`, `package-lock.json`, `.nvmrc` | Libraries, commands and Node.js version 24 |
| `README.md`, `AGENTS.md`, `CLAUDE.md` | How it works and how to run it; rules for AI coding assistants |
| `.gitignore`, `.dockerignore` | Which files git and Docker leave out |

## Shop website (`khurafaati-frontend`)

The shop is the website customers use. It is a **Next.js** site on Google Cloud Run that reads products from the backend; the cart and wishlist live in the customer's own browser. Login by phone code, the profile and saved addresses work. Checkout, orders and order tracking are finished screens that show sample data until build steps 4 to 6 connect them.

Folders under `src/app/` are web addresses, exactly as in the admin site: `page.tsx` is the page, `layout.tsx` the frame around all pages, `[slug]` means "any product".

### Pages and the files behind them

| Page | Address | Files | Live today? |
| --- | --- | --- | --- |
| Home | `/` | `app/page.tsx`, `Hero`, `CategoryCards`, `ProductCard` | Yes, real products |
| Shop list, filters, search | `/shop` | `app/shop/page.tsx`, `ProductBrowser`, `ShopFromUrl`, `QuickView`, `SizeSheet` | Yes |
| Product page | `/product/<slug>` | `app/product/[slug]/page.tsx`, `ProductPurchase`, `SizePicker`, `ProductImage` | Yes |
| Cart | `/cart` | `app/cart/page.tsx`, `CartView` | Yes, kept in the browser |
| Wishlist | `/wishlist` | `app/wishlist/page.tsx`, `WishlistView` | Yes, kept in the browser |
| Login with phone OTP | `/login` | `app/login/page.tsx`, `app/login/actions.ts`, `LoginForm` | Yes. Real numbers get an SMS code (Message Central). On staging, a test number also logs in, with a fixed code and no SMS (both in the infra repo's staging settings, not here: this repo is public) |
| Checkout and order confirmed | `/checkout`, `/checkout/confirmed` | `CheckoutView` | Preview until step 4 (payments) |
| My account | `/account` | `app/account/page.tsx`, `app/account/actions.ts`, `AccountFrame`, `AccountNav` | Yes: login required, shows your name, number and Log out. Orders appear after step 4 |
| Profile | `/account/profile` | `app/account/profile/page.tsx`, `ProfileForm` | Yes: name and email, both optional |
| Saved addresses | `/account/addresses` | `app/account/addresses/page.tsx`, `AddressBook`, `lib/addresses.ts` | Yes: up to 10, with a default |
| An order, a return | `/account/orders/<id>`, `.../return` | `OrderParts`, `ReturnRequestForm` | Preview, sample orders |
| Track an order | `/track-order` | `TrackOrderView` | Preview, sample orders |
| Khurafaati Club | `/club` | `app/club/page.tsx` | Information page |
| Size guide | `/size-guide` | `SizeGuideView`, `lib/size-chart.ts` | Yes, measurements still to fill in |
| Help and FAQs | `/help` | `FaqList`, `lib/faqs.ts` | Yes |
| Contact, bulk orders | `/contact`, `/bulk-orders` | `ContactForm`, `BulkQuoteForm` | Opens the visitor's email app for now |
| About | `/about` | `app/about/page.tsx` | Yes |
| Policies: privacy, refunds, returns, shipping, terms | `/policies/...` | `PolicyLayout` | Yes, with values to fill in |
| "We couldn't load this page" | any `/account` page | `app/account/error.tsx` | Yes: shown when the backend is down or too slow, with a Try again button |
| "Page not found" | any wrong address | `app/not-found.tsx` | Yes |
| Ready check (not a page) | `/api/ready` | `app/api/ready/route.ts` | Yes: Google Cloud asks it before a fresh copy of the shop takes visitors, and it throws out the old product list |
| Refresh door (not a page) | `/api/revalidate` | `app/api/revalidate/route.ts`, `lib/revalidate-auth.ts` | Yes, only the backend may use it |

Pages marked Preview show a yellow **PREVIEW** note (`PreviewNotice`), so nobody mistakes sample data for real orders.

### Every folder and file

**`src/app/`: the frame**

| File | Role |
| --- | --- |
| `layout.tsx` | The frame around every page: header, footer, fonts, and the product list made available to every page |
| `globals.css` | Colours, fonts and the shop's playful look |
| `icon.png` | The browser-tab icon |

**`src/components/`: reusable pieces of the screen**

| File | Role |
| --- | --- |
| `Header.tsx`, `Footer.tsx` | Top bar with menu, search, cart and wishlist icons; bottom area with links and newsletter box |
| `CatalogProvider.tsx` | Hands the product list to every part of the page that needs it |
| `Hero.tsx`, `CategoryCards.tsx` | The home page banner and the T-shirt / Hoodie / Sweatshirt tiles |
| `ProductBrowser.tsx`, `ShopFromUrl.tsx` | The shop list with filters (type, colour, size) and search, kept in the address bar |
| `ProductCard.tsx`, `QuickView.tsx`, `SizeSheet.tsx` | One product tile, its quick-look popup, and the size picker that slides up on phones |
| `ProductImage.tsx`, `Garment.tsx` | The product photo, or a drawn garment when there's no photo |
| `ProductPurchase.tsx`, `SizePicker.tsx` | Size choice and Add to cart on the product page, including the phone buy bar |
| `CartView.tsx`, `WishlistView.tsx`, `CheckoutView.tsx` | The cart, wishlist and checkout screens |
| `LoginForm.tsx` | The phone number and 6-box code screen: sends the code, shows waits and wrong-code messages, then logs in |
| `AccountFrame.tsx`, `ProfileForm.tsx`, `AddressBook.tsx`, `Field.tsx` | The frame of the account pages, the name and email form, the saved addresses with their form, and one labelled box with its error message |
| `AccountNav.tsx`, `OrderParts.tsx`, `ReturnRequestForm.tsx`, `TrackOrderView.tsx` | Account menu, order lines, return request and order tracking |
| `SizeGuideView.tsx`, `FaqList.tsx`, `PolicyLayout.tsx` | Size guide, searchable FAQs, and the shared layout of the policy pages |
| `ContactForm.tsx`, `BulkQuoteForm.tsx` | Contact and bulk-order forms |
| `PreviewNotice.tsx`, `Icons.tsx` | The yellow PREVIEW note, and the small icons used everywhere |

**`src/lib/`: data and logic**

| File | Role |
| --- | --- |
| `catalog.ts` | Gets the product list from the backend and keeps a copy for about a minute, or until the refresh door is used |
| `catalog-api-types.ts` | The exact shape of the backend's answer |
| `builtin-catalog.ts` | The first 14 products written into the code, used only when no backend address is set |
| `products.ts` | What a product is (name, type, sizes, price) and small helpers |
| `revalidate-auth.ts` | The guard of the refresh door: only the backend's Google account passes |
| `session.ts` | The login cookie: sets and removes it, asks the backend who is logged in and for the reCAPTCHA key, sends logged-out visitors to `/login` and back, and only allows going back to pages on this site |
| `reach-server.ts` | For the login and account forms: when the connection drops, shows a message and keeps what was typed |
| `backend.ts` | Sends one request to the backend for the login and account forms, and turns its answer into a message for the customer, field by field |
| `addresses.ts` | Asks the backend for the customer's saved addresses |
| `client-ip.ts` | The visitor's real internet address, for the login limits, from the header the host vouches for |
| `use-hydrated.ts` | Keeps a form's button off until the page has finished loading, so an early tap can't lose what was typed |
| `cart.ts`, `wishlist.ts` | Cart and wishlist, saved in the customer's browser |
| `site.ts` | Site-wide text in one place: brand name, contact details, policy numbers. `[BRACKETED]` values must be filled in before launch |
| `size-chart.ts` | Garment measurements in inches, to fill in from the tech pack |
| `faqs.ts` | Questions and answers for the Help page |
| `mail.ts` | Opens the visitor's email app with the form filled in, until a mail service is connected |
| `sample-orders.ts` | Pretend orders for the Preview pages |
| `ui.ts` | Shared style classes so pages look consistent |

**Outside `src/`**

| File or folder | Role |
| --- | --- |
| `public/products/` | The 14 built-in product photos |
| `public/brand/` | Logo and the monkey mascot |
| `docs/tech-stack.md` | The agreed technology choices, the build order, and every change to them |
| `docs/guide.md` | This guide |
| `e2e/*.spec.ts` | 144 browser tests on a laptop and a 360 px phone: pages, navigation, shopping, login, account, catalogue, refresh door |
| `e2e/mock-api.ts`, `e2e/with-mock-api.mjs`, `e2e/login.ts`, `e2e/recaptcha.ts` | A pretend backend for the tests, a helper that builds the site against it, a helper that logs in, and a stand-in for Google's reCAPTCHA so tests never call Google |
| `next.config.ts` | Allows photos from the three Khurafaati photo buckets, and the page-caching settings |
| `vercel.json` | Tells Vercel to run the shop's server code in Mumbai, next to the backend. Without it, Vercel uses Washington in the US, and every login check or save crosses the world twice |
| `playwright.config.ts`, `eslint.config.mjs`, `tsconfig.json` | Settings for browser tests, the code checker and TypeScript |
| `Dockerfile`, `.dockerignore`, `scripts/standalone-assets.mjs` | Pack the shop into a container image for Cloud Run, photos and browser files included |
| `.github/workflows/ci.yml` | On every pull request: lint, types, build, all browser tests, and the container image starting up |
| `.github/workflows/deploy.yml` | On merge to `main`: run the checks again and stop if they fail, then build the image with this environment's backend address and deploy it to the `web` service |
| `package.json`, `package-lock.json`, `.nvmrc` | Libraries, commands and the Node.js version |
| `README.md`, `AGENTS.md` | How to run it; rules for AI coding assistants |

Until it is switched off, Vercel also builds every pull request as a preview and every merge to `main` as khurafaati-frontend.vercel.app.

## How a change goes live

Every change starts as a pull request, and automatic checks run on it. Merging it into `main` puts it live on staging. Infra is the exception: it is applied by hand after reading the plan.

| Repo | Checks on every pull request | When merged into `main` | Lands on |
| --- | --- | --- | --- |
| `khurafaati-frontend` | Lint, types, build, 144 browser tests; Docker build; Vercel builds a private preview link | GitHub re-runs the checks, then builds the image and deploys the `web` service | web-707263684286.asia-south1.run.app |
| `khurafaati-admin` | Lint, types, 49 unit tests, build, 18 browser tests, Docker build | GitHub re-runs the checks, then builds the image and deploys the `admin` service | admin-dbbln4njpa-el.a.run.app |
| `khurafaati-backend` | Lint, types, unit tests, 85 database tests, migrations, Docker build | GitHub re-runs the checks, then builds the image, runs `migrate` to update the tables, and deploys the `api` service | api-dbbln4njpa-el.a.run.app |
| `khurafaati-infra` | Formatting, 26 safety checks, all three environments validated | Nothing automatic: `terraform plan` is read, then `terraform apply` changes Google Cloud | The `khurafaati-staging` project |

Production will work the same way, with one extra step for the backend and admin: publishing a GitHub release, approved by you.

## Words used in this guide

| Word | Meaning |
| --- | --- |
| Repository (repo) | A folder of code on GitHub, with its full history |
| Pull request (PR) | A proposed change to a repo, checked and reviewed before it is merged |
| Merge | Accepting a pull request into `main`, the version that gets deployed |
| Deploy | Putting a new version of the code live |
| Environment | A complete, separate copy of the system: dev, staging or production |
| Staging | The practice copy with test data, where changes are tried first |
| Production | The real shop that customers use (not created yet) |
| Backend / API | The program that keeps the data and answers the websites. "API" means the addresses it answers on |
| Endpoint | One address the backend answers, like `/products` |
| Frontend | A website people look at: the shop and the admin site |
| Next.js | The framework both websites are built with |
| NestJS | The framework the backend is built with |
| Cloud Run | Google's service that runs our programs and adds copies when busy |
| Cloud SQL / Postgres | Google's managed database service / the database software it runs |
| Terraform | The tool that reads the infra recipe and builds Google Cloud to match |
| Docker / container image | A sealed package of a program and everything it needs, so it runs the same everywhere |
| Artifact Registry | Google's storage for those packages |
| Migration | A recorded change to the database tables, applied in order |
| Seed | Starting data put into a new database, like the first 14 products |
| Service account | A Google account for a program instead of a person, e.g. `api-runtime` |
| IAP (Identity-Aware Proxy) | Google's sign-in gate in front of the admin site |
| OAuth client | The sign-in setup the gate uses; ours allows Gmail accounts |
| ID token ("Google pass") | A short-lived pass, signed by Google, that proves which account is calling |
| Workload Identity Federation | Lets GitHub deploy to Google Cloud without any stored password |
| Environment variable | A setting given to a program from outside its code, like `CATALOG_API_URL` |
| Secret Manager | Google's safe for passwords, e.g. the `migrator` database password and the Message Central password |
| Bucket | A storage space for files, like the photo bucket |
| Cache / refresh | A saved copy of data kept for speed / throwing it away so fresh data is fetched |
| CORS | The rule that says which websites may call the backend from a browser |
| Cloud Armor | Google's protection against floods and attacks, for production |
| OTP | One-time password: the 6-digit code texted to a customer to log in |
| Message Central | The company that texts our login codes, under its own government (DLT) registration |
| DLT | India's registry for business SMS. Every sender and message format must be registered, which needs business documents |
| Session | "This browser is logged in". The shop keeps a random token in a cookie; the backend keeps only its fingerprint |
| Cookie | A small note the website stores in the browser. Ours is `httpOnly`: page scripts can't read it |
| Test number | A staging-only phone number that logs in with a fixed code and never gets an SMS |
| reCAPTCHA | Google's check that a person, not a bot, is using the page. Ours is invisible: Google scores the visit in the background |
| Slug | The product's short web name, like `wtf-squad` |
| Paise | Prices are stored in paise, so ₹799 is 79900 |
| CI | The automatic checks that run on every pull request |
