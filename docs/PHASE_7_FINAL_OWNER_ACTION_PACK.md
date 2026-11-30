# Phase 7 Final Owner Action Pack — AliAuction.ca

**Created:** 2026-11-26  
**Status:** OWNER ACTION REQUIRED — NO EXTERNAL ACTION AUTHORIZED  
**Purpose:** Consolidated owner action pack for remaining Phase 7 blockers. This document does not authorize external actions, does not fill owner responses, and does not change authoritative records.  
**Launch status:** `INTERNAL BETA NO-GO` · `INVITED BETA NO-GO` · `PRODUCTION NO-GO`

## A. Owner response form (existing — do not duplicate/fill)

**Existing form:** `docs/PHASE_7_IN_35_FINAL_OWNER_DECISION_RESPONSE.md` (currently blank/incomplete as verified 2026-11-26). For Group 1 (`A1` completion, `A2–A5`, and separate `F1` execution authorization), see the focused owner-ready package `docs/PHASE_7_GROUP_1_OWNER_DECISION_COMPLETION_PACK.md` (derived from `docs/PHASE_7_OWNER_DECISION_COMPLETION_WORKBOOK.md`; no responses recorded, `F1` `NOT AUTHORIZED`).

| Section | IDs | Required information | Current status |
|---|---|---|---|
| Reviewer selection & authority | A1–A5 | Who may identify/shortlist/contact/approve/sign; required counsel qualifications; exact scope/limitations/responsible person | UNANSWERED |
| Information sharing permissions | B1–B7 | Per-category APPROVE/DECLINE/REVISE/UNDECIDED/NOT APPLICABLE; exact items/versions/redaction/synthetic; named recipient; approved transfer; purpose. B7 excluded by default; any exception requires separate explicit review/authorization | UNANSWERED |
| Communication/confidentiality | C1–C6 | Initial method, secure transfer method, named recipients, access/forwarding restrictions, retention/deletion, NDA/confidentiality and signatory | UNANSWERED |
| Budget/financial authority | D1–D7 | Currency (CAD suggested only, not approved), exact max fee cap (blank until owner specifies), tax treatment, consultation/deposit rules, additional-work approval rule, invoice/payment approver | UNANSWERED |
| Engagement terms | E3,E5,E6,E7 | Rush fees, written engagement terms, termination/cancellation, conflict disclosure | UNANSWERED |
| Independent permissions | F1–F6 | Separate decision per permission: identify, contact, share approved info, sign/engage, approve fee cap, receive/store deliverables. Each needs responsible person, exact action, scope, limits, prerequisites | UNANSWERED / NOT AUTHORIZED |

**Rules:** Blank ≠ approval. Silence/general “continue”/ambiguous response ≠ approval. One F permission never implies another. Even APPROVE requires separate explicit execution instruction before any external action.

## B. Missing inputs (48 total; 20 PROVIDED / 28 NOT PROVIDED; 12 holds intact)

Authoritative source: `docs/PHASE_6_OWNER_INPUT_TRACKER.md`, `docs/PHASE_7_STAGE_4_COMPLETE_48_INPUT_AUDIT.md`. No collection initiated. No hold overridden.

| Input ID | Exact requirement | Current status | Priority | Hold | Evidence required | Responsible party (if established) | Next permitted action | Owner authorization required |
|---|---|---|---:|---:|---|---|---|---:|
| IN-10 | Fee schedule | NOT PROVIDED | P1 / Invited beta | Yes | Owner-approved fee schedule; amounts/basis; effective date; legal/tax review as needed | Owner (per tracker) | Await owner decision/authorization; do not collect/assume | Yes |
| IN-11 | Payout model/timing | NOT PROVIDED | P1 / Invited beta | Yes | Owner-approved payout timing/model; provider constraints; finance/legal review | Owner | Await owner decision/authorization | Yes |
| IN-12 | Currency/tax/invoice decision | NOT PROVIDED | P1 / Invited beta | No | Owner decision on currency/tax/invoice handling; evidence of approval | Owner | Prepare decision packet only; record only with valid authorization | Yes |
| IN-13 | Refund/dispute policy | NOT PROVIDED | P1 / Invited beta | No | Owner-approved refund/dispute policy aligned with counsel review | Owner + counsel | Prepare draft/options from observed behavior; no approval claim | Yes |
| IN-15 | Verification document retention | NOT PROVIDED | P1 / Invited beta | Yes | Approved retention period/policy for KYC/verification docs; legal basis | Owner + counsel | Await hold release/authorization | Yes |
| IN-17 | Breached-password decision | NOT PROVIDED | P2 / Production | No | Owner security decision on breached-password checks/provider/policy | Owner/security owner | Prepare technical options only | Yes |
| IN-18 | Bidder identity visibility | NOT PROVIDED | P1 / Invited beta | No | Owner product/privacy decision on bidder identity display | Owner | Prepare options/impact only | Yes |
| IN-20 | Suspension/appeal process | NOT PROVIDED | P1 / Invited beta | No | Owner-approved suspension/appeal process | Owner + support/legal | Prepare draft process from existing status flows | Yes |
| IN-22 | Payment provider and mode | NOT PROVIDED | P1 / Invited beta | Yes | Selected provider/mode; contract/approval; config evidence | Owner | Await hold release/authorization | Yes |
| IN-23 | Payment secret references | NOT PROVIDED | P1 / Invited beta | No | Secret references/custody location (no secret values in docs) | Owner/ops | Prepare secret-ref template only; no live secrets | Yes |
| IN-24 | Webhook endpoint and signature model | NOT PROVIDED | P1 / Invited beta | No | Approved endpoint/signature model; provider config evidence | Owner/ops + provider | Prepare technical checklist only | Yes |
| IN-25 | Connect/payout configuration | NOT PROVIDED | P1 / Invited beta | Yes | Approved Connect/payout config; provider evidence | Owner | Await hold release/authorization | Yes |
| IN-28 | Object storage decision | NOT PROVIDED | P0 / Staging | Yes | Storage provider/bucket/policy decision and approval | Owner/ops | Await hold release/authorization | Yes |
| IN-29 | Mail provider, domain and sender | NOT PROVIDED | P1 / Invited beta | No | Provider/domain/sender approval; SPF/DKIM/DMARC plan | Owner/ops | Prepare checklist only | Yes |
| IN-30 | Mail templates and bounce handling | NOT PROVIDED | P1 / Invited beta | No | Approved templates, bounce/complaint handling | Owner/ops | Prepare template inventory only | Yes |
| IN-31 | Production app/API origins | NOT PROVIDED | P0 / Staging | No | Approved production/staging origins and CORS/API config | Owner/ops | Prepare config checklist only | Yes |
| IN-32 | TLS/proxy ownership | NOT PROVIDED | P0 / Staging | No | TLS cert/proxy owner, termination point, trusted proxy CIDRs | Owner/infra | Prepare checklist only | Yes |
| IN-33 | Hosting/deployment model | NOT PROVIDED | P2 / Production | Yes | Approved hosting/deployment model and runbook | Owner/infra | Await hold release/authorization | Yes |
| IN-34 | Mobile signing/distribution | NOT PROVIDED | P1 / Invited beta | No | Android/iOS signing credentials custody, bundle IDs, store/distribution decision | Owner/mobile release owner | Prepare release checklist only; no secrets/publication | Yes |
| IN-35 | Legal/privacy policy approvals | NOT PROVIDED | P0 / Internal beta | No | Counsel review reference, date, scope, 6 versioned reviewed docs, owner acceptance, separate recording authorization | Owner + qualified Canadian counsel | Complete owner response form; await counsel evidence | Yes |
| IN-38 | Restore drill authorization | NOT PROVIDED | P0 / Restore drill | Yes | Explicit restore-drill authorization, environment, backup target, evidence report | Owner | Await hold release/authorization | Yes |
| IN-39 | Monitoring destination and ownership | NOT PROVIDED | P0 / Internal beta | No | Monitoring destination, on-call owner, alert routing evidence | Owner/ops | Prepare checklist only | Yes |
| IN-42 | Load test authorization | NOT PROVIDED | P1 / Invited beta | Yes | Load-test authorization/scope/environment/tools/stop conditions | Owner | Await hold release/authorization | Yes |
| IN-43 | Accessibility review authorization | NOT PROVIDED | P1 / Invited beta | No | Accessibility review scope/vendor/authorization/report | Owner | Prepare checklist only | Yes |
| IN-44 | Penetration test scope | NOT PROVIDED | P2 / Production | Yes | Pentest scope/authorization/vendor/rules of engagement/report | Owner/security owner | Await hold release/authorization | Yes |
| IN-45 | Git/release authorization | NOT PROVIDED | P0 / Release | Yes | Git/release control authorization, repo/release policy | Owner | Await hold release/authorization | Yes |
| IN-46 | Beta cohort and support | NOT PROVIDED | P0 / Internal beta | Yes | Approved beta cohort/support/incident process | Owner | Await hold release/authorization | Yes |
| IN-47 | Production data prohibition acknowledgment | NOT PROVIDED | P0 / Staging | No | Explicit owner acknowledgment prohibiting production data in non-approved environments | Owner | Record only with explicit authorized acknowledgment | Yes |

## C. F1–F6 independent permissions

| Permission | Exact action considered | Purpose | Scope | Required recipient/provider | Data that would be shared | Potential cost/financial commitment | Security implications | Required owner decision | Required separate execution instruction |
|---|---|---|---|---|---|---|---|---|---|
| F1 Identify prospective counsel | Identify/shortlist qualified Canadian legal/privacy counsel/firm | IN-35 counsel review sourcing | Identification only; no contact/sharing/engagement/fees | N/A until identified | None | None by itself | Low; avoid exposing confidential details publicly | A1, A5, F1 response | Yes, before any external identification action beyond owner-local research already authorized by owner |
| F2 Contact prospective counsel | Contact named counsel/firm | Availability/qualification/conflict/engagement discussion | Contact only; no docs/fees/terms/engagement | Named counsel/firm | None unless separately approved | Possible consultation fee only if separately approved | Communication channel and recipient control required | A2,C1,C3,F2 | Yes, specific contact action |
| F3 Share specifically approved information | Share exact named docs/versions | Enable counsel review | Only approved items/categories, redacted/synthetic where required | Named counsel/firm recipient | Only items approved under B1–B6; B7 excluded by default | None directly; may enable paid review later | Confidentiality/NDA, transfer security, access/retention controls required | B1–B7,C2–C6,F3 | Yes, specific sharing action |
| F4 Sign/formally engage counsel | Sign engagement/NDA/confidentiality as authorized | Formalize IN-35 review | IN-35 scope only; written terms required | Named counsel/firm | Engagement/admin details as needed | Legal fees/cap/terms as separately approved | Contractual/confidentiality/authority risk | A3–A5,C6,D1–D7,E3/E5/E6/E7,F4,F5 | Yes, specific sign/engage action |
| F5 Approve defined fee cap | Approve exact fee cap/budget boundary | Control spend | Financial boundary only; no implied engagement/payment | N/A/accounting owner process | None | Up to owner-specified cap only if approved | Unauthorized spend risk if ambiguous | D1–D3,D6,D7,F5 | Yes, specific financial authorization |
| F6 Receive and store deliverables | Receive/store counsel deliverables | Capture IN-35 evidence | Receive/store only; no publication/IN-35 status change | Named counsel/firm | Deliverables received from counsel | None by itself | Secure storage/access/retention required | C4,C5,F6 | Yes, specific receive/store action |

## D. IN-35 counsel evidence checklist (to move from NOT PROVIDED)

All required before recording IN-35 as PROVIDED (separate explicit recording authorization also required):

- [ ] Qualified Canadian legal/privacy counsel or law firm identity.
- [ ] Written counsel review reference.
- [ ] Review date.
- [ ] Jurisdictional scope.
- [ ] Terms and Conditions — versioned, reviewed/approved or revisions documented.
- [ ] Privacy Policy — versioned, reviewed/approved or revisions documented.
- [ ] Auction Rules — versioned, reviewed/approved or revisions documented.
- [ ] Refund/Cancellation Policy — versioned, reviewed/approved or revisions documented.
- [ ] KYC/Seller Verification Notice — versioned, reviewed/approved or revisions documented.
- [ ] Retention/Deletion Schedule — versioned, reviewed/approved or revisions documented.
- [ ] Written approval/revisions and unresolved questions.
- [ ] Owner acceptance evidence.
- [ ] Separate authorization to record IN-35 as PROVIDED.

## E. External evidence inventory

| Area | Exact evidence required | Who must supply (if known) | Status |
|---|---|---|---|
| Payment provider | Provider/mode approval, credentials refs, webhook/signature config, Connect/payout decision, sandbox/live evidence | Owner + payment provider | Missing/held (IN-22,23,24,25) |
| Email provider | Provider/domain/sender, SPF/DKIM/DMARC, bounce handling, templates | Owner + email provider | Missing (IN-29,30) |
| Monitoring/alerting | Destination, on-call ownership, alert routing/test evidence | Owner/ops | Missing (IN-39) |
| Hosting | Approved hosting/deployment model, environment ownership, runbooks | Owner/infra | Missing/held (IN-33) |
| DNS/TLS | Domain/DNS control, cert/TLS termination, trusted proxy config evidence | Owner/infra | Missing (IN-31,32) |
| Backup custody | Off-host target, encryption key custody, retention policy evidence | Owner/infra | Missing |
| Restore drill | Authorization, executed drill report, RPO/RTO evidence | Owner/infra | Missing/held (IN-38) |
| Penetration testing | Scope, authorization, vendor, report/remediation evidence | Owner/security + vendor | Missing/held (IN-44) |
| Accessibility review | Scope, authorization, audit/report/remediation | Owner + reviewer | Missing (IN-43) |
| Load testing | Authorization, scope, environment, results | Owner + tester | Missing/held (IN-42) |
| GitHub/release controls | Git/release authorization, repo/branch protection/release process | Owner | Missing/held (IN-45); workspace not Git repo |
| Mobile signing/release | Android/iOS signing, API URL config, store metadata/process, owner authorization | Owner/mobile release owner | Missing (IN-34) |

## F. Separate execution authorization register (F1–F6)

No row authorizes execution. APPROVE in the owner form is insufficient without a separate explicit execution instruction matching the exact scope.

| Permission ID | Proposed action | Responsible person | Recipient/provider | Exact scope | Data allowed to be shared | Cost and fee limit | Preconditions | Expiration | Required separate execution instruction | Current authorization status |
|---|---|---|---|---|---|---|---|---|---|---|
| F1 | Identify prospective counsel | TBD owner-named | N/A until identified | Identify/shortlist only; no contact/sharing/engagement/fees | None | None | A1,A5; owner decision | TBD | Separate written instruction naming person, scope, date window | NOT AUTHORIZED |
| F2 | Contact prospective counsel | TBD owner-named | Named counsel/firm | Preliminary availability/qualifications/conflict discussion only; no docs/fees/terms/engagement | None unless separately approved | None unless separately approved under F5/D terms | A2,C1,C3; F1 recommended | TBD | Separate written instruction naming sender, recipient, channel, purpose, date window | NOT AUTHORIZED |
| F3 | Share specifically approved information | TBD owner-named | Named counsel/firm | Only exact named docs/versions/categories; redacted/synthetic as required; approved transfer method | Only B-approved items; B7 excluded by default | None directly | B1-B7,C2-C6; F2 not implied | TBD | Separate written instruction naming exact files/versions, recipient, transfer method, redactions, retention, expiry | NOT AUTHORIZED |
| F4 | Sign/formally engage counsel | TBD owner-named | Named counsel/firm | Sign engagement/NDA/confidentiality only as authorized; IN-35 scope only | Engagement/admin details as needed | Only within separately approved F5/D cap/terms | A3-A5,C6,D1-D7,E3/E5/E6/E7,F5 | TBD | Separate written instruction naming signatory, document, exact terms, fee cap, effective dates | NOT AUTHORIZED |
| F5 | Approve defined fee cap | TBD owner-named | N/A/accounting process | Financial boundary only; no spend above cap; no implied engagement/payment | None | Owner-specified exact amount/currency/tax treatment only | D1-D3,D6,D7 | TBD | Separate written instruction naming amount, currency, tax treatment, approver, expiry | NOT AUTHORIZED |
| F6 | Receive and store deliverables | TBD owner-named | Named counsel/firm | Receive/store counsel deliverables only; no publication or IN-35 status change | Deliverables received from counsel | None by itself | C4,C5, secure storage location/access controls | TBD | Separate written instruction naming storage location, access, retention, handling | NOT AUTHORIZED |

**No external contact made by this document.**


## A1 Proposed Completion (OWNER REVIEW ONLY — NOT RECORDED)

**Status:** PROPOSAL ONLY — do not record as owner-approved response. A1 remains `OWNER DECISION REQUIRED` until owner explicitly confirms/completes required fields.

- **Owner response received (exact, preserved):** `APPROVE`
- **Responsible person or role (proposed, NOT APPROVED):** Project owner, with OpenCode acting solely as a local/public-source research assistant under owner direction.
- **Exact scope (proposed, NOT APPROVED):** Public-source identification and comparison of Canadian legal/privacy counsel/law firms with relevant experience in Canadian privacy law, online marketplaces/auctions, consumer terms, refund/cancellation policies, KYC/seller verification, and data retention/deletion.
- **Limits/exclusions (proposed, NOT APPROVED):** Public-source research only. No contacting candidates. No sharing project documents or confidential information. No NDAs. No engagement/appointment. No fees, spending, or payments. No legal advice. No claim of qualification/suitability beyond verified public facts. No external action without separate explicit owner execution instruction.

**Owner must explicitly confirm or revise these fields.** If owner confirms, record the exact confirmed values in the authoritative form and re-run validators.
