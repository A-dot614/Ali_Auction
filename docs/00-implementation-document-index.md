# AliAuction.ca — Implementation Documentation Index

**Product:** AliAuction.ca  
**Company:** AliAuction Inc.  
<<<<<<< HEAD
**Document set:** Software implementation planning pack  
**Status:** Updated technology baseline — for product, engineering, design and business review  
=======
**Source business plan:** AliAuction.ca Business Plan 2026–2029, prepared April 2026  
**Document set:** Software implementation planning pack  
**Status:** Draft for product, engineering, design and business review  
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
**Classification:** Confidential — For Authorized Recipients Only

## Purpose

<<<<<<< HEAD
This documentation pack is the implementation blueprint for AliAuction.ca. It guides product discovery, UX/UI, backend and frontend implementation, database design, integrations, QA and deployment. Business rules not yet approved remain labelled as assumptions, proposals or decisions required.

## Approved project technology stack

The project stack specified by the project owner is:

| Layer | Technology | Responsibility |
|---|---|---|
| Source control / collaboration | GitHub | Repository, issues, pull requests and code review |
| Backend | Laravel 13 (PHP) | Business logic, authentication, authorization, services and REST API |
| Web frontend | React.js + TypeScript | Browser-based marketplace, buyer/seller/admin interfaces |
| API style | REST APIs | JSON over HTTPS; versioned resource endpoints |
| Database | PostgreSQL 16 | Durable relational data and transactional consistency |
| Queue / cache | Redis | Laravel queue backend, cache, rate-limit and coordination support |
| Containers | Docker | Consistent local, CI and deployment environments |
| Mobile | Flutter | Android and iOS applications consuming the same REST API |

**Important implementation alignment:** Do not introduce Node.js/Express as the backend, Next.js as the web framework, GraphQL as the application API, React Native as the mobile framework, or a second primary database. React.js is the web UI; TypeScript is used for frontend code. Laravel 13 is the backend application. PostgreSQL 16 is the primary database.

For real-time auction updates, use Laravel broadcasting with Laravel Reverb (or another explicitly approved compatible WebSocket service) as a supporting component. It does not replace REST APIs or PostgreSQL. Use Laravel's Redis-backed queue for asynchronous jobs. The precise frontend build tool and authentication approach should be confirmed during implementation; Laravel Sanctum is the default recommendation for first-party React/Flutter API authentication, subject to token/session design review.
=======
This documentation pack translates the supplied business plan into a practical software-development blueprint for a working web application. It is intended to guide product discovery, UX/UI design, backend and frontend implementation, database design, integrations, QA and deployment.

The business plan is the source for the business concept, proposed technology stack, revenue model, planned capabilities and high-level delivery phases. Where the business plan does not define implementation-level behaviour, this pack labels the item as an **assumption**, **proposal** or **decision required** rather than presenting it as an approved business rule.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718

## Documents

| File | Purpose |
|---|---|
| `01-product-requirements-document.md` | Product vision, goals, scope, functional and non-functional requirements, acceptance criteria |
| `02-epics-user-stories.md` | Epics, user stories and testable acceptance criteria |
<<<<<<< HEAD
| `03-system-architecture.md` | Laravel/React/Flutter architecture, services, deployment topology and data flows |
| `04-database-design.md` | PostgreSQL 16 entities, relationships, constraints, indexes and data lifecycle |
| `05-postgresql-starter-schema.sql.md` | Starter SQL DDL; review and translate into Laravel migrations before production |
| `06-api-specification.md` | REST API conventions, endpoints, request/response examples, errors and real-time events |
| `07-auction-engine-and-business-rules.md` | Auction lifecycle, bidding, proxy bidding, increments, reserves, extensions and settlement rules |
| `08-user-flows-and-screen-inventory.md` | Key journeys and screen inventory for web and mobile UX |
| `09-roles-permissions-and-admin.md` | Roles, permission matrix and administrative controls |
| `10-security-privacy-and-compliance.md` | Security requirements, privacy controls, payment boundaries and compliance workstream |
| `11-third-party-integrations.md` | Payments, shipping, email/SMS, search, analytics and AI integration plans |
| `12-frontend-implementation-guide.md` | React.js + TypeScript web application structure, state, forms, accessibility and responsive UI |
| `13-devops-and-deployment-plan.md` | Docker, GitHub Actions CI/CD, environments, hosting, observability and backups |
| `14-testing-and-quality-plan.md` | Backend, web, mobile, API, concurrency, performance and security test strategy |
=======
| `03-system-architecture.md` | Proposed application architecture, services, deployment topology and data flows |
| `04-database-design.md` | PostgreSQL entities, relationships, constraints, indexes and data lifecycle |
| `05-postgresql-starter-schema.sql.md` | Starter SQL DDL for core entities; review and split into migrations before production |
| `06-api-specification.md` | API conventions, GraphQL domains, sample operations, errors and real-time events |
| `07-auction-engine-and-business-rules.md` | Auction lifecycle, bidding, proxy bidding, increments, reserves, extensions and settlement rules |
| `08-user-flows-and-screen-inventory.md` | Key journeys and screen inventory for web application UX |
| `09-roles-permissions-and-admin.md` | Roles, permission matrix and administrative controls |
| `10-security-privacy-and-compliance.md` | Security requirements, privacy controls, payment boundaries and compliance workstream |
| `11-third-party-integrations.md` | Payments, shipping, email/SMS, search, analytics and AI integration plans |
| `12-frontend-implementation-guide.md` | Next.js application structure, state, forms, accessibility and responsive UI |
| `13-devops-and-deployment-plan.md` | Environments, Docker, CI/CD, AWS Canada, Kubernetes, observability and backups |
| `14-testing-and-quality-plan.md` | Test strategy, critical scenarios, performance, security and release gates |
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
| `15-delivery-roadmap.md` | Phased implementation plan, milestones, dependencies and definition of done |
| `16-assumptions-decisions-and-open-questions.md` | Items that must be decided before or during implementation |

## How to use this pack

<<<<<<< HEAD
1. Review the PRD and assumptions/open-questions register with the business owner.
2. Confirm MVP scope and explicitly defer later-phase features.
3. Approve auction and payment rules before implementing bid settlement or charging users.
4. Review the PostgreSQL model and convert the starter schema into ordered Laravel migrations.
5. Define REST API contracts before implementing React and Flutter screens.
6. Convert user stories into GitHub issues with owners, estimates and milestones.
7. Use the testing and release documents as mandatory acceptance gates.

## Implementation baseline

- Laravel 13 / PHP backend, organized as a modular monolith.
- React.js + TypeScript web frontend.
- Flutter mobile applications for Android and iOS.
- REST APIs using JSON over HTTPS.
- PostgreSQL 16 as the source of truth.
- Redis as Laravel queue backend and supporting cache/coordination store.
- Docker for local development, CI and deployable containers.
- GitHub for source control, pull requests, issues and GitHub Actions CI/CD.
- Laravel broadcasting / Reverb may be used for real-time auction events, subject to deployment design.

Payment, shipping, cloud hosting, search and monitoring providers remain integration/deployment decisions; they are not additional core application languages or frameworks.
=======
1. Review the PRD and the assumptions/open-questions register with the business owner.
2. Confirm MVP scope and explicitly defer later-phase features.
3. Approve the auction and payment rules before implementing bid settlement or charging users.
4. Review the data model and SQL with the backend engineer before creating production migrations.
5. Convert user stories into tickets with owners, estimates and sprint milestones.
6. Use the testing and release documents as mandatory acceptance gates.

## Source-derived baseline

The supplied business plan proposes:
- React.js / Next.js, Tailwind CSS and a PWA for the web experience.
- Node.js with Express, GraphQL, PostgreSQL, Redis and Socket.io.
- AWS Canada (`ca-central-1`) infrastructure.
- Stripe Connect and PayPal Business for payments.
- Elasticsearch for search.
- React Native mobile applications in a later phase.
- Docker, Kubernetes, GitHub Actions and Datadog for DevOps/monitoring.
- Timed auctions, proxy bidding, seller dashboards, watchlists, notifications, shipping labels, live auctions, recommendations, escrow for high-value items, image categorization and fraud detection.

These are the plan's proposed choices, not proof that services, contracts, compliance controls or integrations are already active.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718

## Important implementation warning

This is a planning specification, not a legal opinion, final security certification, production-ready payment/escrow design or complete executable application. Payment flows, escrow terminology, privacy obligations, taxes, consumer protection, marketplace liability, auction law, refunds and seller verification require qualified Canadian legal, tax, payment and compliance review before launch.
<<<<<<< HEAD


## Phase 7 Stages 1–3 — Decision baseline, evidence and reconciliation

| Document | Purpose |
|---|---|
| `PHASE_7_STAGE_1_BASELINE.md` | Completed Stage 1 technical and launch-state baseline; no code, configuration or launch change. |
| `PHASE_7_STAGE_2_APPROVAL_EVIDENCE_AUDIT.md` | Provenance verification for D-02, D-03, D-18 and D-34; distinguishes approval evidence from legal and security approval. |
| `PHASE_7_STAGE_2_DECISION_REPORT.md` | Current Stage 2 reconciliation of all 47 decisions, all 48 inputs and all five acknowledgments; records outstanding blockers, the resolved IN-A1-first path and the IN-A1/IN-A2/IN-A3/IN-A4/IN-A5 acknowledgment addenda. |
| `PHASE_7_STAGE_2_IN_A1_ACKNOWLEDGMENT.md` | Exact IN-A1 wording, owner response `YES`, acknowledgment date, scope limits and preserved remaining holds. |
| `PHASE_7_STAGE_2_NEXT_ACTION_REVIEW.md` | Post-IN-A1 verification of counts, authoritative hold instruction, next-action finding, the specific authorization required to continue and the IN-A2-only/IN-A3-only/IN-A4-only/IN-A5-only addenda. |
| `PHASE_7_STAGE_2_IN_A2_ACKNOWLEDGMENT.md` | Exact IN-A2 wording, owner response `yes`, acknowledgment date, scope limits and preserved remaining holds. |
| `PHASE_7_STAGE_2_POST_IN_A2_AUTHORIZATION_REVIEW.md` | Read-only post-IN-A2 verification of counts, no-next-action finding, IN-A3 status, remaining holds, required owner authorization and the later IN-A3-only/IN-A4-only/IN-A5-only addenda. |
| `PHASE_7_STAGE_2_IN_A3_ACKNOWLEDGMENT.md` | Exact IN-A3 wording, owner response `yes`, acknowledgment date, scope limits and preserved remaining holds. |
| `PHASE_7_STAGE_2_IN_A4_ACKNOWLEDGMENT.md` | Exact IN-A4 wording, owner response `yes`, acknowledgment date, scope limits and preserved remaining holds. |
| `PHASE_7_STAGE_2_IN_A5_ACKNOWLEDGMENT.md` | Exact IN-A5 wording, owner response `yes`, acknowledgment date, scope limits and preserved remaining holds. |
| `PHASE_7_STAGE_3_OWNER_DECISION_LOG.md` | Exact question, displayed summary, explicit YES, owner/reference and verbatim rationale for the 42 individually logged decisions. |

## Phase 7 Stage 4 — Owner inputs and acknowledgments

| Document | Purpose |
|---|---|
| `PHASE_7_STAGE_4_INPUT_INVENTORY.md` | Authoritative inventory of all 48 owner inputs with exact wording, dependencies, type, blocking gates, evidence requirement and safe next action. |
| `PHASE_7_STAGE_4_INPUT_PRIORITY_PLAN.md` | Eleven-category Stage 4 overlay, preserved P0/P1/P2 priorities, answerability classes and collection queue. |
| `PHASE_7_STAGE_4_ACKNOWLEDGMENT_GUIDE.md` | Exact wording, consequences, related records and separate-YES protocol for IN-A1 … IN-A5. |
| `PHASE_7_STAGE_4_OWNER_WORKFLOW.md` | One-at-a-time collection protocol, evidence rules and safety boundaries. |
| `PHASE_7_STAGE_4_PROGRESS.md` | Running capture history; historical start was 0/48 inputs and 0/5 acknowledgments with IN-01 first; current verified state is 20/48 inputs provided and 5/5 acknowledged (`IN-A1`, `IN-A2`, `IN-A3`, `IN-A4`, `IN-A5`). |
| `PHASE_7_STAGE_4_TEST_REPORT.md` | Validation commands, exit codes and actual outputs. |
| `PHASE_7_STAGE_4_COMPLETE_MISSING_INPUTS_GUIDE.md` | Verified status summary, complete requirements for all 28 `NOT PROVIDED` inputs, actionable groups, acknowledgment requirements, IN-10 dependency analysis and recommended next action. |
| `PHASE_7_STAGE_4_COMPLETE_48_INPUT_AUDIT.md` | Complete 48-input audit with exact tracker titles and requirements, statuses, recorded answers, timestamps, confirmation evidence, dependencies, answerability classes, next permitted actions and the first permitted collection action. |

Stage 4 is documentation and controlled owner-input collection only. It does not authorize implementation, configuration, deployment, provider engagement, external communications or launch. All launch levels remain INTERNAL BETA NO-GO · INVITED BETA NO-GO · PRODUCTION NO-GO.

## Phase 7 Post-Acknowledgment Review

| Document | Purpose |
|---|---|
| `PHASE_7_POST_ACKNOWLEDGMENT_NEXT_ACTION_PLAN.md` | Read-only post-acknowledgment review of all five acknowledgments, 28 missing inputs, 12 holds, external evidence gaps, remaining launch blockers and prioritized candidate owner actions; recommends IN-35 qualified legal/privacy review commissioning only, without executing it or changing any status. |
| `PHASE_7_IN_35_LEGAL_PRIVACY_REVIEW_COMMISSIONING_REQUEST.md` | Draft internal IN-35 commissioning request and supporting scope material; preserves the exact owner authorization wording, adds the 2026-11-26 finalization addendum with the 20-topic scope, reviewer qualifications and required deliverables, and records the decisions required before any external contact, fee, engagement or information sharing. Not sent, not legal advice and not proof of compliance. |
| `PHASE_7_IN_35_OWNER_AUTHORIZATION_DECISIONS.md` | Draft owner decision register for reviewer selection, information-sharing classes, secure communication, fees, deadlines, engagement terms and six separately bounded permissions; all fields remain OWNER DECISION REQUIRED and no external action is authorized. |
| `PHASE_7_IN_35_OWNER_DECISION_WORKSHEET.md` | Draft owner decision worksheet with A1–A5, B1–B7, C1–C6, D1–D7, E3/E5/E6/E7 and F1–F6 permissions; includes recommendations, risks, undecided/external-action columns and status key. No decisions marked OWNER APPROVED. |
| `PHASE_7_IN_35_OWNER_DECISION_SUMMARY.md` | Plain-language owner-facing summary of IN-35 blockers, missing policy drafts, required decisions, recommended approach, expected deliverables, IN-35 completion evidence and consolidated unresolved-decision table. |
| `PHASE_7_IN_35_FINAL_OWNER_DECISION_RESPONSE.md` | Concise fillable final owner response form for A1–A5, B1–B7, C1–C6, D1–D7, E3/E5/E6/E7 and F1–F6; includes recommendations-only labels, exact response fields, external-action/prerequisite columns, six-deliverable table, and copy/paste response block. No decisions pre-approved. |
| `PHASE_7_IN_35_OWNER_RESPONSE_VERIFICATION.md` | 2026-11-26 verification of the final owner response form: authoritative baseline, response-inspection result, per-decision authorization matrix, six-permission verification, IN-35 deliverable status, and validation. No owner responses filled; no external action authorized. |
| `PHASE_7_IN_35_REMAINING_OWNER_ACTIONS.md` | 2026-11-26 remaining owner actions report: no decisions fully answered, no permissions approved, missing details, no conflicts found, IN-35 evidence still required, and exact next owner decision needed. |
| `PHASE_7_FINAL_CLOSEOUT_AND_COMPLETION_READINESS.md` | 2026-11-26 final Phase 7 closeout and completion readiness report: authoritative snapshot, owner-response status, IN-35 requirements, launch blockers, exact next owner actions, validation evidence, and stop condition. Assessment: PARTIALLY COMPLETE/BLOCKED; OWNER RESPONSE REQUIRED — NO EXTERNAL ACTION AUTHORIZED. |
| `PHASE_7_OWNER_RESPONSE_VERIFICATION_AFTER_COMPLETION.md` | 2026-11-26 verification of owner-completed response form: form still blank/incomplete, all A1–A5/B1–B7/C1–C6/D1–D7/E3/E5/E6/E7/F1–F6 INCOMPLETE/NOT AUTHORIZED, no approvals inferred, IN-35 evidence missing, Phase 7 PARTIALLY COMPLETE/BLOCKED. |
| `PHASE_7_MAXIMUM_EXECUTION_FINAL_REPORT.md` | 2026-11-26 maximum safe local Phase 7 execution report: verified baseline unchanged, local tests/audits/docker validation executed, composer CVEs remediated, staging env example deduped, IN-35 owner form still blank, F1-F6 not authorized, Phase 7 not fully complete. |
| `PHASE_7_IN_35_TECHNICAL_EVIDENCE_PACKAGE.md` | 2026-11-26 internal technical evidence package for IN-35 counsel review: factual code/config/migration-observed data flows, controls, payments, auctions, logging, retention, backups, third parties, limitations, and doc discrepancies. INTERNAL TECHNICAL EVIDENCE — NOT LEGAL ADVICE — NOT COUNSEL APPROVED. |
| `PHASE_7_FINAL_OWNER_ACTION_PACK.md` | 2026-11-26 consolidated owner action pack: existing blank owner response form reference, 28 NOT PROVIDED inputs with holds, F1-F6 independent permission matrix, IN-35 counsel evidence checklist, external evidence inventory. No external actions authorized. |
| `PHASE_7_FINAL_EVIDENCE_INDEX.md` | 2026-11-26 final evidence index mapping Phase 7 requirements to VERIFIED/PARTIALLY VERIFIED/NOT VERIFIED/OWNER/COUNSEL/EXTERNAL/NOT AUTHORIZED status with evidence paths, commands, dates, limitations. |
| `legal/counsel-review-drafts/01-TERMS-AND-CONDITIONS-DRAFT.md` | 2026-11-26 DRAFT — NOT LEGALLY APPROVED Terms and Conditions counsel-review draft. Not legal advice; not for publication. |
| `legal/counsel-review-drafts/02-PRIVACY-POLICY-DRAFT.md` | 2026-11-26 DRAFT — NOT LEGALLY APPROVED Privacy Policy counsel-review draft. Not legal advice; not for publication. |
| `legal/counsel-review-drafts/03-AUCTION-RULES-DRAFT.md` | 2026-11-26 DRAFT — NOT LEGALLY APPROVED Auction Rules counsel-review draft. Not legal advice; not for publication. |
| `legal/counsel-review-drafts/04-REFUND-CANCELLATION-POLICY-DRAFT.md` | 2026-11-26 DRAFT — NOT LEGALLY APPROVED Refund/Cancellation Policy counsel-review draft. Not legal advice; not for publication. |
| `legal/counsel-review-drafts/05-KYC-SELLER-VERIFICATION-NOTICE-DRAFT.md` | 2026-11-26 DRAFT — NOT LEGALLY APPROVED KYC/Seller Verification Notice counsel-review draft. Not legal advice; not for publication. |
| `legal/counsel-review-drafts/06-RETENTION-DELETION-SCHEDULE-DRAFT.md` | 2026-11-26 DRAFT — NOT LEGALLY APPROVED Retention/Deletion Schedule counsel-review draft. Not legal advice; not for publication. |
| `PHASE_7_OWNER_FINAL_DECISION_GUIDE.md` | 2026-11-26 item-by-item owner decision guide reproducing exact A1–A5,B1–B7,C1–C6,D1–D7,E3/E5/E6/E7,F1–F6 fields/choices, missing-input matrix, and external evidence closure checklist. No answers filled. |
| `PHASE_7_OWNER_RESPONSE_TEMPLATE.md` | 2026-11-26 copy-ready owner response template with authoritative questions/allowed choices and blank decision fields. TEMPLATE ONLY — NOT AN APPROVAL RECORD. |
| `PHASE_7_BLOCKER_REGISTER.md` | 2026-11-26 complete Phase 7 blocker register classifying every mandatory blocker (complete/locally actionable/owner decision/owner authorization/counsel/provider/independent review/held/blocked) with evidence, prerequisites, and closure conditions. |
| `PHASE_7_IN_35_COUNSEL_HANDOFF_PACKAGE.md` | 2026-11-26 local-only IN-35 counsel handoff package index. NOT SHARED, not counsel-reviewed, no counsel contacted/engaged; sharing requires owner decisions and separate explicit execution instruction. |
| `PHASE_7_EXTERNAL_EVIDENCE_AND_TESTING_READINESS.md` | 2026-11-27 external/provider/counsel/independent-testing readiness package: public-source counsel comparison (no contact), provider evidence checklists, independent test SOW/acceptance criteria, closure matrix summary. No external actions performed. |
| `PHASE_7_FINAL_CLOSURE_ACTION_PACK.md` | 2026-11-27 single authoritative closure action package: verified baseline, local evidence, unresolved owner-input register, A1 missing details/proposal (not recorded), 12 hold decisions, IN-35 counsel checklist, provider/independent review checklists, mobile release blockers, dependency-ordered closure path, launch gates. |
| `PHASE_7_OWNER_DECISION_COMPLETION_WORKBOOK.md` | 2026-11-27 owner-fillable Phase 7 decision workbook: A1 completion fields (exact APPROVE preserved), A2-F6/B/C/D/E/F entries, 28 unresolved inputs, 12 individual hold decisions, F1-F6 separate execution authorization, IN-35 counsel evidence checklist. No responses invented/recorded; statuses unchanged. |
| `PHASE_7_GROUP_1_OWNER_DECISION_COMPLETION_PACK.md` | 2026-11-27 owner-ready Group 1 decision & authorization request (`A1` 5 missing fields preserved `NOT ANSWERED`, `A2–A5`, and separate `F1` execution authorization `NOT AUTHORIZED`), strictly using `PHASE_7_OWNER_DECISION_COMPLETION_WORKBOOK.md` terminology; draft request only, no responses recorded and `F1` not executed. |
| `.github/scripts/phase7_owner_workbook_validate.py` | Read-only workbook completeness/structure validator; never mutates authoritative records. `--require-complete` exits nonzero for incomplete template. |
| `.github/scripts/test_phase7_owner_workbook_validate.py` | Unit tests for workbook validator (ok, missing file, require-complete, missing anchor). |

## Scripts and validators

| File | Purpose |
|---|---|
| `.github/scripts/scan-secrets.sh` | Lightweight tracked-file secret scan for staged CI-style checks. |
| `.github/scripts/phase7_in35_validate.py` | Durable Phase 7/IN-35 invariant validator (decisions/inputs/holds/acks/A1-F6 form, IN-35 status, draft unapproved markers, key docs). Supports `--strict` and `--root`. Exits nonzero on failed invariants; never repairs owner records. |
| `.github/scripts/test_phase7_in35_validate.py` | Unit tests for the durable Phase 7/IN-35 validator (pass case, IN-35 tamper detection, hold tamper detection). |

=======
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
