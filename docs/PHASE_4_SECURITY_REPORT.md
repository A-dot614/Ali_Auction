# Phase 4 Security Report — AliAuction.ca

**Status:** IMPLEMENTED HARDENING / PARTIAL — external review, owner policy decisions and final verification still required.  
**Scope:** Authentication, authorization, audit redaction, sensitive data exposure, client security and feature-gate preservation.

This report records what was changed in Phase 4. It does not claim a penetration test, legal compliance or production-ready security posture. Exact commands and final results are in [`PHASE_4_TEST_REPORT.md`](PHASE_4_TEST_REPORT.md).

---

## 1. Security controls implemented

| Audit ID | Area | Implementation | Current status |
|---|---|---|---|
| AUTH-03 | Password reset status | Reset no longer promotes `pending_verification` to `active`; only signed email verification does. | Implemented and regression-tested. |
| AUTH-06 | Session management | Authenticated change-password, token-list and revoke-all-token endpoints added; Sanctum tokens are revoked on password change and revoke-all. | Implemented and tested. |
| AUTH-07 | Rate limiting | Named `login`, `checkout`, `webhooks` and `mfa` limiters added. Login throttling uses a one-way hashed account/IP key; a single failure does not lock out an account. | Implemented and tested. |
| AUTH-08 | Password input bounds | Registration, reset and change-password requests cap password length at 128 characters while retaining existing strength rules. | Implemented. |
| AUTH-09 | Audit redaction | `AuditService` recursively redacts sensitive keys and free-text values, signed URLs, long blobs and email-like text. Failed-login audits are neutral. | Implemented and tested. |
| AUTH-11 | MFA | Optional, disabled-by-default TOTP + hashed recovery-code MFA with challenge verification, rate limiting, audits and role-based config. No mandatory enforcement was enabled. | Implemented; activation requires owner approval. |
| AUTHZ-01 | Checkout/refund authorization | `PaymentController` now uses order checkout/refund policies in addition to role middleware. | Implemented and tested. |
| AUTHZ-02 | Failed-job exposure | Admin failed-job responses now provide redacted/truncated exception summaries without payloads, paths, secrets or emails. | Implemented and tested. |
| AUTHZ-03 | GMV metric | Admin GMV now counts paid orders only. | Implemented. |
| AUTHZ-04 | Self-status changes | Admin cannot suspend/close self; tokens revoked for both `suspended` and `closed`. | Implemented and tested. |
| AUTHZ-05 | Role middleware semantics | `EnsureRole` returns 401 for unauthenticated requests and 403 for insufficient role. | Implemented. |
| AUTHZ-06 | Dispute permissions | Moderator route/policy permission alignment corrected. | Implemented. |
| DB-05 / KYC-04 | Mass assignment | `NotificationPreference::$fillable` and `SellerProfile::$fillable` no longer expose sensitive fields. | Implemented. |
| NOTIFY-02 / NOTIFY-03 | Log and notification safety | Signed verification URLs are kept in structured notification data rather than human/email body and logs; outbox and notification jobs log identifiers/types only. | Implemented and tested. |
| CLIENT-10 | Client error exposure | Failed-job exceptions are redacted in the admin UI; the React error boundary shows a generic production-safe message. | Implemented and tested. |
| CLIENT-04 / CLIENT-05 | Accessibility-related security UX | Dialog focus/Escape handling, reduced-motion fix and accessible live-region feedback added. | Implemented; formal WCAG review still required. |
| INFRA-05 | Trusted proxies | `TRUSTED_PROXIES` wired in Laravel with empty default, IP/CIDR parsing, wildcard/broad-range rejection and forwarded-header spoof tests. | Code implemented; owner CIDRs and deployment verification still required. |

---

## 2. Feature gates preserved

The following remain disabled or unapproved. No Phase 4 code change activates them:

- `PROXY_BIDDING_ENABLED=false`
- `ANTI_SNIPING_ENABLED=false`
- `FEE_RULES_APPROVED=false`
- `BUYER_PREMIUM_BASIS_POINTS=0`
- `PLATFORM_COMMISSION_BASIS_POINTS=0`
- `PAYOUT_RELEASE_APPROVED=false`
- `PAYMENT_GATEWAY=unconfigured`
- `MFA_ENABLED=false`, `MFA_ENFORCED_ROLES=` empty
- Demo seeding blocked in production unless explicitly allowed on an isolated system

PostgreSQL remains authoritative for bid and financial correctness. No mock functionality was introduced.

---

## 3. MFA implementation boundary

- Enrollment is authenticated and creates a pending MFA record.
- Activation requires confirming a TOTP code; recovery codes are hashed at rest.
- Challenge verification is rate-limited and audited.
- Recovery codes are shown only at enrollment/generation time.
- Disabled-by-default configuration prevents an implicit policy change.
- Enforcement scope and mandatory MFA for admin/seller/staff roles are **not** enabled. Owner/security approval is required.
- No external MFA vendor is used.

---

## 4. Residual security risks

| Risk | Why it remains open | Owner / gate |
|---|---|---|
| Browser bearer token in localStorage | XSS could exfiltrate it. HttpOnly-cookie/CSRF redesign is a separate decision. | Security owner / architecture decision. |
| Trusted proxy CIDRs | Backend wiring and tests are complete, but actual proxy addresses and deployment verification are owner-supplied. | Ops owner. |
| Mandatory MFA policy | Technical MFA exists, but enforcing roles is a policy decision. | Project/security owner. |
| Breached-password check | No external service was added. | Security owner / vendor decision. |
| Bidder identity and seller-visible buyer fields | Visibility policy is not approved. | Product/privacy owner. |
| Formal penetration test | No external pen test was performed. | Owner / qualified tester. |
| Monitoring and alert delivery | Alerts are defined only as an example; no destination was configured or tested. | Ops owner. |
| Production TLS/DNS | No domain, certificate or load-balancer details were supplied. | Owner / ops. |

---

## 5. Security conclusion

Phase 4 substantially reduces the audit findings that could be fixed in code without changing business rules. The most critical remaining blockers are governance and external configuration: trusted proxy CIDRs, mandatory MFA policy, monitoring destination, TLS/DNS, legal/privacy approvals and formal penetration testing.

**No production or public-beta security claim is made.** A pass in the automated suite is necessary evidence only, not sufficient authorization to launch.
