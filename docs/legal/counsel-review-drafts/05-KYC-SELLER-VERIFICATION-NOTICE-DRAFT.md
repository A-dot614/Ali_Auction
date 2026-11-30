# KYC / Seller Verification Notice — Counsel Review Draft

**Draft version:** 0.1.1  
**Date:** 2026-11-26  
**Status:** `DRAFT — NOT LEGALLY APPROVED`  
**Intended jurisdiction/scope:** Canada-focused seller verification/KYC notice; privacy, anti-fraud, consumer protection, AML/PCMLTFA applicability (if any), and provincial requirements require qualified Canadian counsel confirmation.  
**Not legal advice / not approved for publication.**

## 1. Purpose
Internal factual draft for counsel review. Describes observed seller verification workflow only. It must not claim legal KYC/AML compliance.

## 2. Verified technical/product facts used
- Seller profiles include `seller_type, legal_name, store_name, store_slug, verification_status, description, status` and Stripe Connect-related fields (`SellerProfile` model/migrations).
- Seller verification document workflow exists: sellers upload/list/delete own pending docs; admins list/download/review. Document types configured: `identity,address,business_registration`; MIME PDF/JPEG/PNG; max 5120 KB; private disk directory `seller-verifications` (`config/kyc.php`, `SellerVerificationService`, `SellerVerificationController`, `AdminVerificationController`, migrations).
- Stored document metadata includes document_type, disk, path, original_filename, mime_type, size_bytes, checksum_sha256, status, rejection_reason, submitted/reviewed timestamps, reviewed_by.
- `config/kyc.php` states: "Technical seller-verification workflow only. This configuration does not implement or claim legal KYC compliance, and no listing or payout gate is derived from it." No external KYC provider integration is configured by default.
- Access controls: authenticated/active seller routes; admin review/download role-protected; audit logging for upload/review/download actions.

## 3. Owner decisions required
- Who must be verified (all sellers, business sellers, high-risk sellers, payout-enabled sellers).
- Required document types, verification provider (if any), reverification/expiry, and appeal process.
- Retention/deletion period for verification documents and metadata (IN-15 hold).
- Consequences of verification failure, rejection, resubmission, suspension, or fraud signals.
- Whether verification gates listing/payout privileges (currently config says no gate derived from it).

## 4. Legal questions for qualified Canadian counsel
- Does the intended business model trigger FINTRAC/PCMLTFA, AML, sanctions, or other identity verification obligations?
- What privacy notices/consents/retention limits apply to identity/business documents?
- What minimum security, access control, and breach response obligations apply to KYC documents?
- Can/should verification status affect listings/payouts, and what disclosures/appeals are required?

## 5. Unresolved policy issues
- IN-15 verification document retention is an explicit hold; no approved retention/deletion schedule.
- No approved KYC provider, no legal compliance determination, no owner-approved verification notice.
- F1–F6 NOT AUTHORIZED; no external sharing/engagement.

## 6. References to relevant technical evidence
- `docs/PHASE_7_IN_35_TECHNICAL_EVIDENCE_PACKAGE.md`
- `backend/config/kyc.php`, `backend/app/Services/SellerVerificationService.php`
- `backend/app/Models/SellerProfile.php`, `SellerVerificationDocument.php`
- `backend/database/migrations/2026_11_22_061026_create_seller_verification_documents_table.php`

## 7. Change history
| Version | Date | Author | Change |
|---|---|---|---|
| 0.1 | 2026-11-26 | OpenCode (local draft prep) | Initial factual counsel-review draft created; not reviewed/approved. |
| 0.1.1 | 2026-11-26 | OpenCode (local draft prep) | Factual consistency pass: reinforced no external KYC provider/compliance claim and private-disk workflow scope. |

## 8. Required statement
This document is `DRAFT — NOT LEGALLY APPROVED`, not legal advice, not counsel-reviewed, and not approved for publication or external use.
