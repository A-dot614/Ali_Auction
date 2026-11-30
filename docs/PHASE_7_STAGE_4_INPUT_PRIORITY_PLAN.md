# Phase 7 Stage 4 — Input Priority and Dependency Plan — AliAuction.ca

**Date:** 2026-11-22.
**Status:** STAGE 4 DOCUMENTATION COMPLETE / 0 of 48 inputs provided / 0 of 5 acknowledgments acknowledged / ALL LAUNCH LEVELS NO-GO.
**Scope:** Documentation, inventory and controlled owner-input collection only. No application implementation, configuration, deployment, provider engagement, external communication or launch authorization.
**Source documents:** `PHASE_6_DECISION_REGISTER.md`, `PHASE_6_OWNER_DECISION_PACK.md`, `PHASE_6_OWNER_INPUT_TRACKER.md`, `PHASE_6_OWNER_ACTION_PLAN.md`, `PHASE_6_RELEASE_READINESS.md`, and the Phase 7 Stage 1, Stage 2 and Stage 3 progress, audit and test reports.

This plan groups all 48 inputs into the eleven Stage 4 categories. It is an additional overlay only: the original Phase 6 `Priority` (P0/P1/P2/OPTIONAL), `Priority basis`, `Needed by` value and Stage 2 A/B/C decision overlay (28 / 9 / 10) are unchanged.

---

## 1. Category summary

| # | Stage 4 category | Inputs | Count |
|---:|---|---|---:|
| 1 | Business and auction policy | IN-01, IN-02, IN-03, IN-04, IN-05, IN-06, IN-07, IN-08 | 8 |
| 2 | Legal, privacy and Canadian regulatory review | IN-12, IN-15, IN-18, IN-35, IN-47 | 5 |
| 3 | Payment, refunds, commission and payouts | IN-09, IN-10, IN-11, IN-12, IN-13, IN-22, IN-23, IN-24, IN-25 | 9 |
| 4 | Identity, seller verification and document retention | IN-14, IN-15, IN-18, IN-20 | 4 |
| 5 | Security, authentication and token architecture | IN-16, IN-17, IN-19, IN-44, IN-48 | 5 |
| 6 | Email, notifications and monitoring | IN-29, IN-30, IN-39, IN-40 | 4 |
| 7 | Infrastructure, hosting, DNS, TLS and proxy trust | IN-27, IN-28, IN-31, IN-32, IN-33 | 5 |
| 8 | Backups, retention, RPO/RTO and restore testing | IN-36, IN-37, IN-38 | 3 |
| 9 | Performance, load testing and accessibility | IN-41, IN-42, IN-43 | 3 |
| 10 | Mobile distribution and release identity | IN-21, IN-34, IN-45 | 3 |
| 11 | Beta operations, support and incident response | IN-08, IN-20, IN-26, IN-46 | 4 |
| — | Cross-cutting note | IN-08, IN-12, IN-15, IN-18 and IN-20 appear in more than one category; no ID was duplicated, merged or renumbered. | — |

## 2. Original priority preserved (no reclassification)

| Original priority | Count | Earliest gate |
|---|---:|---|
| P0 | 22 | Internal beta, staging, restore drill or release identity (includes all five acknowledgments) |
| P1 | 27 | Invited beta |
| P2 | 4 | Production |
| OPTIONAL | 0 | No item is optional |

The Stage 4 categories and answerability classes below do **not** downgrade, upgrade or substitute any original priority. Every P1 and P2 item remains a hard blocker at its original level and at every later level.

## 3. Answerability and dependency classes

| Class | Meaning | Inputs | Count |
|---|---|---|---:|
| Owner can answer directly | direct | IN-01, IN-02, IN-04, IN-05, IN-06, IN-07, IN-09, IN-14, IN-19, IN-26, IN-27, IN-47, IN-48 | 13 |
| Owner must provide a numeric or written policy | numeric_or_written_policy | IN-03, IN-08, IN-10, IN-11, IN-12, IN-13, IN-15, IN-16, IN-18, IN-20, IN-21, IN-23, IN-24, IN-30, IN-31, IN-32, IN-33, IN-34, IN-36, IN-37, IN-39, IN-40, IN-41, IN-43, IN-45, IN-46 | 26 |
| Qualified professional review required | qualified_professional | IN-12, IN-15, IN-17, IN-18, IN-20, IN-35, IN-43, IN-44 | 8 |
| External provider information required | external_provider | IN-22, IN-23, IN-24, IN-25, IN-26, IN-28, IN-29, IN-30, IN-31, IN-32, IN-33, IN-34, IN-44 | 13 |
| Evidence must be produced by a future controlled test | future_controlled_test | IN-11, IN-13, IN-24, IN-29, IN-30, IN-38, IN-39, IN-42, IN-43, IN-44, IN-45, IN-47 | 12 |
| Not yet safely answerable | not_yet_safely_answerable | IN-10, IN-11, IN-15, IN-22, IN-25, IN-28, IN-33, IN-38, IN-42, IN-44, IN-45, IN-46 | 12 |
| — | Note | Classes are not mutually exclusive in the source metadata: an input may need both professional review and a controlled test. The primary class shown in section 4 is the first applicable in the order not-safe → controlled test → professional → external → written policy → direct. | — |

## 4. Per-input priority and answerability overlay

| Input ID | Original priority | Needed by (verbatim) | Stage 4 category | Primary answerability class | Blocks | Safe next action |
|---|---|---|---|---|---|---|
| IN-01 | P0 | Internal beta | 1 | Owner can answer directly | Internal beta, invited beta, production (cumulative) | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |
| IN-02 | P0 | Internal beta | 1 | Owner can answer directly | Internal beta, invited beta, production (cumulative) | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |
| IN-03 | P1 | Invited beta | 1 | Owner must provide a numeric or written policy | Invited beta, production (cumulative) | Ask the owner for the written or numeric value in the tracker format plus owner/reference and date. Do not supply a placeholder or default. |
| IN-04 | P1 | Invited beta | 1 | Owner can answer directly | Invited beta, production (cumulative) | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |
| IN-05 | P1 | Invited beta | 1 | Owner can answer directly | Invited beta, production (cumulative) | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |
| IN-06 | P1 | Invited beta | 1 | Owner can answer directly | Invited beta, production (cumulative) | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |
| IN-07 | P1 | Invited beta | 1 | Owner can answer directly | Invited beta, production (cumulative) | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |
| IN-08 | P1 | Invited beta | 1, 11 | Owner must provide a numeric or written policy | Invited beta, production (cumulative) | Ask the owner for the written or numeric value in the tracker format plus owner/reference and date. Do not supply a placeholder or default. |
| IN-09 | P1 | Invited beta | 3 | Owner can answer directly | Invited beta, production (cumulative) | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |
| IN-10 | P1 | Invited beta | 3 | Not yet safely answerable | Invited beta, production (cumulative) | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-11 | P1 | Invited beta | 3 | Not yet safely answerable | Invited beta, production (cumulative) | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-12 | P1 | Invited beta | 2, 3 | Qualified professional review required | Invited beta, production (cumulative) | Ask the owner whether they wish to supply a qualified reviewer/counsel reference. Do not contact, engage or rely on a recommendation; keep NOT PROVIDED until actual evidence is supplied. |
| IN-13 | P1 | Invited beta | 3 | Evidence must be produced by a future controlled test | Invited beta, production (cumulative) | Ask the owner to authorize a future controlled test in writing if desired. Do not execute any test, deployment or drill; keep NOT PROVIDED until evidence is produced and reviewed. |
| IN-14 | P1 | Invited beta | 4 | Owner can answer directly | Invited beta, production (cumulative) | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |
| IN-15 | P1 | Invited beta | 2, 4 | Not yet safely answerable | Invited beta, production (cumulative) | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-16 | P0 | Internal beta | 5 | Owner must provide a numeric or written policy | Internal beta, invited beta, production (cumulative) | Ask the owner for the written or numeric value in the tracker format plus owner/reference and date. Do not supply a placeholder or default. |
| IN-17 | P2 | Production | 5 | Qualified professional review required | Production | Ask the owner whether they wish to supply a qualified reviewer/counsel reference. Do not contact, engage or rely on a recommendation; keep NOT PROVIDED until actual evidence is supplied. |
| IN-18 | P1 | Invited beta | 2, 4 | Qualified professional review required | Invited beta, production (cumulative) | Ask the owner whether they wish to supply a qualified reviewer/counsel reference. Do not contact, engage or rely on a recommendation; keep NOT PROVIDED until actual evidence is supplied. |
| IN-19 | P0 | Internal beta | 5 | Owner can answer directly | Internal beta, invited beta, production (cumulative) | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |
| IN-20 | P1 | Invited beta | 4, 11 | Qualified professional review required | Invited beta, production (cumulative) | Ask the owner whether they wish to supply a qualified reviewer/counsel reference. Do not contact, engage or rely on a recommendation; keep NOT PROVIDED until actual evidence is supplied. |
| IN-21 | P1 | Invited beta | 10 | Owner must provide a numeric or written policy | Invited beta, production (cumulative) | Ask the owner for the written or numeric value in the tracker format plus owner/reference and date. Do not supply a placeholder or default. |
| IN-22 | P1 | Invited beta | 3 | Not yet safely answerable | Invited beta, production (cumulative) | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-23 | P1 | Invited beta | 3 | External provider information required | Invited beta, production (cumulative) | Ask the owner for non-secret provider/reference details and secret-store names only. Do not contact a provider, create an account, set DNS/TLS or send any message. |
| IN-24 | P1 | Invited beta | 3 | Evidence must be produced by a future controlled test | Invited beta, production (cumulative) | Ask the owner to authorize a future controlled test in writing if desired. Do not execute any test, deployment or drill; keep NOT PROVIDED until evidence is produced and reviewed. |
| IN-25 | P1 | Invited beta | 3 | Not yet safely answerable | Invited beta, production (cumulative) | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-26 | P1 | Invited beta | 11 | External provider information required | Invited beta, production (cumulative) | Ask the owner for non-secret provider/reference details and secret-store names only. Do not contact a provider, create an account, set DNS/TLS or send any message. |
| IN-27 | P0 | Internal beta | 7 | Owner can answer directly | Internal beta, invited beta, production (cumulative) | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |
| IN-28 | P0 | Staging | 7 | Not yet safely answerable | Staging prerequisite; production evidence gate | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-29 | P1 | Invited beta | 6 | Evidence must be produced by a future controlled test | Invited beta, production (cumulative) | Ask the owner to authorize a future controlled test in writing if desired. Do not execute any test, deployment or drill; keep NOT PROVIDED until evidence is produced and reviewed. |
| IN-30 | P1 | Invited beta | 6 | Evidence must be produced by a future controlled test | Invited beta, production (cumulative) | Ask the owner to authorize a future controlled test in writing if desired. Do not execute any test, deployment or drill; keep NOT PROVIDED until evidence is produced and reviewed. |
| IN-31 | P0 | Staging | 7 | External provider information required | Staging prerequisite; production evidence gate | Ask the owner for non-secret provider/reference details and secret-store names only. Do not contact a provider, create an account, set DNS/TLS or send any message. |
| IN-32 | P0 | Staging | 7 | External provider information required | Staging prerequisite; production evidence gate | Ask the owner for non-secret provider/reference details and secret-store names only. Do not contact a provider, create an account, set DNS/TLS or send any message. |
| IN-33 | P2 | Production | 7 | Not yet safely answerable | Production | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-34 | P1 | Invited beta | 10 | External provider information required | Invited beta, production (cumulative) | Ask the owner for non-secret provider/reference details and secret-store names only. Do not contact a provider, create an account, set DNS/TLS or send any message. |
| IN-35 | P0 | Internal beta | 2 | Qualified professional review required | Internal beta, invited beta, production (cumulative) | Ask the owner whether they wish to supply a qualified reviewer/counsel reference. Do not contact, engage or rely on a recommendation; keep NOT PROVIDED until actual evidence is supplied. |
| IN-36 | P0 | Restore drill | 8 | Owner must provide a numeric or written policy | Restore-drill prerequisite; production evidence gate | Ask the owner for the written or numeric value in the tracker format plus owner/reference and date. Do not supply a placeholder or default. |
| IN-37 | P0 | Restore drill | 8 | Owner must provide a numeric or written policy | Restore-drill prerequisite; production evidence gate | Ask the owner for the written or numeric value in the tracker format plus owner/reference and date. Do not supply a placeholder or default. |
| IN-38 | P0 | Restore drill | 8 | Not yet safely answerable | Restore-drill prerequisite; production evidence gate | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-39 | P0 | Internal beta | 6 | Evidence must be produced by a future controlled test | Internal beta, invited beta, production (cumulative) | Ask the owner to authorize a future controlled test in writing if desired. Do not execute any test, deployment or drill; keep NOT PROVIDED until evidence is produced and reviewed. |
| IN-40 | P0 | Internal beta | 6 | Owner must provide a numeric or written policy | Internal beta, invited beta, production (cumulative) | Ask the owner for the written or numeric value in the tracker format plus owner/reference and date. Do not supply a placeholder or default. |
| IN-41 | P1 | Invited beta | 9 | Owner must provide a numeric or written policy | Invited beta, production (cumulative) | Ask the owner for the written or numeric value in the tracker format plus owner/reference and date. Do not supply a placeholder or default. |
| IN-42 | P1 | Invited beta | 9 | Not yet safely answerable | Invited beta, production (cumulative) | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-43 | P1 | Invited beta | 9 | Evidence must be produced by a future controlled test | Invited beta, production (cumulative) | Ask the owner to authorize a future controlled test in writing if desired. Do not execute any test, deployment or drill; keep NOT PROVIDED until evidence is produced and reviewed. |
| IN-44 | P2 | Production | 5 | Not yet safely answerable | Production | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-45 | P0 | Release | 10 | Not yet safely answerable | Release identity gate for all three levels | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-46 | P0 | Internal beta | 11 | Not yet safely answerable | Internal beta, invited beta, production (cumulative) | Hold and explain the outstanding dependency. Do not propose a value or infer an answer from an approved decision; wait for the dependency to clear. |
| IN-47 | P0 | Staging | 2 | Evidence must be produced by a future controlled test | Staging prerequisite; production evidence gate | Ask the owner to authorize a future controlled test in writing if desired. Do not execute any test, deployment or drill; keep NOT PROVIDED until evidence is produced and reviewed. |
| IN-48 | P2 | Production | 5 | Owner can answer directly | Production | Ask the owner for the exact tracker value plus owner/reference and date; record only the explicit response. No configuration change. |

## 5. Safe owner queue (documentation collection order)

Ordering rule: original Phase 6 priority first (P0 → P1 → P2), then authoritative tracker row order within the priority. This is a collection-order overlay; it does not change any status or blocking field.

| Queue | Priority | First | Last | Count | Safe to request now |
|---:|---|---|---|---:|---|
| 1 | P0 | IN-01 | IN-47 | 17 | Yes, subject to the per-input class in section 4 and the one-at-a-time protocol. |
| 2 | P1 | IN-03 | IN-43 | 27 | Yes, subject to the per-input class in section 4 and the one-at-a-time protocol. |
| 3 | P2 | IN-17 | IN-48 | 4 | Yes, subject to the per-input class in section 4 and the one-at-a-time protocol. |

**First queue item:** `IN-01 — Auction format approval` (P0, `Needed by: Internal beta`, class: owner can answer directly). It is safe to request now because the owner can supply the written format approval plus owner/reference and date with no provider, professional, deployment or configuration action. Decision D-01 is already `APPROVED`; that approval does **not** complete IN-01.

## 6. Inputs by required evidence source

| Source of evidence | Inputs | Collection rule |
|---|---|---|
| Owner can answer directly | IN-01, IN-02, IN-04, IN-05, IN-06, IN-07, IN-09, IN-14, IN-19, IN-27, IN-48 | Record the exact owner response with owner/reference and UTC timestamp; no external action. |
| Owner must provide a numeric or written policy | IN-03, IN-08, IN-16, IN-21, IN-36, IN-37, IN-40, IN-41 | Record the written or numeric value verbatim; no placeholder or inferred default. |
| Qualified professional review required | IN-12, IN-17, IN-18, IN-20, IN-35 | Keep `NOT PROVIDED` until actual qualified review or counsel findings are supplied. Do not contact or engage anyone. |
| External provider information required | IN-23, IN-26, IN-31, IN-32, IN-34 | Record non-secret provider details and secret-store **names only**. No account, DNS, TLS, email, credential or provider contact. |
| Evidence must be produced by a future controlled test | IN-13, IN-24, IN-29, IN-30, IN-39, IN-43, IN-47 | Keep `NOT PROVIDED` until a future controlled test produces reviewed evidence. Do not run tests, drills, deployments or load/Mail/provider validation. |
| Not yet safely answerable | IN-10, IN-11, IN-15, IN-22, IN-25, IN-28, IN-33, IN-38, IN-42, IN-44, IN-45, IN-46 | Hold. Explain the dependency and do not propose a value until it clears. |

---

**Result:** all 48 inputs classified without altering the original P0/P1/P2 counts (22 / 27 / 4), the original `Needed by` values or the A 28 / B 9 / C 10 decision overlay. Launch status: **INTERNAL BETA NO-GO · INVITED BETA NO-GO · PRODUCTION NO-GO**.
