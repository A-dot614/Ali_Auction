# Phase 5 Owner Input Checklist — AliAuction.ca

**Status:** REQUESTED / NOT PROVIDED.  
**Purpose:** Collect the exact decisions and configuration references needed to close Phase 5 gates.  
**Security rule:** Do **not** paste secrets, API keys, passwords, webhook secrets, certificates or private keys into this checklist, source code, docs, chat logs or tickets. Supply values through an owner-controlled secret store and record only the secret name, owner, rotation policy and environment reference.

Every item below maps to an ID in `PHASE_5_OWNER_DECISIONS.md`. An item is not received until the named owner records an explicit choice and, where applicable, the named operator confirms the value is available in the target environment.

---

## 1. Business rules

| Input ID | Required input | Decision ID(s) | Required format / acceptance criteria | Needed by | Status |
|---|---|---|---|---|---|
| IN-01 | Auction format approval | D-01 | Written approval or replacement rule. | Internal beta | NOT PROVIDED |
| IN-02 | Bid input semantics approval | D-02 | Confirm submitted amount is exact next bid, or replacement contract. | Internal beta | NOT PROVIDED |
| IN-03 | Bid increment schedule | D-03 | Written schedule: amount bands or fixed value, currency, effective date. | Invited beta | NOT PROVIDED |
| IN-04 | Proxy bidding decision | D-04 | `ENABLED` or `DISABLED`; if enabled, exact tie-break and maximum policy. | Invited beta | NOT PROVIDED |
| IN-05 | Anti-sniping decision | D-05 | `ENABLED` or `DISABLED`; if enabled, threshold, extension, max extensions, categories. | Invited beta | NOT PROVIDED |
| IN-06 | Reserve-price rule | D-06 | Approval of current behavior or replacement workflow. | Invited beta | NOT PROVIDED |
| IN-07 | Seller cancellation rule | D-07 | Written rule and who may cancel after first bid. | Invited beta | NOT PROVIDED |
| IN-08 | Non-payment workflow | D-08 | Time window, notification steps, cancel/relist behavior, support owner. | Invited beta | NOT PROVIDED |
| IN-09 | Payment capture timing | D-09 | Written capture policy; webhook-only must be explicitly confirmed. | Invited beta | NOT PROVIDED |
| IN-10 | Fee schedule | D-10, D-11, D-12 | Payer, rate, base, listing fees/subscriptions, effective date; must resolve business-plan arithmetic. | Invited beta | NOT PROVIDED |
| IN-11 | Payout model/timing | D-13 | Provider model, release conditions, timing, dispute hold rules. | Invited beta | NOT PROVIDED |
| IN-12 | Currency/tax/invoice decision | D-14 | Currency, tax treatment, invoice issuer, guidance reference. | Invited beta | NOT PROVIDED |
| IN-13 | Refund/dispute policy | D-15 | Eligibility window, approver, evidence, ledger treatment. | Invited beta | NOT PROVIDED |

---

## 2. Seller, account and identity rules

| Input ID | Required input | Decision ID(s) | Required format / acceptance criteria | Needed by | Status |
|---|---|---|---|---|---|
| IN-14 | KYC/verification decision | D-16 | No KYC, document review only, or provider; enforcement points. | Invited beta | NOT PROVIDED |
| IN-15 | Verification document retention | D-17 | Retention period, accessors, deletion trigger, provider/custodian. | Invited beta | NOT PROVIDED |
| IN-16 | MFA scope | D-18 | Optional/mandatory roles; rollout date; recovery-code policy. | Internal beta | NOT PROVIDED |
| IN-17 | Breached-password decision | D-19 | Enable/no-enable plus privacy/security approval. | Production | NOT PROVIDED |
| IN-18 | Bidder identity visibility | D-20 | What buyers/sellers/admins can see and when. | Invited beta | NOT PROVIDED |
| IN-19 | Email verification requirement | D-21 | Confirm whether email verification is required to bid. | Internal beta | NOT PROVIDED |
| IN-20 | Suspension/appeal process | D-22 | Appeal channel, window, approver, evidence standard. | Invited beta | NOT PROVIDED |
| IN-21 | Mobile beta scope | D-23 | Included platforms, allowed flows, explicit web-only seller functions. | Invited beta | NOT PROVIDED |

---

## 3. External provider and commercial configuration

| Input ID | Required input | Decision ID(s) | Required format / acceptance criteria | Needed by | Status |
|---|---|---|---|---|---|
| IN-22 | Payment provider and mode | D-24 | Provider, sandbox/live, account region, named finance owner. Live requires separate approval. | Invited beta | NOT PROVIDED |
| IN-23 | Payment secret references | D-24, D-25 | Secret-store names for API key, webhook secret, Connect client ID; no values in repo. | Invited beta | NOT PROVIDED |
| IN-24 | Webhook endpoint and signature model | D-25 | Isolated endpoint URL, signing secret reference, event list, replay policy. | Invited beta | NOT PROVIDED |
| IN-25 | Connect/payout configuration | D-13, D-24 | Connect model, onboarding/return URLs, payout schedule, release approver. | Invited beta | NOT PROVIDED |
| IN-26 | Shipping carrier decision | D-26 | Manual-only for beta or named provider/contract/credentials. | Invited beta | NOT PROVIDED |
| IN-27 | Real-time transport decision | D-27 | REST polling confirmed or WebSocket/SSE approval. | Internal beta | NOT PROVIDED |
| IN-28 | Object storage decision | D-28 | Storage provider/bucket reference, region, durability/backup ownership. | Staging | NOT PROVIDED |
| IN-29 | Mail provider, domain and sender | D-29 | Provider, approved domain, sender address/name, secret-store names, template owner. | Invited beta | NOT PROVIDED |
| IN-30 | Mail templates and bounce handling | D-29 | Approved copy for verification/reset/payment/outbid/winner messages; bounce/complaint owner. | Invited beta | NOT PROVIDED |
| IN-31 | Production app/API origins | D-30 | Canonical app origin, API origin, CORS origins, Sanctum domains, build-time mobile URL. | Staging | NOT PROVIDED |
| IN-32 | TLS/proxy ownership | D-30, D-31 | TLS provider/cert owner, exact proxy IPv4/IPv6 CIDRs, renewal owner. | Staging | NOT PROVIDED |
| IN-33 | Hosting/deployment model | D-32 | Target host/platform, named operator, deployment window, rollback owner. | Production | NOT PROVIDED |
| IN-34 | Mobile signing/distribution | D-33 | Package IDs, signing custody, internal testing channel, version scheme. | Invited beta | NOT PROVIDED |
| IN-35 | Legal/privacy policy approvals | D-34, D-35 | Counsel review reference; approved Terms, Privacy, Auction Rules, Refund, KYC notice, retention schedule. | Internal beta | NOT PROVIDED |

---

## 4. Infrastructure, operations and verification

| Input ID | Required input | Decision ID(s) | Required format / acceptance criteria | Needed by | Status |
|---|---|---|---|---|---|
| IN-36 | RPO/RTO | D-36 | Written recovery point and time objectives with approver. | Restore drill | NOT PROVIDED |
| IN-37 | Backup controls | D-37 | Retention, off-host target reference, encryption key reference/custodian, schedule owner. | Restore drill | NOT PROVIDED |
| IN-38 | Restore drill authorization | D-38 | Exact isolated target, date/window, operator, non-overwrite confirmation, stop/rollback criteria. | Restore drill | NOT PROVIDED |
| IN-39 | Monitoring destination and ownership | D-39 | Destination type, secret-store reference, on-call owner, severity routing, test recipient. | Internal beta | NOT PROVIDED |
| IN-40 | Alert thresholds | D-39, D-40 | Numeric thresholds for 5xx, p95, queue depth, disk, memory and backup freshness; approver. | Internal beta | NOT PROVIDED |
| IN-41 | Performance targets | D-40 | p95/p99 API latency, page load/bundle ceilings, DB query budget, measurement tool. | Invited beta | NOT PROVIDED |
| IN-42 | Load test authorization | D-41 | Synthetic dataset description, concurrency/ramp limits, stop conditions, isolated target, operator. | Invited beta | NOT PROVIDED |
| IN-43 | Accessibility review authorization | D-42 | WCAG target, device/browser/screen-reader matrix, reviewer, sign-off record. | Invited beta | NOT PROVIDED |
| IN-44 | Penetration test scope | D-43 | Qualified tester, scope, rules of engagement, remediation/risk-acceptance owner. | Production | NOT PROVIDED |
| IN-45 | Git/release authorization | D-44 | Permission to initialize/commit/tag/push, version, changelog, release operator, artifact identity. | Release | NOT PROVIDED |
| IN-46 | Beta cohort and support | D-45 | Named internal/invited participants, invitation approval, support contact, escalation path. | Internal beta | NOT PROVIDED |
| IN-47 | Production data prohibition acknowledgment | D-46 | Written confirmation that staging/drills use synthetic data only. | Staging | NOT PROVIDED |
| IN-48 | Session/CSRF architecture approval | D-47 | Confirm bearer-token architecture or alternative migration plan. | Production | NOT PROVIDED |

---

## 5. Required acknowledgments

The owner must also record these explicit acknowledgments. They are not satisfied by test passes.

| Input ID | Acknowledgment | Status |
|---|---|---|
| IN-A1 | Passing automated tests do not authorize beta, production, payment activation, email delivery or deployment. | NOT ACKNOWLEDGED |
| IN-A2 | No real payment, refund, payout, external email or production data operation is authorized by this checklist. | NOT ACKNOWLEDGED |
| IN-A3 | Legal/privacy review is a separate owner obligation; Phase 5 documents are not legal advice. | NOT ACKNOWLEDGED |
| IN-A4 | Gated business features remain disabled until explicitly approved. | NOT ACKNOWLEDGED |
| IN-A5 | Restore drill, monitoring delivery, mail delivery and provider sandbox validation are still unproven. | NOT ACKNOWLEDGED |

---

## 6. Minimum set to reopen each launch decision

| Launch level | Minimum owner inputs before the decision can move from NO-GO |
|---|---|
| INTERNAL BETA | IN-01, IN-02, IN-03, IN-16, IN-19, IN-27, IN-31, IN-32, IN-35, IN-36, IN-39, IN-40, IN-45, IN-46, IN-47 and acknowledgments IN-A1–IN-A5. |
| INVITED BETA | All internal-beta inputs plus IN-04–IN-15, IN-20–IN-26, IN-29, IN-30, IN-33, IN-34, IN-41–IN-43. |
| PRODUCTION | All invited-beta inputs plus IN-17, IN-28, IN-35 (final production policies), IN-44, IN-48 and a completed, reviewed restore drill and monitoring delivery test. |

**Current result: 0 of 48 configuration inputs and 0 of 5 acknowledgments received. All launch levels remain NO-GO.**
