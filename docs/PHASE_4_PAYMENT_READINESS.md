# Phase 4 Payment Readiness — AliAuction.ca

**Status:** TECHNICAL HARDENING IMPLEMENTED / PROVIDER VALIDATION BLOCKED.  
**Gateway state:** default remains `PAYMENT_GATEWAY=unconfigured`; no live keys, sandbox keys or real customer payment data were used.

---

## 1. Preserved safety controls

- `UnconfiguredPaymentGateway::createIntent()` continues to return `PAYMENT_PROVIDER_NOT_CONFIGURED` (HTTP 503).
- Orders become paid only through a verified signed webhook.
- PostgreSQL remains authoritative for bids, payments, refunds and ledger entries.
- Fees, commission and payout release remain disabled and unapproved.
- Legacy webhook signature format and Stripe `t=,v1=` format are both retained.

---

## 2. Stage 3 technical work

| Area | Implementation | Verification |
|---|---|---|
| Payment identities | Added nullable indexed `provider_payment_intent_id` alongside existing Checkout Session ID; `PaymentService` stores both when the gateway returns them. | Backend feature tests in final suite. |
| Refund target | Refunds use PaymentIntent ID when available and fall back to the prior provider payment ID. | Fake-gateway regression tests. |
| Webhook mapping | Payments can be matched by session ID, PaymentIntent ID and nested refund identifiers; `checkout.session.completed` persists PaymentIntent IDs; terminal failure events do not downgrade captured payments. | Webhook event tests. |
| Refund events | `charge.refunded` and refund-created/updated events only mark refunds succeeded on explicit provider evidence; no fabricated success. | Webhook/refund tests. |
| Signature rotation | Every Stripe `v1=` signature in the header is checked with `hash_equals`; stale timestamps and invalid signatures are rejected; legacy header remains supported. | Multi-signature webhook tests. |
| Refund concurrency | Refund creation uses a row-locked transaction, recomputes refunded total inside the lock and handles unique-key races safely. | Sequential lock-simulation regression tests; true multi-process behavior remains a load-test gate. |
| Admin retry | Authorized admin/finance endpoint retries failed/received webhook events, audits the actor and never marks success without provider processing. | Authorization tests. |
| Finance constraints | PostgreSQL-safe additive nonnegative money CHECK constraints were applied where safe; SQLite tests remain green. | Migration and full suite. |
| Notifications/queue | Notification and outbox dispatch use after-commit behavior where appropriate. | Final backend suite. |

---

## 3. Local reconciliation

`php artisan payments:reconcile` remains a local consistency check. It does **not** query a provider or prove that no external payment event was missed. Provider-aware reconciliation and alerting are blocked on provider selection, credentials and an approved reconciliation policy.

---

## 4. Still blocked

| Item | Reason | Owner |
|---|---|---|
| Stripe/sandbox credentials | No keys provided; no provider success may be claimed. | Project owner / payments owner |
| Connect model | Account onboarding model and return URLs require approval. | Owner / finance |
| Sandbox webhook test | No provider event delivery was configured. | Payments owner |
| Provider-aware reconciliation | Requires provider API adapter and policy. | Finance/ops |
| Live mode | Explicit authorization required. | Owner |
| Fees/commission | Business arithmetic remains unapproved. | Owner |
| Payout release | `PAYOUT_RELEASE_APPROVED=false`; no verified payout completion. | Owner / finance |

---

## 5. Conclusion

The payment code is materially safer and more operable than at the audit boundary, but it is **not provider-validated**. No real payments, refunds, payouts or live-mode activity were performed. Sandbox verification and owner approvals remain required before beta checkout or production.
