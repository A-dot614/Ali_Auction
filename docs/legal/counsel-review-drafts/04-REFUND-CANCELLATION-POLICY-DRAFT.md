# Refund/Cancellation Policy — Counsel Review Draft

**Draft version:** 0.1.1  
**Date:** 2026-11-26  
**Status:** `DRAFT — NOT LEGALLY APPROVED`  
**Intended jurisdiction/scope:** Canada-focused AliAuction.ca refund/cancellation/chargeback/dispute handling; consumer protection, payment network, tax, and provincial requirements require qualified Canadian counsel confirmation.  
**Not legal advice / not approved for publication.**

## 1. Purpose
Internal factual draft for counsel review. Separates implemented technical payment/refund behavior from unapproved/provider-dependent/policy decisions. Not for publication.

## 2. Verified technical/product facts used
### Implemented/observed technical behavior
- Orders have statuses/payment statuses and can store shipping snapshot/tracking; disputes and dispute messages exist.
- Payment models/tables exist for payment transactions, refunds, webhook events, financial ledger entries, commissions, seller payouts (`PaymentTransaction`, `Refund`, `WebhookEvent`, ledger migrations).
- `PaymentService` supports checkout initiation, webhook ingestion with signature verification, idempotent event dedupe, queued processing, captured/refund state handling, ledger recording, and admin/finance refund flow with idempotency and cumulative refund ceiling checks.
- Refund endpoint is admin/finance role-protected and throttled (`POST /api/v1/payments/{payment}/refund`, route group `role:admin,super_admin,finance`); no buyer self-service refund endpoint observed.
- Reconciliation command/scheduling exists (`payments:reconcile`).

### Unconfigured/unapproved/provider-dependent
- Payment gateway default is `unconfigured`; Stripe code exists but requires env/config and approval. No live provider credentials/config approved.
- Payout/connect configuration (IN-25 hold), fee schedule (IN-10 hold), currency/tax/invoice (IN-12), refund/dispute policy (IN-13) unresolved.
- No approved buyer-facing refund/cancellation windows, eligibility, or fee treatment.

## 3. Owner decisions required
- Refund eligibility, timelines, partial/full refunds, restocking/fees, shipping cost treatment.
- Cancellation rights before/after payment, auction close, shipment, or dispute.
- Non-payment, chargeback, fraud, and dispute escalation responsibilities.
- Seller payout hold/reversal rules and communication timelines.
- Tax treatment and invoice/receipt handling.

## 4. Legal questions for qualified Canadian counsel
- What consumer cancellation/refund rights apply by province, goods/services type, and auction context?
- How should chargebacks, payment reversals, and platform fee treatment be disclosed and handled?
- What contractual terms are enforceable for buyer non-payment and seller non-performance?
- What records must be retained for tax/accounting/dispute purposes?

## 5. Unresolved policy issues
- IN-10, IN-11, IN-12, IN-13, IN-22, IN-23, IN-24, IN-25 unresolved/held as applicable.
- No owner-approved refund/cancellation policy; no provider live configuration.

## 6. References to relevant technical evidence
- `docs/PHASE_7_IN_35_TECHNICAL_EVIDENCE_PACKAGE.md`
- `backend/app/Services/PaymentService.php`, `backend/app/Http/Controllers/Api/V1/PaymentController.php`, `backend/config/payments.php`
- `backend/app/Models/PaymentTransaction.php`, `Refund.php`, `Order.php`, `Dispute.php`

## 7. Change history
| Version | Date | Author | Change |
|---|---|---|---|
| 0.1 | 2026-11-26 | OpenCode (local draft prep) | Initial factual counsel-review draft created; not reviewed/approved. |
| 0.1.1 | 2026-11-26 | OpenCode (local draft prep) | Factual consistency pass: clarified refund endpoint route/role protection and no buyer self-service refund endpoint observed. |

## 8. Required statement
This document is `DRAFT — NOT LEGALLY APPROVED`, not legal advice, not counsel-reviewed, and not approved for publication or external use.
