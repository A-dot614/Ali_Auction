# Phase 7 IN-35 Counsel Handoff Package — AliAuction.ca

**Created:** 2026-11-26  
**Status:** INTERNAL PREPARATION ONLY — NOT SHARED — NOT COUNSEL-REVIEWED — NOT LEGAL ADVICE  
**Purpose:** Local handoff package index for qualified Canadian legal/privacy counsel review, to be used only after required owner decisions and separate explicit execution instructions authorize sharing.  
**Launch status:** `INTERNAL BETA NO-GO` · `INVITED BETA NO-GO` · `PRODUCTION NO-GO`

## Mandatory controls

- This package is **not transmitted** externally by this action.
- No counsel has been contacted, engaged, or paid.
- No NDA/engagement has been signed.
- No owner decision, F1–F6 permission, or external action is implied.
- B7 (real production user/citizen data, real customer records, real payment data, identity docs, secrets) is excluded by default.
- Sharing any item requires: owner decision in `docs/PHASE_7_IN_35_FINAL_OWNER_DECISION_RESPONSE.md`, applicable B/F/C approvals, and a **separate explicit execution instruction** naming recipient, method, scope, redaction/synthetic handling, and expiration.

## Package contents (local)

| Item | Path | Version / Date | Status | Share prerequisite |
|---|---|---|---|---|
| Technical evidence package | `docs/PHASE_7_IN_35_TECHNICAL_EVIDENCE_PACKAGE.md` | Refreshed 2026-11-27 | INTERNAL TECHNICAL EVIDENCE — NOT LEGAL ADVICE — NOT COUNSEL APPROVED | B1/B2/B3/B4 as applicable + F3 + separate execution instruction |
| Terms of Service draft | `docs/legal/counsel-review-drafts/01-TERMS-AND-CONDITIONS-DRAFT.md` | v0.1.1 (2026-11-26) | DRAFT — NOT LEGALLY APPROVED | B3/B5 + F3 + separate execution instruction |
| Privacy Policy draft | `docs/legal/counsel-review-drafts/02-PRIVACY-POLICY-DRAFT.md` | v0.1.1 (2026-11-26) | DRAFT — NOT LEGALLY APPROVED | B3/B5 + F3 + separate execution instruction |
| Auction Rules draft | `docs/legal/counsel-review-drafts/03-AUCTION-RULES-DRAFT.md` | v0.1.1 (2026-11-26) | DRAFT — NOT LEGALLY APPROVED | B3/B5 + F3 + separate execution instruction |
| Refund/Cancellation draft | `docs/legal/counsel-review-drafts/04-REFUND-CANCELLATION-POLICY-DRAFT.md` | v0.1.1 (2026-11-26) | DRAFT — NOT LEGALLY APPROVED | B3/B5 + F3 + separate execution instruction |
| KYC/Seller Verification Notice draft | `docs/legal/counsel-review-drafts/05-KYC-SELLER-VERIFICATION-NOTICE-DRAFT.md` | v0.1.1 (2026-11-26) | DRAFT — NOT LEGALLY APPROVED | B3/B5 + F3 + separate execution instruction |
| Retention/Deletion Schedule draft | `docs/legal/counsel-review-drafts/06-RETENTION-DELETION-SCHEDULE-DRAFT.md` | v0.1.1 (2026-11-26) | DRAFT — NOT LEGALLY APPROVED | B3/B5 + F3 + separate execution instruction |
| Authoritative owner workbook & Group 1 pack | `docs/PHASE_7_OWNER_DECISION_COMPLETION_WORKBOOK.md`, `docs/PHASE_7_GROUP_1_OWNER_DECISION_COMPLETION_PACK.md` | 2026-11-27 | Owner/internal only | Internal owner decision workflow only |
| Owner decision guide & template | `docs/PHASE_7_OWNER_FINAL_DECISION_GUIDE.md`, `docs/PHASE_7_OWNER_RESPONSE_TEMPLATE.md` | 2026-11-26 | TEMPLATE / Internal guidance | Owner/internal only unless explicitly approved |

## Technical system facts counsel must verify

- Payment gateway (`PAYMENT_GATEWAY=unconfigured`) and mail transport (`MAIL_MAILER=log`) default to non-live configurations until owner decisions/authorizations (`IN-22..25`, `IN-29..30`).
- Web authentication uses Laravel Sanctum bearer tokens stored in browser `localStorage` (`IN-48` technical direction; XSS/storage privacy notice verification required).
- Seller verification files reside on `local_private` storage (`backend/config/kyc.php` explicitly disclaims legal KYC compliance; `IN-15` retention held).
- Auction bidding supports config-gated proxy bidding and anti-sniping extensions (disabled until owner policy sign-off); financial ledger enforces PostgreSQL append-only immutability (`financial_transactions_immutable`) and nonnegative money `CHECK` constraints.
- `Listing` and `Order` use `SoftDeletes` and failed jobs prune after 7 days, which is not a complete legally approved PIPEDA/contractual retention & deletion schedule (`D-35`).

## Counsel questions (must be answered by qualified Canadian counsel)

- Applicable federal/provincial laws for marketplace/auction/consumer/privacy/tax/AML-KYC/accessibility.
- Required disclosures and enforceability for bidding, proxy bidding, anti-sniping, reserve, fees, refunds/cancellations, non-payment.
- Privacy notice/consent/transfer/retention/breach/DSAR obligations; Quebec Law 25/PIPEDA/provincial applicability.
- KYC/seller verification obligations, document retention, access, and whether verification should gate listing/payout.
- Retention/deletion/legal hold schedule by data class, including backups/logs/audit/financial records.
- Required revisions to all six draft documents before any publication/owner acceptance.

## Required deliverables & acceptance criteria

- Written counsel identity/firm, written review reference, review date, and stated Canadian jurisdictional scope.
- Six versioned reviewed deliverables (matching drafts `01`–`06`), explicit written approvals or itemized required revisions, and any unresolved legal questions.
- Owner written acceptance of final reviewed policies **plus** separate explicit authorization before recording `IN-35` as `PROVIDED`.

## Evidence and review tracking (NOT STARTED)

| Deliverable / Artifact | Counsel Firm / Reference | Review Date | Reviewed Version | Approval / Revisions Status | Owner Acceptance | IN-35 Status |
|---|---|---|---|---|---|---|
| 01 Terms and Conditions (`v0.1.1`) | `NOT AUTHORIZED` | `NOT PROVIDED` | `DRAFT` | `PENDING COUNSEL REVIEW` | `NOT PROVIDED` | `NOT PROVIDED` |
| 02 Privacy Policy (`v0.1.1`) | `NOT AUTHORIZED` | `NOT PROVIDED` | `DRAFT` | `PENDING COUNSEL REVIEW` | `NOT PROVIDED` | `NOT PROVIDED` |
| 03 Auction Rules (`v0.1.1`) | `NOT AUTHORIZED` | `NOT PROVIDED` | `DRAFT` | `PENDING COUNSEL REVIEW` | `NOT PROVIDED` | `NOT PROVIDED` |
| 04 Refund & Cancellation (`v0.1.1`) | `NOT AUTHORIZED` | `NOT PROVIDED` | `DRAFT` | `PENDING COUNSEL REVIEW` | `NOT PROVIDED` | `NOT PROVIDED` |
| 05 KYC/Seller Verification Notice (`v0.1.1`) | `NOT AUTHORIZED` | `NOT PROVIDED` | `DRAFT` | `PENDING COUNSEL REVIEW` | `NOT PROVIDED` | `NOT PROVIDED` |
| 06 Retention & Deletion Schedule (`v0.1.1`) | `NOT AUTHORIZED` | `NOT PROVIDED` | `DRAFT` | `PENDING COUNSEL REVIEW` | `NOT PROVIDED` | `NOT PROVIDED` |

## Owner decisions required before counsel handoff

- Complete A1–A5, B1–B7, C1–C6, D1–D7, E3/E5/E6/E7, F1–F6 in authoritative form.
- Provide separate explicit execution instruction for any external action (F1-F6 independent).
- Approve exact sharing scope, recipient, transfer method, redaction/synthetic rules, retention/deletion, NDA/confidentiality terms.

## IN-35 closure condition (evidence required)

IN-35 may move from NOT PROVIDED only after: counsel identity/firm, written review reference, review date, jurisdictional scope, 6 versioned reviewed deliverables, written approvals/revisions/unresolved questions, owner acceptance, and **separate authorization to record IN-35 as PROVIDED**.

**INTERNAL PREPARATION ONLY — NO EXTERNAL SHARING AUTHORIZED**  
**INTERNAL BETA NO-GO · INVITED BETA NO-GO · PRODUCTION NO-GO**
