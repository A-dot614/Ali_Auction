# Phase 2 Test & Verification Report

This report records the verification performed for the Phase 2 production-readiness pass. It is written from actual command output on this machine, not from assumptions. All commands were run from the repository root unless stated otherwise.

## 1. Scope and outcome

Phase 2 upgraded the working MVP without rebuilding it. The stack remains **Laravel 13 / PHP 8.5 / REST `/api/v1` / React + TypeScript / PostgreSQL 16 / Redis / Docker Compose / GitHub Actions / Flutter**.

| Area | Outcome |
|---|---|
| Audit & documentation | ✅ Complete |
| Concurrency-safe auction core | ✅ Complete |
| Proxy bidding + anti-sniping (feature-gated) | ✅ Complete, **disabled by default** pending business approval |
| Financial ledger, commissions, payouts, refunds, reconciliation | ✅ Complete, **fees/payout release disabled** pending approval |
| Security hardening | ✅ P0/P1 complete; deferred items listed in §9 |
| Production infrastructure (Nginx + PHP-FPM, Compose, backups) | ✅ Complete and builds verified |
| React frontend improvements | ✅ Complete |
| Flutter mobile improvements | ✅ Complete (local release APK built successfully — see §10) |
| Tests | ✅ Backend 66, Frontend 11, Flutter 4 |
| CI/CD | ✅ Expanded verification-only pipeline; no automatic production deploy |

---

## 2. Test results

| Component | Command | Result |
|---|---|---|
| Backend suite | `cd backend && php artisan test --compact` | **66 passed, 204 assertions** |
| Backend formatting | `cd backend && vendor/bin/pint --format agent` | Clean (no changes reported) |
| Backend config cache | `cd backend && php artisan config:cache` | OK |
| Backend route cache | `cd backend && php artisan route:cache` | OK |
| Backend cache clear | `cd backend && php artisan optimize:clear` | OK |
| Frontend typecheck/build | `cd frontend && npm run build` (`tsc --noEmit && vite build`) | Clean build, 151 modules, `dist/` produced |
| Frontend lint | `cd frontend && npm run lint` | 0 errors |
| Frontend tests | `cd frontend && npm run test -- --run` | **11 passed (5 files)** |
| Flutter analyze | `cd mobile && flutter analyze` | No issues |
| Flutter tests | `cd mobile && flutter test` | **4 passed (2 files)** |
| Flutter release APK | `cd mobile && flutter build apk --release --dart-define=API_BASE_URL=https://api.example.test/api/v1` | ✅ `app-release.apk` (50.7 MB) |
| PHP dependency audit | `cd backend && composer audit --locked --format=plain` | No advisories |
| npm dependency audit | `cd frontend && npm audit --omit=dev` | 0 vulnerabilities |
| Dev Compose config | `docker compose -f docker-compose.yml config -q` | Valid |
| Prod Compose config | `APP_KEY=... DB_PASSWORD=... REDIS_PASSWORD=... docker compose -f docker-compose.prod.yml config -q` | Valid |
| Dev Docker E2E smoke | `docker compose up -d --build` + API/bid/idempotency/frontend checks | 6 containers healthy; smoke passed |
| Production app image build | `docker build -f docker/Dockerfile.prod -t aliauction-app-verify .` | ✅ Built; fail-fast on missing `APP_KEY` verified; all required PHP extensions present |
| Production web image build | `docker build -f docker/nginx/Dockerfile -t aliauction-web-verify .` | ✅ Built |
| Secret scan | `bash .github/scripts/scan-secrets.sh` | No obvious secrets found |

### Backend test breakdown (66 total)

- Existing Phase 1 suites: 41 tests / 95 assertions (unchanged, none weakened).
- `ProxyBiddingTest`: 6 tests — private maximum, minimum valid counter-bid, never exceeds max, multi-bidder chains, deterministic tie-break, idempotency.
- `AntiSnipingTest`: 4 tests — late-bid detection, safe extension, max extension cap, participant notification event.
- `FinancialIntegrityTest`: 6 tests — ledger append-only behaviour, commission record, refund idempotency, payout record, reconciliation, webhook amount/currency checks.
- `SecurityHardeningTest`: 9 tests — closed/suspended account blocking, pending-verification access, unpublished-auction IDOR fix, rate limiting, upload/storage protection, webhook verification, CORS/security headers, production HTTPS forcing.

### Frontend test breakdown (11 total)

- `AuctionCountdown.test.tsx`: 2
- `AuthContext.test.tsx`: 2 (logout clears stored token even when API call fails)
- `BuyerPages.test.tsx`: 2 (real my-bids and checkout UI states)
- `NotFoundPage.test.tsx`: 1 (real 404 instead of silent redirect)
- `client.test.ts`: 4 (envelope handling, error mapping, auth headers, token clearing)

### Flutter test breakdown (4 total)

- `widget_test.dart`: 2 (login screen state, in-memory token store)
- `idempotency_test.dart`: 2 (unique RFC 4122 v4 keys, prefix handling)

---

## 3. Implemented features

### Auction engine
- Row-locked (`lockForUpdate`) bid placement inside a PostgreSQL transaction; Redis is never the source of truth.
- Idempotent bid writes keyed by `idempotency_key` scoped to auction/bidder.
- Proxy bidding: confidential maximum, minimum valid counter-bid derived from server increment, never exceeds the stored maximum, supports multiple proxy bidders.
- Tie-break: highest confidential maximum wins; exact tie → earliest `accepted_at`, then lowest id. When the current leader is a proxy bidder, a challenger needs a strictly higher maximum.
- Every accepted bid (manual and proxy-generated) is recorded in `bids`; proxy intent is recorded in `proxy_bids`.
- Anti-sniping: configurable threshold/duration/max extensions; late bid extends `ends_at` safely, records an `auction_events` row, and notifies participants.
- Auction close is a scheduler-owned, idempotent job; GET endpoints no longer dispatch it. Below-reserve close creates no order. Winner calculation is deterministic.
- Both advanced features are gated by `PROXY_BIDDING_ENABLED` / `ANTI_SNIPING_ENABLED` (default `false`).

### Financial system
- New tables: `financial_transactions` (append-only), `platform_commissions`, `seller_payouts`, plus `auction_events` and `proxy_bids`.
- PostgreSQL trigger `financial_transactions_immutable` prevents UPDATE/DELETE; Eloquent model also blocks writes after creation.
- All money remains integer minor units in PostgreSQL `NUMERIC`/`DECIMAL`; no float arithmetic. Frontend/Flutter render server-provided minor-unit values.
- Checkout creates a payment intent; orders become paid **only** via a signed provider webhook. The default `UnconfiguredPaymentGateway` throws `PAYMENT_PROVIDER_NOT_CONFIGURED` (HTTP 503).
- `StripeConnectGateway` is used only with `PAYMENT_GATEWAY=stripe` and real credentials (not provided).
- Webhook verification: Stripe `t=,v1=` header with tolerance plus legacy `X-Webhook-Timestamp` / `X-Signature: v1=...`; provider-specific secret preferred with fallback to `payments.webhook_secret`. Strict amount/currency check applies when provider payload includes both.
- Refunds are idempotent (`refunds.idempotency_key`). `payments:reconcile` runs hourly and reported "no inconsistencies" locally.
- Payouts recorded as `pending_approval`; `PAYOUT_RELEASE_APPROVED` remains false.

### Security
- `EnsureActiveAccount` middleware blocks closed/suspended users and deletes their token; account routes grouped behind auth. Newly registered `pending_verification` users can still load their account and complete verification.
- `AddSecurityHeaders`, production HTTPS forcing, CORS allow-list, throttles for auth/bids/checkout/refund/dispute/listing/onboarding, 1 MB webhook body cap.
- Fixed unpublished-auction IDOR, private storage for uploads, password reset/token security, audit logging.
- Demo accounts removed from default `DatabaseSeeder`; must be explicitly seeded and are blocked in production unless `ALLOW_DEMO_SEEDING=true` on an isolated system.

### Production infrastructure
- `docker/Dockerfile.prod` — multi-stage Composer `--no-dev` build + PHP-FPM 8.5 runtime with required extensions; fails fast on empty `APP_KEY`; no `artisan serve`.
- `docker/nginx/default.conf` + `docker/nginx/Dockerfile` — SPA front controller, `/api` proxy to PHP-FPM, private static storage, gzip/security headers.
- `docker-compose.prod.yml` — separate app/web/queue/scheduler/db/redis services, healthchecks, restart policies, persistent volumes, trusted-proxy-ready env.
- `docker/backup.sh` / `docker/restore.sh` — PostgreSQL dump and restore helpers.
- `.env.production.example` documents every required variable.

### React frontend
- Real `/me/bids` UI, checkout UI, proxy-bid control, live card polling, responsive mobile navigation, real 404 page, per-route titles, expanded status badges, logout token clearing in `finally`.

### Flutter mobile
- Android `INTERNET` permission added for release builds.
- Token moved from plaintext `SharedPreferences` to `flutter_secure_storage` (Android Keystore / iOS Keychain; `first_unlock_this_device` on iOS, AES/RSA hardware-backed options on Android).
- HTTPS-only release API base URL with explicit `ALLOW_INSECURE_API` opt-out for isolated smoke tests.
- UUID v4 idempotency keys for bids/proxy/checkout; `/me/bids` screen; order detail screen with checkout action (never sets paid status locally); unified error handling; release build checks.

### CI/CD
- `.github/workflows/ci.yml` expanded: backend Composer audit, Pint check, PostgreSQL migrations, PHP tests, cache build; frontend npm audit, typecheck, lint, tests, build; Flutter analyze/test/release APK; Docker config validation and both production image builds; secret scan `.github/scripts/scan-secrets.sh`. **No automatic production deployment.**

---

## 4. Database changes

All migrations are additive; no destructive migration or data reset was run. On the running PostgreSQL 16 dev container, `php artisan migrate --force` applied all six new migrations:

```
2026_11_21_142447_create_proxy_bids_table ..................... DONE
2026_11_21_142448_create_auction_events_table ................. DONE
2026_11_21_142449_add_bidding_policy_fields_to_auctions_table . DONE
2026_11_21_142450_create_financial_ledger_tables ............. DONE
2026_11_21_142451_add_stripe_connect_fields_to_seller_profiles_table DONE
2026_11_21_143117_add_idempotency_key_to_refunds_table ........ DONE
```

Verified trigger: `financial_transactions_immutable` on `financial_transactions`.

Existing tables/columns were not removed or renamed; bigint IDs and `/api/v1` contracts unchanged.

---

## 5. Endpoint changes

New endpoints (all under `/api/v1`):

| Method | Path | Purpose |
|---|---|---|
| PUT | `/auctions/{auction}/proxy-bid` | Set confidential maximum (gated) |
| GET | `/me/bids` | Current user's bid history with leading status |
| POST | `/payments/{payment}/refund` | Idempotent refund (authorized) |
| GET | `/seller/payout-account` | Read seller Stripe Connect status |
| POST | `/seller/payout-account/onboarding` | Start Connect onboarding (gated on credentials) |

Behaviour changes:
- Auction GET endpoints no longer trigger `CloseAuction`.
- Webhook endpoint accepts both Stripe-native and legacy signature formats.
- Active-account and throttling middleware applied to relevant groups.

Full matrix: [`API_STATUS.md`](API_STATUS.md).

---

## 6. Payment status

- Default gateway: **unconfigured**. Checkout returns HTTP 503 `PAYMENT_PROVIDER_NOT_CONFIGURED`. No paid order can be produced without a verified webhook.
- No real Stripe credentials, webhook secret, sandbox account, or Connect onboarding URLs were supplied. Structure and exact env vars are ready in `docs/PRODUCTION_DEPLOYMENT.md` and `.env.production.example`.
- Buyer premium infrastructure exists at **0%**; commission allocation and rates await approval.
- Seller payouts are recorded `pending_approval`; release is disabled.
- Reconciliation command passes with no inconsistencies.

**Do not claim live payment processing.**

---

## 7. Auction engine status

- Production-safe concurrency, idempotency, reserve/winner handling: **complete and tested**.
- Proxy bidding and anti-sniping: **implemented, tested, documented, and disabled by default**. They must not be enabled for real auctions until the business rules in `docs/OPEN_ISSUES.md` are approved.
- Bid increment remains the placeholder `AUCTION_BID_INCREMENT_MINOR=100` and is marked **NOT FOR PRODUCTION**.

---

## 8. Docker status

- Dev Compose: valid; E2E smoke passed (6 containers, migrations, API, bid idempotency, frontend).
- Production Compose: valid; production PHP-FPM image and Nginx web image both build successfully.
- **Full production topology smoke (isolated `aliaprodsmoke` project):** all 5 services (db, redis, app, web, queue, scheduler) healthy; all 24 migrations applied cleanly to a fresh PostgreSQL 16 volume; SPA `GET /` → 200; `GET /api/v1/categories` through Nginx → PHP-FPM → 200; `POST /api/v1/auth/register` → 201 with a real DB write; authenticated `GET /api/v1/me` → 200. Web port was overridden to `18080` to avoid host conflicts.
- Two real production defects were found by this smoke and fixed:
  1. Redis healthcheck referenced `$REDIS_PASSWORD` inside the container without the variable being declared in the `redis` service environment → `dependency failed to start`. Fixed by exporting it in `docker-compose.prod.yml`.
  2. Nginx passed `SCRIPT_FILENAME /var/www/laravel-public/index.php`, which does not exist in the app image → PHP-FPM `File not found.` on every `/api` request. Fixed to `/var/www/html/public/index.php` in `docker/nginx/default.conf`.
- A functional regression was found by the smoke: `EnsureActiveAccount` rejected `pending_verification` users from every authenticated route, so a freshly registered user could not load `/api/v1/me`. The middleware now blocks only `closed`/`suspended` accounts, matching its documented intent; two regression tests were added (66 backend tests total).
- Build note: Zend OPcache is already compiled into the official `php:8.5-fpm-bookworm` base image; the production Dockerfile no longer tries to reinstall it (which failed with `modules/*: No such file or directory`). Extension set verified inside the built image: `pdo_pgsql, pgsql, redis, intl, zip, gd, bcmath, pcntl, exif, Zend OPcache`. The entrypoint aborts without `APP_KEY`, as intended.
- Host port conflicts from unrelated projects exist on this machine; the dev smoke used `REDIS_PORT=6382`. Orphan container `aliauction-postgres` was left untouched.
- TLS termination / load balancer, trusted proxy CIDRs, and a staging backup/restore drill remain deployment tasks.

---

## 9. Security findings and deferred items

Resolved in Phase 2: active-account enforcement, unpublished-auction IDOR, production HTTPS forcing, CORS allow-list, security headers, webhook body cap and signature compatibility, upload/private-storage checks, demo-account production guard, rate limits, audit logging.

Deferred (see `docs/SECURITY_AUDIT.md` for full detail): MFA, HttpOnly-cookie/CSRF auth migration, `flutter_secure_storage` rollout verification on physical devices (implementation complete), seller KYC/payout gate, trusted proxy CIDR configuration, and formal pen test. These require owner decisions or external infrastructure before public launch.

---

## 10. React / Flutter status

- React: builds, lints, typechecks and passes 11 tests. No console-trusted payment status; checkout URL is rendered only from server response.
- Flutter: analyze clean, 4 tests pass. Secure token store and HTTPS enforcement implemented.
- Local release build **passed**: `flutter build apk --release --dart-define=API_BASE_URL=https://api.example.test/api/v1` produced `mobile/build/app/outputs/flutter-apk/app-release.apk` (50.7 MB; SHA-256 `a82cdd63776f3ae51d40e416fb131258cdd17c2f4b0cb7429e70983b1241c282`). The first attempts failed because the machine ran out of disk while the Android CLI downloaded NDK 28.2.13676358, leaving a partial install; pruning the Docker build cache and reinstalling the NDK resolved it. CI's `mobile` job performs the same release build on a clean Flutter 3.50.1 runner.

---

## 11. Blockers

1. Business approval for proxy tie-break, anti-snipe numeric policy, bid increment schedule, fees/commission allocation, and payout release.
2. Stripe credentials, webhook secret, sandbox account, Connect configuration, and onboarding URLs.
3. Hosting decisions: TLS/load balancer, trusted proxy CIDRs, object storage, MFA, KYC gate.
4. Staging backup/restore drill and formal security review.
5. Repository is not a Git repo on this machine; commits/push require initialization and authorization.

---

## 12. Exact commands

### Start development stack

```bash
cd /home/bilal/development/ALI_Auction
cp .env.example .env
cp .env.example backend/.env
# set APP_KEY in backend/.env (php artisan key:generate)
docker compose up -d --build
docker compose exec app php artisan migrate --force
docker compose exec app php artisan db:seed --force   # only on dev/test
```

Default URLs: API `http://localhost:8000`, SPA `http://localhost:5173`, PostgreSQL `localhost:5432`, Redis `localhost:6379` (override host ports via root `.env` if needed).

### Run all verification

```bash
cd backend && composer install && php artisan test --compact && vendor/bin/pint --format agent && cd ..
cd frontend && npm ci && npm run test -- --run && npm run lint && npm run build && cd ..
cd mobile && flutter pub get && flutter analyze && flutter test && cd ..
docker compose -f docker-compose.yml config -q
APP_KEY=base64:... DB_PASSWORD=... REDIS_PASSWORD=... \
  docker compose -f docker-compose.prod.yml config -q
bash .github/scripts/scan-secrets.sh
```

### Isolated production-topology smoke

```bash
cd /home/bilal/development/ALI_Auction
APP_KEY=base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA= \
APP_URL=http://127.0.0.1 CORS_ALLOWED_ORIGINS=http://127.0.0.1 \
DB_PASSWORD=smokepass REDIS_PASSWORD=smokepass DB_SSLMODE=disable WEB_PORT=18080 \
  docker compose -p aliaprodsmoke -f docker-compose.prod.yml up -d --build
APP_KEY=base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA= \
APP_URL=http://127.0.0.1 CORS_ALLOWED_ORIGINS=http://127.0.0.1 \
DB_PASSWORD=smokepass REDIS_PASSWORD=smokepass DB_SSLMODE=disable WEB_PORT=18080 \
  docker compose -p aliaprodsmoke -f docker-compose.prod.yml exec -T app php artisan migrate --force
curl -i http://127.0.0.1:18080/api/v1/categories
# ... register + authenticated /me checks ...
APP_KEY=base64:AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA= \
APP_URL=http://127.0.0.1 CORS_ALLOWED_ORIGINS=http://127.0.0.1 \
DB_PASSWORD=smokepass REDIS_PASSWORD=smokepass DB_SSLMODE=disable WEB_PORT=18080 \
  docker compose -p aliaprodsmoke -f docker-compose.prod.yml down
```

The smoke used an isolated Compose project so the development database volume was never touched.

### Production deployment (manual)

```bash
cd /home/bilal/development/ALI_Auction
cp .env.production.example .env.production
# fill APP_KEY, DB and Redis credentials, APP_URL, CORS, payment secrets
docker compose --env-file .env.production -f docker-compose.prod.yml pull
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --build
docker compose --env-file .env.production -f docker-compose.prod.yml exec app php artisan migrate --force
docker compose --env-file .env.production -f docker-compose.prod.yml exec app php artisan config:cache
docker compose --env-file .env.production -f docker-compose.prod.yml exec app php artisan route:cache
bash docker/backup.sh   # before each release
```

Full deployment/rollback checklist: [`PRODUCTION_DEPLOYMENT.md`](PRODUCTION_DEPLOYMENT.md).
