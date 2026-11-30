# Phase 2 Audit — AliAuction.ca

Date: 2026-11-21
Scope: full repository inspection before and during Phase 2 implementation.
Method: static review of backend, frontend, mobile, Docker/CI configuration and existing documentation, plus two independent read-only audit passes (backend security/architecture and frontend/mobile/infrastructure). No data was deleted, no volumes were reset, and no destructive migrations were run.

## 1. Baseline (Phase 1 — verified working)

| Area | State |
| --- | --- |
| Backend | Laravel 13, PHP 8.5, 51 REST routes under `/api/v1`, 17 additive migrations, 25 factories, policies, Sanctum tokens, queue + scheduler |
| Frontend | React + TypeScript + Vite SPA, TanStack Query, real REST integration, role-based routing, 5 passing tests, clean typecheck/lint/build |
| Mobile | Flutter app with real API client, auth, auction list/detail, bids, orders, profile; 1 passing widget test |
| Infrastructure | PostgreSQL 16, Redis 7, Docker Compose with 6 services, healthchecks for db/redis, GitHub Actions CI |
| Verification | 41 backend tests / 95 assertions; frontend typecheck/lint/5 tests/build; Flutter analyze/1 test; Docker config valid; E2E smoke passed |

Phase 2 must extend this baseline, not replace it. All existing tests were kept passing throughout (now 66 tests / 204 assertions).

## 2. Business-rule decisions still pending approval

These are recorded in `docs/07`, `docs/16` and `docs/OPEN_ISSUES.md`. Phase 2 implements the *structure* behind configuration flags; it does not silently turn them on for real auctions.

| Rule | Status | Phase 2 handling |
| --- | --- | --- |
| Proxy bid increment / price calculation | Unapproved | `PROXY_BIDDING_ENABLED=false` by default. Deterministic minimum-increment chain implemented. |
| Proxy tie-break | Unapproved | Implemented as **earliest accepted maximum wins** (`accepted_at`, then row `id`). Documented and tested. |
| Anti-snipe window, extension length, maximum extensions | Unapproved | `ANTI_SNIPING_ENABLED=false` by default. Proposed defaults: 60 s / 300 s / 3. Per-auction overrides supported. |
| Fee payer, base and rate | Unapproved | `FEE_RULES_APPROVED=false`; integer basis points; no fee is charged. |
| Buyer premium rate | Unapproved | Legacy `BUYER_PREMIUM_PERCENT=0` retained; new `BUYER_PREMIUM_BASIS_POINTS=0`. |
| Stripe Connect model / credentials | Unapproved / unavailable | Structure implemented, gateway selected only when `PAYMENT_GATEWAY=stripe` and keys are injected. No secrets committed. |
| Payout release | Unapproved | `PAYOUT_RELEASE_APPROVED=false`; payout rows are created with `pending_approval` and never released automatically. |

## 3. Backend / security audit findings

### High severity (addressed in Phase 2)
1. **Demo admin in default seeder.** `DatabaseSeeder` always called `DemoDataSeeder`, creating an admin demo account with full admin rights in any environment. → Removed from default seeder; explicit `--class=DemoDataSeeder` required; hard guard throws in production unless `ALLOW_DEMO_SEEDING=true` on an isolated test system.
2. **Webhook trust boundary.** Custom HMAC ignored Stripe's `t=,v1=` header, never checked freshness, did not use `STRIPE_WEBHOOK_SECRET`, did not bind provider, and did not verify captured amount/currency. → Provider validated, provider-specific secret preferred (legacy key retained for compatibility), `t/v1` format with ≤5-minute tolerance supported, amount/currency reconciliation added, provider-scoped payment lookup.
3. **Non-expiring bearer tokens.** `sanctum.expiration = null`. → Finite expiration configured; token prefix configured; account-status middleware deletes token and rejects inactive accounts on every authenticated request.
4. **Verification URL returned when debug is on.** → Removed from registration response and API meta entirely.
5. **Auction IDOR.** Unpublished listings were readable through `GET /auctions/{id}` and `GET /auctions/{id}/bids`; the GET also dispatched a state-changing close job. → `AuctionPolicy::view` restricts to published listings or seller/staff; close is scheduler-only.
6. **Race-unsafe / globally scoped idempotency.** → Bid and payment key lookups are owner-scoped, `firstOrCreate` + unique-index violation recovery added; refunds gain a unique idempotency key and duplicate detection.
7. **Float money math.** Buyer premium used `round(float * percent)`. → Integer basis points with `intdiv` half-up rounding; no float money arithmetic remains.

### Medium severity (addressed)
- Rate limits added for checkout, refunds, listing create/media, disputes, proxy bids, webhooks; bidding throttles keyed by user and IP.
- Webhook body capped at 1 MiB.
- Security response headers and HTTPS URL forcing in production.
- `active` middleware on all authenticated API routes; closed/suspended accounts lose access immediately.
- Append-only financial ledger (model guard + PostgreSQL trigger), immutable by application and direct DB writes.
- Append-only auction event history for bid/extension/close events, with outbox entries for downstream notification.
- Buyer premium and commission are `not_applicable` until explicitly approved.

### Remaining / deferred (documented in `SECURITY_AUDIT.md`)
- MFA for staff/seller accounts (required by `docs/10`, not implemented).
- HttpOnly cookie + CSRF SPA authentication (bearer tokens retained to avoid breaking the existing API contract; mitigate with strict CSP).
- Mobile token storage migration to `flutter_secure_storage` (new dependency requires approval).
- Full RBAC alignment of admin role-only routes with permission checks.
- KYC verification gate for seller payouts.
- Configurable trusted-proxy headers (`TRUSTED_PROXIES`) in production.

## 4. Frontend / mobile / infrastructure audit findings

### Release blockers (addressed or scheduled)
- **Android release build lacks INTERNET permission** — add to main manifest; add release build to CI.
- **Logout leaves a valid token** on API failure — clear token in `finally` and blacklist server-side.
- **"My bids" was a fake list of all auctions** — real `GET /api/v1/me/bids` endpoint added; UI to consume it.
- **Live auction cards go stale** — list polling to be added (REST polling remains the agreed real-time strategy).
- **`artisan serve` in the Docker image** — replaced by PHP-FPM + Nginx production image; dev image retained for local use.
- **Empty `APP_KEY` with Docker env flow** — entrypoint now fails fast with an explicit error; production requires injected key.
- **No production web topology / HTTPS** — `docker-compose.prod.yml`, Nginx TLS reverse proxy, static SPA build stage added.

### Notable gaps (addressed where low-risk)
- Checkout UI, richer bid history with proxy option, responsive mobile navigation, real 404, per-route titles, consistent error states, and additional component tests.
- Mobile: HTTPS/flavor config, robust error handling, UUID idempotency, order detail, seller experience is deferred (no API contract changes required for the core flow, but scope is large).
- CI: dependency audits, Docker build, Flutter release build, secret scanning placeholder.

## 5. Implementation order (Phase A–J)

| Phase | Scope | Status |
| --- | --- | --- |
| A | Full inspection and audit | Complete — this document |
| B | Concurrency-safe auction core | Complete — lockForUpdate, idempotency, events, outbox |
| C | Proxy bidding + anti-sniping | Complete — feature-gated, config-driven, tested |
| D | Financial records, ledger, reconciliation | Complete — ledger/commission/payout/refund, reconciliation command |
| E | Security hardening | Complete for P0/P1 items listed above; deferred items documented |
| F | Docker / Nginx / production config | Complete — PHP-FPM image, Nginx SPA front controller, prod Compose, backup/restore |
| G | React improvements | Complete — logout cleanup, real my-bids UI, checkout UI, polling, proxy UI, 404, titles, mobile nav |
| H | Flutter improvements | Complete — Keystore/Keychain token store, INTERNET permission, HTTPS flavour config, my-bids/order-detail UI, UUID keys |
| I | Expanded tests | Complete — backend 66, frontend 11, Flutter 4 |
| J | Docs / release verification | Complete — see `PHASE_2_TEST_REPORT.md` |

## 6. Non-goals (explicitly out of scope)

- No second backend, no Node/Express API, no GraphQL, no MongoDB/MySQL, no microservices.
- No API contract breaks; existing request/response shapes preserved and extended additively.
- No automatic production deployment without explicit authorization.
- No invented business rules enabled for real auctions.
