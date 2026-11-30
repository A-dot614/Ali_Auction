# Phase 4 Release Readiness Matrix — AliAuction.ca

**Status:** NOT AUTHORIZED FOR BETA OR PRODUCTION.  
**Evidence:** [`PHASE_4_TEST_REPORT.md`](PHASE_4_TEST_REPORT.md), [`PHASE_4_AUDIT.md`](PHASE_4_AUDIT.md) and the Phase 4 reports linked below.

A passing automated suite is necessary evidence only. It is not a production-readiness claim, legal approval, provider validation, penetration test or deployment authorization.

---

## 1. Readiness matrix

| Area | Status | Implemented evidence | Remaining gate |
|---|---|---|---|
| Phase 4 audit | PASS | Baseline commands, working controls and issue register recorded in `PHASE_4_AUDIT.md`. | None for the audit itself. |
| Authentication / sessions | PARTIAL | Reset-status fix, change-password, token revocation, named limiters, audit redaction and disabled-by-default MFA. | MFA enforcement scope, breached-password decision, cookie/CSRF architecture. |
| Authorization / sensitive data | PARTIAL | Checkout/refund policies, safe failed-job output, paid-only GMV, self-status guard, role middleware semantics, moderator permission alignment. | Bidder identity visibility policy; formal pen test. |
| Payments | PARTIAL / BLOCKED | 163-test backend suite verifies payment identity storage, webhook mapping/signatures, row-locked refunds and audited retry. No fake success. | Sandbox provider credentials, Connect model, provider-aware reconciliation, live-mode approval. |
| Seller trust / KYC | PARTIAL / OWNER APPROVAL | 163-test backend suite verifies private document submission, authorization, download and review workflow. | Legal KYC policy, provider/retention/appeal rules, verified-badge policy; no enforcement without approval. |
| Notifications | PARTIAL | Redaction, safe verification link handling, preference endpoints and queue safety improvements. | Real mail provider, delivery/bounce testing, duplicate-notification matrix. |
| Backup / recovery | PARTIAL / BLOCKED | Hardened backup/restore scripts with checksums, retention, optional encryption and guards. | RPO/RTO, off-host target, key custody, staging restore drill. |
| Infrastructure | PARTIAL / BLOCKED | Loopback dev ports, prod hardening, healthchecks, bounded queue worker, env placeholders, CI checks, Dependabot. | Domain/TLS/hosting, exact proxy CIDRs, Redis password mechanism, deployment authorization. |
| Monitoring | BLOCKED | Alerts example and structured-log configuration. | No tested destination or on-call ownership. |
| Performance | PARTIAL | Bundle splitting measured; client re-render/image/abort improvements. | No approved API/DB targets; no representative latency benchmark. |
| Load / concurrency | BLOCKED | Functional integrity tests only. | No approved targets, tool or isolated load test executed. |
| Flutter / mobile | PARTIAL / BLOCKED | Secure API config, verification/MFA UI, 401 handling, seller guard, accessibility and performance fixes; tests pass. | Approved API URL, release signing, device review, artifact approval. |
| Legal / privacy | BLOCKED | Review checklist prepared. | Qualified Canadian legal review and owner policy approvals. |
| Controlled beta | PLAN ONLY | Internal/invited phase plan and rollback criteria documented. | No participants invited; gates not satisfied. |
| Release management | BLOCKED | Checklist and rollback procedure prepared. | Workspace is not a Git repo; no commits/tags/pushes/artifacts authorized. |

---

## 2. Go/no-go decision

### Internal dogfood beta

**NO-GO** until all of the following are true:

- final Phase 4 verification evidence is recorded and reviewed;
- trusted proxy CIDRs are supplied and effective values verified;
- backup checksum and staging restore drill pass;
- one monitoring alert is delivered to a configured destination;
- legal/privacy policies and synthetic-data rules are approved;
- payment/KYC business rules remain off or are explicitly approved;
- owner names an internal cohort and support escalation contact.

### Invited buyer/seller beta

**NO-GO.** In addition to the internal gates:

- mail provider tested with approved templates and controlled recipients;
- sandbox payment configuration and webhook delivery validated without real funds;
- mobile API URL/build configuration approved if mobile is included;
- accessibility and load reviews completed or explicitly risk-accepted in writing;
- seller verification policy/provider and data retention rules approved if identity documents are used.

### Production launch

**NO-GO.** In addition to all beta gates:

- production DNS, TLS, hosting and proxy CIDRs configured;
- formal penetration test completed and findings resolved/risk-accepted;
- RPO/RTO/off-host backups and tested restore drill approved;
- fees, payouts, auction rules, KYC and payment policies formally approved;
- release identity, changelog and rollback artifact approved;
- Android/iOS signing and store approval if mobile is in scope;
- explicit owner authorization recorded.

---

## 3. Business gates that remain off

- Proxy bidding
- Anti-sniping
- Buyer premium / platform commission
- Payout release
- Stripe live mode
- Mandatory MFA
- Listing/payout KYC enforcement
- Carrier API integrations
- External deployment and beta invitations

---

## 4. Authorization required

The owner must explicitly authorize: Git initialization/release tagging, domain/DNS/TLS, hosting deployment, monitoring provider, mail provider, payment sandbox/live configuration, KYC provider/policy, legal policies, RPO/RTO/off-host storage, beta cohorts/invitations, load test, pen test, mobile signing/distribution and any production data operation.

**Current decision: no launch authorization is granted by this document.**
