# AliAuction.ca

<<<<<<< HEAD
A Canadian online auction marketplace MVP built with **Laravel 13**, **React + TypeScript**, **PostgreSQL 16**, **Redis**, **Docker**, and **Flutter**.

> **Status:** running locally as a complete marketplace demo — storefront, bidding
> engine (proxy + anti-sniping), seller tools, orders, escrow-style fees, disputes,
> notifications and an admin console. Demo data is seeded so every screen has content.
>
> **Design:** a single house style — deep forest, ink panels, brass accents and warm
> paper surfaces, with serif display type and tabular prices — applied across the
> storefront, account, seller and admin areas (see `frontend/src/styles/index.css`).

---

## Quick start (local, no Docker)

```bash
./start.sh          # API on :8000, storefront on :5173, seeds demo data if empty
./start.sh stop     # stop both
```

The local profile uses SQLite, queue `sync`, a file cache, and the **demo**
payment gateway (checkout completes instantly and marks the order paid). It is
for local evaluation only — never deploy with `PAYMENT_GATEWAY=demo`.

Demo accounts (password `password`) — the login page shows one-click buttons for all three:

| Account | Role |
| --- | --- |
| admin@example.test | admin (full control console) |
| seller@example.test | seller (Demo Collectibles store) |
| buyer@example.test | buyer (saved Visa ending 4242) |
| bidder1..5@example.test | buyers with bid history |

Create/refresh just the demo logins with `php artisan ali:demo-accounts` (add
`--with-data` for the full catalogue). Demo shortcuts are hidden automatically
when `APP_ENV=production`. |

Marketplace demo data: 12 browsable categories, 6 verified sellers, 30 published lots with ~300 bids
and catalogue artwork, one closed auction with a paid order, and an 8-product
collector shop (`/shop`) with cart, multi-item checkout, ratings, reviews,
discount badges and price/category filters.

Auction policy in the local profile follows the approved owner decisions: proxy
bidding **off** (`PROXY_BIDDING_ENABLED=false`), anti-sniping **off**
(`ANTI_SNIPING_ENABLED=false`), 0% buyer premium and 0% seller commission
(`FEE_RULES_APPROVED=false`). The proxy/anti-snipe engines and the fee-line
infrastructure are implemented and covered by tests but stay disabled until the
business owner approves their rules — see `docs/OPEN_ISSUES.md`.


## Architecture

```
browser  ──► React + TypeScript SPA (Vite, Tailwind, TanStack Query, Axios)
              │  REST / JSON · /api/v1 · Sanctum bearer token
              ▼
              Laravel 13 (modular monolith)
              │  ├─ app/Http/...   controllers, requests, resources, policies
              │  ├─ app/Services   domain logic (bids, listings, orders, payments)
              │  └─ app/Jobs       close auctions, notifications, webhook processing
              ├──► PostgreSQL 16   (system of record: users, bids, orders, ...)
              └──► Redis           (queue, cache, sessions, rate limits)

Flutter app (Android/iOS) ──► same REST API
```

Runtime processes are separated into containers: HTTP app, queue worker, scheduler, PostgreSQL, Redis, and the frontend dev server. See [`docker-compose.yml`](docker-compose.yml).

---

## Quick start (Docker Compose)

### 1. Prerequisites

- Docker Engine + Docker Compose v2
- PHP 8.3+ with `pdo_pgsql`, `redis`, `bcmath`, `gd`, `intl`, `mbstring`, `zip` (for local non-Docker development)
- Composer 2
- Node.js 22+ (for local frontend development)
- Flutter 3.50+ (for mobile development)

### 2. Configure the environment

```bash
cp .env.example .env
cp .env.example backend/.env
php -r 'echo "base64:".base64_encode(random_bytes(32)).PHP_EOL;' # paste into backend/.env APP_KEY
```

Or, from the backend directory:

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

### 3. Start all services

```bash
docker compose up -d --build
```

This starts:

| Service | URL / purpose |
|---|---|
| `app` | http://localhost:8000 — Laravel REST API (dev server, local only) |
| `frontend` | http://localhost:5173 — React SPA |
| `db` | PostgreSQL 16 on `localhost:5432` |
| `redis` | Redis 7 on `localhost:6379` (host port may be overridden, e.g. `REDIS_PORT=6382`) |
| `queue` | Laravel queue worker (`redis` connection) |
| `scheduler` | Laravel scheduler worker |

Migrations run automatically in the `app` container (`RUN_MIGRATIONS=true`). `RUN_SEEDERS=true` loads the base seeders only; demo accounts must be loaded explicitly with `DemoDataSeeder` as shown below.

If a host port is already in use (common on shared development machines), override it in the root `.env`: `APP_PORT`, `FRONTEND_PORT`, `DB_PORT`, or `REDIS_PORT`. These only change the host-side mapping; container-to-container networking is unchanged.

### 4. Demo accounts (development / isolated test systems only)

Demo accounts are **no longer part of the default seeder**. Load them explicitly:

```bash
docker compose exec app php artisan ali:demo-accounts            # three logins only
docker compose exec app php artisan ali:demo-accounts --with-data # + full catalogue
# or: docker compose exec app php artisan db:seed --class=DemoDataSeeder --force
```

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.test` | `password` |
| Buyer | `buyer@example.test` | `password` |
| Seller | `seller@example.test` | `password` |

The login page offers one-click demo buttons in local/testing only; the
`/auth/demo-accounts` endpoint returns an empty list in production. Production
also blocks demo seeding unless `ALLOW_DEMO_SEEDING=true` is explicitly set on
an isolated test system. Never use these credentials in production.

### Marketplace feature set (eBay-style)

- **Registration asks Buyer or Seller.** Sellers receive the buyer + seller
  roles and a draft store profile; they continue to seller onboarding.
- **Payment methods.** `/account/payment-methods` stores masked cards (brand,
  last four, expiry, holder, postal) and never persists a full card number.
  Checkout selects a saved card, applies a coupon and records the method on the
  payment transaction. `PAYMENT_GATEWAY=demo` settles locally; production uses
  the Stripe gateway (webhooks remain the only source of truth for payment).
- **Buy It Now and Best Offer.** Auctions accept `buy_now_price_minor`; buyers
  can purchase immediately or send an offer, sellers can accept, decline or
  counter, and buyers can accept a counter. Accepted offers create a normal
  order that flows through checkout.
- **Buyer-seller messages** (`/messages`) with unread counts and notifications.
- **Saved searches** (`/buyer/saved-searches`) with a Save control on search.
- **Seller feedback** on paid orders, shown on the public seller profile.
- **Returns and shipping terms** on listings (service, delivery days, return
  window and policy), plus **coupons** managed by admins.
- **Admin control console** (`/admin`): fixed full-height sidebar with no
  marketing footer, and management for users (create, roles, status, reset
  password), listings (edit/remove/moderate), categories, orders, payments and
  refunds, disputes, verifications, coupons, platform fee settings, audit log
  and failed jobs. Every mutation is audit-logged.

### 5. Stop / reset

```bash
docker compose down              # stop containers, keep data
docker compose down -v           # stop and delete database volume (destructive — dev only)
```

---

## Local development (without Docker)

### Backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate

# SQLite for a quick local start; set DB_CONNECTION=pgsql for PostgreSQL
touch database/database.sqlite
php artisan migrate
php artisan db:seed

php artisan serve --host=0.0.0.0 --port=8000
php artisan queue:work           # separate terminal
php artisan schedule:work        # separate terminal
```

API base URL: `http://localhost:8000/api/v1`

### Frontend

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173
```

Set `VITE_API_URL` in `frontend/.env` if the backend is not at `http://localhost:8000/api/v1`.

### Flutter

```bash
cd mobile
flutter pub get
flutter run --dart-define=API_BASE_URL=http://localhost:8000/api/v1
```

For a physical device, replace `localhost` with your development machine's LAN address. Android/iOS platform folders are included. Release builds require an explicitly supplied HTTPS `API_BASE_URL` (for example `--dart-define=API_BASE_URL=<owner-approved-https-api-url>`) and store the bearer token in the platform keystore/keychain via `flutter_secure_storage`; the test-only insecure define is only for isolated local smoke tests. No production API URL is bundled.

---

## Verification

| Component | Command | Final result |
|---|---|---|
| Backend tests | `cd backend && php artisan test --compact` | 169 passed / 725 assertions |
| Backend formatting | `cd backend && vendor/bin/pint --format agent` | Clean |
| API routes | `cd backend && php artisan route:list --path=api/v1 --except-vendor --json` | 93 `/api/v1` endpoints |
| Frontend typecheck | `cd frontend && npm run typecheck` | Clean |
| Frontend lint | `cd frontend && npm run lint` | Clean |
| Frontend tests | `cd frontend && npm run test -- --run` | 22 files / 62 tests passed |
| Frontend build | `cd frontend && npm run build` | Production bundle in `dist/`; vendor chunks emitted |
| Flutter analyze | `cd mobile && flutter analyze` | No issues |
| Flutter tests | `cd mobile && flutter test` | 73 passed |
| Flutter release APK | `cd mobile && flutter build apk --release --dart-define=API_BASE_URL=https://api.example.test/api/v1` | Built; placeholder API URL; not a store artifact |
| Database | `docker compose exec -T app php artisan migrate --force --no-interaction` | All 32 migrations applied on PostgreSQL 16 |
| Reconciliation | `docker compose exec -T app php artisan payments:reconcile` | No inconsistencies |
| Compose config | Dev, prod and staging `docker compose ... config -q` | All valid |
| Dependency audits | `composer audit --locked`, `npm audit --omit=dev` | No advisories |
| Full npm audit | `cd frontend && npm audit --audit-level=low` | 0 vulnerabilities after the retained Phase 5 dev-only Vitest / `@testing-library/dom` fix |
| Secret scan | `bash .github/scripts/scan-secrets.sh` | No obvious secrets found |
| Phase 6 config audit | `python3 .github/scripts/phase6_config_audit.py --env-file <file> --profile <local\|staging\|production>` | Profile shape audits complete; production `--strict` correctly fails; no values printed |
| Owner-record preservation | Python checks over Phase 6/7 records | Historical Phase 6 baseline: 47 PENDING, 48 inputs, 5 acknowledgments; current Phase 7 verification: 47 APPROVED, 20/48 inputs PROVIDED, 5/5 acknowledgments acknowledged |

Full Phase 4 commands, exit codes and output: [`docs/PHASE_4_TEST_REPORT.md`](docs/PHASE_4_TEST_REPORT.md). Full Phase 5 verification evidence: [`docs/PHASE_5_TEST_REPORT.md`](docs/PHASE_5_TEST_REPORT.md). Phase 6 preparation and final local evidence: [`docs/PHASE_6_TEST_REPORT.md`](docs/PHASE_6_TEST_REPORT.md). CI runs the component checks plus production image builds, a PostgreSQL migration pass and a secret scan. It is verification-only; there is no automatic production deploy.

---

## API overview

All routes are prefixed with `/api/v1`. Responses use `{ "data": ..., "meta": ... }`; failures use `{ "error": { "code", "message", "details" } }`.

Highlights:

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/change-password`, `GET /auth/tokens`, `POST /auth/tokens/revoke-all`
- MFA: `GET /auth/mfa`, `POST /auth/mfa/{enroll,confirm,disable,recovery-codes,verify}` (disabled by default)
- `POST /assistant/chat` — project-grounded assistant for guests and signed-in buyers (live lots, bidding, fees, orders, selling, API)
- `GET /categories`, `GET /listings`, `GET /listings/{slug}`
- `GET /auctions`, `GET /auctions/{id}`, `GET /auctions/{id}/bids`
- `POST /auctions/{id}/bids` — requires `amount_minor`, `currency`, `idempotency_key`
- `PUT /auctions/{id}/proxy-bid` — confidential maximum (gated, default off)
- `GET /me/bids`, `GET /me/dashboard`, `GET /me/watchlist`, `GET/POST/DELETE /me/recently-viewed`
- `GET /orders`, `GET /orders/{id}`, `POST /orders/{id}/checkout`
- `GET/POST /orders/{id}/shipments`, `PATCH /shipments/{id}` — manual carrier/tracking only
- `POST /orders/{id}/disputes`, `POST /disputes/{id}/messages`
- `GET/PUT /notifications/preferences`, `PATCH /notifications/read-all`
- `GET /seller/dashboard`, `GET /seller/analytics`, `GET /seller/orders`, `GET /seller/auctions`, `GET /seller/payouts`
- `GET /seller/payout-account`, `POST /seller/payout-account/onboarding`
- `GET/POST/DELETE /seller/verification/documents` — private document workflow (not legal KYC)
- `POST /payments/{payment}/refund` — idempotent, row-locked refund
- `GET /admin/users`, `GET /admin/orders`, `GET /admin/auctions`, `GET /admin/seller-verifications`, `GET /admin/failed-jobs`, `GET /admin/payments`
- `POST/PATCH /admin/users`, `POST /admin/users/{id}/reset-password`, `GET /admin/roles`
- `PATCH/DELETE /admin/listings/{id}`, `GET/POST/PATCH/DELETE /admin/categories`, `PATCH /admin/orders/{id}`
- `GET/PUT /admin/settings`, `GET/POST/PATCH/DELETE /admin/coupons`
- `GET/POST/PATCH/DELETE /payment-methods`, `POST /auctions/{id}/buy-now`, `GET/POST /auctions/{id}/offers`, `POST /offers/{id}/respond`
- `GET/POST /conversations`, `GET/POST /saved-searches`, `POST /orders/{id}/feedback`
- `GET /admin/overview`, `GET /admin/audit-logs`, `POST /admin/listings/{id}/moderate`
- `GET /admin/seller-verifications/{seller}/documents`, `GET /admin/verification-documents/{document}/download`, `POST /admin/seller-verifications/{seller}/review`
- `POST /admin/webhooks/{webhookEvent}/retry` — audited failed-event retry
- `POST /webhooks/payments/{provider}` — HMAC-signed (Stripe + legacy formats; all signatures verified)

Full endpoint matrix: [`docs/API_STATUS.md`](docs/API_STATUS.md).

**Auction correctness:** bid placement is transactional and row-locked, idempotent under retries, rejects seller self-bidding, and enforces a server-side increment (`AUCTION_BID_INCREMENT_MINOR`, default CAD $1.00 — **placeholder, not for production**). Proxy bidding and anti-sniping are implemented and tested but feature-gated off pending business approval. Auction close is a scheduler-owned, idempotent job that creates at most one order per auction; below-reserve closes create no order. All accepted bids are recorded; winner calculation is deterministic.

---

### AI assistant (Ask Ali)

The storefront includes a floating **Ask Ali** assistant on every page, backed by
`POST /api/v1/assistant/chat`. It answers from live marketplace data and the
configuration in this repository — live lots, minimum next bid, current fee flags,
payments, shipping, disputes, selling, account security, the shop and the API.

It works with no external key using a deterministic grounded engine. Setting
`ASSISTANT_API_KEY` (OpenAI-compatible) is optional and only lets the model rewrite
narrative answers from public context; viewer bids, watchlist and orders are never
sent to an external provider. See [`docs/AI_ASSISTANT.md`](docs/AI_ASSISTANT.md)
for the API contract, privacy boundaries, intents and configuration.

## Repository layout

```
.
├── backend/                 Laravel 13 application
│   ├── app/                 Models, Services, Jobs, Policies, Http/...
│   ├── database/            migrations, factories, seeders
│   ├── routes/api.php       v1 REST routes
│   └── tests/Feature/       backend feature tests
├── frontend/                React + TypeScript SPA (Vite, Tailwind v4)
├── mobile/                  Flutter client (Android + iOS)
├── docker/                  dev + production Dockerfiles, Nginx config, backup/restore scripts
├── docker-compose.yml       full local dev stack
├── docker-compose.prod.yml  Nginx + PHP-FPM production topology
├── .env.production.example  production environment template
├── .github/workflows/ci.yml verification CI (no auto-deploy)
└── docs/                    product, architecture, API, security, deployment, QA, progress docs
```

---

## Important notes

- **Never commit `.env`** files. Only `.env.example` / `.env.production.example` are tracked.
- **Payments:** configure `PAYMENT_GATEWAY`, `PAYMENT_WEBHOOK_SECRET` (or provider-specific secret) and provider keys before checkout can succeed. Until then the API returns `PAYMENT_PROVIDER_NOT_CONFIGURED` (HTTP 503). Orders become paid only via a signed webhook.
- **Business rules:** proxy bidding, snipe protection, fee allocation, payout release, mandatory MFA and KYC enforcement remain disabled or unapproved — see [`docs/OPEN_ISSUES.md`](docs/OPEN_ISSUES.md).
- **MFA:** available as an optional disabled-by-default API and UI feature. No mandatory enforcement policy was enabled.
- **Seller verification:** private document upload/review exists as a technical workflow; it is not legal KYC compliance and no verified-badge policy was approved.
- **Real-time:** the MVP uses REST polling, not WebSockets.
- **Shipping:** seller-entered carrier/tracking only. No carrier rates, labels, tracking webhooks or invented events — see [`docs/SHIPPING_INTEGRATION.md`](docs/SHIPPING_INTEGRATION.md).
- **Production:** never run `artisan serve` in production. Use `docker-compose.prod.yml` behind a TLS-terminating reverse proxy. Follow [`docs/PRODUCTION_DEPLOYMENT.md`](docs/PRODUCTION_DEPLOYMENT.md), [`docs/PHASE_4_PRODUCTION_INFRASTRUCTURE.md`](docs/PHASE_4_PRODUCTION_INFRASTRUCTURE.md) and the current gates in [`docs/PHASE_6_RELEASE_READINESS.md`](docs/PHASE_6_RELEASE_READINESS.md).
- **Operations:** trusted proxies are empty by default; owner CIDRs are required. Backup scripts are hardened, but a staging restore drill, approved RPO/RTO and monitoring destination remain launch gates.
- **Mobile:** the verification APK uses `https://api.example.test/api/v1` and is not customer-facing. Production API URL and Android/iOS signing are required.
- **Release control:** no Git repository, commit, tag, push or external deployment was created; all changes remain in the workspace. Beta and production are **not authorized**.

Detailed status: [`docs/IMPLEMENTATION_PROGRESS.md`](docs/IMPLEMENTATION_PROGRESS.md) · [`docs/PHASE_6_DECISION_REGISTER.md`](docs/PHASE_6_DECISION_REGISTER.md) · [`docs/PHASE_6_OWNER_DECISION_PACK.md`](docs/PHASE_6_OWNER_DECISION_PACK.md) · [`docs/PHASE_6_OWNER_INPUT_TRACKER.md`](docs/PHASE_6_OWNER_INPUT_TRACKER.md) · [`docs/PHASE_6_OWNER_ACTION_PLAN.md`](docs/PHASE_6_OWNER_ACTION_PLAN.md) · [`docs/PHASE_6_RELEASE_READINESS.md`](docs/PHASE_6_RELEASE_READINESS.md) · [`docs/PHASE_6_TEST_REPORT.md`](docs/PHASE_6_TEST_REPORT.md) · [`docs/API_STATUS.md`](docs/API_STATUS.md) · [`docs/OPEN_ISSUES.md`](docs/OPEN_ISSUES.md).
=======
Implementation workspace for the AliAuction.ca Canadian auction marketplace, bootstrapped from the planning pack in [`docs/`](docs/).

## Current status

- **Phase 1 (MVP) foundation started** — see [`docs-implementation/PHASE1_STATUS.md`](docs-implementation/PHASE1_STATUS.md) for workstream status, completed scaffolding, and next steps.
- Product/architecture/database/delivery specs live in [`docs/`](docs/) (start at [`docs/00-implementation-document-index.md`](docs/00-implementation-document-index.md)).

## Repository structure

- `apps/web` — Next.js web app (public + authenticated routes scaffold)
- `apps/api` — Node.js/Express GraphQL API scaffold (`/health`, `/graphql`)
- `packages/shared` — shared types/constants placeholder
- `infra/docker` — local PostgreSQL + Redis and starter DB bootstrap SQL
- `docs-implementation` — implementation tracking and notes
- `.github/workflows/ci.yml` — CI skeleton

## Local development (foundation)

Prerequisites: Node.js >= 20, pnpm, Docker.

```bash
# 1) Configure environment
cp .env.example .env

# 2) Start local data services
docker compose -f infra/docker/docker-compose.yml up -d

# 3) Install dependencies
pnpm install

# 4) Run apps in parallel
pnpm dev
```

- Web: http://localhost:3000
- API health: http://localhost:4000/health
- API GraphQL: http://localhost:4000/graphql

> Note: the Docker init script loads a **starter schema** for local development. Review and split into proper migrations before production use (`docs/05-postgresql-starter-schema.sql.md`).

## Important caveats

- This is a **planning-aligned scaffold**, not a launch-ready or legally reviewed marketplace.
- Many core rules (auction mechanics, fees, payment/payout architecture, escrow meaning, shipping, verification, retention) require approval in [`docs/16-assumptions-decisions-and-open-questions.md`](docs/16-assumptions-decisions-and-open-questions.md).
- Payment, privacy, consumer, auction, and marketplace obligations require qualified Canadian legal/tax/payment/compliance review before real-money launch.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
