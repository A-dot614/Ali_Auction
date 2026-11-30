# Phase 7 Stage 4 — Complete Missing Owner Inputs Guide — AliAuction.ca

**Generated:** 2026-11-23T09:17:00Z  
**Status:** Documentation analysis only. No owner input was recorded, no decision was changed, no acknowledgment was affected, and no launch status changed.  
**Launch status:** `INTERNAL BETA NO-GO` · `INVITED BETA NO-GO` · `PRODUCTION NO-GO`

This guide identifies every owner input still marked `NOT PROVIDED`, explains the actual information missing, and states exactly what must be supplied before each input can be recorded under the Stage 4 one-at-a-time protocol. It does not supply answers, invent evidence, or authorize implementation.

---

## 1. Authoritative documents checked and path resolution

All requested documents were resolved in the workspace `/home/bilal/development/ALI_Auction`. Files named without a `docs/` prefix in the request were found under `docs/`; no substitute document was used.

| Requested document | Resolved path | Found |
|---|---|---|
| `PHASE_6_OWNER_INPUT_TRACKER.md` | `docs/PHASE_6_OWNER_INPUT_TRACKER.md` | Yes |
| `PHASE_7_STAGE_4_INPUT_PRIORITY_PLAN.md` | `docs/PHASE_7_STAGE_4_INPUT_PRIORITY_PLAN.md` | Yes |
| `docs/PHASE_7_STAGE_4_INPUT_INVENTORY.md` | `docs/PHASE_7_STAGE_4_INPUT_INVENTORY.md` | Yes |
| `docs/PHASE_7_STAGE_4_PROGRESS.md` | `docs/PHASE_7_STAGE_4_PROGRESS.md` | Yes |
| `docs/PHASE_7_STAGE_4_ACKNOWLEDGMENT_GUIDE.md` | `docs/PHASE_7_STAGE_4_ACKNOWLEDGMENT_GUIDE.md` | Yes |
| `docs/PHASE_7_STAGE_4_OWNER_WORKFLOW.md` | `docs/PHASE_7_STAGE_4_OWNER_WORKFLOW.md` | Yes |
| `docs/PHASE_7_STAGE_4_TEST_REPORT.md` | `docs/PHASE_7_STAGE_4_TEST_REPORT.md` | Yes |
| `PHASE_6_DECISION_REGISTER.md` | `docs/PHASE_6_DECISION_REGISTER.md` | Yes |
| `PHASE_6_OWNER_DECISION_PACK.md` | `docs/PHASE_6_OWNER_DECISION_PACK.md` | Yes |
| `IMPLEMENTATION_PROGRESS.md` | `docs/IMPLEMENTATION_PROGRESS.md` | Yes |
| `OPEN_ISSUES.md` | `docs/OPEN_ISSUES.md` | Yes |

Additional original-source documents inspected for IN-10:

| Document | Resolved path | Finding |
|---|---|---|
| Auction engine and business rules | `docs/07-auction-engine-and-business-rules.md` | Contains the exact quoted 8% buyer's premium/transaction commission wording. |
| Product requirements | `docs/01-product-requirements-document.md` | States the financial model has internal figures requiring reconciliation. |
| Assumptions, decisions and open questions | `docs/16-assumptions-decisions-and-open-questions.md` | Records the documented projection inconsistencies. |

No original business-plan PDF or spreadsheet is present in the workspace. The authoritative record is therefore the quoted text in the documents above. This is itself one of the IN-10 outstanding dependencies.

---

## 2. Verified status summary

| Measure | Verified value | Source agreement |
|---|---:|---|
| Input IDs in authoritative tracker | 48 | Tracker, inventory, progress, test report |
| Inputs `PROVIDED` | 20 | Tracker header and current result; inventory totals; progress current result; test report consistency counts |
| Inputs `NOT PROVIDED` | 28 | Same sources |
| Acknowledgment IDs | 5 | Tracker, acknowledgment guide, inventory |
| Acknowledgments `NOT ACKNOWLEDGED` | 5 | Same sources |
| Decision IDs | 47 | Decision register, decision pack, progress, test report |
| Decisions `APPROVED` | 47 | Same sources |
| Decisions pending / rejected / deferred | 0 / 0 / 0 | Progress, test report, inventory invariants |
| Original priorities P0 / P1 / P2 / OPTIONAL | 22 / 27 / 4 / 0 | Tracker, priority plan, inventory |
| Decision overlay A / B / C | 28 / 9 / 10 | Priority plan, inventory, test report |

**Provided inputs (20):** IN-01, IN-02, IN-03, IN-04, IN-05, IN-06, IN-07, IN-08, IN-09, IN-14, IN-16, IN-19, IN-21, IN-26, IN-27, IN-36, IN-37, IN-40, IN-41, IN-48.

**Missing inputs (28):** IN-10, IN-11, IN-12, IN-13, IN-15, IN-17, IN-18, IN-20, IN-22, IN-23, IN-24, IN-25, IN-28, IN-29, IN-30, IN-31, IN-32, IN-33, IN-34, IN-35, IN-38, IN-39, IN-42, IN-43, IN-44, IN-45, IN-46, IN-47.

The reported baseline of 20 provided, 28 missing, 0 of 5 acknowledged, and 47 of 47 decisions approved is confirmed by the files.

A decision approval never completes its linked input or acknowledgment. All 20 completed inputs were completed by separate owner submissions with owner/reference, received date, exact wording, UTC capture timestamp and explicit confirmation.

---

## 3. Actionable group summary

The Stage 4 answerability classes are not mutually exclusive. An input may require professional review, provider information and a controlled test at the same time. The counts below are therefore **counts of inputs requiring that evidence source**, not a partition. Provided inputs are excluded.

| Group | Meaning | Missing inputs | Count |
|---|---|---|---:|
| A | Owner can answer directly | None | 0 |
| B | Owner can answer after reviewing information | None | 0 |
| C | Professional review required | IN-12, IN-15, IN-17, IN-18, IN-20, IN-35, IN-43, IN-44 | 8 |
| D | External provider information required | IN-22, IN-23, IN-24, IN-25, IN-28, IN-29, IN-30, IN-31, IN-32, IN-33, IN-34, IN-44 | 12 |
| E | Controlled testing or authorization required | IN-11, IN-13, IN-24, IN-29, IN-30, IN-38, IN-39, IN-42, IN-43, IN-44, IN-45, IN-47 | 12 |
| F | Formal owner acknowledgments | IN-A1, IN-A2, IN-A3, IN-A4, IN-A5 | 5 |
| Held overlay | Not yet safely answerable | IN-10, IN-11, IN-15, IN-22, IN-25, IN-28, IN-33, IN-38, IN-42, IN-44, IN-45, IN-46 | 12 |

**Important:** Group A and Group B contain zero missing inputs because every input in the authoritative `Owner can answer directly` and `Owner must provide a numeric or written policy` evidence classes is already `PROVIDED`. This is verified in `PHASE_7_STAGE_4_INPUT_PRIORITY_PLAN.md` §6.

---

## 4. Complete missing-input register

The table below covers all 28 `NOT PROVIDED` inputs. "Can owner answer now?" refers to completing the input for recording, not merely expressing a preference.

| Input ID | Title | Priority | Related decisions and approved options | Missing information | What the owner must provide | Required evidence | Dependency | Who must supply it | Can owner answer now? | Safe next action | Recording restrictions |
|---|---|---|---|---|---|---|---|---|---|---|---|
| IN-10 | Fee schedule | P1 | D-10 `Run beta at 0% — No pricing risk; simple beta accounting. Consequence: No commission revenue in beta.`; D-11 `Hammer price only — Already implemented and simple to explain. Consequence: Excludes shipping and tax from the base.`; D-12 `Free listings during beta — Matches current behavior and reduces friction. Consequence: No subscription revenue.` | Payer, rate, fee base, listing fees/subscriptions, effective date, resolved business-plan arithmetic, finance approval reference. | Exact final fee-policy wording based on qualified finance findings; must reconcile the 8% figure and revenue projections. | Original financial model; written finance findings and supporting calculations; finance approval reference; tax/legal review; final owner wording. | Qualified finance reconciliation first; IN-11 payout model, IN-12 currency/tax/invoice, IN-13 refund/dispute. | Qualified finance professional; tax/legal counsel; owner for final wording. | **No** — explicitly held. | Keep `NOT PROVIDED`; obtain finance findings; do not propose a schedule. | No recording until dependencies clear, exact owner wording is displayed and explicitly confirmed with owner/reference/date and UTC timestamp. D-10/D-11/D-12 unchanged. No fee activation. |
| IN-11 | Payout model/timing | P1 | D-13 `No release during beta — Fail-closed; no money transmission claim. Consequence: Sellers cannot be paid.` | Provider model, release conditions, timing, dispute hold rules. | Exact written payout model consistent with D-13 and D-24 sandbox-first decision; sandbox-only evidence; no payout release in beta. | Provider documentation, finance/legal approval, sandbox evidence, controlled-test result, named release approver. | IN-22 provider/mode, IN-23 secret references, IN-24 webhook validation, IN-25 Connect configuration, IN-10/12/13 finance decisions. | Payment provider documentation, finance/legal reviewer, controlled tester, owner. | **No** — held. | Hold until provider, finance and controlled sandbox evidence exist. | No live payout, provider account, credential, real seller onboarding or implementation. |
| IN-12 | Currency/tax/invoice decision | P1 | D-14 `CAD only with qualified guidance — Matches current docs and simple accounting. Consequence: No multi-currency support.` | Currency, tax treatment, invoice issuer, qualified guidance reference. | Exact CAD-only currency/tax/invoice decision with named invoice issuer and qualified advisor reference. | Written qualified tax/finance guidance, finance approval, invoice issuer identification, guidance reference. | Qualified tax/finance reviewer; legal review; alignment with IN-10 and IN-13. | Qualified tax/finance professional; owner. | **No** — professional review required. | Ask whether the owner wishes to supply a qualified reviewer reference; do not contact anyone. | No recording until actual guidance is supplied. No tax advice, invoice issuance or multi-currency change. |
| IN-13 | Refund/dispute policy | P1 | D-15 `Admin-reviewed refunds with audit evidence — Matches guarded implementation and limits abuse. Consequence: Requires staffed review process.` | Eligibility window, approver, evidence, ledger treatment. | Exact written refund/dispute policy with those four fields. | Support/finance runbook, notification copy, audit-evidence design, future controlled-test result. | Support/finance runbook, legal review and a future controlled test; IN-10/IN-12 finance decisions. | Owner/support lead, finance/legal reviewer, future tester. | **Partially** — policy fields can be drafted by owner; evidence requires a controlled test. | Explain the test dependency; do not execute any test or real refund. | No real refund/dispute, ledger change, notification send or test execution. |
| IN-15 | Verification document retention | P1 | D-17 `Fixed retention period — Predictable policy. Consequence: Requires deletion job and approved period.` | Retention period, accessors, deletion trigger, provider/custodian. | Exact retention policy reconciled with D-35 per-data-class schedule. | Legal/privacy review, D-35 schedule mapping, deletion triggers, accessor list, custodian reference. | IN-35 and D-35 legal/privacy review; no real identity document was approved for upload. | Lawyer/privacy professional; owner. | **No** — held and professional review required. | Hold; explain no real identity documents are approved. | No document collection, storage, access grant, deletion automation or provider action. |
| IN-17 | Breached-password decision | P2 | D-19 `No external check — No third-party data sharing. Consequence: Weaker detection of compromised passwords.` | Enable/no-enable value plus privacy/security approval reference. | Exact decision whether to enable an external check, with qualified privacy and security findings. | Privacy-consent analysis, processor terms, security approval reference. | Qualified privacy/security review; any enable value would supersede the current D-19 posture and require a separate decision. | Security/privacy professional; owner. | **No** — professional review required. | Ask whether the owner wishes to supply reviewer findings; do not contact any service. | No third-party data sharing, service integration or credential use. |
| IN-18 | Bidder identity visibility | P1 | D-20 `Pseudonymous until sale — Protects buyer privacy and matches current state. Consequence: Less seller assurance before sale.` | Written visibility matrix for buyers, sellers and admins, including timing of disclosure. | Exact matrix of what each role can see and when. | Legal/privacy review, security/IDOR review, product decision record. | D-16 no KYC enforcement, IN-35 legal/privacy review, security review. | Lawyer/privacy and security professionals; owner. | **Partially** — owner can state desired visibility, but cannot complete without review. | Request written matrix and reviewer findings; no UI/API change. | No identity-disclosure change, code change, configuration change or verified-badge action. |
| IN-20 | Suspension/appeal process | P1 | D-22 `Manual review plus documented appeal path — Balances control and fairness. Consequence: Needs documented criteria and escalation owner.` | Appeal channel, window, approver, evidence standard. | Exact written suspension/appeal process with all four fields. | Support/finance/legal review, notification copy, support owner assignment, runbook. | Support owner, notification templates, legal/support review. | Owner/support lead, legal/support reviewer. | **Partially** — process fields are owner-definable, but review evidence is required. | Request exact process wording and reviewer reference; no user messaging. | No suspension, enforcement action, notification send or configuration change. |
| IN-22 | Payment provider and mode | P1 | D-24 `Stripe sandbox first — The implemented `stripe` gateway and signed webhook flow can be tested. Consequence: Requires account and credentials; no live money movement.` | Provider, sandbox/live selection, account region, named finance owner; live requires separate approval. | Exact non-secret provider, mode, region and finance-owner details. | Provider documentation, account region, named finance owner, separate live-mode approval if live is ever proposed. | IN-23/IN-24/IN-25, finance owner, provider account; no live approval exists. | Provider account owner, named finance owner, owner. | **No** — held and provider-dependent. | Hold; request only non-secret provider/region/finance-owner details if available. | No provider contact, account creation, credential, live mode, real funds or configuration. |
| IN-23 | Payment secret references | P1 | D-24 `Stripe sandbox first ...`; D-25 `Stripe CLI local sandbox — Fast local event delivery. Consequence: Not an external staging proof.` | Secret-store names for API key, webhook secret and Connect client ID; no values. | Exact secret-store **names only** for the three references. | Secret-store names; no secret values, real URLs or credentials. | IN-22 provider/account and existence of an approved secret store. | Provider/account administrator; owner. | **Partially** — owner can supply names if already known, never values. | Request names only after IN-22; do not ask for or accept values. | Never record secret values; no credentials generated, no `.env` or repository change. |
| IN-24 | Webhook endpoint and signature model | P1 | D-25 `Stripe CLI local sandbox — Fast local event delivery. Consequence: Not an external staging proof.` | Isolated endpoint URL, signing secret reference, event list, replay policy. | Exact endpoint URL, secret-store reference, signed event list and replay policy. | Controlled sandbox test result, non-secret endpoint URL, signing secret reference, signed event sample, replay result. | IN-22/IN-23, isolated environment, written controlled-test authorization; no hosted endpoint or TLS authorized. | Technical operator/tester; owner. | **Partially** — policy fields can be stated; evidence requires controlled testing. | Request written authorization for a future controlled test; do not run it. | No endpoint, TLS, proxy, secret-store change or webhook test now. |
| IN-25 | Connect/payout configuration | P1 | D-13 `No release during beta ...`; D-24 `Stripe sandbox first ...` | Connect model, onboarding/return URLs, payout schedule, release approver. | Exact Connect/payout configuration consistent with no beta payout release. | Provider documentation, sandbox-only evidence, payout approver, finance/legal approval. | IN-22, IN-23, IN-24, IN-11, IN-13 and controlled sandbox validation. | Provider account owner, finance/legal reviewer, owner. | **No** — held. | Hold until provider, finance and sandbox evidence are complete. | No onboarding, payout, live mode, return-URL configuration or real seller action. |
| IN-28 | Object storage decision | P0 | D-28 `S3-compatible bucket — Durable and scalable. Consequence: Requires bucket policy, credentials, region and backup ownership.` | Storage provider/bucket reference, region, durability/backup ownership. | Exact non-secret bucket reference, region and ownership details. | Provider/bucket documentation, region, durability and backup ownership; no credentials. | Staging/infrastructure plan, IN-31/IN-32 origins and TLS/proxy, named backup owner. | Infrastructure/provider owner; owner. | **No** — held and provider-dependent. | Hold; request non-secret references only when the infrastructure owner is available. | No bucket, policy, credential, region, backup ownership, migration or production storage change. |
| IN-29 | Mail provider, domain and sender | P1 | D-29 `Log-only beta — Safe local sink; no external email. Consequence: No delivery evidence or user communication.` | Provider, approved domain, sender address/name, secret-store names, template owner. | Exact provider, domain, sender identity, secret-store names and template owner. | Provider documentation, domain approval, sender identity, secret-store names, controlled mail-delivery evidence. | IN-30 templates, IN-31 origins, legal/privacy review, IN-A2/IN-A5, future controlled mail test. | Provider/domain owner, owner, future tester. | **Partially** — intended details can be stated; delivery evidence requires a controlled test. | Request written authorization for a future controlled mail test; do not send. | No SPF/DKIM/DMARC change, provider account, external message or mailbox configuration. |
| IN-30 | Mail templates and bounce handling | P1 | D-29 `Log-only beta — Safe local sink; no external email. Consequence: No delivery evidence or user communication.` | Approved copy for verification/reset/payment/outbid/winner messages; bounce/complaint owner. | Exact approved copy for all five message types plus named bounce/complaint owner. | Approved copy, legal/privacy review, controlled recipient test evidence. | IN-29 provider, legal/privacy review, all five acknowledgments, future controlled test. | Owner/product, lawyer/privacy reviewer, future tester. | **Partially** — draft copy can be written by owner; review and test evidence are required. | Request draft copy for review only; do not send. | No external mail, notification configuration or contact. |
| IN-31 | Production app/API origins | P0 | D-30 `Owner-owned app domain plus API subdomain — Clear separation and routing. Consequence: Requires DNS, certificates and proxy configuration.` | Canonical app origin, API origin, CORS origins, Sanctum domains, build-time mobile URL. | Exact origin values after reviewing the domain plan. | Domain/routing documentation and non-secret origin values. | Domain ownership, IN-32 TLS/proxy, IN-29 mail domain, D-30. | Domain/infrastructure owner; owner. | **Partially** — values can be supplied after review; no external action. | Request exact origin values only. | No DNS, certificate, TLS, proxy, CORS, Sanctum or mobile build change. |
| IN-32 | TLS/proxy ownership | P0 | D-30 `Owner-owned app domain plus API subdomain ...`; D-31 `No trusted proxies for direct exposure — Safe if no proxy forwards headers. Consequence: Not compatible with typical hosted proxy/load balancer.` | TLS provider/cert owner, exact proxy IPv4/IPv6 CIDRs, renewal owner. | Exact TLS/cert owner, CIDRs and renewal owner, with proxy-spoof test evidence. | Provider/cert ownership, exact CIDRs, controlled proxy-spoof test result, renewal owner. | IN-31 origins, infrastructure/proxy decision, D-31, controlled test. | Infrastructure/security owner, tester, owner. | **Partially** — owners/CIDRs can be stated if known; test evidence is required. | Request non-secret references and future test authorization. | No trusted proxy, forwarded headers, CIDR, load balancer or proxy change. |
| IN-33 | Hosting/deployment model | P2 | D-32 `Owner-managed VPS with Compose — Matches current artifacts. Consequence: Owner handles host hardening, backups and updates.` | Target host/platform, named operator, deployment window, rollback owner. | Exact host/platform, operator, window and rollback owner. | Host/platform documentation, operator identity, change window, rollback owner, IN-45 authorization, security/legal/operations review. | IN-45, D-44, IN-31/IN-32, security review. | Hosting/operations owner; owner. | **No** — held. | Hold; no host or deployment action. | No host, deployment, configuration, rollback or infrastructure action. |
| IN-34 | Mobile signing/distribution | P1 | D-33 `No mobile in beta — Avoids distribution gates. Consequence: Mobile flows are untested externally.` | Package IDs, signing custody, internal testing channel, version scheme. | Exact future-state package IDs, signing custody, testing channel and version scheme; beta distribution remains prohibited. | Non-secret package/channel details, signing custody, security/store-policy review, device matrix. | D-33 preserved, D-30, D-42, IN-21 future-state scope, security/store-policy review. | Mobile/release owner, security/store reviewer, owner. | **Partially** — future-state details can be stated; no beta distribution. | Request non-secret future-state details only. | No signing, package, build, store, publication or internal-test-channel action in beta. |
| IN-35 | Legal/privacy policy approvals | P0 | D-34 `Commissioned Canadian counsel review` (`APPROVED PATH ONLY`; legal compliance not proven); D-35 `Per-data-class schedule — Most precise. Consequence: More policy and implementation work.` | Counsel review reference; approved Terms, Privacy Policy, Auction Rules, Refund Policy, KYC notice, retention schedule. | Actual counsel findings and approved policy texts, not merely the selected review path. | Written Canadian counsel review reference and six approved documents listed in the tracker. | Qualified Canadian counsel; IN-12, IN-14, IN-15, IN-18, IN-47. | Canadian counsel; owner. | **No** — professional review required. | Ask whether the owner wishes to supply counsel findings/reference; do not contact counsel. | No compliance claim, policy publication, counsel engagement or legal advice. |
| IN-38 | Restore drill authorization | P0 | D-38 `Isolated staging database drill — Demonstrates restore without production risk. Consequence: Requires separate target and approval.` | Exact isolated target, date/window, operator, non-overwrite confirmation, stop/rollback criteria. | Exact drill authorization details plus evidence after a future controlled drill. | Staging target, operator, non-overwrite confirmation, stop/rollback criteria, drill result, IN-47 synthetic-only evidence. | IN-36/IN-37 provided, IN-47, staging runbook, future drill authorization. | Operations/DBA/tester; owner. | **No** — held and controlled-test dependent. | Hold; request written authorization for a future drill only. | No drill, restore, overwrite, delete, production data or stop/rollback execution. |
| IN-39 | Monitoring destination and ownership | P0 | D-39 `Email destination — Simple. Consequence: May not be timely; filtering risk.` | Destination type, secret-store reference, on-call owner, severity routing, test recipient. | Exact destination, secret-store name, on-call owner, routing and test recipient. | Destination configuration, secret-store name, on-call schedule, routing rules, controlled delivery-test result. | D-40 thresholds provided, IN-31/IN-32 infrastructure, controlled test; no mailbox exists. | Operations/on-call owner, tester, owner. | **Partially** — intended routing can be stated; delivery evidence requires a controlled test. | Request written authorization for a future controlled test. | No mailbox, alert rule, routing or test notification. |
| IN-42 | Load test authorization | P1 | D-41 `Approved synthetic load in isolated staging — Tests real contention safely. Consequence: Requires tool, dataset, caps, stop conditions and operator.` | Synthetic dataset description, concurrency/ramp limits, stop conditions, isolated target, operator. | Exact synthetic dataset, limits, stop criteria, target and operator. | Staging environment, synthetic dataset, tool, caps, stop conditions, operator identity, controlled load-test result. | IN-47 synthetic-only evidence, staging, IN-41 targets, future test authorization. | Performance tester/operations; owner. | **No** — held and controlled-test dependent. | Hold; no load test. | No production or external load test, no traffic generation, no infrastructure change. |
| IN-43 | Accessibility review authorization | P1 | D-42 `WCAG 2.2 AA audit with qualified reviewer — Clear measurable target. Consequence: Cost and remediation time.` | WCAG target, device/browser/screen-reader matrix, reviewer, sign-off record. | Exact target, matrix, qualified reviewer reference and sign-off record. | Qualified reviewer engagement, audit scope matrix, audit result/sign-off. | Qualified accessibility professional; controlled audit. | Accessibility professional; owner. | **Partially** — target/matrix can be chosen; reviewer and sign-off are external. | Request written authorization for a future audit; do not claim compliance. | No accessibility compliance claim, remediation authorization or code change. |
| IN-44 | Penetration test scope | P2 | D-43 `Qualified external tester — Independent evidence. Consequence: Cost, scope and remediation time.` | Qualified tester, scope, rules of engagement, remediation/risk-acceptance owner. | Exact tester reference, scope, rules of engagement and remediation owner. | Tester qualifications, scope/RoE, test result, remediation owner assignment. | External tester, controlled authorization, legal/security review. | Qualified external tester; security/legal owner. | **No** — held, professional, external and test dependent. | Hold; no tester contact or commission. | No penetration test, scope purchase, remediation or risk acceptance. |
| IN-45 | Git/release authorization | P0 | D-44 `Owner-managed release without workspace Git — External process. Consequence: Evidence linkage remains weaker.` | Permission to initialize/commit/tag/push, version, changelog, release operator, artifact identity. | Exact explicit Git/release permission and release identity details. | Owner authorization, version, changelog, operator, artifact identity, Git status check. | Explicit Git permission; D-44; release identity gate; all other readiness gates. | Owner; release operator. | **No** — held. | Hold; no Git action. | No `git init`, commit, tag, push, remote, release or launch action. |
| IN-46 | Beta cohort and support | P0 | D-45 `Internal dogfood only — Small controlled group with synthetic accounts. Consequence: Limited feedback.` | Named internal/invited participants, invitation approval, support contact, escalation path. | Exact named cohort, approval, support contact and escalation path. | Named participant list, invitation approval, support contact/escalation, all five acknowledgments, readiness evidence. | IN-A1–IN-A5, IN-29/IN-30 mail, IN-22/IN-24 payments, IN-35 legal, IN-43/IN-44 security, operational readiness. | Owner/support lead; legal review. | **No** — held. | Hold; no cohort, account, invitation or email. | No participant creation, invitation, account, message or beta operation. |
| IN-47 | Production data prohibition acknowledgment | P0 | D-46 `Synthetic data only — No real personal data outside production. Consequence: Requires representative synthetic datasets.` | Written confirmation that staging/drills use synthetic data only. | Exact written synthetic-data-only confirmation plus staging/drill evidence. | Owner confirmation, representative synthetic datasets/seeders, access controls, staging/drill evidence. | D-46, IN-38/IN-42/IN-44, staging runbook, future controlled test evidence. | Owner; test operator/tester. | **Partially** — rule can be stated by owner; evidence requires controlled staging/drill work. | Request written authorization for future controlled work; do not run it. | No production data, staging action, restore drill, load test or pen test. |

---

## 5. Actionable groups in detail

### Group A — Owner can answer directly

**Missing inputs: 0.**

The authoritative `Owner can answer directly` class contains IN-01, IN-02, IN-04, IN-05, IN-06, IN-07, IN-09, IN-14, IN-19, IN-26, IN-27, IN-47 and IN-48. Of these, all except IN-47 are already `PROVIDED`. IN-47 is primarily classified as requiring future controlled-test evidence, so it is not safely answerable now.

There is therefore no missing input for which the owner can simply give a direct answer with no dependency, professional review, provider information or test evidence.

### Group B — Owner can answer after reviewing information

**Missing inputs: 0.**

The authoritative `Owner must provide a numeric or written policy` class contains IN-03, IN-08, IN-10, IN-11, IN-12, IN-13, IN-15, IN-16, IN-18, IN-20, IN-21, IN-23, IN-24, IN-30, IN-31, IN-32, IN-33, IN-34, IN-36, IN-37, IN-39, IN-40, IN-41, IN-43, IN-45 and IN-46. Within this list, the inputs whose primary class is pure written/numeric policy are all already provided. The remaining items have a stronger blocking class — professional review, external provider information, controlled test, or not-yet-safe hold — and are listed in Groups C, D, E and the held overlay.

No missing input is currently in a pure owner-review-and-answer state.

### Group C — Professional review required

**Inputs: IN-12, IN-15, IN-17, IN-18, IN-20, IN-35, IN-43, IN-44.**

| Input | Exact finding or written evidence needed |
|---|---|
| IN-12 | Qualified tax/finance guidance confirming CAD-only treatment, tax treatment, invoice issuer and guidance reference. |
| IN-15 | Legal/privacy review of retention period, accessors, deletion trigger and custodian, reconciled with D-35. |
| IN-17 | Privacy/security approval for any breached-password check; D-19 currently prohibits external data sharing. |
| IN-18 | Legal/privacy and security review of the bidder visibility matrix; IDOR protections must remain intact. |
| IN-20 | Legal/support review of appeal channel, window, approver and evidence standard. |
| IN-35 | Actual Canadian counsel findings and the six approved policy documents; D-34 is `APPROVED PATH ONLY`, not compliance. |
| IN-43 | Qualified accessibility reviewer, WCAG 2.2 AA audit scope and sign-off record. |
| IN-44 | Qualified external penetration tester reference, scope, rules of engagement and remediation/risk-acceptance owner. |

No professional may be contacted or engaged by this documentation task. A stated intention or selected review path is not evidence.

### Group D — External provider information required

**Inputs: IN-22, IN-23, IN-24, IN-25, IN-28, IN-29, IN-30, IN-31, IN-32, IN-33, IN-34, IN-44.**

Required non-secret information includes provider names, sandbox/live selection, account region, secret-store **names**, isolated endpoint references, signed event lists, bucket references, mail domain/sender details, app/API origins, TLS/proxy ownership and CIDRs, host/platform details, mobile package/channel details, and tester references.

Credentials, secret values, real URLs containing secrets, real personal data, production data and provider account access must never be recorded. No provider account, DNS, TLS, mail, webhook, storage, hosting, signing or testing action is authorized.

### Group E — Controlled testing or authorization required

**Inputs: IN-11, IN-13, IN-24, IN-29, IN-30, IN-38, IN-39, IN-42, IN-43, IN-44, IN-45, IN-47.**

The required evidence is a documented result from a future isolated and authorized activity: payment sandbox/webhook validation, refund/dispute runbook test, mail delivery, restore drill, monitoring delivery, synthetic load test, accessibility audit, penetration test, release identity verification, or synthetic/production-data prohibition evidence.

No such test, drill, audit, deployment, load run, restore, mail send, webhook delivery, Git operation or production action is authorized by this guide. Future work must use synthetic data only.

### Group F — Formal owner acknowledgments

All five acknowledgments remain `NOT ACKNOWLEDGED`. Exact wording from `PHASE_7_STAGE_4_ACKNOWLEDGMENT_GUIDE.md`:

| ID | Exact acknowledgment wording | Recording requirement |
|---|---|---|
| IN-A1 | Passing automated tests do not authorize beta, production, payment activation, email delivery or deployment. | Separate explicit YES after the exact wording and consequences are shown. |
| IN-A2 | No real payment, refund, payout, external email or production data operation is authorized by this checklist. | Separate explicit YES after the exact wording and consequences are shown. |
| IN-A3 | Legal/privacy review is a separate owner obligation; Phase 5 documents are not legal advice. | Separate explicit YES after the exact wording and consequences are shown. |
| IN-A4 | Gated business features remain disabled until explicitly approved. | Separate explicit YES after the exact wording and consequences are shown. |
| IN-A5 | Restore drill, monitoring delivery, mail delivery and provider sandbox validation are still unproven. | Separate explicit YES after the exact wording and consequences are shown. |

Each acknowledgment is a separate explicit owner action. None may be inferred from a decision approval, a test pass, a group YES for another item, or silence. Acknowledging an obligation does not claim that the underlying evidence exists.

---

## 6. Held overlay — not yet safely answerable

The following 12 inputs remain held under the authoritative priority plan:

`IN-10`, `IN-11`, `IN-15`, `IN-22`, `IN-25`, `IN-28`, `IN-33`, `IN-38`, `IN-42`, `IN-44`, `IN-45`, `IN-46`.

For each of these, the safe next action is to explain the dependency and wait. No value may be proposed or inferred from an approved decision. These inputs may overlap Groups C, D and E, but the hold takes precedence until the dependency clears.

---

## 7. IN-10 — Dedicated dependency explanation

### Exact existing wording

`docs/07-auction-engine-and-business-rules.md` §9 states verbatim:

> The business plan lists an 8% buyer's premium/transaction commission on final sale price, but does not define whether this is charged to buyer, seller or split, and the revenue projection arithmetic needs reconciliation.

`docs/01-product-requirements-document.md` adds:

> These are business-plan projections, not guaranteed outcomes. The financial model has internal figures that require reconciliation; see `16-assumptions-decisions-and-open-questions.md`.

No original business-plan PDF or spreadsheet exists in the workspace, so the original financial model itself is an outstanding dependency.

### Documented projection inconsistency

`docs/16-assumptions-decisions-and-open-questions.md` §9 records:

- Year 1 GMV is CAD $5.25M and the commission is described as 8%, but the commission line shows CAD $252,000. Eight percent of CAD $5.25M is CAD $420,000.
- Year 1 total revenue is CAD $420,000 and take rate is stated as 8%, while revenue streams include multiple other sources. The treatment of commission and other streams should be reconciled.
- Year 1 marketing budget allocation totals CAD $80,000, while the P&L marketing and advertising expense is CAD $30,000.
- Seed funding allocates CAD $50,000 to marketing, while the marketing budget is CAD $80,000.
- Source table-of-contents page references and companion design material are also unresolved.

This guide does **not** create corrected calculations. It only reports the inconsistency already documented.

### Approved D-10, D-11 and D-12 restrictions

| Decision | Approved option and consequence | Effect on IN-10 |
|---|---|---|
| D-10 | `Run beta at 0% — No pricing risk; simple beta accounting. Consequence: No commission revenue in beta.` | No fee may be charged or advertised during beta. Its approval explicitly says the business-plan correction, finance approval and financial/legal review were not provided. |
| D-11 | `Hammer price only — Already implemented and simple to explain. Consequence: Excludes shipping and tax from the base.` | Any fee base must remain hammer price only unless D-11 is separately amended. |
| D-12 | `Free listings during beta — Matches current behavior and reduces friction. Consequence: No subscription revenue.` | No listing fee or subscription revenue during beta unless D-12 is separately amended. |

### Missing finance reconciliation evidence

IN-10 still requires:

1. The original business-plan financial model.
2. Reconciliation of the 8% commission/buyer-premium figure and revenue projections by a qualified finance professional.
3. Written finance findings and supporting calculations.
4. A finance approval reference.
5. A final owner fee-policy wording based on those findings.
6. Qualified tax and legal review of treatment, invoicing and disclosure.
7. Resolution of IN-11 payout model, IN-12 currency/tax/invoice and IN-13 refund/dispute policy.

### Why IN-10 cannot safely be answered now

The priority plan classifies IN-10 as `Not yet safely answerable` and says: **“Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear.”**

The approved beta decisions do not supply a future payer, rate, listing fee, subscription fee or effective date. They only establish the beta posture: 0% commission, hammer-price base, free listings and no subscriptions. Any other value would be invented or inferred. IN-10 therefore remains `NOT PROVIDED`.

---

## 8. Approved decisions preserved

All 47 decisions remain `APPROVED`. This guide changes none of them. In particular:

| Decision | Preserved approved position |
|---|---|
| D-10 | 0% commission during beta; no commission revenue during beta. |
| D-11 | Hammer-price-only fee basis. |
| D-12 | Free listings during beta; no subscription revenue. |
| D-16 | No KYC enforcement in beta. |
| D-23 | Mobile buyer/smoke client in beta; sellers use web for full management. |
| D-26 | Manual-only shipping during beta; no automated rates, labels or tracking. |
| D-33 | No mobile distribution in beta. |
| D-35 | Per-data-class retention schedule; policy work remains outstanding. |
| D-40 | Numeric performance targets are required before production; supplied targets are not measured results. |
| D-44 | Owner-managed release without workspace Git. |
| D-45 | Internal dogfood only. |
| D-46 | Synthetic data only outside production. |
| D-47 | Bearer-token architecture direction only; not security approval and not authorization for auth, middleware, cookie or CSRF changes. |

A provided input never authorizes implementation by itself. Each input records owner information or policy only; configuration, code, provider, test, deployment and launch actions require separate explicit authorization.

---

## 9. Recommended next action

### Best next owner-answerable input

**None.** No missing input is currently safely answerable under the Stage 4 protocol.

Reason: all inputs in the authoritative owner-direct and pure written/numeric-policy classes are already `PROVIDED`. Every remaining input is primarily blocked by one or more of:

- qualified professional review;
- real provider/account or non-secret provider information;
- a controlled test, audit, drill or delivery result; or
- an explicit `Not yet safely answerable` hold.

The correct next action is to maintain the current statuses and wait for the owner to supply actual missing evidence or exact wording after dependencies clear.

### Safe collection action that is available

The five formal acknowledgments are safe to request, one at a time, because they record boundaries without granting permission. If collection resumes, IN-A1 is the first such item. Its exact wording and consequences must be displayed first, then one separate explicit `YES` requested and recorded with its own UTC timestamp. This is an acknowledgment action, not an input, and it does not complete any `NOT PROVIDED` input.

---

## 10. Outstanding dependencies and blockers

| Blocker | Affected inputs |
|---|---|
| Qualified finance review and corrected calculations | IN-10, IN-11, IN-12, IN-13 |
| Qualified tax/legal/privacy review | IN-12, IN-15, IN-17, IN-18, IN-20, IN-35, IN-46 |
| Payment provider account, mode, region, secret names, webhook and Connect details | IN-22, IN-23, IN-24, IN-25 |
| Object storage, mail, domain, TLS, proxy, hosting and mobile distribution details | IN-28, IN-29, IN-30, IN-31, IN-32, IN-33, IN-34 |
| Controlled sandbox, restore, monitoring, mail, load, accessibility and penetration-test evidence | IN-11, IN-13, IN-24, IN-29, IN-30, IN-38, IN-39, IN-42, IN-43, IN-44, IN-47 |
| Release identity and explicit Git authorization | IN-45 |
| All five acknowledgments and beta readiness before cohort definition | IN-46 |
| Synthetic-data-only evidence and staging/drill environment | IN-38, IN-42, IN-47 |

---

## 11. Owner decision versus external evidence

| Category | Owner supplies | External evidence required |
|---|---|---|
| Owner decision / policy | Exact written wording, owner/reference, received date and explicit post-display confirmation | None beyond the record itself |
| Professional review | The reviewer's actual written findings or reference, when available | Finance, tax, legal, privacy, security, accessibility or penetration-test findings |
| Provider information | Non-secret provider details and secret-store names | Provider account/documentation; never secret values |
| Controlled test | Written authorization for a future isolated test | Test result, operator identity, synthetic dataset, stop criteria and evidence |
| Acknowledgment | One separate explicit `YES` to exact displayed wording | No test result or professional approval substitutes |

No owner decision may be inferred from an approved decision, a test pass, a provider path selection, or this guide.

---

## 12. Validation and change control

This guide was created by documentation analysis only. No validators or secret scan were run because no owner input, acknowledgment, decision or launch status changed. `PHASE_7_STAGE_4_OWNER_WORKFLOW.md` §4 requires validation after each recorded input or acknowledgment; no such recording occurred here.

Files created:

- `docs/PHASE_7_STAGE_4_COMPLETE_MISSING_INPUTS_GUIDE.md`

Files updated:

- `docs/00-implementation-document-index.md` — one index row added for this guide only.

No historical record was overwritten. No application code, configuration, provider, legal, email, account, DNS, TLS, backup, restore, monitoring, load-test, penetration-test, infrastructure, deployment, Git or launch action occurred. No owner input was recorded, no `NOT PROVIDED` status was changed, no acknowledgment was marked, and no launch status changed.

**Result:** 20 inputs `PROVIDED`; 28 inputs `NOT PROVIDED`; 5 acknowledgments `NOT ACKNOWLEDGED`; 47 decisions `APPROVED`. Launch status remains `INTERNAL BETA NO-GO` · `INVITED BETA NO-GO` · `PRODUCTION NO-GO`.
