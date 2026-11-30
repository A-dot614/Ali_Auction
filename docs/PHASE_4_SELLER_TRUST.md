# Phase 4 Seller Trust and Verification — AliAuction.ca

**Status:** TECHNICAL WORKFLOW IMPLEMENTED / LEGAL KYC POLICY NOT APPROVED.  
**Important:** Document upload and review are not KYC compliance. No identity provider, verified badge policy, retention schedule or enforcement gate was approved.

---

## 1. Implemented technical workflow

| Area | Implementation |
|---|---|
| Schema | Additive `seller_verification_documents` table with seller profile and reviewer references, document type, private disk/path, original filename, MIME type, size, SHA-256 checksum, status, rejection reason, submission/review timestamps and indexes. |
| Private storage | Private filesystem disk rooted at `storage/app/private`; documents are never stored under public storage or exposed through public URLs. |
| Seller endpoints | List own documents; multipart upload restricted to configured generic types (`identity`, `address`, `business_registration`), PDF/JPEG/PNG and 5 MB max; delete only own pending/resubmittable documents; explicit resubmission resets seller profile status safely. |
| Admin endpoints | Review queue, authorized private download stream, and approve/reject/resubmission-required review action with reason, reviewer ID, timestamps and audit events. |
| Authorization | Seller can access only own documents; admin/super-admin roles required for review/download; all private access is audited. |
| Safety | Generated storage names, checksums, validation, no document bytes in DB, no document contents in logs, no raw exception leakage. |
| Field protection | `SellerProfile::$fillable` no longer allows callers to set verification status directly. |

Exact routes and test evidence are recorded in `API_STATUS.md` and `PHASE_4_TEST_REPORT.md`.

---

## 2. Gates deliberately not enabled

- No automatic KYC gate on listing creation.
- No KYC gate on payout release.
- No verified seller badge policy.
- No identity document retention/deletion schedule.
- No external identity verification provider.
- No appeal or expiry workflow beyond resubmission status handling.
- No legal claim that uploaded documents satisfy KYC/AML requirements.

---

## 3. Required approvals

1. Which documents are required by jurisdiction and seller type.
2. Retention/security/deletion rules for identity documents.
3. Reviewer authority, training and separation of duties.
4. Rejection, appeal and resubmission policy.
5. Whether a third-party KYC provider is required.
6. Whether verified badges are public and what they mean.
7. Whether listing or payout release must be gated.
8. Privacy notice and consent language covering document collection.

---

## 4. Beta handling

In a controlled beta, verification documents may be exercised only with synthetic documents and private storage access controls. Never use real customer identity documents before legal/privacy approval and a tested retention policy.

---

## 5. Conclusion

A private document/review workflow now exists, but seller trust readiness is **blocked** on policy, legal and operational decisions. No seller is declared legally verified by this implementation.
