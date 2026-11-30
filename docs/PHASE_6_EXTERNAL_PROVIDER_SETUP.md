# Phase 6 External Provider Setup — AliAuction.ca

**Status:** PREPARATION HANDBOOK ONLY / NO EXTERNAL PROVIDER IS CONFIGURED OR CONTACTED.  
**Scope:** Safe, code-grounded preparation for Stripe sandbox, email delivery, monitoring, hosting/DNS/TLS, object/backup storage and mobile distribution.  
**Effect:** No external action has been performed. This document does not approve a provider, create an account, change DNS/TLS, send email, activate live payments, deploy, publish an app or open a beta. Every launch level remains **NO-GO**.

This handbook describes what the repository already supports and what the owner must supply. It deliberately uses placeholders only (`<approved-host>`, `<secret-name>`, `<owner>`). Do not add real keys, tokens, passwords, private keys, certificates, account IDs or production URLs to this document, source files, chat or tickets. Record only secret-store names, environment references, owners and rotation policy.

---

## 1. Current provider status

| Area | Implemented locally | Current external status | Owner inputs | Approval state |
|---|---|---|---|---|
| Payments | `UnconfiguredPaymentGateway` fail-closed; `StripeConnectGateway` implemented; signed webhook ingestion and idempotent processing | `PAYMENT_GATEWAY=unconfigured`, `PAYOUT_RELEASE_APPROVED=false`; no provider credentials or endpoint | D-13, D-24, D-25; IN-09, IN-11, IN-22–IN-25 | PENDING / NOT APPROVED |
| Email | `MAIL_MAILER=log`; queued `Mail::raw` notification job; Laravel SMTP/SES/Postmark/Resend transports available | No mail provider, sender domain, templates, bounce handling or controlled delivery test | D-29; IN-29, IN-30 | PENDING / NOT APPROVED |
| Monitoring | `docker/monitoring/alerts.example.yml` with generic signals | `destination: NOT CONFIGURED`; no collector, pager, threshold approval or alert test | D-39, D-40; IN-39, IN-40 | PENDING / NOT APPROVED |
| Hosting / DNS / TLS | Production and isolated staging Compose templates; TLS terminates upstream | No approved host, domain, TLS owner, proxy CIDRs, deploy operator or deployment | D-30–D-32; IN-31–IN-33 | PENDING / NOT APPROVED |
| Object / backup storage | Local disk default; S3-compatible config available; backup script supports optional encryption/off-host target | No bucket, off-host target, key custody or restore evidence | D-28, D-36–D-38; IN-28, IN-36–IN-38, IN-47 | PENDING / NOT APPROVED |
| Mobile distribution | Flutter release guard requires explicit HTTPS `API_BASE_URL`; unsigned placeholder-URL smoke APK only | No package IDs, signing custody, channel, store account or published build | D-23, D-33; IN-21, IN-34 | PENDING / NOT APPROVED |

---

## 2. Universal secret and evidence rules

1. Secrets belong in an owner-controlled secret store. Configuration should reference secret names; this repository must contain placeholders only.
2. Never paste API keys, webhook secrets, SMTP passwords, APM tokens, TLS private keys, mobile keystores, session tokens, recovery codes, identity documents or production data into documentation, source, chat or tickets.
3. Record `Secret name`, `Environment`, `Owner`, `Rotation policy` and `Last verified date`; never record the value.
4. A passed local test is evidence of local behavior only. It is not evidence that an external provider, host, mailbox, pager or store works.
5. No provider setup step may be executed until the related decision is approved and the exact owner input is received in `PHASE_6_OWNER_INPUT_TRACKER.md`.
6. Do not use production data in staging, sandbox, restore drills or load tests. Use synthetic accounts, synthetic orders and controlled recipient addresses only.

---

## 3. Stripe sandbox preparation

### 3.1 What the code actually does

- `backend/config/payments.php` reads `PAYMENT_GATEWAY`, `PAYMENT_WEBHOOK_SECRET`, `PAYMENT_WEBHOOK_TOLERANCE_SECONDS`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_CONNECT_CLIENT_ID`, `STRIPE_API_BASE`, `STRIPE_API_VERSION`, `STRIPE_ONBOARDING_RETURN_URL`, `STRIPE_ONBOARDING_REFRESH_URL` and `PAYOUT_RELEASE_APPROVED`.
- `UnconfiguredPaymentGateway` throws `PAYMENT_PROVIDER_NOT_CONFIGURED` with HTTP 503 for both intent creation and refunds. There is no fake paid state.
- `StripeConnectGateway` calls Stripe through Laravel HTTP using a bearer token, form payloads and idempotency keys.
- Checkout uses `POST /checkout/sessions`, `mode=payment`, integer minor units, order metadata and success/cancel URLs derived from `STRIPE_ONBOARDING_RETURN_URL`.
- The implemented gateway requires `seller.stripe_account_id` before checkout; otherwise it fails with `SELLER_PAYOUT_ACCOUNT_NOT_CONFIGURED` HTTP 503.
- Where an application fee is configured and positive, the gateway adds `payment_intent_data[application_fee_amount]`; otherwise no fee is sent.
- `createOnboardingLink()` currently creates an `express` account with hard-coded `country=CA` and business type derived from the seller profile. **This is an implemented code assumption, not owner approval of a Connect model.**
- `syncAccountStatus()` reads `charges_enabled`, `payouts_enabled` and `details_submitted` from Stripe.
- Refunds call `POST /refunds` against a PaymentIntent ID when available, falling back to the Checkout Session ID for legacy rows.
- Payment state changes only from verified webhook processing; the client success/cancel return is never trusted.

### 3.2 Webhook path

- Endpoint: `POST /api/v1/webhooks/payments/stripe`.
- The controller accepts `Stripe-Signature` or `X-Signature` and an optional `X-Webhook-Timestamp`.
- Signature format is Stripe-style `t=<unix>,v1=<hmac>` with HMAC-SHA256 over the raw request body; tolerance is at least 30 seconds and defaults to 300 seconds.
- `PaymentService::ingestWebhook()` prefers `STRIPE_WEBHOOK_SECRET`, falls back to the generic `PAYMENT_WEBHOOK_SECRET`, rejects missing secrets with `WEBHOOK_SECRET_MISSING` HTTP 503 and invalid signatures with HTTP 403.
- Events are deduplicated by provider plus provider event ID in `WebhookEvent`, then queued through `ProcessPaymentWebhook`.
- Processed event types include `payment_intent.succeeded`, `checkout.session.completed`, `payment_intent.payment_failed`, `checkout.session.expired` and `charge.refunded`. A `checkout.session.completed` event without `payment_status=paid` does not capture payment.

### 3.3 Owner-supplied prerequisites

| Requirement | Owner input | Acceptance rule |
|---|---|---|
| Provider and mode | D-24 / IN-22 | Written approval of Stripe sandbox first. Live mode requires a separate explicit decision and is not covered here. |
| API secret reference | IN-23 | Secret-store name for `STRIPE_SECRET_KEY`. Never the value. |
| Webhook secret reference | IN-23, IN-24 | Secret-store name for `STRIPE_WEBHOOK_SECRET` (or explicitly approved generic `PAYMENT_WEBHOOK_SECRET`). Never the value. |
| Webhook endpoint | IN-24 | Exact isolated sandbox endpoint URL, event list and replay policy. Local Stripe CLI is acceptable for local proof only, not external staging evidence. |
| Return/refresh URLs | IN-25 | `STRIPE_ONBOARDING_RETURN_URL` and `STRIPE_ONBOARDING_REFRESH_URL` on an owner-approved origin. No `example.test` value may be used externally. |
| Connect / payout model | D-13, IN-11, IN-25 | Explicit choice among no release during beta, manual review or a named Stripe Connect model. The current `express`/`CA`/transfer code path is not assumed approved. |
| Finance owner | IN-22 | Named owner for reconciliation, dispute handling and refund approval. |
| Payout release | D-13 | `PAYOUT_RELEASE_APPROVED` stays `false` until explicitly approved. |

### 3.4 Safe sandbox sequence (not executed)

1. Confirm D-24, D-25, D-13 and IN-22–IN-25 are approved/received.
2. Operator injects secret references into the target environment outside the repository.
3. Set `PAYMENT_GATEWAY=stripe` only in the isolated sandbox environment; keep production `unconfigured` until separately approved.
4. Validate non-secret configuration with the Phase 6 configuration validator; confirm no secret values are printed.
5. Register the isolated webhook endpoint and verify one signed test event reaches `WebhookEvent`.
6. Create a synthetic order and checkout session with test-mode credentials; verify the checkout URL comes from the provider.
7. Replay the same event ID and confirm no duplicate state change.
8. Verify only a paid webhook changes payment status to captured and creates the expected audit/ledger records.
9. If a refund is in scope, verify one sandbox refund and one replayed idempotency key create only one refund record.
10. Run `payments:reconcile` with sandbox evidence and record the result.
11. Record command, exit code, timestamp, environment and evidence reference. Do not record secret values.

**Not assumed:** live Stripe mode, PayPal, an approved Connect model, seller payouts, real cards, real bank accounts, real refunds or production settlement.

---

## 4. Email provider preparation

### 4.1 What the code actually does

- `backend/config/mail.php` defaults to `MAIL_MAILER=log`; templates permit `smtp`, `sendmail`, `ses`, `postmark`, `resend`, `log`, `array`, `failover` and `roundrobin`.
- Global sender comes from `MAIL_FROM_ADDRESS` and `MAIL_FROM_NAME`.
- `services.php` reads `POSTMARK_API_KEY`, `RESEND_API_KEY`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` and `AWS_DEFAULT_REGION`.
- `SendNotification` respects user notification preferences, stores an in-app notification, logs a safe summary when `MAIL_MAILER=log`, and otherwise sends `Mail::raw($body, ...)` with the notification title as subject.
- The current implementation does not provide approved HTML templates, invitation copy, bounce/complaint webhooks, suppression lists or unsubscribe management.

### 4.2 Owner-supplied prerequisites

| Requirement | Owner input | Acceptance rule |
|---|---|---|
| Mail provider | D-29 / IN-29 | Written provider choice compatible with an available Laravel transport. |
| Approved domain and sender | D-29 / IN-29 | Real owner-controlled domain and sender address/name; no `example.test` in external use. |
| Credential references | IN-29 | Secret-store names for SMTP username/password or provider API key; no values in repo. |
| Authentication records | IN-29 | SPF, DKIM and DMARC ownership confirmed by the domain owner. |
| Templates and copy | IN-30 | Approved verification, password reset, payment, outbid, winner, shipping and any invitation copy. Current `Mail::raw` output is not approved template evidence. |
| Bounce/complaint owner | IN-30 | Named owner and handling process for hard bounces, complaints and suppressions. |
| Controlled recipients | IN-29, IN-30 | Test addresses approved for any future delivery test. No real customer or invited participant receives a test message. |
| Legal notice | D-34, IN-35 | Privacy/consent wording approved before external messages. |

### 4.3 Safe delivery sequence (not executed)

1. Confirm D-29 and IN-29/IN-30 are approved/received.
2. Configure the provider in an isolated environment using secret references only.
3. Confirm DNS authentication records are owned and published by the domain owner; do not change DNS in Phase 6.
4. Send one test message only to an approved controlled recipient and verify from, to, subject, SPF/DKIM/DMARC result and provider log.
5. Verify failure behavior with a deliberately invalid synthetic recipient without sending to any real person.
6. Record provider message ID, timestamp, environment, recipient category and evidence reference. Do not record tokens or message contents containing personal data.

**Not assumed:** real email delivery, invitations, marketing consent, bounce processing or log-mailer evidence.

---

## 5. Monitoring and alerting preparation

### 5.1 What the repository actually provides

- `docker/monitoring/alerts.example.yml` is explicitly `status: example_only` and has `destination.configured: false`; every alert uses `destination: "NOT CONFIGURED"`.
- Example signals include 5xx rate, API p95 latency, PostgreSQL health, Redis health, queue depth, failed jobs, scheduler heartbeat, payment reconciliation drift, webhook failures, email delivery failures, disk, memory, container health, backup completion and backup failure.
- Compose health checks use `/healthz` at nginx and `/up` proxied to Laravel; both must answer for the web container to be healthy.
- Thresholds in the file are examples, not approved performance targets.
- `TRUSTED_PROXIES` is empty in env templates; forwarded client IP, rate limiting and audit accuracy are unreliable until exact owner CIDRs are supplied and effective configuration is verified.

### 5.2 Owner-supplied prerequisites

| Requirement | Owner input | Acceptance rule |
|---|---|---|
| Destination type | D-39 / IN-39 | Email, paging, chat webhook, ticketing or managed APM chosen by owner. |
| Credential reference | IN-39 | Secret-store name for any destination webhook/token; no value in repo. |
| On-call owner | D-39 / IN-39 | Named rotation and severity routing. |
| Numeric thresholds | D-39, D-40 / IN-40, IN-41 | Approved values for 5xx, p95, queue depth, disk, memory, backup freshness and other signals. |
| Health path | IN-31, IN-32 | `/healthz` and `/up` verified through approved TLS/proxy after domains and CIDRs are supplied. |
| Test recipient | IN-39 | Controlled destination for one end-to-end critical alert test. |

### 5.3 Safe alert-validation sequence (not executed)

1. Confirm D-39/D-40 and IN-39/IN-40 are approved/received.
2. Map each generic signal to an owner-managed metric/log source without adding credentials to the repository.
3. Configure one critical alert and one warning alert in the destination system using secret references.
4. Trigger a synthetic critical condition in an isolated environment.
5. Verify receipt, severity, routing, redaction of secrets/personal data and acknowledgement.
6. Record the alert ID, timestamp, environment and evidence reference. No real incident or production traffic is required.

**Not assumed:** delivery to a real pager, APM ingestion, proxy-accurate client IPs, approved thresholds or on-call coverage.

---

## 6. Hosting, DNS and TLS preparation

### 6.1 What the repository actually provides

- `docker-compose.prod.yml` is the production topology; TLS terminates at an upstream proxy and no certificate mounts or domains are configured.
- `docker-compose.staging.yml` is a thin isolated override: separate container names, volumes, network and host port (`8080` by default). It inherits hardened production settings.
- `.env.production.example` and `.env.staging.example` contain `example.test`/localhost placeholders and empty secrets.
- `CORS_ALLOWED_ORIGINS`, `SANCTUM_STATEFUL_DOMAINS`, `APP_URL` and mobile `API_BASE_URL` must be consistent with the owner-approved origin.
- `TRUSTED_PROXIES` is empty; wildcard/catch-all proxy values are rejected by source code.
- Bundled PostgreSQL uses `DB_SSLMODE=disable` because no TLS server is configured in Compose. An externally managed database requires `DB_SSLMODE=require` plus owner-approved certificates.
- No deploy job, host, registry push, DNS change, certificate, operator or rollback plan exists in Phase 6.

### 6.2 Owner-supplied prerequisites

| Requirement | Owner input | Acceptance rule |
|---|---|---|
| Canonical origins | D-30 / IN-31 | Real app origin, API origin, CORS origins, Sanctum domain and mobile API URL. |
| TLS ownership | D-30 / IN-32 | Certificate provider/renewal owner; no certificate material in repo. |
| Proxy CIDRs | D-31 / IN-32 | Exact IPv4/IPv6 ranges; verify effective Laravel trust and spoof protection. |
| Hosting model | D-32 / IN-33 | Owner-managed VPS, container platform, Laravel Cloud after explicit approval, or no deployment. |
| Release operator | D-32, D-44 / IN-33, IN-45 | Named operator, deployment window, rollback owner and release version. |
| Database mode | IN-28 | Bundled DB with documented `DB_SSLMODE=disable`, or external DB with TLS certificates and owner custody. |
| Backup target | D-36, D-37 / IN-36, IN-37 | Off-host target reference, retention, schedule and encryption key custody. |

### 6.3 Safe validation sequence (not executed)

1. Confirm D-30–D-32, D-44 and IN-31–IN-33/IN-45 are approved/received.
2. Fill a non-committed environment file with owner-approved non-secret values and secret-store references only.
3. Validate Compose syntax with the documented staging command.
4. Verify APP_URL, CORS, Sanctum, mobile API URL and proxy CIDRs agree with the approved topology.
5. Verify `/healthz` and `/up` over the intended proxy/TLS path after the owner configures it.
6. Verify effective `DB_SSLMODE` matches the chosen database topology.
7. Record validation evidence only. Do not deploy, change DNS, install certificates or expose the environment.

**Not assumed:** an external staging environment, a public URL, TLS termination, proxy ranges, deploy authority or production access.

---

## 7. Object storage and off-host backup preparation

- `backend/config/filesystems.php` supports local/public/private disks and an S3-compatible disk using `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_DEFAULT_REGION`, `AWS_BUCKET`, `AWS_URL`, `AWS_ENDPOINT` and `AWS_USE_PATH_STYLE_ENDPOINT`.
- `FILESYSTEM_DISK=public` in the local example; local disk is not production-durable evidence.
- `docker/backup.sh` creates a pg_dump custom-format archive and optional encrypted artifact with checksum; `BACKUP_ENCRYPTION_KEY` is read from the environment only.
- `BACKUP_OFFHOST_TARGET` is reserved for an owner-provided sync job; no endpoint or storage credential is defined by the repository.
- `docker/restore.sh` is destructive and gated by exact file path, typed confirmation, checksum/gzip checks, `ALLOW_DESTRUCTIVE_RESTORE=true` and known target rules. It is not run in CI or Phase 6.

Owner inputs are D-28, D-36–D-38 and IN-28, IN-36–IN-38, IN-47. No bucket, key custody, off-host target, RPO/RTO, restore target or operator has been provided. Do not copy production data into staging or drills.

---

## 8. Mobile distribution preparation

### 8.1 What the code actually does

- `mobile/lib/core/utils/api_config.dart` has no production URL default. Debug builds fall back to `http://10.0.2.2:8000/api/v1`.
- Release builds require `--dart-define=API_BASE_URL=<https URL>`; non-HTTPS release URLs fail unless the explicitly test-only `ALLOW_INSECURE_API_FOR_TESTS=true` escape hatch is used for an isolated local smoke test.
- The existing APK is an unsigned smoke artifact with placeholder configuration. It is not distributable.

### 8.2 Owner-supplied prerequisites

| Requirement | Owner input | Acceptance rule |
|---|---|---|
| Beta scope | D-23 / IN-21 | Platforms, allowed flows and web-only seller functions explicitly listed. |
| Package identity | D-33 / IN-34 | Android application ID and any iOS bundle ID. |
| Signing custody | D-33 / IN-34 | Named key custodian, keystore reference and rotation/loss policy; no key in repo or docs. |
| Distribution channel | D-33 / IN-34 | Internal APK, Google Play internal testing or TestFlight, with named operator. |
| Version scheme | IN-34 | Version name/code and changelog owner. |
| Approved API URL | D-30 / IN-31 | HTTPS URL on the approved domain passed at build time. |
| Store privacy disclosures | D-34, D-42 / IN-35, IN-43 | Privacy policy URL, data handling and accessibility review reference. |

### 8.3 Safe build sequence (not executed)

1. Confirm D-23/D-33 and IN-21/IN-34 are approved/received.
2. Run Flutter analyze and tests locally as already covered by verification evidence.
3. Build a release artifact using the owner-approved HTTPS API URL and no insecure test flag.
4. Sign only through the owner-controlled signing process; never copy keys into the workspace.
5. Record artifact digest, version, build command, environment and reviewer. Do not publish or distribute.

**Not assumed:** developer accounts, signing keys, store approval, TestFlight, Play internal testing, real user installation or accessibility sign-off.

---

## 9. Provider-readiness evidence checklist

| Provider area | Required evidence before any future gate can be reconsidered | Current state |
|---|---|---|
| Stripe sandbox | Approval records, secret names, endpoint reference, signed test event, idempotency replay, captured synthetic order, reconciliation result | NOT PROVIDED |
| Email | Provider approval, domain/sender, DNS authentication ownership, template approval, controlled-recipient delivery record, bounce owner | NOT PROVIDED |
| Monitoring | Destination, thresholds, on-call routing, redaction check, end-to-end alert receipt | NOT PROVIDED |
| Hosting/DNS/TLS | Canonical origins, TLS owner, exact proxy CIDRs, chosen host, named operator, rollback plan, health-path check | NOT PROVIDED |
| Object/backup storage | Bucket or local-disk decision, off-host target, key custody, RPO/RTO, isolated restore drill evidence | NOT PROVIDED |
| Mobile | Platform scope, package IDs, signing custody, approved API URL, artifact digest, store/distribution decision | NOT PROVIDED |

Passing local validation or documenting a procedure does not satisfy this checklist. No row may be marked complete by assumption.

---

## 10. Phase 6 safety conclusion

Phase 6 prepared the provider setup path but performed no external setup: no Stripe account action, no live or sandbox API call, no provider webhook registration, no external email, no DNS/TLS change, no deployment, no monitoring alert, no backup/restore operation, no storage bucket, no Git release action and no mobile publication. All decisions remain `PENDING / NOT APPROVED`, all owner inputs remain `NOT PROVIDED`, and **INTERNAL BETA, INVITED BETA and PRODUCTION remain NO-GO**.
