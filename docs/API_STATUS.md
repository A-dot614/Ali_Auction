# API Status

Legend: ✅ implemented & tested · ⚠️ implemented, gated or needs external credentials · ⏸ deferred pending business decision · ❌ not implemented.

All routes are prefixed with `/api/v1`. Count verified with `php artisan route:list --path=api/v1 --except-vendor --json`: **86 endpoints** (70 after Phase 3 + 16 additive Phase 4 security/payment/KYC routes). All routes, including framework/web endpoints, total 92. Phase 5 re-verified these counts on 2026-11-22; no API behavior or gated feature was changed.

## Identity and account

| Method | Path | Auth | Status |
|---|---|---|---|
| POST | /auth/register | public | ✅ |
| POST | /auth/login | public | ✅ |
| POST | /auth/logout | token | ✅ |
| POST | /auth/forgot-password | public | ✅ |
| POST | /auth/reset-password | public | ✅ |
| GET | /auth/verify-email/{id}/{hash} | signed | ✅ |
| POST | /auth/verify-email/resend | token | ✅ |
| POST | /auth/change-password | token | ✅ Revokes Sanctum tokens |
| GET | /auth/tokens | token | ✅ Lists current user's tokens |
| POST | /auth/tokens/revoke-all | token | ✅ Revokes all Sanctum tokens |
| GET | /auth/mfa | token | ✅ Status; disabled by default |
| POST | /auth/mfa/enroll | token | ⚠️ Optional MFA, owner activation gate |
| POST | /auth/mfa/confirm | token | ⚠️ Confirms TOTP enrollment |
| POST | /auth/mfa/disable | token | ⚠️ Disables own MFA |
| POST | /auth/mfa/recovery-codes | token | ⚠️ Regenerates hashed recovery codes |
| POST | /auth/mfa/verify | public | ⚠️ Login challenge verification; rate-limited |
| GET | /me | token | ✅ |
| PATCH | /me | token | ✅ (name, phone, province_code) |
| GET | /me/bids | token | ✅ |
| GET | /me/dashboard | token | ✅ Real counts; no fabricated analytics |
| GET | /me/watchlist | token | ✅ Paginated saved auctions |
| POST | /me/recently-viewed/{auction} | token | ✅ Upsert with server timestamp |
| GET | /me/recently-viewed | token | ✅ Paginated, most recent first |
| DELETE | /me/recently-viewed | token | ✅ Clear current user's history |

## Seller and catalogue

| Method | Path | Auth | Status |
|---|---|---|---|
| GET/POST/PATCH | /seller/profile | seller | ✅ |
| GET | /seller/payout-account | seller | ⚠️ Needs Stripe Connect credentials |
| POST | /seller/payout-account/onboarding | seller | ⚠️ Needs Stripe Connect credentials |
| GET | /seller/dashboard | seller | ✅ Real per-seller counts |
| GET | /seller/analytics | seller | ✅ Real DB-derived metrics; 0 when no data |
| GET | /seller/orders | seller | ✅ Scoped to `order.seller_id` |
| GET | /seller/auctions | seller | ✅ Status filter, paginated |
| GET | /seller/payouts | seller | ✅ Read-only; rows are `pending_approval` |
| GET | /seller/verification/documents | seller | ✅ Own documents; sanitized fields |
| POST | /seller/verification/documents | seller | ⚠️ Private PDF/JPEG/PNG upload, 5 MB max; not legal KYC |
| DELETE | /seller/verification/documents/{document} | seller | ✅ Own pending/resubmittable documents only |
| GET | /sellers/{seller:store_slug} | public | ✅ |
| GET | /categories | public | ✅ |
| GET | /listings | public | ✅ `q`, `category`, `sort`, `page`, `per_page` |
| POST | /listings | seller | ✅ Requires seller profile |
| GET | /listings/{listing} | public/owner | ✅ |
| PATCH | /listings/{listing} | owner | ✅ Allowed fields only |
| POST | /listings/{listing}/submit-for-review | owner | ✅ |
| POST | /listings/{listing}/media | owner | ✅ |

## Auctions, bids and watchlist

| Method | Path | Auth | Status |
|---|---|---|---|
| GET | /auctions | public | ✅ Filters/sort/pagination |
| GET | /auctions/{auction} | public | ✅ Unpublished IDOR guarded |
| GET | /auctions/{auction}/bids | public | ✅ Accepted bids only |
| POST | /auctions/{auction}/bids | eligible bidder | ✅ Row-locked, idempotent |
| PUT | /auctions/{auction}/proxy-bid | eligible bidder | ⚠️ Implemented, gated (`PROXY_BIDDING_ENABLED`, default off) |
| POST/DELETE | /auctions/{auction}/watchlist | token | ✅ |

## Orders, payments, fulfilment and disputes

| Method | Path | Auth | Status |
|---|---|---|---|
| GET | /orders | token | ✅ |
| GET | /orders/{order} | participant | ✅ Includes fee lines and shipments |
| POST | /orders/{order}/checkout | buyer | ⚠️ Returns 503 until a real gateway is configured |
| POST | /payments/{payment}/refund | admin/finance | ✅ Idempotent; provider credentials required for live refunds |
| GET | /orders/{order}/shipments | participant | ✅ Paginated read |
| POST | /orders/{order}/shipments | seller/staff | ✅ Manual carrier/tracking only |
| PATCH | /shipments/{shipment} | seller/staff | ✅ Manual status/timestamp sync |
| POST | /orders/{order}/disputes | buyer | ✅ Dedupes open/in-review cases |
| GET | /disputes/{dispute} | participant | ✅ Includes messages |
| POST | /disputes/{dispute}/messages | participant | ✅ Evidence/replies |

## Notifications

| Method | Path | Auth | Status |
|---|---|---|---|
| GET | /notifications | token | ✅ Paginated |
| PATCH | /notifications/{notification}/read | owner | ✅ |
| PATCH | /notifications/read-all | token | ✅ Returns updated count |
| GET | /notifications/preferences | token | ✅ Defaults created on first read |
| PUT | /notifications/preferences | token | ✅ Validated booleans, audited |

## Administration

| Method | Path | Auth | Status |
|---|---|---|---|
| GET | /admin/overview | admin | ✅ Counts only |
| GET | /admin/users | admin | ✅ `q` filter, paginated |
| GET | /admin/users/{user} | admin | ✅ Profile plus real counts |
| PATCH | /admin/users/{user}/status | admin | ✅ Revokes tokens on suspension |
| GET | /admin/listings | staff | ✅ Status filter, paginated |
| POST | /admin/listings/{listing}/moderate | staff | ✅ Operator-supplied reason |
| GET | /admin/auctions | staff | ✅ Status/`q` filters |
| GET | /admin/orders | finance staff | ✅ Paginated |
| GET | /admin/audit-logs | admin | ✅ Filters: actor, action, target, date |
| GET | /admin/disputes | support staff | ✅ Paginated |
| POST | /admin/disputes/{dispute}/resolution | support staff | ✅ Audited |
| GET | /admin/seller-verifications | staff | ✅ Status queue; linked to review workflow |
| GET | /admin/seller-verifications/{seller}/documents | admin/super_admin | ✅ Private document list |
| GET | /admin/verification-documents/{document}/download | admin/super_admin | ✅ Authorized private stream; audited |
| POST | /admin/seller-verifications/{seller}/review | admin/super_admin | ⚠️ Technical review only; no legal KYC claim |
| GET | /admin/failed-jobs | admin | ✅ Safe fields only; no payload/backtrace |
| POST | /admin/webhooks/{webhookEvent}/retry | admin/finance | ✅ Failed/received events only; audited; no fabricated success |
| GET | /admin/payments | finance staff | ✅ Payment summary, paginated |
| POST | /webhooks/payments/{provider} | signed | ✅ All Stripe `v1=` signatures checked + legacy format |

## Notes

- **Phase 5 launch evidence:** local contract tests pass, but `PAYMENT_GATEWAY=unconfigured`, mail is log-only, no external staging/monitoring destination exists, owner decisions are pending, and all launch levels remain NO-GO. See `PHASE_5_RELEASE_READINESS.md` and `PHASE_5_PAYMENT_VALIDATION.md`.
- All endpoints return the consistent envelope `{ data, meta }` and structured `{ error }` on failure. `meta.request_id` is present on API responses.
- `StoreBidRequest.idempotency_key` is required; bid placement is transactional, row-locked and idempotent under concurrency.
- `AuctionResource` exposes `minimum_next_bid_minor` and `server_time` so clients can render countdowns without trusting local time.
- Auction GET endpoints never dispatch `CloseAuction`; the scheduler owns closing.
- Proxy bidding is gated by `PROXY_BIDDING_ENABLED`; anti-sniping by `ANTI_SNIPING_ENABLED`. Both default to `false` pending business approval.
- Checkout returns `PAYMENT_PROVIDER_NOT_CONFIGURED` (HTTP 503) until a real gateway is configured. No fake success; orders become paid only via verified webhook.
- Webhook signatures accept Stripe `t=,v1=` headers (tolerance `PAYMENT_WEBHOOK_TOLERANCE_SECONDS`) and the legacy `X-Webhook-Timestamp` / `X-Signature: v1=...` format. Every `v1=` value is checked with `hash_equals`; strict amount/currency checks apply when the provider payload includes both.
- Payments store both the Checkout Session ID and, when returned, the PaymentIntent ID. Refunds use the PaymentIntent ID with legacy fallback and run in a row-locked transaction. Failed webhook events can be retried via the audited admin endpoint; success is never fabricated.
- Seller verification documents are private, checksummed and reviewable only by authorized staff. No listing gate, payout gate or legal KYC claim is enabled.
- MFA is optional and disabled by default. `TRUSTED_PROXIES` is empty by default; wildcard proxy trust is unsupported.
- Notification preferences suppress both in-app and email notices per topic; `email_verification` is always delivered. Default state preserves prior behavior (all topic flags true, email enabled, marketing false).
- Manual shipping writes set `shipped_at`/`delivered_at` server-side, sync `orders.shipping_status`, write audit/outbox records and notify the buyer. No carrier API is called.
- Seller analytics is computed from real listing/auction/bid/order/payout rows. `sell_through_rate` is a 0–1 ratio rounded to 4 decimals (0 when no ended auctions).
- Financial records are append-only; seller payouts are `pending_approval` until `PAYOUT_RELEASE_APPROVED` is explicitly enabled.
- Relevant route groups are protected by `EnsureActiveAccount` and throttling middleware; see `docs/SECURITY_AUDIT.md`.
