# Data Retention and Deletion Schedule — Counsel Review Draft

**Draft version:** 0.1.1  
**Date:** 2026-11-26  
**Status:** `DRAFT — NOT LEGALLY APPROVED`  
**Intended jurisdiction/scope:** Canada-focused AliAuction.ca retention/deletion schedule; PIPEDA/provincial privacy, tax/accounting, limitation periods, consumer, anti-fraud, and legal-hold requirements require qualified Canadian counsel confirmation.  
**Not legal advice / not approved for publication.**

## 1. Purpose
Internal factual draft for counsel review. Inventories observed storage/retention/deletion mechanisms and explicitly identifies missing approved policy. Not for publication.

## 2. Verified technical/product facts used
| Data class | Observed storage | Observed retention/deletion mechanism | Gap / owner-counsel decision |
|---|---|---|---|
| User accounts/profiles | PostgreSQL `users`, `user_profiles` | No formal deletion/anonymization workflow observed; account status fields exist | Retention period, closure, deletion/anonymization, legal hold required |
| Seller verification docs | Private disk `seller-verifications`; metadata in `seller_verification_documents` | Seller can delete pending docs; admin review/download audited; no approved retention period | IN-15 hold; counsel/owner must set retention, access, deletion, appeals |
| Orders/listings | PostgreSQL; `orders` and `listings` use SoftDeletes | Soft delete only; no approved purge/anonymization schedule | Financial/tax/dispute retention and anonymization rules required |
| Payments/refunds/ledger | PostgreSQL payment/refund/ledger tables; financial_transactions has PG trigger preventing update/delete | Append-only ledger trigger on PostgreSQL; no approved retention/export/legal hold process | Legal/tax retention and access-control policy required |
| Audit logs | PostgreSQL `audit_logs`; request IDs/IP metadata | Redaction in AuditService; no prune/retention job observed | Retention period, access, legal hold, minimization required |
| Notifications/preferences | PostgreSQL notifications tables | No retention/prune job observed | Retention/minimization required |
| Sessions/tokens/reset/MFA | PostgreSQL/Redis/session config dependent; personal access tokens; password reset tokens | Token expiry configurable; reset throttle/expiry config exists; no comprehensive purge policy documented | Retention and revocation policy required |
| Backups | `docker/backup.sh` creates gzipped pg_dump, optional encryption, sha256; prunes old backup files by `BACKUP_RETENTION_DAYS` default 14 | Local backup artifact pruning only | Off-host retention, encryption key custody, restore drill, legal hold, backup deletion rules required |
| Logs | `storage/logs`, daily channel `LOG_DAILY_DAYS` default 14 | Log rotation by configured channel | Security/incident/legal hold retention required |

## 3. Owner decisions required
- Retention periods by data class and legal basis/purpose.
- Deletion/anonymization workflow, DSAR/access/correction process, and identity verification.
- Legal hold process for disputes, investigations, litigation, and regulatory requests.
- Backup retention, encryption key custody, off-host storage, and restore drill authorization (IN-38 hold).
- Verification document retention (IN-15 hold) and KYC-related obligations.

## 4. Legal questions for qualified Canadian counsel
- Minimum/maximum retention periods by data category under applicable privacy/tax/consumer/limitations laws?
- When must data be deleted, anonymized, or retained for legal hold?
- How should backups be treated for deletion/retention/legal hold purposes?
- What rights do users have to access/correction/deletion, and what exemptions apply?

## 5. Unresolved policy issues
- No approved retention/deletion schedule exists.
- IN-15 and IN-38 are explicit holds.
- No DSAR/export/deletion workflow evidenced; no legal hold process.

## 6. References to relevant technical evidence
- `docs/PHASE_7_IN_35_TECHNICAL_EVIDENCE_PACKAGE.md`
- `docker/backup.sh`, `docker/restore.sh`, `docs/PHASE_4_BACKUP_RECOVERY.md`, `docs/PHASE_6_RESTORE_RUNBOOK.md`
- `backend/app/Services/AuditService.php`, `backend/config/logging.php`, `backend/config/kyc.php`
- Models/migrations for soft deletes, ledger trigger, verification docs.

## 7. Change history
| Version | Date | Author | Change |
|---|---|---|---|
| 0.1 | 2026-11-26 | OpenCode (local draft prep) | Initial factual counsel-review draft created; not reviewed/approved. |
| 0.1.1 | 2026-11-26 | OpenCode (local draft prep) | Factual consistency pass: clarified backup pruning is local artifact pruning only; no off-host custody/restore-drill evidence. |

## 8. Required statement
This document is `DRAFT — NOT LEGALLY APPROVED`, not legal advice, not counsel-reviewed, and not approved for publication or external use.
