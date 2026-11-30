# MVP Verification Report — 2026-11-29

Scope: bring the existing AliAuction.ca workspace back to a verified, runnable
local MVP on the development machine, fix blocking defects, and re-run every
available quality gate. No owner decision, launch gate, payment credential,
email provider, deployment or Git action was taken.

Environment: PHP 8.5.4, Node 22.23.5, Flutter 3.50.1, Docker 29.1.3 / Compose v5.8.0,
PostgreSQL 16 (container), Redis 7 (container).

---

## 1. Defects found and fixed

| # | Defect | Impact | Fix |
|---|---|---|---|
| 1 | `database/seeders/DemoDataSeeder.php` had a stray closing brace before `$this->call(ShopProductSeeder::class)` | PHP parse error — `db:seed --class=DemoDataSeeder` could not run at all; `SecurityHardeningTest` failed | Removed the stray brace; seeder now completes (20s, 30 lots, ~300 bids) |
| 2 | `backend/.env` had drifted from `.env.example` and from the approved owner decisions: `PROXY_BIDDING_ENABLED=true`, `ANTI_SNIPING_ENABLED=true`, `FEE_RULES_APPROVED=true`, 8% buyer premium, 5% commission | Anti-sniping and fees active against D-04 / D-05 / D-10 approvals; `AntiSnipingTest::test_anti_sniping_is_disabled_by_default` failed | Restored `false` / `false` / `false` and 0 basis points; both tests pass |
| 3 | `AuctionService::recordBid()` updated `current_price_minor` but never the `winning_bid_id` leader pointer, which was only set at close | During a live auction the API reported a stale leader (`winning_bid_id`), so `is_leading` in "My bids" and any winner display were wrong | `recordBid()` now writes `winning_bid_id` with the accepted bid; verified live (auction 43 bid → `winning_bid_id` = new bid) |
| 4 | Demo database carried 11 empty/faker categories (older seeders + factory runs) that appeared in the storefront navigation | Looked unprofessional; duplicated names ("Antiques" vs "Antiques & Vintage") | Deactivated the 11 categories with zero published listings (`is_active=false`, reversible, no rows deleted). The API contract is unchanged so sellers still see the full active list |

No migration, schema, volume, or destructive database command was used. The
existing PostgreSQL volume was preserved; the pending migrations that had not
yet run (`create_shop_tables`, `create_shop_reviews_table`) were applied
additively.

---

## 2. Running stack (verified)

`docker compose up -d` from `/home/bilal/development/ALI_Auction`:

| Service | Container | Verified status |
|---|---|---|
| app (Laravel, `artisan serve`) | `aliauction-app` | Up, `/up` → 200, `/api/v1/*` → 200 |
| frontend (Vite dev server) | `aliauction-frontend` | Up, `http://localhost:5173` → 200 |
| db (PostgreSQL 16) | `aliauction-db` | Up (healthy), 49 tables |
| redis (Redis 7) | `aliauction-redis` | Up (healthy) |
| queue worker | `aliauction-queue` | Up, processes Redis jobs (`SendNotification`, `PublishOutboxEvents`, `ActivateAuctions`) |
| scheduler | `aliauction-scheduler` | Up, runs `activate-due-auctions`, `close-due-auctions`, `publish-outbox-events` every minute |

URLs: storefront `http://localhost:5173`, API `http://localhost:8000/api/v1`,
PostgreSQL `127.0.0.1:5432`, Redis `127.0.0.1:6382` (host mapping from root `.env`).

---

## 3. Verification matrix

| Check | Command | Result |
|---|---|---|
| Backend suite | `cd backend && php artisan test --compact` | **PASS** — 169 passed, 725 assertions |
| API route count | `docker exec aliauction-app php artisan route:list --path=api/v1 --json` | 93 `/api/v1` routes |
| Migrations | `php artisan migrate --force` (pgsql) | All 32 applied, 49 tables |
| Demo seed | `php artisan db:seed --class=DemoDataSeeder` | PASS — 21 users, 42 listings (30 published), 42 auctions, ~300 bids, 12 browsable categories |
| Payment reconciliation | `php artisan payments:reconcile` | No inconsistencies |
| Queue round-trip | dispatch `PublishOutboxEvents`, `queue:work --stop-when-empty` (host and container) | Jobs processed, queue drained |
| Frontend typecheck | `cd frontend && npm run typecheck` | Clean |
| Frontend lint | `npm run lint` | 0 errors, 1 fast-refresh warning (`CartContext`) |
| Frontend tests | `npx vitest run` | 22 files / 62 tests passed |
| Frontend build | `npm run build` | Production bundle built (vendor chunks) |
| Flutter analyze | `cd mobile && flutter analyze` | No issues |
| Flutter tests | `flutter test` | 73 passed |
| Composer audit | `composer audit --locked` | No advisories |
| npm audit (prod) | `npm audit --omit=dev` | 0 vulnerabilities |
| Compose config | `docker compose config -q` | Valid |

### API behaviour verified with live requests

- Auth: login returns Sanctum token in `meta.token`; `/me` authenticated; unauthorised bid → 401.
- Catalogue: `/categories` (12 active), `/listings` with search/pagination, `/auctions` with filters and server time.
- Bidding: accepted bid updates price and leader; below-minimum bid → 422 `BID_TOO_LOW` with `minimum_bid_minor`; idempotent replay returns the original bid; currency mismatch → 422 `CURRENCY_MISMATCH`; seller self-bid → 403 `BIDDER_NOT_ELIGIBLE`; closed auction → 409 `AUCTION_NOT_OPEN`.
- Watchlist: add → 201, `/me/watchlist` returns the auction.
- Seller journey: `POST /listings` (multipart image + `submit_for_review`) → `pending_review`; admin queue lists it; `POST /admin/listings/{id}/moderate` (with `reason`) → `published`; scheduler flips the scheduled auction to `active`; buyer bid accepted.
- Orders/payments: demo checkout completed an order to `paid` with a `demo` payment transaction (mock gateway, local only); order fee lines are `hammer_price` + `shipping`.
- RBAC: buyer calling `/admin/overview` → 403 `FORBIDDEN`; seller dashboard and admin overview return real aggregates.

---

## 4. UI verification

- Homepage, browse/search page, category dropdown and listing cards render
  correctly at 1280×720 (screenshots captured); the browse page showed
  "30 results" with reserve badges, location and shipping lines.
- Automated interaction (form typing) could not be completed: the Muse native
  browser held a stale input lease ("prior unknown native attachment is still
  held") after an earlier CDP timeout, and `host=system` refused to switch while
  that outcome was unresolved. Navigation and input through the automation
  channel were therefore blocked; this is a host/browser-session issue, not an
  application error. Login, bidding and navigation were verified against the
  same endpoints through the REST API instead.

---

## 5. Known gaps (unchanged by this session)

- Payments run on the local mock gateway; Stripe/PayPal remain unconfigured (checkout is real only against the mock).
- Email is log-only (`MAIL_MAILER=log`), SMS/push not configured; in-app notifications work.
- Carrier integrations are manual tracking only (Canada Post / Purolator / UPS not configured).
- Proxy bidding and anti-sniping engines are implemented and tested but disabled pending owner approval; fees are 0% until approved.
- Admin UI has no category-management, fee-configuration or platform-settings screens; moderation happens on the admin dashboard.
- No Git repository exists in the workspace (per D-44); nothing was initialised, committed or pushed.
- The host disk is ~98% full (≈2.9 GB free); Docker build cache and unused volumes from other projects account for most reclaimable space. Free space before rebuilding images.

---

## 6. Card images and full design refresh — 2026-11-29 (second pass)

### Why card images were broken

The `app`/`queue`/`scheduler` services mounted a named volume at
`/var/www/html/storage`, which hid the bind-mounted `backend/storage` inside the
container. `public/storage` also pointed at an absolute host path that does not
exist inside the container, so every `/storage/...` request failed and cards fell
back to a broken-image icon.

Fixes:

- `docker-compose.yml`: removed the `app_storage` volume mount from all three PHP
  services so containers share `backend/storage` with the host (uploads are now
  visible in both directions).
- `backend/public/storage` recreated as a **relative** symlink
  (`../storage/app/public`) that resolves correctly on the host and in Docker.
- `ListingCard` now degrades gracefully (`onError`) to a monogram tile instead of
  a broken image.
- Demo and shop artwork (38 SVGs) regenerated as clean studio-style lot plates —
  warm paper gradient, brass ring, monogram — instead of artwork with duplicated
  category and lot text baked in.

### Design system

`frontend/src/styles/index.css` now defines the house identity:

- Palette: deep forest `brand-*`, ink `ink-*` for editorial panels, brass
  `brass-*` for accents/prices, warm paper `cream-*` for surfaces.
- Type: serif display headings with tight tracking, tabular numerals for money.
- Components: `.surface`, `.surface-hover`, `.btn-*`, `.chip`, `.field`, `.price`,
  `.eyebrow`, `.media-frame`, gold hairline rules, soft layered shadows.

Restyled: header (sticky blur bar, pill search, category dropdown, workspace menu),
footer (ink panel with brass headings), homepage (dark hero with live stats,
trust rail, saleroom, departments, process, buyer/seller panels, FAQ, CTA), search
(filter card, count stats, result chips, pagination), lot detail (framed gallery,
ink price panel, bid form, bid history, buyer protection), auth (split brand panel),
account hub (profile + shortcuts), admin dashboard (stat cards with brass rules and
operations shortcuts), shop (brass discount badges), plus a token sweep across 38
files so dashboards, tables and forms share the same warm surfaces.

### Re-verified after the redesign

| Check | Result |
|---|---|
| `npm run typecheck` | Clean |
| `npm run lint` | 0 errors (1 pre-existing fast-refresh warning) |
| `npx vitest run` | 22 files / 62 tests passed |
| `npm run build` | Production bundle built |
| `php artisan test --compact` | 169 passed / 725 assertions |
| `vendor/bin/pint --test` | PASS (260 files) |
| Browser (1280px and 420px) | Home, search, lot detail, categories, shop, account, admin, login and workspace menu render correctly; card images load |
| API 404 envelope | `{"error":{"code":"NOT_FOUND",...}}` consistent in every environment |
