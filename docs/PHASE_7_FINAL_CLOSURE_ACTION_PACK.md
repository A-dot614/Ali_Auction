# Phase 7 Final Closure Action Pack — AliAuction.ca

**Created:** 2026-11-27  
**Workspace:** `/home/bilal/development/ALI_Auction`  
**Status:** `PHASE 7: PARTIALLY COMPLETE / BLOCKED`  
**Purpose:** Single authoritative closure action package consolidating verified baseline, local evidence, unresolved owner/counsel/provider/independent-review/hold actions, and dependency-ordered closure path. No statuses changed without evidence; no holds released; no external actions performed.

## 1. Verified starting baseline (reverified 2026-11-27)

| Item | Verified state | Evidence |
|---|---|---|
| Workspace / Git | `/home/bilal/development/ALI_Auction`; not a Git repo | `pwd`; `git rev-parse --is-inside-work-tree` → fatal |
| Decisions | 47/47 approved; D-34 `APPROVED PATH ONLY`; D-18 product-policy only; D-35 not legal compliance | `docs/PHASE_6_DECISION_REGISTER.md`; validator |
| Inputs | 48 total: 20 PROVIDED / 28 NOT PROVIDED | `docs/PHASE_7_STAGE_4_COMPLETE_48_INPUT_AUDIT.md`; validator |
| Acknowledgments | 5/5 complete, understanding-only | `docs/PHASE_6_OWNER_INPUT_TRACKER.md`; validator |
| IN-35 | `NOT PROVIDED` | audit row IN-35; validator |
| A1 | Exact response `APPROVE` preserved; incomplete (responsible person/role, exact scope, limits/exclusions NOT PROVIDED); `OWNER DECISION REQUIRED` | `docs/PHASE_7_IN_35_FINAL_OWNER_DECISION_RESPONSE.md`; `docs/PHASE_7_OWNER_RESPONSE_VERIFICATION_AFTER_COMPLETION.md` |
| F1–F6 | `NOT AUTHORIZED` | form/owner action pack/validator |
| Stage 3 | Unstarted | Phase 7 reports/baseline |
| Holds (12) | IN-10,IN-11,IN-15,IN-22,IN-25,IN-28,IN-33,IN-38,IN-42,IN-44,IN-45,IN-46 intact | audit; validator |
| Launch gates | INTERNAL BETA NO-GO; INVITED BETA NO-GO; PRODUCTION NO-GO | Phase 7 reports |

**Discrepancies:** None found against expected baseline. Historical `/tmp` validators missing in environment; replaced by durable `.github/scripts/phase7_in35_validate.py`.

## 2. Work actually completed in this sprint / current execution cycle

- Reverified workspace, Git state, authoritative counts, holds, A1, IN-35, F1-F6. `CLOSED — EVIDENCE VERIFIED` (local verification).
- Durable Phase 7 validator and unit tests present and passing. `CLOSED — EVIDENCE VERIFIED`.
- Local technical checks fresh on 2026-11-27 (see section 3/14): backend Pint/composer validate/audit/phpunit on both SQLite and isolated PostgreSQL 16.15 (`aliauction_test`); frontend typecheck/lint/test/build/npm audit/`dist/` localhost check; flutter analyze/test; docker compose base/prod/layered-staging config with dummy env vars; secret pattern scan. `CLOSED — EVIDENCE VERIFIED` (local scope only).
- Readiness artifacts prepared: external/provider/counsel/independent readiness package; A1 proposed completion marked NOT RECORDED; counsel handoff package; 6 legal drafts retained as `DRAFT — NOT LEGALLY APPROVED`. `CLOSED — EVIDENCE VERIFIED` for preparation only; not execution/evidence of external completion.

## 3. Genuine local defects found/fixed

- **Found/fixed in current engineering pass (2026-11-27):**
  - `backend/app/Models/Listing.php` & `backend/app/Http/Controllers/Api/V1/ListingController.php`: qualified `listings.status`, `listings.published_at`, `listings.id`, `listings.seller_id`, `listings.title`, `listings.description`, and added `->select('listings.*')` on joined auction sorts (`price_asc`, `price_desc`, `ending_soon`) to prevent ambiguous SQL column errors and `auctions.*` attribute collisions; regression-tested (including search+sort+pagination) in `backend/tests/Feature/ListingFlowTest.php`.
  - `backend/app/Services/ListingService.php`: enforced active-category check, `ends_at > starts_at`, and `reserve_price_minor >= starting_price_minor` on `ListingService::update` (matching creation rules); regression-tested in `backend/tests/Feature/ListingFlowTest.php`.
  - `backend/app/Http/Controllers/Api/V1/WatchlistController.php`, `backend/app/Http/Controllers/Api/V1/MeController.php`, & `backend/app/Policies/AuctionPolicy.php`: added `Gate::forUser($request->user())->authorize('view', $auction)` before `authorize('watch', $auction)` in `WatchlistController::store()`, added `whereHas('listing', status = 'published')` filtering to `MeController::watchlist()`/`recentlyViewed()` so moderated or deleted listings are not exposed, and added null-listing guards in `AuctionPolicy::view()`/`bid()`; regression-tested in `backend/tests/Feature/BuyerExperienceTest.php` (`test_watchlist_requires_a_viewable_auction`, `test_watchlist_is_idempotent_on_duplicate_add_and_scoped_on_remove`, `test_watchlist_excludes_moderated_or_soft_deleted_listings_and_blocks_suspended_users`).
  - `backend/database/migrations/2026_11_21_142450_create_financial_ledger_tables.php`: changed `CREATE FUNCTION prevent_financial_ledger_mutation()` to `CREATE OR REPLACE FUNCTION ...` and added `DROP TRIGGER IF EXISTS financial_transactions_immutable ON financial_transactions` so PostgreSQL `migrate:fresh` / `RefreshDatabase` is idempotent instead of failing with `SQLSTATE[42723]: Duplicate function`; raw-SQL trigger immutability and `--step=12` rollback/re-apply verified in `FinancialIntegrityTest` on `PostgreSQL 16.15`.
  - `backend/app/Services/PaymentService.php`: wrapped `Refund::create(...)` inside a nested `DB::transaction(...)` savepoint inside `refund()` so catching a concurrent unique-constraint `QueryException` does not leave PostgreSQL in `SQLSTATE[25P02]` aborted-transaction state during the fallback `Refund::where('idempotency_key', ...)` lookup, and added a service-level positive `amount_minor` guard before calling the gateway; verified on `PostgreSQL 16.15` via `PaymentProviderIdsTest` (`test_unique_violation_returns_existing_refund_without_second_provider_call` and `test_refund_rejects_non_positive_amount_and_rethrows_non_unique_database_errors`). Note: true multi-process concurrency and post-provider-timeout reconciliation remain unverified without load/provider testing (`IN-42` / `IN-22`).
  - `frontend/src/features/auth/AuthPages.tsx`: fixed `LoginPage`, `RegisterPage`, and `ResetPasswordPage` error state so API 422 field validation errors reach `fieldError(...)` instead of being discarded, and set `inputMode="text"` for alphanumeric MFA recovery codes; regression-tested in `frontend/src/features/auth/AuthPages.test.tsx`.
  - `frontend/src/services/api/client.ts`: refactored `resolveApiBaseUrl` to take `{ definedUrl, fallbackUrl }` with `import.meta.env.PROD ? '/api/v1' : 'http://localhost:8000/api/v1'` (so production `dist/` contains zero `http://localhost:8000` fallback string, verified in `dist/`), and rejected protocol-relative (`//`) and non-`http`/`https` schemes; unit-tested in `frontend/src/services/api/client.test.ts`.
- **Previously fixed (recorded, not re-claimed as new):** durable validator tooling added; composer.lock Symfony advisories remediated; `.env.staging.example` duplicate `SESSION_SECURE_COOKIE` removed. Evidence: prior Phase 7 reports, validator, composer audit/test history.
- **Investigated, not fixable without authorization/owner/external action:** Android release signing debug/TODO (`mobile/android/app/build.gradle.kts`) requires IN-34 owner decisions, secure key custody, signing/distribution authorization; mobile production API URL requires owner/env decision; payment/email/hosting/monitoring/backup/mobile provider activation requires owner decisions and separate execution authorization; counsel review/independent tests require external parties and authorizations.

## 4. Local defects investigated but not fixable without authorization

| Area | Finding | Why not locally closable now | Status |
|---|---|---|---|
| Mobile release signing | Android release uses debug signing config TODO | Needs owner IN-34 decision, secure signing key custody, distribution authorization; no secrets generated | OWNER ACTION REQUIRED / NOT AUTHORIZED |
| Mobile production API URL | Release readiness cannot be claimed with placeholder/missing production URL | Requires owner-approved production origin/API URL | OWNER ACTION REQUIRED |
| Payment/email/hosting/monitoring/backup providers | Config shapes/runbooks exist; providers not activated | Requires owner decisions, provider selection, credentials/custody, separate execution authorization | OWNER ACTION REQUIRED / PROVIDER EVIDENCE REQUIRED |
| Legal drafts | 6 drafts exist, factual prep done | Require qualified Canadian counsel review, written evidence, owner acceptance, separate authorization to record IN-35 PROVIDED | COUNSEL REQUIRED / OWNER ACTION REQUIRED |
| Independent reviews | SOWs prepared | Pentest/load/restore held; a11y requires owner/vendor scope; all require external execution and reports | INDEPENDENT REVIEW REQUIRED / HELD — RELEASE REQUIRED as applicable |

## 5. Complete unresolved owner-input register (28 NOT PROVIDED)

| ID | Title | Current status | Exact decision/evidence required | Required fields/format | Dependencies/affected areas | Cannot proceed until supplied | Separate execution auth required? | Held? |
|---|---|---|---|---|---|---:|---:|---|
| IN-10 | Fee schedule | NOT PROVIDED | Approved fee schedule: payer, rate, base, listing fees/subscriptions, effective date; resolve business-plan arithmetic | Owner/reference, date, complete fee schedule + finance approval reference | D-10,D-11; payments/listings/legal | Fee/pricing enablement; invited beta monetization decisions | Yes for external/provider implementation | Yes |
| IN-11 | Payout model/timing | NOT PROVIDED | Approved payout model/timing | Owner/reference, schedule, hold period, reserve, dispute/refund interaction | IN-22/25, payments, ledger | Payout enablement | Yes | Yes |
| IN-12 | Currency/tax/invoice decision | NOT PROVIDED | Currency/tax/invoice decision | Owner decision/reference, tax handling, invoice/receipt scope | Payments, refunds, accounting, legal | Payment/tax finalization | Yes for provider/tax implementation | No |
| IN-13 | Refund/dispute policy | NOT PROVIDED | Approved refund/dispute policy | Owner decision/reference, eligibility, timelines, dispute flow, evidence | Payments, legal drafts, support | Refund/dispute finalization | Yes for provider/legal/execution | No |
| IN-15 | Verification document retention | NOT PROVIDED | Retention/deletion/access policy for verification docs | Owner decision/reference, retention period, deletion/anonymization, access controls, legal basis | KYC, privacy, storage | KYC doc retention implementation | Yes for external storage/legal execution | Yes |
| IN-17 | Breached-password decision | NOT PROVIDED | Breached-password protection decision | Owner decision/reference, provider/scope, UX/failure handling | Auth, privacy/security | Breached-password feature enablement | Yes for provider integration | No |
| IN-18 | Bidder identity visibility | NOT PROVIDED | Bidder identity visibility rule | Owner decision/reference, what is shown, to whom, when | Auction UI/API, privacy/legal | Bidder identity behavior finalization | No for decision; Yes for external comms if needed | No |
| IN-20 | Suspension/appeal process | NOT PROVIDED | Suspension/appeal process | Owner decision/reference, triggers, notice, appeal window, decision owner | Admin/support/legal | Moderation/appeals workflow finalization | No for decision | No |
| IN-22 | Payment provider and mode | NOT PROVIDED | Payment provider/mode decision | Owner decision/reference, provider, mode, marketplace/Connect suitability, approval status | IN-23/24/25, payments | Payment provider integration/activation | Yes | Yes |
| IN-23 | Payment secret references | NOT PROVIDED | Secret reference IDs/names only (no secret values) | Owner/reference, secret ref names/locations, rotation owner | IN-22, env/secrets mgmt | Secure payment config | Yes for secret provisioning | No |
| IN-24 | Webhook endpoint and signature model | NOT PROVIDED | Webhook endpoint/signature verification model | Owner/provider evidence, endpoint, signature scheme, replay/idempotency handling | IN-22, payments | Webhook production config | Yes | No |
| IN-25 | Connect/payout configuration | NOT PROVIDED | Connect/payout configuration decision/evidence | Owner/provider evidence, account model, onboarding, payout timing, fees | IN-11/22, payouts | Payout enablement | Yes | Yes |
| IN-28 | Object storage decision | NOT PROVIDED | Object storage decision | Owner decision/reference, provider/bucket, encryption, access, retention, backup | Uploads, KYC docs, backups | External object storage enablement | Yes | Yes |
| IN-29 | Mail provider, domain and sender | NOT PROVIDED | Mail provider/domain/sender decision | Owner/provider evidence, provider, sending domain, from/reply-to, ownership | Email flows, DNS | Production email enablement | Yes | No |
| IN-30 | Mail templates and bounce handling | NOT PROVIDED | Mail templates and bounce/complaint handling | Owner/provider evidence, template approval, bounce/webhook handling, suppression | IN-29, notifications | Email production readiness | Yes | No |
| IN-31 | Production app/API origins | NOT PROVIDED | Production app/API origins | Owner decision/reference, exact origins/URLs, CORS allowlist | Frontend/mobile/infra/CORS | Production deployment config | Yes for deployment/DNS | No |
| IN-32 | TLS/proxy ownership | NOT PROVIDED | TLS/proxy ownership and responsibility | Owner/provider evidence, cert owner, proxy, termination, renewal, trusted proxies | Infra, security | Production TLS/proxy readiness | Yes | No |
| IN-33 | Hosting/deployment model | NOT PROVIDED | Hosting/deployment model decision | Owner decision/reference, host, env ownership, deploy/rollback responsibility | Infra, release, backups | Production hosting/deploy | Yes | Yes |
| IN-34 | Mobile signing/distribution | NOT PROVIDED | Mobile signing/distribution decision/evidence | Owner decision/reference, app IDs, signing custody, store/distribution, production API URL | Mobile release | Mobile release readiness | Yes | No |
| IN-35 | Legal/privacy policy approvals | NOT PROVIDED | Qualified Canadian counsel review evidence + owner acceptance + separate recording authorization | Counsel/firm, written ref, review date, jurisdictional scope, 6 versioned reviewed deliverables, written approvals/revisions/unresolved questions, owner acceptance | Legal drafts, compliance posture | Any IN-35 PROVIDED status / legal approval claims | Yes for contact/sharing/engagement/recording | No |
| IN-38 | Restore drill authorization | NOT PROVIDED | Restore drill authorization/scope and evidence after execution | Owner explicit release/scope, isolated target, backup source, RPO/RTO, report | Backups, infra | Restore drill execution/evidence | Yes | Yes |
| IN-39 | Monitoring destination and ownership | NOT PROVIDED | Monitoring destination and on-call ownership | Owner decision/reference, tooling, alert destination, on-call owner, severity routing | Ops, incidents | Production monitoring readiness | Yes for provider activation | No |
| IN-42 | Load test authorization | NOT PROVIDED | Load/performance test authorization/scope and report | Owner explicit release/scope, env, targets, tools, acceptance, report | Perf, infra | Load test execution | Yes | Yes |
| IN-43 | Accessibility review authorization | NOT PROVIDED | Accessibility review scope/vendor/authorization and report | Owner decision/reference, scope, standard target, reviewer, report/remediation | Frontend/mobile, QA | Independent accessibility evidence | Yes for external engagement | No |
| IN-44 | Penetration test scope | NOT PROVIDED | Pentest scope/authorization/ROE and independent report | Owner explicit release/scope, ROE, environment, data restrictions, report/remediation/retest | Security | Pentest execution/evidence | Yes | Yes |
| IN-45 | Git/release authorization | NOT PROVIDED | Git/release control authorization | Owner explicit decision/scope, repo/branch protection/release process, responsible owner | Release controls | Git init/repo/release operations | Yes | Yes |
| IN-46 | Beta cohort and support | NOT PROVIDED | Beta cohort/support decision | Owner decision/reference, cohort scope, support owner/channel/SLA, entry/exit criteria | Beta operations | Beta participant invitations/support | Yes | Yes |
| IN-47 | Production data prohibition acknowledgment | NOT PROVIDED | Explicit owner acknowledgment/decision | Owner/reference, explicit statement prohibiting production data in non-authorized environments/use | Data handling, beta/prod | Production-data-related go-live confirmations | No for decision; Yes for downstream execution | No |

## 6. A1 completion requirements (OWNER REVIEW REQUIRED — NOT RECORDED)

- **Authoritative status:** `OWNER DECISION REQUIRED` (incomplete). Exact response preserved: `APPROVE`.
- **Missing required fields:** Responsible person or role; Exact scope; Limits and exclusions.
- **Proposed wording for owner review only (NOT RECORDED):**
  - Responsible person/role: Project owner, with OpenCode acting solely as a local/public-source research assistant under owner direction.
  - Exact scope: Public-source identification and comparison of Canadian legal/privacy counsel/law firms with relevant experience in Canadian privacy law, online marketplaces/auctions, consumer terms, refund/cancellation policies, KYC/seller verification, and data retention/deletion.
  - Limits/exclusions: Public-source research only. No contacting candidates. No sharing project documents/confidential information. No NDAs. No engagement/appointment. No fees/spending/payments. No legal advice. No claim of qualification/suitability beyond verified public facts. No external action without separate explicit owner execution instruction.
- **Smallest next action:** Owner explicitly confirms or revises these three fields in writing; then record exact confirmed values in `docs/PHASE_7_IN_35_FINAL_OWNER_DECISION_RESPONSE.md` and rerun validator.

## 7. All 12 hold decisions remaining

| Hold | Protects | Current status | Exact decision required | Minimum evidence needed | Dependencies | Prohibited until released/authorized | Separate execution instruction required after release? |
|---|---|---|---|---|---|---|---:|
| IN-10 | Fee schedule/business-plan arithmetic | HELD — RELEASE REQUIRED | KEEP / RELEASE FOR EXACT DESCRIBED SCOPE / REVISE / UNDECIDED | Approved fee schedule, payer/rate/base/effective date, finance approval | D-10,D-11, payments | Any fee/pricing implementation/external financial commitment | Yes |
| IN-11 | Payout model/timing | HELD — RELEASE REQUIRED | Same choices | Approved payout timing/model/holds/reserves/dispute interaction | IN-22/25 | Payout config/activation | Yes |
| IN-15 | Verification doc retention | HELD — RELEASE REQUIRED | Same choices | Retention period, deletion/anonymization, access/legal basis | KYC/privacy/storage | KYC retention implementation/external storage | Yes |
| IN-22 | Payment provider/mode | HELD — RELEASE REQUIRED | Same choices | Provider, mode, marketplace suitability, approval | IN-23/24/25 | Provider activation/credentials/webhooks | Yes |
| IN-25 | Connect/payout config | HELD — RELEASE REQUIRED | Same choices | Connect/payout model, onboarding, payout evidence | IN-11/22 | Connect/payout activation | Yes |
| IN-28 | Object storage | HELD — RELEASE REQUIRED | Same choices | Provider/bucket/security/retention/custody | Uploads/KYC/backup | External storage provisioning/use | Yes |
| IN-33 | Hosting/deployment model | HELD — RELEASE REQUIRED | Same choices | Hosting model, ownership, deploy/rollback responsibility | IN-31/32, infra | Hosting/deploy/prod exposure | Yes |
| IN-38 | Restore drill authorization | HELD — RELEASE REQUIRED | Same choices | Isolated scope, backup source, target, RPO/RTO, report plan | Backups/infra | Live/destructive restore drill | Yes |
| IN-42 | Load test authorization | HELD — RELEASE REQUIRED | Same choices | Scope, env, targets, thresholds, tooling, data restrictions | Perf/infra | External/load testing | Yes |
| IN-44 | Penetration test scope | HELD — RELEASE REQUIRED | Same choices | Scope, ROE, env, data restrictions, independent reviewer/report | Security | External pentest | Yes |
| IN-45 | Git/release authorization | HELD — RELEASE REQUIRED | Same choices | Repo/release control scope, responsible owner, protections | Release process | Git init/repo/publish/release controls | Yes |
| IN-46 | Beta cohort/support | HELD — RELEASE REQUIRED | Same choices | Cohort criteria, support owner/channel/SLA, entry/exit | Beta ops | Inviting beta participants/support commitments | Yes |

## 8. IN-35 counsel evidence checklist (COUNSEL REQUIRED)

All six drafts remain `DRAFT — NOT LEGALLY APPROVED`: `docs/legal/counsel-review-drafts/01-TERMS-AND-CONDITIONS-DRAFT.md`, `02-PRIVACY-POLICY-DRAFT.md`, `03-AUCTION-RULES-DRAFT.md`, `04-REFUND-CANCELLATION-POLICY-DRAFT.md`, `05-KYC-SELLER-VERIFICATION-NOTICE-DRAFT.md`, `06-RETENTION-DELETION-SCHEDULE-DRAFT.md`.

Required before IN-35 can be recorded PROVIDED (separate owner authorization required):
- Qualified Canadian counsel or law firm identified/engaged under authorized scope.
- Written review reference, review date, jurisdictional scope.
- Six versioned reviewed deliverables (one per draft) with counsel comments/approval/revision status.
- Written approvals, requested revisions, or unresolved questions for each deliverable.
- Owner acceptance of final reviewed deliverables.
- Separate explicit owner authorization to record IN-35 as PROVIDED.

## 9. Provider evidence checklist (PROVIDER EVIDENCE REQUIRED / NOT AUTHORIZED)

| Provider area | Owner decision prereqs | Required evidence | Security/custody | Execution auth |
|---|---|---|---|---|
| Payment/payout | IN-22,23,24,25 and related holds | Provider/mode approval, merchant/Connect evidence, webhook config/signature, sandbox/live evidence as authorized | Secret refs only in docs; no secrets committed | Separate explicit authorization |
| Email/domain auth | IN-29,30 | Provider/domain sender, SPF/DKIM/DMARC, bounce/complaint handling, templates, delivery evidence | DNS/access custody controlled | Separate explicit authorization |
| Hosting/DNS/TLS/proxy | IN-31,32,33 | Hosting model, DNS/TLS certs, trusted proxy config, origins/CORS, deploy/rollback runbook evidence | Least privilege, no public secret exposure | Separate explicit authorization |
| Monitoring/alerting | IN-39 | Destination, on-call owner, routing/severity, alert test evidence | Access control/audit | Separate explicit authorization |
| Backup/off-host/key custody | IN-37 provided, IN-38 held | Off-host custody, encryption, key custody, retention/RPO/RTO, restore drill report after authorization | No keys in repo; isolated restore | Separate explicit authorization |
| Mobile signing/distribution | IN-34 | App IDs, production API URL, signing custody, store/distribution decision, release artifacts/process | Secure key custody; no debug signing for production claim | Separate explicit authorization |

## 10. Independent review checklist (INDEPENDENT REVIEW REQUIRED)

| Review | Hold/prereq | Scope/SOW | Required evidence | Remediation/retest |
|---|---|---|---|---|
| Penetration test | IN-44 held | `docs/PHASE_7_EXTERNAL_EVIDENCE_AND_TESTING_READINESS.md` | Independent report, ROE, date, scope, findings, severity | Remediation and retest evidence required for blocking findings |
| Accessibility review | IN-43 owner decision | Readiness package | Independent audit/report, scope/standard, issues, severity | Remediation/retest for blocking issues |
| Load/performance | IN-42 held | Readiness package | Authorized test plan/report, env, metrics, thresholds, results | Remediation/retest if thresholds missed |
| Restore verification | IN-38 held | Readiness package + backup runbooks | Authorized restore drill report, RPO/RTO measured, integrity checks | Remediate failures before claiming readiness |

## 11. Mobile release blockers

- `OWNER ACTION REQUIRED`: IN-34 decision (signing/distribution/app IDs/production API URL/store/privacy disclosures).
- `OWNER ACTION REQUIRED`: Secure signing key custody and distribution authorization.
- `NOT AUTHORIZED`: Generating/using production signing secrets, publishing/distributing builds.
- `CLOSED — EVIDENCE VERIFIED` (local config inspection only): Android release currently uses debug signing TODO (`mobile/android/app/build.gradle.kts`) — identified, not misrepresented as release-ready.

## 12. Exact dependency order for closing remaining blockers

1. **Stage A — Owner decisions:** Complete A1 missing details; complete A2–F6 and unresolved IN inputs; decide all 12 holds individually with exact scope/limits; provide separate execution instructions where required.
2. **Stage B — Legal:** After required owner decisions/authorizations, obtain qualified Canadian counsel review of 6 drafts; owner acceptance; separate authorization to record IN-35 PROVIDED.
3. **Stage C — Provider readiness:** After prerequisite owner decisions/hold releases/authorizations, obtain payment/email/hosting/DNS/TLS/monitoring/backup/mobile provider evidence; no activation without explicit authorization.
4. **Stage D — Independent verification:** After owner authorization and hold releases as required, execute pentest/a11y/load/restore reviews; remediate and retest.
5. **Stage E — Final acceptance:** Revalidate authoritative records, rerun full applicable tests/validators, confirm every mandatory criterion with evidence, reassess launch gates independently.

## 13. Launch-gate decision

| Gate | Decision | Rationale |
|---|---|---|
| INTERNAL BETA | NO-GO | IN-35 not counsel-approved/recorded; owner decisions incomplete; holds intact; provider/independent evidence incomplete. |
| INVITED BETA | NO-GO | All internal-beta blockers plus beta cohort/support/ops/provider/monitoring/review evidence unresolved. |
| PRODUCTION | NO-GO | Production infra/provider/security/accessibility/load/restore/release/legal/authorization evidence incomplete. |

## Owner decision completion workbook

- `docs/PHASE_7_OWNER_DECISION_COMPLETION_WORKBOOK.md` — owner-fillable workbook for A1 completion, A2-F6, 28 unresolved inputs, 12 hold decisions, F1-F6 separate execution authorizations, and IN-35 counsel evidence. **OWNER REVIEW REQUIRED — NOT AN APPROVAL RECORD.** Workbook validation: `python3 .github/scripts/phase7_owner_workbook_validate.py --file docs/PHASE_7_OWNER_DECISION_COMPLETION_WORKBOOK.md`.
- `docs/PHASE_7_GROUP_1_OWNER_DECISION_COMPLETION_PACK.md` — focused Group 1 (`A1` completion, `A2–A5`, and separate `F1` execution authorization) owner-ready request package derived from the workbook above; no responses recorded and `F1` remains `NOT AUTHORIZED`.

## 14. Short owner-facing action sequence

1. Complete A1 missing fields (responsible person/role, exact scope, limits/exclusions) by confirming or revising the proposed text.
2. Complete remaining IN-35 form decisions A2–F6 and unresolved input decisions, including explicit decisions for all 12 holds.
3. Give separate explicit execution instructions only for actions you want executed (counsel contact/sharing/engagement, provider activation, independent reviews, restore drill, Git/release/mobile distribution).
4. Provide/authorize collection of required counsel/provider/independent-review evidence; then separately authorize IN-35 PROVIDED recording after counsel evidence and owner acceptance.

**Validators & test suites (refreshed 2026-11-27):** `python3 .github/scripts/phase7_in35_validate.py --strict` → `VALIDATION_PASS`; `test_phase7_in35_validate.py` → 3 tests OK; `phase7_owner_workbook_validate.py` → `WORKBOOK_OK` (`test_phase7_owner_workbook_validate.py` → 8 tests OK); backend Pint + 169 tests / 725 assertions PASS on SQLite AND 169 tests / 728 assertions PASS on isolated `PostgreSQL 16.15` (`aliauction_test`); frontend typecheck/lint/22 files 62 tests/build (no `localhost:8000` in `dist/`)/npm audit PASS; mobile analyze + 73 tests PASS; secret scan PASS.
