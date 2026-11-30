# Terms of Service (Terms and Conditions) — Counsel Review Draft

**Draft version:** 0.1.1  
**Date:** 2026-11-26  
**Status:** `DRAFT — NOT LEGALLY APPROVED`  
**Intended jurisdiction/scope:** Canada-focused AliAuction.ca marketplace operations; exact provincial/federal applicability, consumer law, tax, language, and enforceability requirements require qualified Canadian counsel confirmation.  
**Not legal advice / not approved for publication.**

## 1. Purpose
This draft is an internal factual starting point for qualified Canadian legal/privacy counsel review. It is based on observed AliAuction codebase behavior and project records as of 2026-11-26. It must not be published, relied upon as legal terms, or treated as counsel-approved. The authoritative IN-35 deliverable name is “Terms of Service”; this file retains “Terms and Conditions” in filename for traceability.

## 2. Verified technical/product facts used
- Platform architecture: Laravel 13 backend, REST API `/api/v1`, React/TypeScript frontend, Flutter mobile client, PostgreSQL 16, Redis queues, Docker Compose (`README.md`, compose files, codebase structure).
- Account/auth flows exist: register/login/logout/forgot/reset/change password, email verification, Sanctum token auth, optional MFA, active-account enforcement (`backend/routes/api.php`, `AuthController`, `MfaController`, `EnsureActiveAccount`).
- Marketplace roles include buyer/seller/admin/support/moderator/finance/super_admin patterns; role middleware and policies protect endpoints (`routes/api.php`, policies, middleware).
- Listings/auctions/bids/orders/disputes/notifications/seller verification workflows exist in code and migrations.
- Bidding/auction behavior includes server-side auction services, increments, reserve handling, feature-gated proxy bidding and anti-sniping config, close jobs (`config/auction.php`, `AuctionService`, tests).
- Payments/refunds/webhooks have technical scaffolding; payment gateway defaults to `unconfigured` in `config/payments.php`; Stripe-oriented service logic exists but requires approved env/config. No live provider is approved/configured by this draft. Refund endpoint observed is admin/finance role-protected (`POST /payments/{payment}/refund`); no buyer self-service refund endpoint was observed.
- Seller verification document workflow exists but config explicitly states it is not legal KYC compliance (`config/kyc.php`).

## 3. Owner decisions required
- Legal entity/operator name, address, contact, governing province/law, dispute venue/arbitration/forum decisions.
- Eligibility, age, account registration, and business-user requirements.
- Auction rules acceptance, bid binding effect, buyer premium/fees/taxes, and non-payment consequences.
- Seller obligations, prohibited items, listing accuracy, fulfillment, shipping, returns/refunds.
- Payment timing, chargebacks, disputes, account suspension/closure, appeals.
- Intellectual property, user content, notices, limitation of liability, indemnity, and termination terms.
- Required consumer disclosures/translations (including Quebec/Law 25/consumer law considerations as counsel advises).

## 4. Legal questions for qualified Canadian counsel
- Which federal/provincial consumer protection, e-commerce, auction, and unfair practices laws apply by province/territory and business model?
- How should binding bid formation, auction closing, reserve/not-met, proxy bidding, and anti-sniping be disclosed/enforced?
- What terms are required/permitted for fees, taxes, buyer premiums, seller commissions, refunds, chargebacks, and non-payment?
- What liability allocation, disclaimers, and indemnities are enforceable in the intended jurisdictions?
- Are electronic acceptance, notice, and recordkeeping requirements satisfied by current UX/flows?
- What account suspension/termination/appeal process is required or recommended?

## 5. Unresolved policy issues
- IN-35 owner response form is blank; F1–F6 not authorized.
- Fee schedule (IN-10 hold), payout model (IN-11 hold), currency/tax/invoice (IN-12), refund/dispute policy (IN-13), bidder identity visibility (IN-18), suspension/appeal (IN-20) remain unresolved.
- Payment provider/mode/connect not approved/configured (IN-22/IN-25 holds); production terms must not imply live payment capability.

## 6. References to relevant technical evidence
- `docs/PHASE_7_IN_35_TECHNICAL_EVIDENCE_PACKAGE.md`
- `backend/routes/api.php`, `backend/config/auction.php`, `backend/config/payments.php`, `backend/config/kyc.php`
- `docs/07-auction-engine-and-business-rules.md`
- `docs/PHASE_4_LEGAL_AND_PRIVACY_READINESS.md`

## 7. Change history
| Version | Date | Author | Change |
|---|---|---|---|
| 0.1 | 2026-11-26 | OpenCode (local draft prep) | Initial factual counsel-review draft created; not reviewed/approved. |
| 0.1.1 | 2026-11-26 | OpenCode (local draft prep) | Factual consistency pass: clarified Terms of Service naming, payment gateway default unconfigured, admin/finance refund endpoint scope. |

## 8. Required statement
This document is `DRAFT — NOT LEGALLY APPROVED`, not legal advice, not counsel-reviewed, and not approved for publication or external use.
