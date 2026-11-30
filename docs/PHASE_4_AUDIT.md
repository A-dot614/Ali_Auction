# Phase 4 Audit — Production Readiness, Controlled Beta and Launch Authorization

**Audit date:** 2026-11-22  
**Audited repository:** `/home/bilal/development/ALI_Auction`  
**Prompt path check:** The prompt specified `~/development/AliAuction_Enhanced/Ali_Auction`. That path does not exist on this machine (`ls: cannot access ... No such file or directory`). The actual workspace, and the repository audited, is `/home/bilal/development/ALI_Auction`. This discrepancy is recorded rather than silently ignored.

This document was created **before Phase 4 code changes**. It is based on direct repository inspection, four read-only audit streams (documentation, backend/security, web/Flutter, infrastructure/CI), and baseline commands executed on this machine. Historical Phase 1–3 reports were verified against source where practical and are not treated as automatically current.

---

## 1. Status legend

| Status | Meaning |
|---|---|
| PASS | Evidence was observed in this audit or baseline verification. |
| PARTIAL | Some controls exist; gaps remain. |
| MISSING | No implementation was found. |
| INSECURE | A control gap could expose data, bypass authorization, or corrupt state. |
| BLOCKED | Cannot proceed without external credentials/services. |
| OWNER APPROVAL REQUIRED | Technical work may be possible, but a business/legal/security decision is required before activation. |
| NOT TESTED | No reliable test evidence was available or the test was not run. |

No issue below is marked complete without evidence. Line numbers reflect the files as inspected on 2026-11-22.

---

## 2. Baseline verification actually executed

| Command | Observed result |
|---|---|
| `pwd` | `/home/bilal/development/ALI_Auction` |
| `readlink -f /home/bilal/development/ALI_Auction` | `/home/bilal/development/ALI_Auction` |
| `readlink -f /home/bilal/development/AliAuction_Enhanced/Ali_Auction` | `No such file or directory` |
| `cd backend && vendor/bin/pint --format agent` | `{"tool":"pint","result":"passed"}` |
| `cd backend && php artisan test --compact` | `{"tool":"phpunit","result":"passed","tests":100,"passed":100,"assertions":381,"duration_ms":17291}` |
| `cd backend && php artisan route:list --path=api/v1 --except-vendor --json \| python3 -c 'import json,sys; print("api routes:", len(json.load(sys.stdin)))'` | `api routes: 70` |
| `cd backend && composer audit --locked` | `No security vulnerability advisories found.` |
| `cd frontend && npm run typecheck` | Pass, no output |
| `cd frontend && npm run lint` | Pass, no output |
| `cd frontend && npm run test -- --run` | `Test Files 12 passed (12)`, `Tests 27 passed (27)` |
| `cd frontend && npm run build` | Pass; `index-BbN4b_nP.js` 424.62 kB / gzip 134.64 kB |
| `cd frontend && npm audit --omit=dev` | `found 0 vulnerabilities` |
| `cd mobile && flutter analyze` | `No issues found! (ran in 16.5s)` |
| `cd mobile && flutter test` | `All tests passed!` — 35 tests |
| `docker compose -f docker-compose.yml config -q` | Pass |
| Prod Compose config with dummy required env | Pass |
| Staging Compose config with dummy required env | Pass |
| `bash .github/scripts/scan-secrets.sh` | `No obvious secrets found.` |
| `bash -n docker/backup.sh` | Pass |
| `bash -n docker/restore.sh` | Pass |
| `ls docs/PHASE_4_*.md` | `No Phase 4 docs yet` at audit start |
| `df -h ...` | 116G total, 99G used, 12G available, 90% used |
| `docker compose ps` | app/db/frontend/queue/redis/scheduler running; `aliauction-postgres` also running and belongs to another project |

Compose validation used throwaway dummy values for required variables. No real credentials were used or printed.

---

## 3. Verified working controls

These are recorded as PASS because source and/or execution evidence was observed.

| Area | Evidence |
|---|---|
| API prefix and route surface | All application APIs are under `/api/v1`; baseline command reports 70 routes. |
| Stack | Laravel 13, React/TypeScript, Flutter, PostgreSQL, Redis, Docker Compose, GitHub Actions; no unapproved replacement backend or database found. |
| Sanctum authentication group | `backend/routes/api.php:21-99` places protected routes behind `auth:sanctum`; `active` middleware also applied. |
| Ownership policies | `ListingPolicy`, `AuctionPolicy`, `OrderPolicy`, `ShipmentPolicy`, `DisputePolicy`, `SellerProfilePolicy` exist and are used by controllers. |
| Signed webhook verification | `PaymentService::verifyWebhookSignature()` uses `hash_equals` and timestamp tolerance; legacy and Stripe formats are supported. |
| Webhook idempotency | Event ID uniqueness, processed short-circuit, row lock, unique job, retry/backoff, and 1 MiB body cap exist. |
| No fake payment success | `UnconfiguredPaymentGateway` throws `PAYMENT_PROVIDER_NOT_CONFIGURED` HTTP 503; webhooks are the only paid-state path. |
| Append-only ledger | `FinancialTransaction` guards updates/deletes in Eloquent; PostgreSQL trigger exists in `2026_11_21_142450_create_financial_ledger_tables.php`. |
| Manual shipping | `ShippingService.php:22-101` sets timestamps server-side, writes audit/outbox, syncs order status, and notifies buyer; no carrier API calls. |
| Request correlation | `AddRequestId.php:15-25` validates/propagates `X-Request-ID`; API meta and errors include `request_id`. |
| Generic production errors | `bootstrap/app.php:103-117` renders generic JSON errors in production. |
| CORS allowlist | `config/cors.php:6-14` trims/filters configured origins; no wildcard default found. |
| Staging isolation | `docker-compose.staging.yml` uses separate names, volumes, network and host port. |
| Production entrypoint safety | `docker/entrypoint.prod.sh:4-15` rejects missing `APP_KEY` and `APP_DEBUG=true`; it does not run migrations, seeders, or key generation. |
| CI verification-only | `.github/workflows/ci.yml` has no deploy job, no registry push, no `secrets.*`, and uploads only an unsigned smoke APK. |
| Lockfile usage | `composer install`, `npm ci`, and `flutter pub get` use lockfiles. |
| Secret scan | No obvious secrets found by the current script. |

---

## 4. Outstanding issue register

### 4.1 Documentation, path and status consistency

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| DOC-01 | Prompt repository path `~/development/AliAuction_Enhanced/Ali_Auction` does not exist; work is in `/home/bilal/development/ALI_Auction`. | Medium | Work could be performed in the wrong tree or reported against a nonexistent path. | Automation and handoff instructions may target an invalid directory. | Confirmation of canonical repository location. | Project owner | Record the discrepancy in all Phase 4 documents and use the actual workspace until owner confirms otherwise. | `pwd`, `readlink -f`, directory listing. | PARTIAL — recorded; owner confirmation pending |
| DOC-02 | No Phase 4 documentation existed at audit start. | High | No single launch readiness source of truth. | Required evidence, blockers and owners are not tracked. | Phase 4 document set. | Release manager | Create all required Phase 4 docs and update the five existing docs listed in the prompt. | File existence and link check. | INSECURE at audit start — being addressed in Phase 4 |
| DOC-03 | `docs/IMPLEMENTATION_AUDIT.md` and `docs/PHASE_2_AUDIT.md` contain historical 51-route counts; `docs/PHASE_3_AUDIT.md` contains 49-route baseline; source reports 70. | Low | Stakeholders may rely on stale scope numbers. | Misleading inventory. | None. | Docs owner | Mark historical sections clearly and point to current 70-route status. | `route:list` count and doc grep. | PARTIAL |
| DOC-04 | Migration counts are inconsistent: 14 vs 17 vs 23 vs 24 vs 25; source has 25 migration files. | Low | Confusing release inventory. | Migration audit may miss files. | None. | Docs owner | State `17 baseline + 6 Phase 2 + 2 Phase 3 = 25` where historical counts are discussed. | File count. | PARTIAL |
| DOC-05 | `docs/PHASE_3_TEST_REPORT.md` and validation steps treat `STAGING_APP_URL` as required; source only uses `APP_URL` and staging web port. | Low | Operators may inject unnecessary variables. | False failure conditions in docs. | None. | Docs owner | Remove `STAGING_APP_URL` claim from Phase 3 report and use actual variables. | Compose config without that variable. | PARTIAL |
| DOC-06 | Existing invented production URL appears in `docs/PRODUCTION_DEPLOYMENT.md:70` and `mobile/lib/main.dart:9,12`; docs elsewhere forbid inventing a domain. | High | Operators or store builds could contact an unapproved domain. | Hardcoded endpoint bypasses approved build configuration. | Approved production domain/API URL. | Project owner | Remove hardcoded unapproved defaults; parameterize via environment/build configuration. | Source grep and release guard tests. | INSECURE |
| DOC-07 | `docs/SECURITY_AUDIT.md:64` says TLS terminates at Nginx; other docs and `docker/nginx/default.conf:95` say TLS terminates upstream. | Medium | Operators may configure TLS incorrectly. | Misleading infrastructure topology. | None. | Docs owner | Correct the security doc to state TLS terminates upstream of Nginx. | Doc/source cross-check. | PARTIAL |
| DOC-08 | `docs/PRODUCTION_DEPLOYMENT.md` contains stale `git pull`, invalid `key:generate --app-path`, outdated restore flags, and omits web healthcheck; workspace is not a Git repo. | High | Operators could run invalid or inappropriate commands. | Deployment procedure may fail. | Approved release procedure. | Release manager | Mark historical doc as superseded and redirect to current Phase 4 infrastructure/deployment guidance. | Command help, doc/source review. | INSECURE |
| DOC-09 | `docs/SELLER_WORKFLOWS.md:14` says no seller is presented as verified, but `DemoDataSeeder.php:59` explicitly creates a fake verified demo profile exposed publicly. | Low | Documentation contradiction; demo data could be mistaken for real verification. | Public store can display a verified demo seller. | None. | Docs owner | Clarify that the exception is explicit demo seed data and never used in production. | Seeder/resource source check. | PARTIAL |
| DOC-10 | `mobile/README.md` remains the Flutter template. | Low | Contributors lack mobile-specific operational instructions. | No release guidance in mobile folder. | None. | Mobile owner | Replace with project-specific build, test, API configuration and signing instructions. | File review. | MISSING |
| DOC-11 | `.github/workflows/ci.yml:4` points to `docs/PRODUCTION_DEPLOYMENT.md` as the checklist, while newer docs identify Phase 3/4 deployment docs as current. | Low | CI comments point to stale guidance. | Maintenance confusion. | None. | CI owner | Update the comment after Phase 4 docs exist. | Workflow review. | PARTIAL |

### 4.2 Authentication, sessions and account protection

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| AUTH-01 | Web has no forgot-password, reset-password, verify-email or resend UI. Routes only include login/register (`frontend/src/app/router.tsx:88-89`); `authApi` only has login/register/logout (`endpoints.ts:96-115`). | High | Users cannot recover accounts or act on verification from web. | Existing backend endpoints are unusable from web. | Existing API endpoints. | Product owner for UX wording; no credential needed for UI. | Add lazy routes and forms; add resend action on account page. | Frontend tests, typecheck, lint, build. | MISSING |
| AUTH-02 | Flutter has forgot/reset screens but no email verification/resend endpoint methods or screen; no deep-link handling. | High | Mobile users cannot verify email in-app. | Verification flow is API-only. | Existing backend endpoints; deep-link design. | Product owner for app-link/domain. | Add endpoint methods, verification screen, route argument parsing; document native deep links as pending. | Flutter tests and analyze. | PARTIAL |
| AUTH-03 | Password reset activates `pending_verification` users (`AuthService.php:154-157`). | Critical | Anyone with a reset link can bypass email verification. | Account status invariant is broken. | None. | Security owner | Preserve `pending_verification` until signed verification succeeds. | Regression test for reset of pending user. | INSECURE |
| AUTH-04 | No web/Flutter handling of in-session 401 after token revocation, suspension or remote logout. | High | UI continues showing an authenticated shell with generic errors. | Stale credentials remain in memory until reload. | None. | Security owner | Clear local auth state on 401 from protected endpoints and show a session-expired message. | Client tests. | PARTIAL |
| AUTH-05 | Web login ignores `ProtectedRoute`'s `state.from` and always navigates to `/` (`AuthPages.tsx:52-53`). | Low | Users lose their intended destination after login. | Deep-link UX defect. | None. | Product owner | Navigate to `location.state?.from` when present. | Frontend test. | PARTIAL |
| AUTH-06 | Logout deletes only the current Sanctum token; no password-change or revoke-all-sessions endpoints. | Medium | Compromised token may remain valid elsewhere; users cannot revoke sessions. | No session management surface. | None. | Security owner | Add authenticated password-change and token list/revoke-all endpoints with tests. | Backend tests. | PARTIAL |
| AUTH-07 | Login/register/forgot/reset/resend/refund/checkout/webhook throttles are IP-only `throttle:N,1`; named `checkout` and `webhooks` limiters are unused. No per-account lockout. | High | Distributed brute force or targeted abuse may evade IP-only limits. | Weak abuse controls. | Redis in production. | Security owner | Apply named limiters and add hashed-email/account throttling with tests. | RateLimiter fake tests. | PARTIAL |
| AUTH-08 | Password policy is only `min:8`, letters + numbers; no maximum, breached-password check, or reuse prevention. | Medium | Weak or extremely long passwords may be accepted. | Inconsistent with modern guidance. | Optional external breached-password service if owner approves. | Security owner | Add maximum length and reuse prevention using existing password history if implemented; document breached-password dependency. | Request validation tests. | PARTIAL |
| AUTH-09 | Failed-login audit metadata stores submitted email; `AuditService` redaction is key-name based and does not handle free-text `reason` deeply. | Medium | PII in audit logs and admin UI. | Sensitive data exposure. | None. | Privacy/security owner | Redact/normalize free text and avoid storing raw email on failed login. | Audit redaction tests. | INSECURE |
| AUTH-10 | `VerifyEmailRequest` is unused dead code. | Low | Confusing implementation; unused validation. | Maintenance debt. | None. | Backend owner | Remove or wire it into verification endpoint. | Static grep/tests. | PARTIAL |
| AUTH-11 | MFA is entirely missing: no routes, schema, TOTP/recovery codes, enforcement policy, step-up auth, or UI. | Critical | Admin and seller accounts lack stronger account protection. | No MFA API or audit events. | Owner decision for mandatory vs optional and staff scope. | Project owner / security owner | Implement disabled-by-default optional MFA with secure enrollment, verified activation, hashed recovery codes, rate limiting, role-based config that is off by default, and admin re-auth for sensitive actions. Do not enforce without approval. | Backend/client tests and config review. | MISSING / OWNER APPROVAL REQUIRED for activation |

### 4.3 Authorization and sensitive data exposure

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| AUTHZ-01 | Checkout does not call `authorize('checkout', $order)`; `OrderPolicy::checkout()` is dead code. Refund is protected only by role middleware, not a policy/Gate. `refunds.issue` permission is seeded but unused. | High | Financial actions are not consistently policy-driven; role drift may bypass intended permission checks. | Defense-in-depth gap. | None. | Security owner | Add policy checks in `PaymentController` while retaining role middleware. | Authorization tests. | PARTIAL |
| AUTHZ-02 | `/admin/failed-jobs` returns raw exception text; `AdminReadEndpointsTest` asserts this exposure. | High | Exceptions may reveal emails, paths, SQL or internal context. | Sensitive data leakage to admins/logs. | None. | Security owner | Redact, truncate and sanitize exception output; update test. | Backend test asserting no path/email/secret patterns. | INSECURE |
| AUTHZ-03 | Admin GMV sums all orders, including unpaid/disputed (`AdminController.php:33-45`). | Medium | Misleading revenue reporting; bad business decisions. | Incorrect metric. | Definition of GMV. | Product/finance owner | Filter to paid orders and document the metric definition. | Backend test. | PARTIAL |
| AUTHZ-04 | Admin can suspend/close self; tokens revoked only on `suspended`, not `closed` (`AdminController.php:293-313`). | Medium | Account lockout and stale sessions. | Authorization/session integrity defect. | None. | Security owner | Prevent self-suspension and revoke all tokens for both statuses. | Backend test. | PARTIAL |
| AUTHZ-05 | Role middleware returns 403 `UNAUTHENTICATED` for unauthenticated role-only routes instead of 401; currently mitigated because routes sit behind `auth:sanctum`. | Low | Incorrect client behavior if middleware order changes. | Error semantics. | None. | Backend owner | Return 401 when unauthenticated in `EnsureRole`. | Middleware test. | PARTIAL |
| AUTHZ-06 | Moderators lack `disputes.manage` permission but are allowed by route to resolve disputes; policy denies them. | Medium | Support workflow is inconsistent. | Permission mismatch. | Permission model decision. | Product/security owner | Align route, policy and seeder to the intended role. | Authorization test. | PARTIAL |
| AUTHZ-07 | Public bid history exposes bidder IDs/names and order responses expose buyer email/phone to sellers; shipping address is correctly restricted. | Medium | Privacy expectations may be violated if pseudonymous bidding is intended. | Data exposure. | Business decision on bidder identity and seller-visible buyer data. | Product/privacy owner | Decide and implement least-privilege resource fields. | Resource tests. | OWNER APPROVAL REQUIRED / PARTIAL |

### 4.4 Payments, finance and reconciliation

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| PAY-01 | Provider abstraction is safe and default gateway is unconfigured; no fake success. | — | Prevents false paid state. | Verified in source and tests. | None. | — | Preserve behavior. | `FinancialIntegrityTest`, source review. | PASS |
| PAY-02 | `StripeConnectGateway::createIntent()` stores Checkout Session ID (`cs_...`) as `provider_payment_id`, but `refund()` posts it as a PaymentIntent ID. | Critical | Real refunds would fail. | Invalid Stripe API request. | Provider selection and sandbox keys. | Payments owner | Persist both session and PaymentIntent IDs; refund the PaymentIntent. | Fake-gateway tests; later sandbox test. | INSECURE |
| PAY-03 | Webhook lookup uses one ID field. `payment_intent.succeeded` (`pi_...`) and `checkout.session.completed` (`cs_...`) can fail to match and be marked `failed`; `charge.refunded` uses charge ID where refund ID is expected. | Critical | Payment and refund status can be wrong; orders may not become paid. | Broken event mapping and terminal failed events. | Stripe event samples. | Payments owner | Map event types and IDs explicitly; match either stored ID; handle refund arrays; add replay/retry for failed events. | Webhook tests for all event variants. | INSECURE |
| PAY-04 | Signature verification parses only the first `Stripe-Signature` `v1=` value; secret rotation with multiple signatures fails. | Medium | Webhook outage during rotation. | Compatibility gap. | Stripe secret rotation process. | Payments owner | Verify all signature values with `hash_equals`. | Multi-signature webhook test. | PARTIAL |
| PAY-05 | Refund creation lacks `lockForUpdate()` and DB constraint; concurrent refunds with different keys can exceed captured amount. | Critical | Over-refunds and financial inconsistency. | Race condition. | None. | Payments/finance owner | Wrap refunds in row-locked transaction, add DB check constraints, handle unique violations. | Concurrency/regression tests. | INSECURE |
| PAY-06 | Reconciliation is local-only; it never queries provider state, detects missed webhooks, provider-side refunds or payout discrepancies, and has no alerting. | High | Financial drift may go unnoticed. | Limited reconciliation. | Provider API credentials and approved reconciliation policy. | Finance/ops owner | Add provider-aware adapter interface and operational alerts; keep local reconciliation as first layer. | Command tests; later sandbox test. | PARTIAL / BLOCKED |
| PAY-07 | No admin webhook replay/retry endpoint; failed events are terminal. | High | Recoverable payment events require manual database edits. | Poor operability. | None. | Payments owner | Add authenticated replay endpoint with audit trail and no fake success. | Backend test. | PARTIAL |
| PAY-08 | Payouts are recorded `pending_approval`; no release endpoint/job or verified payout completion. `PAYOUT_RELEASE_APPROVED` is off. | High | Sellers cannot be paid through a real verified flow. | Payout lifecycle incomplete. | Provider payout model and owner approval. | Owner / finance | Keep gated; implement technical state model only after approval. | Config and status tests. | OWNER APPROVAL REQUIRED |
| PAY-09 | Fee/commission and bid rules remain unapproved placeholders (`config/auction.php:5,16,27,39`; `config/payments.php:20`). | High | Cannot launch real marketplace economics. | Business rules intentionally gated. | Written owner approval. | Project owner | Obtain approvals before enabling; never silently change defaults. | Config review and sign-off record. | OWNER APPROVAL REQUIRED |
| PAY-10 | Tests use SQLite, so PostgreSQL append-only trigger is not exercised in the final suite; `platform_commissions`, `seller_payouts`, `refunds` remain mutable at DB level. | Medium | DB-level immutability is not continuously verified. | False confidence in test coverage. | PostgreSQL CI service. | QA/backend owner | Add PostgreSQL-specific job/test for trigger and add constraints where safe. | CI PostgreSQL test output. | PARTIAL |
| PAY-11 | Monetary columns are signed bigIntegers with no `CHECK` constraints for nonnegative amounts or refund caps. | Medium | Invalid data could be written by future code. | Weaker integrity at rest. | PostgreSQL migration strategy. | Backend/finance owner | Add additive check constraints after data validation. | Migration test and constraints query. | PARTIAL |

### 4.5 Seller KYC and trust

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| KYC-01 | `seller_profiles` only has `verification_status` and `status`; no document model, upload, private storage, review action, appeal, expiry or verified badge policy. | High | Real seller verification cannot be performed. | Workflow incomplete. | Document types/retention/provider decisions. | Owner / legal / trust & safety | Implement a technical document/review workflow without claiming legal compliance; keep enforcement gated. | Backend tests; storage access tests. | PARTIAL |
| KYC-02 | Admin seller-verifications endpoint is read-only; no approve/reject/review endpoint or reviewer audit trail. | High | No controlled review workflow. | Missing authorization/audit events. | KYC-01. | Trust & safety owner | Add review endpoints with reasons, actor, timestamps and audit history. | Backend tests. | MISSING |
| KYC-03 | Any active user can create a seller profile and listings immediately; verification status is never checked. | High | Unverified sellers can list before policy approval. | Missing optional gate. | Written KYC policy. | Project owner | Do not enforce a gate without approval; provide config flag that is off by default. | Config test. | OWNER APPROVAL REQUIRED |
| KYC-04 | `SellerProfile::$fillable` includes `verification_status`; public resource exposes it. | Medium | Future mass-assignment or misleading public badge. | weaker field protection. | None. | Backend owner | Remove from fillable; expose only approved derived fields. | Model/resource test. | PARTIAL |
| KYC-05 | Seller payouts have no KYC gate and no verified payout release path. | High | Funds could be released without approved verification. | Compliance and financial risk. | PAY-08 and KYC policy. | Owner / finance | Keep payout release off; add gate only after approval. | Config/status test. | OWNER APPROVAL REQUIRED |
| KYC-06 | No legal identity-check provider, retention/deletion rule or appeal policy is configured. | High | Cannot claim KYC compliance. | External dependency unresolved. | Provider and legal review. | Legal owner / project owner | Document requirements and blockers; do not claim compliance. | Legal sign-off. | BLOCKED / OWNER APPROVAL REQUIRED |

### 4.6 Notifications, queues and logs

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| NOTIFY-01 | User notification preferences and user-scoped notifications are implemented and tested. | — | Good baseline. | Verified source/tests. | None. | — | Preserve. | `NotificationPreferencesTest`. | PASS |
| NOTIFY-02 | `SendNotification` logs recipient email when mailer is `log`/testing; signed verification URL is stored in notification body and appended to email body. | High | Verification links and PII can persist in logs/inbox. | Sensitive token exposure. | None. | Security/privacy owner | Keep URL in structured data only; use neutral body; log notification ID/type, not recipient or URL. | Log assertion tests. | INSECURE |
| NOTIFY-03 | `PublishOutboxEvents` logs entire outbox payload at info level. | Medium | Future payloads may contain sensitive tracking/order data. | Unbounded logging. | None. | Backend owner | Log event ID/type only. | Log assertion test. | PARTIAL |
| NOTIFY-04 | No mail provider configured; `MAIL_MAILER=log` is acceptable only for local verification. | High | No real email delivery. | External blocker. | SMTP/API credentials. | Project owner / ops | Configure provider and test in staging; do not claim live delivery. | Staging send test with real provider. | BLOCKED |
| NOTIFY-05 | Notification dispatch is not `afterCommit()`; outbox job also not guaranteed after commit. | Medium | Notifications may be sent for rolled-back transactions. | Transactional consistency. | None. | Backend owner | Dispatch after commit where appropriate. | Backend test. | PARTIAL |
| NOTIFY-06 | Failed jobs are readable but cannot be retried/dismissed via API; no failed-job pruning schedule. | Medium | Operational recovery is manual. | Queue debt accumulates. | None. | Ops owner | Add safe retry/dismiss endpoints with authorization and pruning schedule. | Backend tests. | PARTIAL |
| NOTIFY-07 | No evidence of duplicate-notification suppression beyond user-scoped reads and webhook event dedupe; full workflow matrix not tested. | Medium | Users may receive duplicate emails after retries. | Idempotency gap. | Notification taxonomy decision. | Product/QA owner | Add idempotency keys per event/recipient and tests. | Tests. | NOT TESTED |
| NOTIFY-08 | Alert definitions and tested monitoring destination are missing. | High | No active incident detection. | Operational blind spot. | Monitoring service credentials. | Ops owner | Define alerts and configure/test destination. | Alert delivery evidence. | BLOCKED |

### 4.7 Database, backup and recovery

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| DB-01 | Major FKs, unique idempotency/event keys and indexes are present. | — | Good baseline. | Source verified. | None. | — | Preserve and review future migrations. | Migration inspection. | PASS |
| DB-02 | `auctions.winning_bid_id` has no FK to `bids`. | Medium | Orphan bid references possible. | Weaker referential integrity. | Migration safety on existing data. | Backend owner | Add additive FK after data validation. | Migration/constraint query. | PARTIAL |
| DB-03 | PostgreSQL append-only trigger exists only for `financial_transactions`; tests use SQLite. | Medium | Production-only behavior not continuously tested. | Coverage gap. | PostgreSQL CI service. | QA owner | Add PostgreSQL-specific test job. | CI output. | PARTIAL |
| DB-04 | No schema for MFA, KYC documents, or payout release/reconciliation state. | High | Required Phase 4 workflows cannot be implemented safely. | Schema gap. | Business decisions for KYC/payout; MFA policy. | Owner | Add additive migrations with flags disabled by default. | Migration tests. | MISSING |
| DB-05 | `NotificationPreference::$fillable` includes `user_id`; validation excludes it. | Low | Future mass-assignment risk. | Field protection gap. | None. | Backend owner | Remove from fillable and add regression test. | Model test. | PARTIAL |
| BKP-01 | `backup.sh` uses `set -eu` but not `pipefail`; a dump failure can create a truncated backup with success status. | Critical | False confidence in backups; possible unrecoverable data loss. | Silent failure. | None. | Ops owner | Add `pipefail`, checksum/manifest, permissions, retention, optional encryption hook and integrity check. | Shell syntax and dry-run in staging. | INSECURE |
| BKP-02 | `restore.sh` lacks `pipefail`, `--exit-on-error`, `--single-transaction`, masks service-stop failures with `|| true`, and does not take a pre-restore backup. | Critical | Partial restore can be reported as successful; production data at risk. | Destructive reliability gap. | Staging environment for drill. | Ops owner | Harden restore script; require exact target confirmation; add pre-restore dump and safer flags. | Staging drill only. | INSECURE |
| BKP-03 | No automated retention, encryption at rest, off-host copy, checksum, or documented RPO/RTO values. | High | Backup strategy is incomplete. | Operational risk. | Owner-approved RPO/RTO, storage encryption key/location. | Project owner / ops | Propose targets, implement technical controls, seek approval. | Policy sign-off and drill evidence. | BLOCKED / OWNER APPROVAL REQUIRED |
| BKP-04 | No staging restore drill or evidence exists. | Critical | Recovery capability is unverified. | Disaster recovery unproven. | Separate configured staging environment. | Ops owner | Run staging-only drill after script hardening; never restore over dev/prod. | Drill log and checksum comparison. | NOT TESTED |

### 4.8 Infrastructure, health, monitoring and operations

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| INFRA-01 | Dev DB/Redis ports bind all host interfaces with weak default password (`docker-compose.yml:9,12-13,29-30`). | High | Local dev may be exposed on non-loopback networks. | Network exposure. | None. | Dev owner | Bind to `127.0.0.1` and replace weak default with a clearly dev-only generated value. | Compose config. | INSECURE |
| INFRA-02 | Production containers lack `no-new-privileges`, `cap_drop: ALL`, `init`, resource limits and structured log rotation. | Medium | Larger blast radius and noisy host logs. | Weak container hardening. | Compose version support. | DevSecOps owner | Add hardening to prod services and validate config. | Compose validation and container inspect. | PARTIAL |
| INFRA-03 | Redis password is passed via command line in prod Compose. | Low | Password visible in process listing on host. | Secret exposure. | None. | DevSecOps owner | Prefer Redis ACL/config file or env-based mechanism; document current limitation. | Process/config review. | PARTIAL |
| INFRA-04 | No TLS listener/cert mount/HTTP→HTTPS redirect in Nginx; TLS is expected to terminate upstream. | High | If deployed without a TLS proxy, traffic is plaintext. | Transport security depends on external component. | Approved domain and certificates. | Ops owner | Document upstream TLS requirement clearly; do not invent certificates. | Deployment topology review. | BLOCKED / OWNER APPROVAL REQUIRED |
| INFRA-05 | `TRUSTED_PROXIES` is documented but not implemented or present in env examples. | High | Behind a load balancer, client IP, secure detection, rate limiting and audit IP are wrong. | Proxy trust gap. | Actual proxy CIDRs. | Ops owner | Add empty-by-default env var and explicit trust config; never wildcard in production without approval. | Config test and doc review. | MISSING |
| INFRA-06 | JSON stderr logging formatter is not configured in env examples. | Medium | Logs are not structured where practical. | Harder alerting/querying. | None. | Ops owner | Configure JSON formatter with `LOG_STDERR_FORMATTER`; verify log output. | Local log test. | PARTIAL |
| INFRA-07 | Production `app`, `queue` and `scheduler` healthchecks check process existence only; `/up` does not verify DB/Redis. | Medium | Unhealthy application may appear running. | Liveness, not readiness. | None. | Ops owner | Add lightweight readiness checks or document liveness scope; probe `/up` through web. | Health test and Compose validation. | PARTIAL |
| INFRA-08 | Queue/scheduler are single processes with no `--max-jobs`, `--memory-limit`, or supervisor. | Medium | Memory growth and graceful drain issues. | Reliability gap. | None. | Ops owner | Add safe process limits and document supervision expectations. | Compose validation. | PARTIAL |
| INFRA-09 | CI dev Compose validation likely fails on clean checkout because `backend/.env` is gitignored but required by `env_file`. | High | CI can fail despite healthy code. | Broken verification pipeline. | None. | CI owner | Create `backend/.env` from example in CI before Compose validation, or make env_file optional. | CI-equivalent local command. | INSECURE |
| INFRA-10 | Frontend CI audit uses `--omit=dev`, so dev-tool vulnerabilities are ignored. | Low | Supply-chain gaps in build tooling. | Partial audit. | None. | CI owner | Add full `npm audit` check with triage policy; keep production audit as required. | CI output. | PARTIAL |
| INFRA-11 | Secret scan is a narrow literal grep excluding docs/examples/locks and has no entropy detection. | Medium | Secrets may be missed. | Weak pre-commit/CI control. | Provider-managed secret scanning decision. | Security owner | Document limitations and add provider secret scanning/Dependabot. | Config review. | PARTIAL |
| INFRA-12 | No Dependabot/Renovate or scheduled dependency audit. | Medium | Dependency drift and vulnerabilities may be discovered late. | Supply-chain maintenance gap. | None. | CI owner | Add Dependabot config for Composer/npm/GitHub Actions and document Flutter update process. | File review. | MISSING |
| INFRA-13 | No Sentry/APM/uptime/metrics/queue-depth/failed-job/backup alerting or on-call ownership. | Critical | Production incidents may be unnoticed. | No tested alert destination. | Monitoring service credentials and owner. | Ops/project owner | Define alerts and configure/test destination before beta. | Test alert delivery. | BLOCKED / OWNER APPROVAL REQUIRED |
| INFRA-14 | No nginx config test, shell syntax check, or Dockerfile lint in CI. | Low | Config regressions may reach deploy. | Verification gap. | None. | CI owner | Add static checks where practical. | CI output. | PARTIAL |
| INFRA-15 | `aliauction-postgres` orphan container from another project is running. | Medium | Accidental use or deletion could destroy unrelated data. | Operational hazard. | None. | Ops owner | Leave untouched, document explicitly, and ensure scripts target the correct container name. | `docker compose ps`, script review. | PARTIAL |

### 4.9 Frontend and Flutter client readiness

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| CLIENT-01 | Web token is stored in `localStorage`; XSS could exfiltrate it. | High | Account takeover risk. | Bearer token exposure. | HttpOnly-cookie/CSRF decision. | Security owner | Do not add token logging; evaluate cookie-based auth separately; document decision. | Security review. | PARTIAL / OWNER APPROVAL REQUIRED |
| CLIENT-02 | Mobile secure storage is used for tokens; release HTTPS guard exists but has an `ALLOW_INSECURE_API` opt-out. | Medium | Misconfigured release builds could use plaintext API. | Compile-time guard can be bypassed. | None. | Mobile owner | Add tests for guard and assert CI does not set opt-out. | Flutter tests/CI review. | PARTIAL |
| CLIENT-03 | Mobile seller routes are not guarded; server rejects unauthorized calls but UI is reachable. | Medium | Poor UX and authorization defense-in-depth. | Client-side role gap. | None. | Mobile owner | Add role guard around seller routes. | Flutter widget tests. | PARTIAL |
| CLIENT-04 | `ConfirmDialog` lacks focus move/restore/trap and Escape handling; hardcoded title ID. | Medium | Keyboard/screen-reader users cannot reliably use dialogs. | Accessibility defect. | None. | Frontend owner | Add `useId`, focus management and Escape-to-cancel. | Component test. | INSECURE / accessibility |
| CLIENT-05 | Mobile nav lacks Escape handling/focus return; Flutter buttons other than `ElevatedButton` lack 48px targets. | Medium | Keyboard/touch accessibility gap. | Accessibility defect. | None. | Frontend/mobile owners | Add focus behavior and theme-level minimum sizes. | Widget tests/manual review. | PARTIAL |
| CLIENT-06 | Auth form fields remain enabled during submission; reduced-motion CSS does not disable smooth scroll. | Low | Inconsistent keyboard/reduced-motion behavior. | Accessibility defect. | None. | Frontend owner | Add fieldset disabled and reduced-motion override. | CSS/component review. | PARTIAL |
| CLIENT-07 | Search/home category errors and listing detail auction/bid errors are silently ignored. | Medium | Users cannot distinguish loading from failure. | Error-state gap. | None. | Frontend owner | Reuse `RequestError`/`EmptyState` components. | Component tests. | PARTIAL |
| CLIENT-08 | Notifications page renders pager but always requests page 1/`list(20)`. | Medium | Notification history beyond 20 is unreachable. | Pagination bug. | None. | Frontend owner | Add page parameter to endpoint and query key. | Updated test. | PARTIAL |
| CLIENT-09 | Admin audit/dispute pages do not pass pagination parameters. | Medium | Large admin datasets cannot be reviewed. | Scalability gap. | None. | Frontend owner | Add page parameters and pager controls. | Component tests. | PARTIAL |
| CLIENT-10 | Failed-job exception is rendered verbatim in admin UI; error boundary renders raw error message. | High | Sensitive internal details shown to users. | Data exposure. | None. | Frontend owner | Redact/truncate exception; show generic boundary message. | Component test. | INSECURE |
| CLIENT-11 | Frontend entry bundle is ~424.62 kB; no vendor chunk splitting. Query functions do not pass abort `signal`; many 1s countdown timers. | Medium | Slower initial load and avoidable work. | Performance/scalability. | None. | Frontend owner | Add manualChunks, signal propagation, shared countdown clock where practical; measure again. | Build output and measurement. | PARTIAL |
| CLIENT-12 | Flutter countdown rebuilds whole screen each second; thumbnails do not use `cacheWidth`; some page sizes are hardcoded. | Medium | Battery/CPU and memory overhead. | Mobile performance. | None. | Mobile owner | Isolate countdown widget, add image cache dimensions, document pagination limit. | Flutter tests/analyze. | PARTIAL |
| CLIENT-13 | Flutter profile logout sets `_isLoggingOut` and never resets on failure. | Low | UI remains locked after failed logout. | State bug. | None. | Mobile owner | Reset in `finally` with mounted guard. | Widget test. | PARTIAL |
| CLIENT-14 | No tests for role redirects, 401 handling, verification/reset forms, dialog keyboard behavior, notification pagination, mobile 401, seller guard, HTTPS guard, or accessibility semantics. | High | Changes can regress without detection. | Coverage gap. | None. | QA owner | Add focused tests alongside fixes. | Test output. | PARTIAL |

### 4.10 Performance, load and auction concurrency

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| PERF-01 | All API and DB performance targets are not owner-approved. | High | Cannot claim acceptable latency/throughput. | No acceptance criteria. | Owner-defined targets. | Project owner | Approve targets before load-test pass/fail claims. | Sign-off. | OWNER APPROVAL REQUIRED |
| PERF-02 | No first-party load/performance tooling found (k6/Locust/Artillery/etc.). | High | Concurrent bid, checkout and close behavior is not load-tested. | Missing evidence. | Tool choice and isolated test DB. | QA owner | Add safe local load/concurrency tests using synthetic accounts and no third-party systems. | Test output. | MISSING |
| PERF-03 | Existing tests cover bidding idempotency and business rules but not simultaneous bids, concurrent checkout, duplicate payment events under load, or seller payout transitions under concurrency. | High | Auction state integrity under contention is not fully proven. | Concurrency risk. | PERF-02. | QA/backend owner | Add concurrency tests and document exact scope. | Test output. | PARTIAL |
| PERF-04 | Redis caching is configured but no measured cache-hit or query-count evidence exists; N+1 review not completed. | Medium | Performance claims would be unsupported. | Unknown query behavior. | None. | Backend owner | Measure representative endpoints and fix obvious N+1s. | Query/log measurement. | NOT TESTED |
| PERF-05 | Image optimization is minimal: web images use lazy loading but no explicit dimensions; Flutter thumbnails download full-size images. | Medium | Layout shift and bandwidth. | Client performance. | None. | Frontend/mobile owners | Add dimensions/cacheWidth and measure. | Build/render review. | PARTIAL |

### 4.11 Shipping, notifications and external providers

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| SHIP-01 | Manual carrier/tracking flow is implemented, server-side timestamps are set, and buyer is notified. No carrier API is called. | — | Prevents fabricated tracking. | Verified source/tests. | None. | — | Preserve manual-only behavior. | `ShippingFlowTest`. | PASS |
| SHIP-02 | `UpdateShipment` job is dead code; no carrier webhook/polling adapter. | Low | Maintenance debt; no live tracking. | Feature absent. | Approved carrier and credentials. | Project owner | Remove/wire job only if carrier integration approved. | Static grep. | PARTIAL / BLOCKED |
| SHIP-03 | No carrier credentials, rate/label API, tracking webhooks or shipping provider validation. | High | Automatic shipping cannot be offered. | External blocker. | Carrier selection and keys. | Project owner / ops | Keep manual flow; document exact missing configuration. | Configuration review. | BLOCKED |

### 4.12 Legal, privacy, beta and release governance

| ID | Description | Severity | Business impact | Technical impact | Dependencies | Owner / approval | Recommended resolution | Verification method | Status |
|---|---|---|---|---|---|---|---|---|---|
| LEGAL-01 | No Canadian federal/provincial legal review evidence for privacy policy, ToS, auction rules, refunds, prohibited items, KYC, retention/deletion, accessibility or incident handling. | Critical | Marketplace may not be legally launch-ready. | Compliance unknown. | Legal counsel and owner approval. | Legal owner / project owner | Prepare review checklist; do not draft or accept legal terms on owner's behalf. | Signed legal review. | BLOCKED / OWNER APPROVAL REQUIRED |
| LEGAL-02 | Application support for policy acceptance, data export/deletion, account closure and incident documentation was not verified end-to-end. | High | Operational legal requests may not be fulfllable. | Process gap. | LEGAL-01. | Legal/ops owner | Map each policy requirement to code/process and gaps. | Evidence walkthrough. | NOT TESTED |
| BETA-01 | No controlled beta plan exists; no internal/invited cohort, synthetic data strategy, support, escalation, feedback, rollback or exit criteria. | High | Launch could be uncontrolled. | Process gap. | Owner approval of cohort and dates. | Release manager / owner | Create plan with sandbox/real-money separation and explicit authorization gates. | Doc review and sign-off. | MISSING |
| RELEASE-01 | Workspace is not a Git repository; no commits, tags, push or release artifacts can be created. | High | No immutable release identity or changelog. | Release traceability gap. | Explicit owner authorization to initialize/use Git. | Project owner | Do not initialize Git until authorized; prepare release checklist. | `git status` equivalent / filesystem check. | BLOCKED / OWNER APPROVAL REQUIRED |
| RELEASE-02 | No release workflow with version identification, evidence, checksums, approvals and rollback documentation. | High | Release reproducibility is weak. | Operational gap. | Git/release authorization. | Release manager | Add workflow-ready checklist and docs without executing release actions. | Doc review. | MISSING |
| MOBILE-01 | Release APK uses placeholder `https://api.example.test/api/v1` and debug signing; source also contains an unapproved hardcoded domain. | High | Not distributable or customer-facing. | Wrong endpoint, unsigned artifact. | Approved API URL and signing keystore. | Mobile owner / project owner | Require build-time API URL, remove hardcoded domain, document AAB/APK signing and checksum verification. | Flutter tests and release build config. | INSECURE / BLOCKED |
| MOBILE-02 | No app versioning documentation, AAB instructions, signed release checklist, or SHA-256 verification procedure. | Medium | Release process is ad hoc. | Operational gap. | MOBILE-01. | Mobile owner | Add `PHASE_4_MOBILE_RELEASE.md`. | Doc review. | MISSING |
| OBS-01 | No tested monitoring destination; logs lack structured JSON config; no alert definitions. | Critical | Production reliability cannot be operated safely. | Observability gap. | Monitoring credentials and destination. | Ops owner | Implement structured logs and define alerts; test destination before beta. | Alert delivery evidence. | BLOCKED / PARTIAL |

---

## 5. Stage 1 conclusion

The application is functionally broad and the automated baseline is green, but **Phase 4 is not complete at the audit boundary**. The most serious launch blockers are:

1. Password reset bypassing email verification.
2. Missing MFA and KYC workflows.
3. Stripe PaymentIntent/session ID mismatch, webhook event mapping failures, refund race, and local-only reconciliation.
4. Raw failed-job exception exposure and signed verification URLs in logs/inboxes.
5. Missing trusted-proxy configuration, structured logging, container hardening, safe backup/restore with checksums, and tested monitoring destination.
6. Missing web verification/recovery UI and mobile verification/resend.
7. No controlled beta, legal review, approved RPO/RTO, load-test evidence, release Git process, or production domain/signing material.
8. Unapproved hardcoded production-looking URLs in docs and mobile source.

Stage 1 is complete. Stage 2 will address safe authentication/security fixes that do not require external credentials or owner approval. Business-gated activation, external deployment, Git operations and provider success claims remain out of scope.

---

## 6. Final disposition pointer

This is the **pre-change audit boundary**. Final implementation status, evidence and unresolved launch gates are recorded in [`PHASE_4_RELEASE_READINESS.md`](PHASE_4_RELEASE_READINESS.md) and [`PHASE_4_TEST_REPORT.md`](PHASE_4_TEST_REPORT.md). Issue statuses in this document were not rewritten to hide the original findings.
