# Privacy Policy — Counsel Review Draft

**Draft version:** 0.1.1  
**Date:** 2026-11-26  
**Status:** `DRAFT — NOT LEGALLY APPROVED`  
**Intended jurisdiction/scope:** Canada-focused AliAuction.ca privacy notice; PIPEDA/provincial privacy law applicability (including Quebec Law 25 where applicable), cross-border transfer, consent, retention, and breach obligations require qualified Canadian counsel confirmation.  
**Not legal advice / not approved for publication.**

## 1. Purpose
Internal factual draft for qualified Canadian legal/privacy counsel review. Based on observed code/config/migrations/docs as of 2026-11-26. Not for publication or reliance.

## 2. Verified technical/product facts used (distinguish verified vs possible/proposed)
### Verified collection/storage observed in code
- **Account/profile data:** users (name, email, password hash, phone, province_code, status, timestamps, email verification) and user profiles (display_name, avatar_path, bio, province_code, preferred locale/timezone) (`User`, `UserProfile`, user/profile migrations).
- **Seller data:** seller profile business/store/verification/payout-related fields; seller verification documents metadata and files on private disk (`SellerProfile`, `SellerVerificationDocument`, `config/kyc.php`, migrations).
- **Marketplace activity:** bids, proxy bids, watchlist, recently viewed, auctions, orders, shipments, disputes/messages, notifications/preferences.
- **Payment/refund records:** payment transactions, refunds, webhook events, financial ledger/seller payouts/commissions metadata as modeled; provider IDs/idempotency/status/amounts (`PaymentTransaction`, `Refund`, `WebhookEvent`, ledger migrations).
- **Security/audit telemetry:** audit logs include actor, action, target, reason, redacted metadata, IP address, request ID; sessions/personal access tokens/password reset/MFA records exist.
- **Storage locations:** PostgreSQL primary data; Redis for cache/queue/session support depending config; private/public filesystem disks; logs under storage/logs; backup artifacts via `docker/backup.sh`.

### Possible/proposed or configuration-dependent collection
- **Email delivery/vendor processing:** mail providers configurable; example defaults to log mailer; no approved production provider.
- **Payment processing:** Stripe-oriented code exists but gateway default unconfigured; no live provider approved.
- **Object storage/AWS/S3/SES/Postmark/monitoring:** config placeholders exist; not active/approved by default.
- **Cookies/local storage:** backend uses Sanctum personal access tokens and configurable session storage; prior local audit noted frontend token storage in localStorage as XSS-sensitive. Exact production cookie/banner/local-storage disclosures require product/counsel decision and must match deployed client behavior.

## 3. Owner decisions required
- Legal entity/controller identity, privacy officer/contact, complaint process, and user request channels.
- Purposes of collection/use/disclosure and consent/authority bases as counsel determines.
- Retention/deletion periods by data class (especially KYC docs, audit logs, payments, backups).
- Cross-border/vendor disclosures and processor contracts/DPAs/SCC-equivalent or Canadian transfer assessments as applicable.
- Breach/incident response roles, thresholds, and notification workflow.
- Marketing communications preferences/legal basis and unsubscribe mechanics.
- Access/correction/deletion/export process and identity verification procedure.

## 4. Legal questions for qualified Canadian counsel
- Which statutes apply (PIPEDA, Quebec Law 25, provincial private-sector privacy laws, consumer/accessibility laws) based on actual operations/users?
- What constitutes valid consent/appropriate authority for each data category and workflow (account, bidding, payments, KYC, marketing, fraud prevention)?
- What retention periods and deletion/anonymization rules are legally required/permitted, including financial/tax records and legal holds?
- What breach reporting/recordkeeping duties apply and what triggers notification?
- Are cross-border transfers/vendor disclosures adequate, and what contractual safeguards are required?
- What disclosures are required for automated decision-making, profiling, anti-fraud, or bidder identity visibility (IN-18 unresolved)?

## 5. Unresolved policy issues
- IN-35 owner response blank; F1–F6 NOT AUTHORIZED; IN-15 (verification document retention hold) unresolved.
- No approved retention/deletion schedule, DSAR/access request process, or incident notification plan.
- Third-party processors/providers not approved/configured; policy must not name unapproved vendors as active.

## 6. References to relevant technical evidence
- `docs/PHASE_7_IN_35_TECHNICAL_EVIDENCE_PACKAGE.md`
- `backend/app/Models/User.php`, `UserProfile.php`, `SellerProfile.php`, `SellerVerificationDocument.php`, `AuditLog.php`, `PaymentTransaction.php`, `WebhookEvent.php`
- `backend/config/kyc.php`, `backend/config/filesystems.php`, `backend/config/logging.php`, `backend/config/session.php`, `backend/config/mail.php`
- `docker/backup.sh`, `docs/PHASE_4_LEGAL_AND_PRIVACY_READINESS.md`

## 7. Change history
| Version | Date | Author | Change |
|---|---|---|---|
| 0.1 | 2026-11-26 | OpenCode (local draft prep) | Initial factual counsel-review draft created; not reviewed/approved. |
| 0.1.1 | 2026-11-26 | OpenCode (local draft prep) | Factual consistency pass: clarified Sanctum/session/localStorage wording as implementation-sensitive and requiring deployed-behavior confirmation. |

## 8. Required statement
This document is `DRAFT — NOT LEGALLY APPROVED`, not legal advice, not counsel-reviewed, and not approved for publication or external use.
