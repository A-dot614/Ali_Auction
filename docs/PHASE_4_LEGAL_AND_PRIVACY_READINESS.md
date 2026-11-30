# Phase 4 Legal and Privacy Readiness — AliAuction.ca

**Status:** OWNER APPROVAL REQUIRED / BLOCKED pending qualified Canadian legal review  
**Scope:** Technical readiness map and approval checklist only. This document is not legal advice and does not contain final policy language.

No lawyer-client relationship is created by this document. No legal compliance is claimed merely because a screen, API endpoint, database column or audit log exists.

---

## 1. Purpose

AliAuction.ca is intended as a Canadian online auction marketplace involving buyers, sellers, payments, identity documents, personal information and dispute handling. Before a controlled beta or production launch, the project owner must obtain review from qualified Canadian counsel and appropriate privacy/security advisors.

The engineering team can prepare mechanisms; it cannot approve legal policy, accept terms on behalf of the owner, or determine statutory applicability.

---

## 2. Areas requiring legal review

| Area | Application support observed | Gap / decision required | Owner |
|---|---|---|---|
| Privacy policy | Account/profile data, notifications, audit logs and user-scoped records exist. | Final Canadian privacy notice, purposes, retention periods, third-party processors, cross-border handling and contact details must be approved. | Legal counsel / owner |
| Terms of service | Auction and order workflows exist. | Final buyer/seller terms, acceptable use, liability, governing law and acceptance mechanism must be approved. | Legal counsel / owner |
| Cookie disclosure | Sanctum tokens are stored in browser localStorage in the current web client; Redis sessions are configured server-side. | Determine whether a cookie notice/consent mechanism is required for the final deployment and client auth design. | Legal counsel / security owner |
| Buyer responsibilities | Bidding, orders, checkout, disputes and notifications exist. | Final rules on bid obligations, non-payment, chargebacks and account consequences require approval. | Owner |
| Seller responsibilities | Seller onboarding, listings, auctions, manual shipping and payout-account onboarding exist. | Seller eligibility, prohibited items, fulfilment obligations, tax responsibilities and verification requirements require approval. | Owner / legal counsel |
| Refund and cancellation policy | Refund records, ledger entries, disputes and webhook-driven payment state exist. | Final refund windows, cancellation rights, fee treatment and seller impact require approval. No amounts/rules may be invented. | Owner / finance / legal |
| Auction rules | Server-side increments, reserve handling, close jobs, feature-gated proxy bidding and anti-sniping exist. | Formal published auction rules and approval of increment/proxy/anti-snipe policy are still open. | Owner |
| Dispute handling | Disputes and messages exist; admin resolution endpoint exists. | Process, SLAs, evidence requirements, escalation and final decision authority require approval. | Owner / support lead |
| Prohibited items | No specific policy engine found. | Category rules, enforcement workflow and appeal process require approval. | Owner / trust & safety |
| Seller identity verification | `seller_profiles.verification_status` exists; Phase 4 adds a private document review workflow only after implementation. | Which documents, provider checks, retention, appeal, refusal and expiry rules are legally required must be determined. Do not claim KYC compliance from upload screens alone. | Legal counsel / trust & safety |
| Data retention and deletion | Audit logs, payments, notifications and preferences exist. | Retention schedule, deletion/anonymization procedure and legal hold process require approval. Financial records may have statutory retention obligations. | Legal counsel / owner |
| Account closure | `closed`/`suspended` statuses and token revocation exist. | Closure effects on open auctions, pending orders, balances, payouts and data deletion require an approved procedure. | Owner / legal |
| User data access requests | User-scoped APIs exist for profile/orders/bids/notifications. | A documented export/access request process and identity verification procedure are required. | Privacy owner |
| Security incident handling | Audit logs, request IDs, generic production errors and security headers exist. Monitoring destination and on-call ownership are still open. | Incident classification, notification duties, evidence preservation and escalation contacts require approval. | Security owner / legal counsel |
| Accessibility | WCAG 2.2 AA review remains outstanding. | Canadian provincial accessibility obligations may apply; obtain legal/accessibility review. | Legal counsel / accessibility owner |

---

## 3. Canadian requirements for counsel review

The following are **review topics**, not conclusions. Counsel must determine which apply to the final business model, provinces served, transaction volume and data flows.

### Federal

- **Personal Information Protection and Electronic Documents Act (PIPEDA)** — collection, use, disclosure, consent, safeguards, breach reporting and individual access rights.
- **Competition Act** — deceptive marketing, price representation, auction practices and ordinary selling price claims.
- **Consumer protection / electronic transactions framework** — validity of electronic acceptance and recordkeeping where applicable.
- **Income Tax Act / Excise Tax Act** — GST/HST treatment of marketplace supplies, seller reporting and platform obligations.
- **Anti-money-laundering / proceeds-of-crime considerations** — only if the final business model triggers them; do not assume applicability.

### Provincial and territorial

- **Quebec Law 25** — privacy impact assessment, consent, transfer assessments, breach notification and privacy officer obligations may apply.
- **British Columbia PIPA**, **Alberta PIPA**, and comparable provincial private-sector privacy statutes where the business serves those provinces.
- **Provincial consumer protection legislation** — disclosure, cancellation, refund and unfair-practice rules vary by province.
- **Provincial accessibility legislation** — for example Ontario AODA or applicable federal/public-sector standards if in scope.
- **Provincial tax rules** — PST/QST and marketplace facilitator obligations vary.

No policy text, registration, tax treatment or legal conclusion is asserted here.

---

## 4. Technical evidence currently available

| Control | Evidence | Limitation |
|---|---|---|
| User-scoped data access | API ownership policies and notification tests. | Not a legal data-access/export process. |
| Audit history | `AuditLog` records actor/action/target/reason/IP/request ID. | Redaction and retention policy still need final review. |
| Payment records | Payment transactions, refunds, ledger and reconciliation command. | Provider credentials and final financial/legal rules are pending. |
| Seller verification data model | Status fields; Phase 4 technical document workflow is implementation-dependent. | Not proof of KYC/legal compliance. |
| Generic errors and security headers | Verified in backend source. | Not proof of privacy compliance. |
| Controlled beta capability | Feature flags, role middleware, explicit demo seeder guard. | No invited cohort or legal notices are authorized yet. |

---

## 5. Required approvals before beta or production

1. Final privacy policy and terms of service approved by counsel and the owner.
2. Cookie/local-storage disclosure decision approved.
3. Buyer non-payment, refund, cancellation and dispute policies approved.
4. Seller eligibility, verification, prohibited items and enforcement/appeal policy approved.
5. Data retention, deletion and legal-hold schedule approved.
6. Tax treatment and marketplace facilitator/seller reporting obligations determined.
7. Security incident notification and breach-response plan approved.
8. Accessibility standard and review scope approved.
9. Final production domain and contact/privacy addresses supplied by the owner.
10. Confirmation that no real customer payment data will be used in testing or beta unless explicitly authorized and legally covered.

---

## 6. Verification method

Evidence required before marking this area PASS:

- Signed or recorded legal counsel review of the final policies and applicable jurisdictions.
- Owner approval record for each policy area above.
- Published privacy policy, terms, cookie disclosure and auction rules on the final approved domain.
- Evidence that acceptance flows and retention/deletion procedures match the approved policy.
- Incident-response drill record with legal notification steps.

**Current status:** BLOCKED / OWNER APPROVAL REQUIRED. No legal compliance claim is made.
