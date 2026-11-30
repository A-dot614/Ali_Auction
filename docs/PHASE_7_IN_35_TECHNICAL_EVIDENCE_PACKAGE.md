# Phase 7 IN-35 Technical Evidence Package — AliAuction.ca

**Status:** INTERNAL TECHNICAL EVIDENCE — NOT LEGAL ADVICE — NOT COUNSEL APPROVED  
**Created:** 2026-11-26  
**Scope:** Factual internal technical evidence for later qualified Canadian legal/privacy review. This document does not provide legal conclusions, does not approve policies, does not set legal retention periods, and does not claim compliance.

**Launch status:** `INTERNAL BETA NO-GO` · `INVITED BETA NO-GO` · `PRODUCTION NO-GO`

## 1. Purpose and limits

This package inventories actual application behavior observed in source code, configuration, migrations, and local docs in `/home/bilal/development/ALI_Auction` on 2026-11-26. It is intended to support counsel review for IN-35 (`Legal/privacy policy approvals`). It must not be used as final Terms, Privacy Policy, Auction Rules, Refund/Cancellation Policy, KYC/Seller Verification Notice, or Retention/Deletion Schedule.

## 2. Personal information collected/stored (code-observed)

| Data class | Observed fields/sources | Code evidence | Notes |
|---|---|---|---|
| Account identity | `users`: name, email, email_verified_at, password hash, phone, province_code, status, last_login_at; session/IP/user_agent in sessions table migration | `backend/app/Models/User.php`; `backend/database/migrations/0001_01_01_000000_create_users_table.php`; `2026_11_21_122745_add_marketplace_fields_to_users_table.php` | Email/phone/province are personal data; password stored hashed by framework conventions. |
| User profile | `user_profiles`: display_name, avatar_path, bio, province_code, preferred_locale, timezone | `backend/app/Models/UserProfile.php`; `backend/database/migrations/2026_11_21_122747_create_profiles_tables.php` | Optional profile content may contain user-supplied personal info. |
| Seller profile | `seller_profiles`: seller_type, legal_name, store_name, store_slug, description, verification_status, payout provider account IDs/status fields, Stripe Connect fields | `backend/app/Models/SellerProfile.php`; profile/KYC migrations | `legal_name` and verification/payout identifiers are sensitive business/personal identifiers. |
| Seller verification/KYC docs | `seller_verification_documents`: seller_profile_id, document_type, disk, path, original_filename, mime_type, file_size, status, reviewer/notes/timestamps | `backend/app/Models/SellerVerificationDocument.php`; `backend/database/migrations/2026_11_22_061026_create_seller_verification_documents_table.php`; `backend/config/kyc.php` | Private document workflow; config explicitly states "not legal KYC compliance". |
| MFA | `user_mfas`: secret (hidden/encrypted cast), enabled_at, confirmed_at; recovery codes hashed | `backend/app/Models/UserMfa.php`; `backend/app/Models/MfaRecoveryCode.php`; MFA migrations/services | MFA secrets/recovery codes are sensitive authentication data. |
| Orders/fulfillment | `orders`: buyer/seller IDs, amounts, status, payment_status, tracking_reference, `shipping_address_snapshot` (JSON), paid/cancelled timestamps | `backend/app/Models/Order.php`; `backend/database/migrations/2026_11_21_122752_create_orders_tables.php` | Shipping address snapshot can contain personal contact/address data. |
| Payments/refunds | `payment_transactions`: provider, provider IDs, status, amount/currency, idempotency key, payload/metadata; `refunds`; `seller_payouts`; financial ledger | `backend/app/Models/PaymentTransaction.php`; `Refund.php`; `SellerPayout.php`; `FinancialTransaction.php`; payment migrations | Payment provider identifiers and transaction metadata are sensitive financial records. |
| Bidding/auction activity | `bids`, `proxy_bids`, `watchlist_items`, `recently_viewed_items`, auction events | `backend/app/Models/Bid.php`, `ProxyBid.php`, `WatchlistItem.php`, `RecentlyViewedItem.php`, `AuctionEvent.php` | Behavioral marketplace data linked to user accounts. |
| Disputes/messages | `disputes`, `dispute_messages` with user IDs and message content | `backend/app/Models/Dispute.php`, `DisputeMessage.php` | User-supplied content may include personal information. |
| Notifications/preferences | notifications, notification_preferences (email_enabled/outbid/auction_result/etc.) | `backend/app/Models/Notification.php`, `NotificationPreference.php` | Contact/communication preference data. |
| Audit/security logs | `audit_logs`: actor_user_id, action, target, reason, metadata (redacted by service), ip_address, request_id | `backend/app/Models/AuditLog.php`; `backend/app/Services/AuditService.php`; audit migration | IP/request metadata is personal/security telemetry. |
| Webhooks | `webhook_events`: provider, event id, payload hash/status/errors/timestamps | `backend/app/Models/WebhookEvent.php`; payments migrations | Payload handling should be reviewed for minimization/redaction in logs. |

## 3. Where information is stored

| Store | Purpose | Evidence | Notes |
|---|---|---|---|
| PostgreSQL (primary) | Authoritative app data: users, profiles, listings, auctions, bids, orders, payments, refunds, disputes, audits, notifications, verification docs metadata | `backend/config/database.php` pgsql default in prod/staging compose; migrations under `backend/database/migrations` | SQLite used in local PHPUnit config (`backend/phpunit.xml`); prod should use PostgreSQL. |
| Redis | Cache/queues/session support as configured | `backend/config/database.php`, `backend/config/queue.php`, `backend/config/cache.php`, compose files | Dev compose exposes Redis on loopback without auth; prod/staging require password. |
| Local/private storage disks | Uploaded files and app storage; seller verification docs use configured disk/directory | `backend/config/filesystems.php`, `backend/config/kyc.php` (`local_private`, `seller-verifications`) | KYC docs must remain private; no public exposure assumed. |
| Logs | Application logs via configured channels; request IDs/security headers | `backend/config/logging.php`, middleware/bootstrap | Log content can include operational metadata; redaction exists for audit service, but log review still needed. |
| Backups | PostgreSQL dumps via `docker/backup.sh`; optional encryption; retention pruning | `docker/backup.sh`, `docs/PHASE_4_BACKUP_RECOVERY.md`, `docs/PHASE_6_RESTORE_RUNBOOK.md` | Off-host target/encryption key custody/restore drill evidence not complete. |

## 4. Role/access controls

| Control | Observed behavior | Evidence |
|---|---|---|
| Authentication middleware | Protected routes use `auth:sanctum`, `active` | `backend/routes/api.php` |
| Role middleware | `role:*` used for admin/finance/support/moderator endpoints; `EnsureRole` middleware | `backend/routes/api.php`, `backend/app/Http/Middleware/EnsureRole.php`, `bootstrap/app.php` |
| Active account enforcement | `EnsureActiveAccount` blocks closed/suspended accounts and revokes token | `backend/app/Http/Middleware/EnsureActiveAccount.php` |
| Policies/gates | Policy registrations for core models; controller authorize checks in many flows | `backend/app/Providers/AppServiceProvider.php` (audit showed policy/gate usage), controllers |
| Admin separation | Admin overview/users/payments/orders/audit logs/disputes/verification review protected by role middleware | `backend/routes/api.php` admin group |
| Seller verification access | Seller can upload/list/delete own docs; admin review/download endpoints role-protected | `SellerVerificationController`, `AdminVerificationController`, routes |

## 5. Authentication and authorization controls

| Control | Observed behavior | Evidence |
|---|---|---|
| API auth | Laravel Sanctum token auth | `backend/composer.json` (sanctum), `config/sanctum.php`, auth controllers/routes |
| Password handling | Hashed password cast; forgot/reset/change password endpoints; throttles | `User.php`, `AuthController.php`, routes with throttles |
| Email verification | Signed verification route and resend throttle | `routes/api.php` auth group |
| MFA | Enroll/confirm/disable/recovery codes/challenge verify endpoints; throttled; secrets hidden/encrypted | `MfaController.php`, `UserMfa.php`, `MfaRecoveryCode.php`, routes |
| Rate limiting | Named limiters for login/bidding/checkout/webhooks/MFA | `AppServiceProvider.php`, routes |
| CORS/security headers | Env-driven CORS; security headers middleware (nosniff, frame deny, referrer, restrictive permissions/CSP, HSTS on secure/prod) | `config/cors.php`, `AddSecurityHeaders.php`, bootstrap middleware |
| Request IDs/error handling | Request ID middleware; JSON domain/validation/auth errors; prod hides internal details | `RequestId.php`, bootstrap exception handling |

## 6. Seller verification/KYC-related behavior

- Seller verification documents can be uploaded, listed, and deleted by seller; admins can list/download/review. Statuses include submitted/approved/rejected/resubmission-required style workflow per config/migrations/controllers.
- `backend/config/kyc.php` explicitly states: technical workflow only, does **not** implement or claim legal KYC compliance, and no listing/payout enablement claim is made by config alone.
- Document storage uses private/local disk configuration (`local_private`, `seller-verifications` directory).
- No external KYC provider integration is configured by default. Counsel must determine required KYC/identity/legal obligations.

## 7. Payment and refund workflows

| Area | Observed behavior | Evidence | Gaps/limits |
|---|---|---|---|
| Provider config | Stripe/other provider settings are env/config driven; examples use placeholders/unconfigured defaults | `backend/config/payments.php`, `.env.example`, `backend/.env.example` | No live credentials authorized/configured. |
| Checkout | Order checkout creates/uses idempotency keys; payment service handles checkout flow | `PaymentController.php`, `CheckoutRequest.php`, `PaymentService.php` | Client-supplied idempotency key is optional in request; service generates UUID if absent. |
| Webhooks | Provider route accepts `[a-zA-Z0-9_-]+`; service currently validates Stripe signatures and rejects unsupported providers; payload size capped; idempotent `firstOrCreate`; queued processing with unique/retries/backoff | `routes/api.php`, `WebhookController.php`, `PaymentService.php`, `ProcessPaymentWebhook.php` | Only Stripe supported by current service logic; other providers would 422. |
| Refunds | Admin/finance refund endpoint with throttling; idempotency key support; refund records and ledger integration | `PaymentController.php`, `ProcessRefundRequest.php`, `PaymentService.php`, `Refund.php` | Final refund/cancellation policy requires owner/counsel approval. |
| Reconciliation | Console/scheduler includes reconciliation command and outbox/close/activation jobs | `routes/console.php` | Production payment reconciliation requires real provider config/evidence. |

## 8. Auction and bidding rules (implemented)

| Rule | Observed behavior | Evidence |
|---|---|---|
| Bidding | Authenticated active users bid on auctions; rate-limited `throttle:bidding` | routes, `BidController`, `AuctionService` |
| Proxy bidding | Proxy endpoint exists; feature-gated by config/flags where applicable | routes, bid/proxy models/services/config |
| Anti-sniping | Config and service logic support extension windows/max extensions when enabled | `config/auction.php`, auction services/jobs, tests previously present |
| Reserve/close/settlement | Auction close/activation jobs and state transitions; order creation/settlement flows | auction/listing/order/payment services, console schedule |
| Increments | Increment config exists; business approval required before production policy claims | `config/auction.php` placeholder/comment |

## 9. Logging and audit records

- `AuditLog` stores actor_user_id, action, auditable type/id, reason, metadata, ip_address, request_id, timestamps (`AuditLog` model/migration).
- `AuditService` redacts sensitive keys/patterns before storing metadata.
- Request ID middleware adds request IDs; production error handling hides internal details.
- Admin failed jobs/audit log endpoints are role-protected.
- Log channel config supports stderr/json and other drivers; deployment must ensure sensitive data not logged.

## 10. Retention and deletion capabilities

| Capability | Observed behavior | Evidence | Gap |
|---|---|---|---|
| Soft deletes | `Order` and `Listing` use SoftDeletes | models/migrations | Not a complete retention/deletion policy. |
| Backup retention | `docker/backup.sh` prunes old `aliauction-*.sql.gz*` by `BACKUP_RETENTION_DAYS` | `docker/backup.sh` | Local backup retention only; off-host retention/custody not evidenced. |
| Queue/log pruning | Scheduler prunes failed jobs >7 days | `routes/console.php` | No comprehensive personal-data retention schedule. |
| KYC/document retention | Config stores docs on private disk; no approved retention/deletion schedule found | `config/kyc.php`, docs | Owner/counsel decision required (IN-15 hold). |
| Account closure/deletion | Account status/suspension/closed behavior exists; token revocation on inactive | `EnsureActiveAccount`, user status fields | No complete legally approved deletion/anonymization workflow documented. |

## 11. Backup and recovery behavior

- Backup script: `docker/backup.sh` performs `pg_dump -Fc`, gzip integrity test, sha256, optional encryption, retention prune.
- Restore script: `docker/restore.sh` requires explicit `RESTORE` confirmation, `ALLOW_DESTRUCTIVE_RESTORE=true`, target safety checks, pre-restore dump, `pg_restore --clean --if-exists --single-transaction`.
- Docs: `docs/PHASE_4_BACKUP_RECOVERY.md`, `docs/PHASE_6_RESTORE_RUNBOOK.md`, `docs/PHASE_5_RESTORE_DRILL_REPORT.md` exist. Restore drill is not evidenced as completed/approved in current records.
- Off-host backup target, encryption key custody, RPO/RTO, and restore drill authorization/evidence remain open.

## 12. Third-party integrations

| Integration | Observed state | Evidence | Risk/gap |
|---|---|---|---|
| Stripe/payments | Config/env placeholders; webhook/service logic Stripe-oriented | `config/payments.php`, `PaymentService.php`, env examples | No live keys/approval; provider/mode decision pending (IN-22 hold). |
| Mail (SMTP/SES/Postmark/Mailgun etc.) | Laravel mail config supports providers; examples default to log/mail placeholders | `config/mail.php`, `config/services.php`, env examples | No production mail domain/provider/DKIM/SPF/DMARC approval/evidence. |
| AWS/S3/SES | Config placeholders in services/filesystems/cache/queue | config files | Not active by default; credentials must not be invented. |
| Monitoring/APM | No active external monitoring config evidenced; alert example placeholders | `docker/monitoring/alerts.example.yml`, docs | Monitoring destination/ownership pending (IN-39). |

## 13. Known security/privacy limitations and gaps

- IN-35 owner response form blank; F1-F6 NOT AUTHORIZED; no counsel review evidence.
- 28/48 inputs NOT PROVIDED; 12 explicit no-collection holds intact.
- Mobile release not ready: Android release signing uses debug TODO; iOS signing/assets external; API URL requires explicit env for release.
- Frontend token storage in `localStorage` (XSS-sensitive; bearer-token architecture direction confirmed in `IN-48` without accepting `localStorage` as secure storage). Production builds now fall back to same-origin `/api/v1` when `VITE_API_URL` is omitted instead of `http://localhost:8000/api/v1`, while dev/test still default to `http://localhost:8000/api/v1`.
- Dev compose has weak defaults/local exposures; not production posture.
- Backup/restore procedures exist, but restore drill/off-host custody/RPO-RTO evidence incomplete.
- No formal approved retention/deletion/legal-hold schedule.
- No legal-approved public policy documents; existing docs are readiness/technical only.

## 14. Discrepancies vs `docs/PHASE_4_LEGAL_AND_PRIVACY_READINESS.md`

| Area | Phase 4 doc statement | Current observed state | Action |
|---|---|---|---|
| Seller verification workflow | "Phase 4 adds a private document review workflow only after implementation" | Workflow/models/routes/controllers/migrations/config exist (`SellerVerificationDocument`, seller/admin verification endpoints, `config/kyc.php`) | Update legal-readiness interpretation: technical workflow exists, but still not legal KYC compliance and no counsel approval. |
| Cookie/local storage | Notes Sanctum tokens in browser localStorage and server-side Redis sessions | Still accurate in frontend/mobile patterns reviewed; confirm final deployment/auth design | Counsel/privacy review still required. |
| Monitoring/restore/legal approvals | Marked open/blocked | Still open/blocked in Phase 7 records | No change; remains blocked. |

## 15. Required counsel/owner review items (not technical approvals)

- Final Terms and Conditions, Privacy Policy, Auction Rules, Refund/Cancellation Policy, KYC/Seller Verification Notice, Retention/Deletion Schedule.
- Applicable federal/provincial privacy, consumer, tax, accessibility, and marketplace obligations.
- Data retention/deletion/legal hold periods and deletion/anonymization workflow.
- KYC/identity verification obligations and document retention.
- Breach/incident notification duties and cross-border/vendor disclosures.
- Owner acceptance evidence and separate authorization to record IN-35 as PROVIDED.

*End of internal technical evidence package.*
