# Security Audit — AliAuction.ca Phase 2

Date: 2026-11-21
Classification: internal engineering document. Do not include credentials or real secrets in this file.

## 1. Executive summary

The Phase 1 MVP had a sound authorization skeleton and consistent JSON error handling, but several release-blocking trust-boundary issues: a default-seeded admin with a known password, non-expiring bearer tokens, a non-standard webhook signature check, an auction IDOR, and unverified captured amounts. All of these are addressed in Phase 2. Remaining gaps are listed in §7 with owners/decisions required.

## 2. Controls already present (retained)

- Consistent JSON error envelope with generic 4xx/5xx in production (`bootstrap/app.php`); no stack traces in API responses.
- Policies and gates for listings, orders, disputes, auctions and notifications; object-level ownership checks.
- Parameter-bound SQL (no SQL injection found), raster-only image uploads with server-side validation and generated storage paths.
- Hashed passwords, hidden sensitive attributes, token deletion on password reset and admin suspension.
- Signed email-verification links with `hash_equals`, 1-day expiry.
- Audit service redacts `password`, `token`, `secret`, `api_key`, `card_number`, `cvv` keys.
- Database uniqueness for bid request IDs, payment idempotency keys and webhook event IDs.

## 3. Phase 2 changes by control area

### 3.1 Authentication and session security
| Finding | Change |
| --- | --- |
| Sanctum tokens never expired | `SANCTUM_TOKEN_EXPIRATION_MINUTES=1440` with `SANCTUM_TOKEN_PREFIX=aliauction_` |
| Inactive accounts kept working tokens | `EnsureActiveAccount` middleware on all authenticated API routes; token deleted on rejection |
| Closed accounts retained tokens | Same middleware; status is checked on every request, not only at login |
| Verification URL leaked via `APP_DEBUG=true` | Removed from service result and controller meta |
| Bid throttle keyed only by IP | `RateLimiter::for('bidding')` combines per-user (30/min) and per-IP (90/min) limits |

### 3.2 Authorization
| Finding | Change |
| --- | --- |
| Unpublished auction data exposed | `AuctionPolicy::view` — published listing, or seller/staff |
| GET request dispatched `CloseAuction` | Removed; scheduler is the only closer |
| Demo admin seeded by default | Removed from `DatabaseSeeder`; explicit opt-in only, production guard |
| Admin routes rely on roles only | Role checks retained for compatibility; permission-based checks are the documented follow-up |

### 3.3 Input validation and rate limiting
- `StoreBidRequest.amount_minor` and proxy `maximum_minor` bounded to the platform maximum (default 100 000 000 minor units).
- Throttles: auth (existing), bidding (user+IP), checkout (10/min), refunds (10/min), listings (20/min), listing media (20/min), disputes (10/min), webhooks (120/min), seller onboarding (5/min).
- Webhook request bodies capped at 1 MiB; unsupported providers rejected before signature verification.

### 3.4 Webhook trust boundary
- Provider path is validated against an allowlist (`stripe` only today).
- Secret resolution: `STRIPE_WEBHOOK_SECRET` preferred; legacy `PAYMENT_WEBHOOK_SECRET` retained so existing integration/tests keep working. Missing secret → `503 WEBHOOK_SECRET_MISSING`.
- Signature verifier accepts Stripe-native `t=<unix>,v1=<hmac>` with a ≤5-minute tolerance (`PAYMENT_WEBHOOK_TOLERANCE_SECONDS`), and the legacy `X-Webhook-Timestamp` + `v1=` form. Uses `hash_equals`.
- Payment lookup is scoped by provider **and** provider payment ID, preventing cross-provider confusion.
- For events that carry amount/currency, both must exactly match the stored payment and order total before `markPaid()` is called. Minimal synthetic events without amount fields retain the legacy contract and rely on the server-created payment record (documented compatibility exception).
- `checkout.session.completed` requires `payment_status = paid`.
- Webhook processing is idempotent (unique provider event ID, row lock, processed short-circuit).

### 3.5 Financial integrity
- New append-only `financial_transactions` ledger, guarded by an Eloquent hook **and** a PostgreSQL `BEFORE UPDATE OR DELETE` trigger.
- `platform_commissions`, `seller_payouts` and `refund.idempotency_key` added.
- All new money values are integer minor units; fee rates are integer basis points. No float arithmetic.
- `OrderService::markPaid` verifies the captured amount against `order.total_minor`.
- Payout rows are created as `pending_approval`; release requires `PAYOUT_RELEASE_APPROVED=true` plus an approved provider implementation.
- `php artisan payments:reconcile` (hourly) reports paid-without-capture, capture-without-paid-order, amount mismatch and missing ledger entries.

### 3.6 Transport and headers
- `AddSecurityHeaders` sets `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, restrictive CSP and HSTS in production/HTTPS.
- `URL::forceScheme('https')` in production.
- Production Compose keeps PostgreSQL and Redis on the internal network only; Nginx listens on HTTP and TLS must terminate at an owner-supplied upstream reverse proxy/load balancer.
- CORS and Sanctum stateful domains are explicit environment values; no wildcard origins in production templates.

## 4. Secrets handling

- No real credentials are committed. `.env.example` files contain placeholders only.
- Required production secrets (inject via environment or secrets manager): `APP_KEY`, `DB_PASSWORD`, `REDIS_PASSWORD`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_CONNECT_CLIENT_ID`, mail credentials, `CORS_ALLOWED_ORIGINS`.
- Demo seeding is forbidden in production unless `ALLOW_DEMO_SEEDING=true` is explicitly set on an isolated system.

## 5. Verification performed

- Backend: 66 tests / 204 assertions passing, including new security, webhook, financial and auction tests.
- Pint applied to all modified PHP files; config and route caches build successfully.
- Production env template and Compose config validated (see `PRODUCTION_DEPLOYMENT.md`).

## 6. Threat model notes

- **XSS → token theft:** bearer tokens in `localStorage` remain the highest residual client-side risk. Mitigate with strict CSP, trusted types and short token expiry; full HttpOnly-cookie migration requires CSRF work and is deferred.
- **Malicious webhook replay:** mitigated by timestamp tolerance and provider event ID uniqueness.
- **Concurrent bid races:** PostgreSQL `SELECT … FOR UPDATE` on the auction row serializes all bid paths; unique request IDs are the final guard. Redis is never the source of truth.
- **Ledger tampering:** application-level hooks plus database trigger; direct superuser access remains out of application control and must be governed by DB permissions/backups.

## 7. Open items requiring owner decision

| # | Item | Decision needed |
| --- | --- | --- |
| 1 | MFA for staff/seller accounts (`docs/10`) | Approve provider (TOTP vs SMS) and rollout scope |
| 2 | HttpOnly cookie SPA auth + CSRF | Approve breaking-change window for web clients |
| 3 | `flutter_secure_storage` dependency | Approve new dependency for mobile token storage |
| 4 | Seller KYC gate before payout | Approve verification provider and required documents |
| 5 | Trusted proxy configuration | Provide load balancer IP/CIDR list for `TRUSTED_PROXIES` |
| 6 | Fee allocation, buyer premium, commission | Approve payer/base/rate and enable `FEE_RULES_APPROVED` |
| 7 | Stripe Connect account model and credentials | Approve platform/express model and inject keys |

None of these block local/test operation. Production go-live requires items 1–7 to be resolved or explicitly accepted as risk.
