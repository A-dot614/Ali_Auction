# Phase 7 Stage 1 — Decision Guide

**Status:** INTERACTIVE OWNER DECISION GUIDE / FIRST QUESTION ONLY.  
**Created:** 2026-11-22T08:11:03Z.  
**Source IDs:** D-01…D-47, IN-01…IN-48 and IN-A1…IN-A5 are preserved from the Phase 6 records.  
**Recommendations:** All recommendations quoted from Phase 6 are non-binding technical or operational advice.  
**Plain-text launch status:** INTERNAL BETA NO-GO · INVITED BETA NO-GO · PRODUCTION NO-GO.

---

## 1. Priority overlay and preservation rule

The Phase 6 register already has subject groups A–G and an original `Blocks` field naming launch levels. Those are preserved unchanged. The Phase 7 A/B/C classification below is a **review-priority overlay** for owner capture order; it does not delete, rename, merge, downgrade or reclassify any decision ID in the authoritative register.

| Phase 7 priority | Definition from Stage 1 instruction |
|---|---|
| A | Decisions affecting internal beta safety: auction rules and bid behavior, proxy/tie-breaking, anti-sniping, increments, financial correctness, seller verification/suspension, refund/cancellation/non-payment, account security/MFA, privacy/access and operational support ownership. |
| B | Decisions affecting invited beta: payment provider/Stripe Connect, email sender, seller onboarding/communication, cohort rules, accessibility and performance/load targets. |
| C | Decisions affecting production: hosting/DNS/TLS, backup/recovery objectives, monitoring/incident response, legal/privacy approval, mobile signing/distribution and release/operational ownership. |

Where a Phase 7 priority and the original Phase 6 `Blocks` field differ, the difference is called out explicitly in the table. The original blocker always remains authoritative for launch gating.

---

## 2. All 47 decisions classified

| ID | Title | Original Phase 6 Blocks | Phase 7 priority | Reason | Difference note |
|---|---|---|---:|---|---|
| D-01 | Auction format | Internal beta, invited beta, production | A | Internal-beta auction, financial, security, privacy or support safety | Consistent with original launch timing. |
| D-02 | Bid input semantics | Internal beta, invited beta, production | A | Internal-beta auction, financial, security, privacy or support safety | Consistent with original launch timing. |
| D-03 | Bid increments | Internal beta, invited beta, production | A | Internal-beta auction, financial, security, privacy or support safety | Consistent with original launch timing. |
| D-04 | Proxy bidding tie-break | Invited beta, production | A | Internal-beta auction, financial, security, privacy or support safety | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-05 | Anti-sniping numbers | Invited beta, production | A | Internal-beta auction, financial, security, privacy or support safety | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-06 | Reserve price | Invited beta, production | A | Internal-beta auction, financial, security, privacy or support safety | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-07 | Seller cancellation after first bid | Invited beta, production | A | Internal-beta auction, financial, security, privacy or support safety | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-08 | Winner non-payment | Invited beta, production | A | Internal-beta auction, financial, security, privacy or support safety | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-09 | Payment timing and capture | Invited beta, production | A | Invited-beta financial and payment rules | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-13 | Payout release model | Invited beta, production | A | Invited-beta financial and payment rules | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-14 | Currency, tax and invoicing | Invited beta, production | A | Invited-beta financial and payment rules | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-15 | Refund and dispute policy | Invited beta, production | A | Invited-beta financial and payment rules | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-16 | Seller KYC and verification | Internal beta, invited beta, production | A | Seller verification and trust | Consistent with original launch timing. |
| D-17 | Verification document retention | Invited beta, production | A | Seller verification and trust | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-20 | Bidder identity visibility | Invited beta, production | A | Seller verification and trust | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-22 | Account suspension and appeal | Invited beta, production | A | Seller verification and trust | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-23 | Mobile seller feature parity | Invited beta, production | B | Mobile/invited-beta scope | Consistent with original launch timing. |
| D-18 | MFA enrollment and enforcement | Internal beta, invited beta, production | A | Account security and session architecture | Consistent with original launch timing. |
| D-19 | Breached-password check | Production only | A | Account security and session architecture | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-21 | Email verification to bid | Internal beta, invited beta, production | A | Account security and session architecture | Consistent with original launch timing. |
| D-47 | Session, cookie and CSRF architecture | Production only | A | Account security and session architecture | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-10 | Commission payer and rate | Invited beta, production | A | Commercial pricing and subscriptions | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-11 | Fee base | Invited beta, production | A | Commercial pricing and subscriptions | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-12 | Listing fees and subscriptions | Invited beta, production | A | Commercial pricing and subscriptions | Safety review elevated for Phase 7; original launch blocker unchanged. |
| D-34 | Legal and privacy approvals | Internal beta, invited beta, production | A | Legal, privacy and data policy | Consistent with original launch timing. |
| D-35 | Privacy and data retention | Internal beta, invited beta, production | A | Legal, privacy and data policy | Consistent with original launch timing. |
| D-46 | Production data policy | Internal beta, invited beta, production | A | Legal, privacy and data policy | Consistent with original launch timing. |
| D-24 | Payment provider and mode | Invited beta, production | B | Payment provider and webhook readiness | Consistent with original launch timing. |
| D-25 | Webhook endpoint and secrets | Invited beta, production | B | Payment provider and webhook readiness | Consistent with original launch timing. |
| D-26 | Shipping carriers | Invited beta, production | B | Shipping/operations readiness | Consistent with original launch timing. |
| D-27 | Real-time transport | Internal beta, invited beta, production | A | Internal-beta operational control | Consistent with original launch timing. |
| D-28 | Object storage | Production only | C | Hosting, origins, TLS or storage | Consistent with original launch timing. |
| D-29 | Mail provider, sender and templates | Invited beta, production | B | Email delivery readiness | Consistent with original launch timing. |
| D-30 | Production domain, API URL and TLS | Internal beta, invited beta, production | C | Hosting, origins, TLS or storage | Phase 7 domain priority differs; original internal-beta blocker unchanged. |
| D-31 | Trusted proxy CIDRs | Internal beta, invited beta, production | C | Hosting, origins, TLS or storage | Phase 7 domain priority differs; original internal-beta blocker unchanged. |
| D-32 | Hosting and deployment model | Production only | C | Hosting, origins, TLS or storage | Consistent with original launch timing. |
| D-33 | Mobile package, signing and store | Invited beta, production | B | Mobile/invited-beta scope | Consistent with original launch timing. |
| D-36 | RPO and RTO | Internal beta, invited beta, production | C | Backup and recovery objectives | Phase 7 domain priority differs; original internal-beta blocker unchanged. |
| D-37 | Backup retention, encryption and off-host target | Internal beta, invited beta, production | C | Backup and recovery objectives | Phase 7 domain priority differs; original internal-beta blocker unchanged. |
| D-38 | Restore drill target and approval | Internal beta, invited beta, production | C | Backup and recovery objectives | Phase 7 domain priority differs; original internal-beta blocker unchanged. |
| D-39 | Monitoring provider, destination and on-call | Internal beta, invited beta, production | C | Monitoring and incident response | Phase 7 domain priority differs; original internal-beta blocker unchanged. |
| D-40 | Performance targets | Internal beta, invited beta, production | B | Performance targets for invited beta | Phase 7 domain priority differs; original internal-beta blocker unchanged. |
| D-41 | Load and concurrency authorization | Invited beta, production | B | Load/concurrency authorization for invited beta | Consistent with original launch timing. |
| D-42 | Accessibility standard and review | Invited beta, production | B | Accessibility acceptance for invited beta | Consistent with original launch timing. |
| D-43 | Penetration test | Production only | C | Qualified penetration test | Consistent with original launch timing. |
| D-44 | Git and release authorization | Internal beta, invited beta, production | C | Git and release identity | Phase 7 domain priority differs; original internal-beta blocker unchanged. |
| D-45 | Beta cohorts and invitations | Internal beta, invited beta, production | A | Internal-beta operational control | Consistent with original launch timing. |

Summary: Priority A = 28, Priority B = 9, Priority C = 10, total = 47.

---

## 3. First five decisions to request from the owner

| Order | ID | Title | Reason |
|---:|---|---|---|
| 1 | D-01 | Auction format | Defines bid semantics, winner calculation and the published auction rules. |
| 2 | D-02 | Bid input semantics | Defines what a bidder authorizes when submitting an amount; affects API, UI and disclosure. |
| 3 | D-03 | Bid increments | The current CAD $1.00 value is a placeholder that governs every bid and financial outcome. |
| 4 | D-18 | MFA enrollment and enforcement | Determines protection and recovery expectations for privileged internal-beta operators. |
| 5 | D-34 | Legal and privacy approvals | An original internal-beta blocker that requires qualified Canadian counsel; an owner option alone cannot prove compliance. |

Interactive capture started with D-01. The owner may defer any decision. If a decision depends on legal, financial, payment-provider, security or accessibility expertise, that dependency is stated; an owner choice does not supply the missing professional evidence.

| ID | Selection recorded | Time (UTC) | Stage 1 status | Approval | Note |
|---|---|---|---|---|---|
| D-01 | Option A — Approve English ascending for MVP | 2026-11-22T08:16:06Z | OWNER_SELECTED | PENDING | Explicit approval requested and not given at 08:25:50Z. |
| D-02 | Option A — Keep exact-next-bid | 2026-11-22T08:41:43Z | APPROVED | 2026-11-22 UTC | Explicit approval 08:44:18Z; owner/reference and rationale NOT PROVIDED. IN-02 remains not received for audit completeness. |
| D-03 | Option A — Approve fixed CAD $1.00 | 2026-11-22T08:48:13Z | APPROVED | 2026-11-22 UTC | Explicit approval 08:50:07Z; owner/reference and rationale NOT PROVIDED. IN-03 remains not received for audit completeness. |
| D-18 | Option A — Keep optional/disabled | 2026-11-22T08:53:09Z | APPROVED | 2026-11-22 UTC | Explicit approval 08:56:41Z; owner/reference and rationale NOT PROVIDED. IN-16 remains not received; security review dependency remains. |
| D-34 | Option A — Commissioned Canadian counsel review | 2026-11-22T09:00:49Z | APPROVED | 2026-11-22 UTC | Explicit approval 09:03:52Z is path approval only; legal compliance not proven. Owner/reference and rationale NOT PROVIDED. IN-35 and IN-A3 remain outstanding. |

---

## 4. First decision presented now — D-01 Auction format

**Plain-English issue:** Which kind of auction will AliAuction use for the MVP? The code currently supports only English ascending auctions, where each bidder openly offers a higher amount.

**Why it matters:** The format decides how bids are submitted, how a winner is calculated and what the published auction rules must say. It affects the API, web UI, tests and legal wording.

**Available options from the existing owner decision pack:**

- **Option A — Approve English ascending for MVP.** Matches the implemented behavior, tests, UI copy and documented assumptions. Consequence: Dutch, sealed-bid and multi-unit formats remain unavailable.
- **Option B — Approve an additional format.** Gives business flexibility. Consequence: requires new domain model, API contract, UI, tests, legal wording and migration scope; this is outside the approved Phase 3 baseline.

**Non-binding recommendation:** Approve English ascending for MVP. This is only a recommendation, not an approval and not evidence that the format is legally adequate.

**External/qualified review needed:** Legal review of published auction rules. The owner may record a selection now, but legal adequacy still needs qualified evidence.

**What happens after a selection:** Status becomes `OWNER_SELECTED` only. A separate explicit approval is required before status becomes `APPROVED`, and no implementation change follows automatically.

**Current record:** Owner selected Option A — Approve English ascending for MVP at `2026-11-22T08:16:06Z`; explicit approval was requested at `2026-11-22T08:25:50Z` and not given. Stage 1 status remains `OWNER_SELECTED`; approval PENDING; owner/reference NOT PROVIDED; approval date NOT PROVIDED; rationale NOT PROVIDED. The owner selection is not approval.

---

## 5. Interactive recording process for every decision

1. Show original ID and title.
2. Explain the issue and why it matters in plain English.
3. Present only options already in the owner decision pack, plus deferral or custom wording.
4. Explain practical consequences, including unchanged gated features.
5. Show the non-binding recommendation separately.
6. Ask for one selection or custom decision.
7. Ask separately for explicit approval before recording `APPROVED`.
8. Record owner/reference, real approval date, rationale only if supplied, dependencies and affected documents.
9. If uncertain, record `DEFERRED` and state what depends on the decision.
10. If external expertise or a provider is required, record that requirement; do not invent evidence.

A selection is never converted to approval without a second explicit owner statement.

---

## 6. Owner input classification — IN-01…IN-48

Classification is by the earliest launch gate affected. Original `Needed by` values are preserved verbatim. There are no optional inputs; Phase 6 explicitly set OPTIONAL to zero.

| Input ID | Required input | Decision ID(s) | Original Needed by | Phase 7 gate classification | Basis | Status |
|---|---|---|---|---|---|---|
| IN-01 | Auction format approval | D-01 | Internal beta | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-02 | Bid input semantics approval | D-02 | Internal beta | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-03 | Bid increment schedule | D-03 | Invited beta | Internal beta requirement | Phase 6 internal-beta minimum set includes this despite original Needed by = Invited beta; not downgraded. | NOT PROVIDED |
| IN-04 | Proxy bidding decision | D-04 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-05 | Anti-sniping decision | D-05 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-06 | Reserve-price rule | D-06 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-07 | Seller cancellation rule | D-07 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-08 | Non-payment workflow | D-08 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-09 | Payment capture timing | D-09 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-10 | Fee schedule | D-10, D-11, D-12 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-11 | Payout model/timing | D-13 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-12 | Currency/tax/invoice decision | D-14 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-13 | Refund/dispute policy | D-15 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-14 | KYC/verification decision | D-16 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-15 | Verification document retention | D-17 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-16 | MFA scope | D-18 | Internal beta | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-17 | Breached-password decision | D-19 | Production | Production requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-18 | Bidder identity visibility | D-20 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-19 | Email verification requirement | D-21 | Internal beta | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-20 | Suspension/appeal process | D-22 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-21 | Mobile beta scope | D-23 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-22 | Payment provider and mode | D-24 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-23 | Payment secret references | D-24, D-25 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-24 | Webhook endpoint and signature model | D-25 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-25 | Connect/payout configuration | D-13, D-24 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-26 | Shipping carrier decision | D-26 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-27 | Real-time transport decision | D-27 | Internal beta | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-28 | Object storage decision | D-28 | Staging | Internal beta requirement | Staging preparation is classified under the earliest internal-beta readiness path. | NOT PROVIDED |
| IN-29 | Mail provider, domain and sender | D-29 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-30 | Mail templates and bounce handling | D-29 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-31 | Production app/API origins | D-30 | Staging | Internal beta requirement | Staging preparation is classified under the earliest internal-beta readiness path. | NOT PROVIDED |
| IN-32 | TLS/proxy ownership | D-30, D-31 | Staging | Internal beta requirement | Staging preparation is classified under the earliest internal-beta readiness path. | NOT PROVIDED |
| IN-33 | Hosting/deployment model | D-32 | Production | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-34 | Mobile signing/distribution | D-33 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-35 | Legal/privacy policy approvals | D-34, D-35 | Internal beta | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-36 | RPO/RTO | D-36 | Restore drill | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-37 | Backup controls | D-37 | Restore drill | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-38 | Restore drill authorization | D-38 | Restore drill | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-39 | Monitoring destination and ownership | D-39 | Internal beta | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-40 | Alert thresholds | D-39, D-40 | Internal beta | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-41 | Performance targets | D-40 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-42 | Load test authorization | D-41 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-43 | Accessibility review authorization | D-42 | Invited beta | Invited beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-44 | Penetration test scope | D-43 | Production | Production requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-45 | Git/release authorization | D-44 | Release | Internal beta requirement | Release authorization is classified under the earliest internal-beta readiness path. | NOT PROVIDED |
| IN-46 | Beta cohort and support | D-45 | Internal beta | Internal beta requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |
| IN-47 | Production data prohibition acknowledgment | D-46 | Staging | Internal beta requirement | Staging data-policy acknowledgment is classified under the earliest internal-beta readiness path. | NOT PROVIDED |
| IN-48 | Session/CSRF architecture approval | D-47 | Production | Production requirement | Earliest applicable launch gate; original Needed by value preserved above. | NOT PROVIDED |

---

## 7. Acknowledgments — IN-A1…IN-A5

| Input ID | Acknowledgment | Phase 7 gate classification | Status |
|---|---|---|---|
| IN-A1 | Passing automated tests do not authorize beta, production, payment activation, email delivery or deployment. | Internal beta requirement | NOT ACKNOWLEDGED |
| IN-A2 | No real payment, refund, payout, external email or production data operation is authorized by this checklist. | Internal beta requirement | NOT ACKNOWLEDGED |
| IN-A3 | Legal/privacy review is a separate owner obligation; Phase 5 documents are not legal advice. | Internal beta requirement | NOT ACKNOWLEDGED |
| IN-A4 | Gated business features remain disabled until explicitly approved. | Internal beta requirement | NOT ACKNOWLEDGED |
| IN-A5 | Restore drill, monitoring delivery, mail delivery and provider sandbox validation are still unproven. | Internal beta requirement | NOT ACKNOWLEDGED |

---

## 8. Secret and safety boundary

Never record passwords, private keys, API tokens, webhook secrets, signing secrets, MFA secrets, personal data or production data in these records. Document only the secret-store reference, non-secret endpoint reference, owner and rotation policy. No external provider is contacted by this guide.

**Launch status remains: INTERNAL BETA NO-GO · INVITED BETA NO-GO · PRODUCTION NO-GO.**
