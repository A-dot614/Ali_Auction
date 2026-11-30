# Phase 5 Payment Validation — AliAuction.ca

**Status:** LOCAL CONTRACT VALIDATION PASS / PROVIDER VALIDATION BLOCKED.  
**Launch effect:** Payment integration is **NOT VALIDATED** for internal beta, invited beta or production. Checkout remains disabled by configuration.

No real payment, refund, payout, Connect onboarding or live-mode transaction was performed. No provider credentials, webhook secret or endpoint were supplied. No fake paid state is written by application code or tests.

---

## 1. Configuration observed

Run from `backend`:

| Command | Exit | Observed result |
|---|---:|---|
| `php artisan config:show payments.gateway` | 0 | `unconfigured` |
| `php artisan config:show payments.payout_release_approved` | 0 | `false` |

`config/payments.php` reads `PAYMENT_GATEWAY` with `unconfigured` default, `PAYMENT_WEBHOOK_SECRET` with no default, a 300-second webhook tolerance and `PAYOUT_RELEASE_APPROVED` defaulting to `false`. The Stripe API base defaults to `https://api.stripe.com/v1`, but no key, webhook secret, Connect client ID or onboarding URL is configured.

`UnconfiguredPaymentGateway::createIntent()` and `::refund()` throw `PAYMENT_PROVIDER_NOT_CONFIGURED` with HTTP 503. This is the correct fail-closed behavior while no provider is approved.

---

## 2. Local automated evidence

| Command | Exit | Observed result |
|---|---:|---|
| `php artisan test --compact --filter=Payment` | 0 | 30 tests / 81 assertions passed. |
| `php artisan payments:reconcile` | 0 | `Payment reconciliation found no inconsistencies.` |
| Full backend suite `php artisan test --compact` | 0 | 163 tests / 664 assertions passed. |

Verified local payment behaviors include:

- unconfigured gateway blocks checkout with `PAYMENT_PROVIDER_NOT_CONFIGURED`;
- checkout/refund authorization and role/permission checks;
- provider session and PaymentIntent IDs are stored;
- refunds prefer PaymentIntent ID with session-ID fallback;
- duplicate refund keys cannot exceed captured amount;
- unique-violation handling returns an existing refund without a second provider call;
- signed Stripe webhooks are accepted; invalid, stale or missing signatures are rejected;
- missing webhook secret returns 503;
- supported webhook references map to payments;
- checkout-session completion persists PaymentIntent ID and captures;
- failed payment events do not downgrade a captured payment;
- refund events remain pending until provider confirmation;
- refund events without a provider refund ID fail safely for retry;
- finance/admin webhook retry is authorized and audited;
- financial ledger and reconciliation remain consistent in the synthetic test database.

These are contract-level tests with deterministic synthetic data. They do not prove provider behavior.

---

## 3. What was deliberately not executed

| Validation | Reason it was not executed |
|---|---|
| Stripe sandbox `checkout.session` creation | No sandbox account, credentials or approval (D-24, IN-22/IN-23). |
| Real webhook endpoint delivery and replay | No owner-approved endpoint/secret (D-25, IN-24). |
| Stripe Connect onboarding/payout release | Connect model and release rules unapproved (D-13, IN-25). |
| Live-mode payment, refund or payout | Explicitly out of scope; live mode requires separate owner approval. |
| Provider-aware reconciliation | Current `payments:reconcile` compares local records; no provider API comparison exists. |
| Multi-process PostgreSQL refund concurrency | Requires approved isolated load target (D-41, IN-42). |
| PayPal or alternative provider | No approval by D-24. |

---

## 4. Traceability to decisions and inputs

| Gate | Required owner input | Current status |
|---|---|---|
| Sandbox provider selection | D-24 / IN-22 | NOT PROVIDED |
| Secret-store references | IN-23 | NOT PROVIDED |
| Webhook endpoint and signing secret | D-25 / IN-24 | NOT PROVIDED |
| Connect model and payout timing | D-13 / IN-25 | NOT PROVIDED |
| Capture/refund/dispute policy | D-09, D-15 / IN-09, IN-13 | NOT PROVIDED |
| Live-mode authorization | D-24 | NOT PROVIDED |

---

## 5. Verdict

**Payment validation verdict: BLOCKED for launch.** Local implementation evidence is PASS, but provider configuration and business policy are absent. Do not enable checkout, advertise payments, invite paying users or claim payment success until every required input is received and a separate sandbox validation record is produced.

This document does not authorize any provider transaction.
