# Phase 6 Beta Operations — AliAuction.ca

**Status:** OPERATIONS PLAN ONLY / NO BETA STARTED.  
**Decisions:** INTERNAL BETA **NO-GO** · INVITED BETA **NO-GO** · PRODUCTION **NO-GO**.  
**Authorization boundary:** No participant was named, no cohort was created, no invitation or external email was sent, no install link was distributed, no payment or payout was enabled, no external environment was exposed and no store publication occurred.

This document extends `PHASE_5_BETA_ACCEPTANCE.md` with owner-facing controls and evidence templates. It defines how a future beta could be operated **after** explicit authorization. It does not grant that authorization and does not permit store publication or real-money activity.

---

## 1. Current operating state

| Control | Current state | Evidence / reference |
|---|---|---|
| Internal cohort named | NO | IN-46 / D-45 NOT PROVIDED |
| Invited buyer/seller cohort named | NO | IN-46 / D-45 NOT PROVIDED |
| Support/escalation owner | NOT PROVIDED | IN-46 |
| Invitation copy approved | NO | IN-30, IN-35, IN-46 |
| Mail provider tested | NO | `MAIL_MAILER=log`; IN-29/IN-30 |
| Sandbox payment configured | NO | `PAYMENT_GATEWAY=unconfigured`; IN-22–IN-25 |
| External staging environment | NO | `PHASE_6_STAGING_RUNBOOK.md` |
| Monitoring alert delivered | NO | `destination: NOT CONFIGURED` in alert template |
| Restore drill completed | NO | `PHASE_6_RESTORE_RUNBOOK.md` |
| Legal/privacy policies approved | NO | D-34/D-35, IN-35 |
| Signed/distributed mobile build | NO | D-33/IN-34; existing APK is an unsigned placeholder smoke artifact |
| Release identity/tag | NO | No Git repository; D-44/IN-45 NOT PROVIDED |
| Owner decisions received | 0 / 47 | `PHASE_6_DECISION_REGISTER.md` |
| Owner inputs / acknowledgments received | 0 / 48 and 0 / 5 | `PHASE_6_OWNER_INPUT_TRACKER.md` |

No beta acceptance check was executed against real users or external systems. Passing local tests in Phase 5/6 satisfies only local-regression criteria; it does not close any participant, provider, legal or operational gate.

---

## 2. Gate owners and hard stops

| Gate | Owner input / decision | Hard stop before beta |
|---|---|---|
| Auction and bid rules | D-01–D-03 / IN-01–IN-03 | Internal beta |
| Seller verification and MFA scope | D-16, D-18 / IN-14, IN-16 | Internal beta |
| Email verification to bid | D-21 / IN-19 | Internal beta |
| Real-time behavior | D-27 / IN-27 | Internal beta |
| Origins, TLS and proxy CIDRs | D-30, D-31 / IN-31, IN-32 | Internal beta |
| Legal/privacy and synthetic-data acknowledgments | D-34, D-35, D-46 / IN-35, IN-47, IN-A1–IN-A5 | Internal beta |
| RPO/RTO and backup controls | D-36, D-37 / IN-36, IN-37 | Internal beta |
| Restore drill authorization | D-38 / IN-38 | Internal beta |
| Monitoring destination and thresholds | D-39, D-40 / IN-39, IN-40 | Internal beta |
| Git/release authorization | D-44 / IN-45 | Internal beta |
| Cohort, invitations and support | D-45 / IN-46 | Internal beta |
| Fee, payout, refund, auction-policy and payment decisions | D-04–D-15 / IN-03–IN-13 | Invited beta |
| Payment provider, webhook and Connect model | D-13, D-24, D-25 / IN-22–IN-25 | Invited beta |
| Mail provider, sender, templates and bounce handling | D-29 / IN-29, IN-30 | Invited beta |
| Accessibility, performance and load | D-40–D-42 / IN-41–IN-43 | Invited beta |
| Mobile package, signing and distribution | D-23, D-33 / IN-21, IN-34 | Invited beta, if mobile is in scope |
| Hosting, penetration test and session architecture | D-32, D-43, D-47 / IN-33, IN-44, IN-48 | Production |

Every row is currently PENDING / NOT PROVIDED. A later-level item remains a hard blocker at that level and at every later level; no item has been downgraded or inferred from test evidence.

---

## 3. Phase 0 — internal beta preparation (still NO-GO)

**Intended future participants:** owner-approved engineering, QA and owner designee accounts using synthetic data only.  
**Current decision:** **NO-GO**.

### 3.1 Exit criteria carried from Phase 5

| ID | Exit criterion | Phase 6 status |
|---|---|---|
| BA-01 | Full local regression passes and is recorded | LOCAL PASS ONLY; not external authorization |
| BA-02 | D-01–D-03, D-16, D-18, D-21, D-27 recorded | NOT PROVIDED |
| BA-03 | IN-35, IN-47, IN-A1–IN-A5 acknowledged | NOT PROVIDED / NOT ACKNOWLEDGED |
| BA-04 | Domain/API origins and proxy CIDRs supplied and verified | NOT PROVIDED |
| BA-05 | RPO/RTO approved | NOT PROVIDED |
| BA-06 | One critical monitoring alert delivered | NOT EXECUTED |
| BA-07 | Git/release operator and version authorized | NOT PROVIDED |
| BA-08 | Named cohort and support escalation | NOT PROVIDED |
| BA-09 | Rollback/restore drill evidence | NOT EXECUTED |
| BA-10 | Gated business rules confirmed off | LOCAL PASS ONLY; all remain disabled by default |

All ten criteria must close before the gate could be reconsidered. Only BA-01 and BA-10 have local evidence; neither is owner authorization.

### 3.2 Internal operations controls

- Accounts must be synthetic, individually attributable and approved before creation. No real customer or seller data may be imported.
- Access is limited to the named cohort. No public signup announcement, invitation link, installer, external email or support channel is created in Phase 6.
- The support owner, escalation path and maintenance window must be recorded before any cohort activity.
- The environment must be isolated. Staging remains a local Compose override until an approved external host exists.
- Gated features remain off: proxy bidding, anti-sniping, fees/commission, listing billing, payout release, Stripe live mode, mandatory MFA, KYC enforcement, carrier APIs and external deployment.
- Email stays on the log transport unless a separately approved provider test is performed to controlled recipients.
- Payment stays `unconfigured`; checkout fails closed with `PAYMENT_PROVIDER_NOT_CONFIGURED` HTTP 503. No fake paid state is permitted.
- The payment kill switch is `PAYMENT_GATEWAY=unconfigured` and suspension of webhook processing; it must be owned by a named operator before any future provider activation.
- Rollback requires a previously approved known-good version, a pre-release dump and an operator authorized to pause queues/scheduler and restore.
- Stop triggers must include 5xx anomalies, reconciliation drift, unauthorized access, data exposure, failed restore and unexpected external calls.

None of these controls has been exercised with real participants or an external environment.

---

## 4. Phase 1 — invited beta preparation (still NO-GO)

**Intended future participants:** owner-approved named buyers and sellers using synthetic or sandbox payment configuration only.  
**Current decision:** **NO-GO**. All Phase 0 criteria apply in addition to the following.

| ID | Exit criterion | Phase 6 status |
|---|---|---|
| BA-11 | Mail provider, sender, templates and controlled delivery test | BLOCKED |
| BA-12 | Sandbox payment/webhook/Connect validation | BLOCKED |
| BA-13 | Auction increments, non-payment, reserve and cancellation rules approved | NOT PROVIDED |
| BA-14 | Fee/payout/dispute policy approved or confirmed at zero | NOT PROVIDED |
| BA-15 | Accessibility manual review and approved standard | NOT EXECUTED |
| BA-16 | Approved performance targets and representative results | NOT PROVIDED / NOT EXECUTED |
| BA-17 | Approved load/concurrency test or written risk acceptance | NOT EXECUTED |
| BA-18 | Seller verification/KYC policy approved or explicitly out of scope | NOT PROVIDED |
| BA-19 | Mobile API URL/signing/distribution approved if included | NOT PROVIDED |
| BA-20 | Invitation approval and support runbook | NOT PROVIDED |

### 4.1 Invitation controls

1. D-45 and IN-46 must record the exact named cohort, invitation approval, support contact and escalation path.
2. Invitation copy must be approved under IN-30 and IN-35. No draft or generated copy is treated as approved.
3. Delivery must use an approved provider and controlled addresses. The current `Mail::raw`/log path is not delivery evidence.
4. Invitations must be revocable. The owner must approve a procedure to disable invitation access and revoke tokens before any send.
5. No real payment card, bank account, real refund, real payout or production data may be used in the invited beta.
6. Any mobile inclusion must use an approved HTTPS API URL, package identity, signing custody and distribution channel; the existing unsigned APK with `api.example.test` is not distributable.

No invitation has been prepared, queued or sent.

---

## 5. Future activation sequence — NOT EXECUTED

Every step requires an approved change record with named operator, approver and evidence owner. If any referenced input is NOT PROVIDED, the sequence stops.

1. Confirm all applicable section 2 gates and section 3/4 criteria are closed with owner records.
2. Confirm the exact environment, release identity, known-good rollback version and synthetic dataset.
3. Confirm `/healthz`, `/up`, database, Redis, queue, scheduler and reconciliation checks in the isolated environment.
4. Confirm one delivered critical alert, approved thresholds, on-call routing and redaction.
5. Confirm the restore drill evidence and pre-release backup artifact.
6. Confirm payment is either safely `unconfigured` for internal beta or explicitly sandbox-approved for invited beta; never live mode.
7. Confirm mail is log-only or provider-approved for controlled recipients, with bounce/complaint ownership recorded.
8. Create only the approved cohort accounts. Do not import production data.
9. Record start time, operator, support owner, environment, version and participant category.
10. Monitor only through approved destinations; do not send ad hoc external messages.
11. At the approved end time, stop or retain access per the change record, reconcile payments, review logs, verify no secret leakage and record disposition.
12. Escalate, pause or roll back using the approved stop criteria. Never delete volumes or use `docker compose down -v` as a workaround.

Phase 6 stopped before step 1. This list is a future procedure, not permission.

---

## 6. Support and incident record template

| Field | Required value |
|---|---|
| Beta phase | Internal / Invited — NOT SELECTED |
| Approval reference | Owner decision record — NOT PROVIDED |
| Cohort and accounts | Named, synthetic/controlled — NOT PROVIDED |
| Environment and version | Isolated; approved release identity — NOT PROVIDED |
| Start/end window | Owner-approved — NOT PROVIDED |
| Operator and approver | NOT PROVIDED |
| Support contact and escalation path | NOT PROVIDED |
| Alert destination and on-call route | NOT PROVIDED |
| Payment mode and kill-switch owner | NOT CONFIGURED |
| Mail mode and controlled recipients | LOG ONLY / NOT PROVIDED |
| Rollback version and pre-release dump | NOT PROVIDED |
| Stop triggers acknowledged | NOT PROVIDED |
| Evidence links | Test report, monitoring, delivery, payment and restore records — NOT COMPLETE |
| Deviations | NOT RECORDED |
| Stop/rollback used | NOT APPLICABLE / NOT EXECUTED |
| Final disposition | NOT DECIDED |

---

## 7. Explicit prohibitions

- No naming, inviting, contacting or onboarding real participants.
- No external email, invitation, SMS, push notification or install-link distribution.
- No fake paid state, real card, live Stripe mode, real refund, real payout or settlement.
- No production data in beta, staging, sandbox, restore drills or load tests.
- No external deployment, DNS/TLS change, provider activation or store publication.
- No Git initialization, commit, tag, push or release artifact identity without D-44/IN-45.
- No destructive reset, volume deletion or `docker compose down -v`.
- No marking local test success as beta acceptance.

---

## 8. Verdict

**Beta operations verdict: PLAN ONLY / NO BETA STARTED.** Local safeguards and test evidence are recorded, but every participant, provider, environment, legal, monitoring, restore and release gate is open. The records required by this document remain NOT PROVIDED or NOT EXECUTED.

**INTERNAL BETA: NO-GO**  
**INVITED BETA: NO-GO**  
**PRODUCTION: NO-GO**
