# Phase 6 Owner Action Plan — AliAuction.ca

**Status:** ACTION PLAN PREPARED / NO OWNER DECISION RECEIVED.  
**Current counts:** 47 decisions `PENDING / NOT APPROVED`; 0 of 48 inputs; 0 of 5 acknowledgments.  
**Decisions:** INTERNAL BETA **NO-GO** · INVITED BETA **NO-GO** · PRODUCTION **NO-GO**.  
**Effect:** Completing this plan, accepting a recommendation, or passing local tests does not authorize launch, deployment, provider activation, external email, invitations, Git operations or store publication.

This plan turns the Phase 6 decision register and input tracker into a sequence the owner can action. All recommendations are **non-binding technical or operational advice**. The owner may choose a different lawful option; every decision must be recorded explicitly in `PHASE_6_OWNER_DECISION_PACK.md` and every input in `PHASE_6_OWNER_INPUT_TRACKER.md`.

---

## 1. Rules for completing the plan

1. Record the decision ID, explicit choice, owner/reference, date and evidence reference. Do not leave a blank and do not infer approval from silence.
2. Record only secret-store names, environment references and rotation policy. Never paste API keys, passwords, webhook secrets, certificates, private keys, mobile signing material, personal data or production data.
3. Preserve the original ID. Do not introduce substitute IDs or downgrade an input's priority.
4. Treat each launch level as cumulative. Invited beta requires internal-beta gates plus invited-beta gates; production requires both plus production-only gates.
5. A recommendation is not a decision. A `CONFIGURED` audit status is not an approval. A local test pass is not external evidence.
6. No step may be executed before the relevant decision is approved and the exact input is received.

---

## 2. Current inventory

| Record | Authoritative Phase 6 file | Current state |
|---|---|---|
| 47 owner decisions | `PHASE_6_DECISION_REGISTER.md` | All PENDING / NOT APPROVED |
| Plain-language decision questions | `PHASE_6_OWNER_DECISION_PACK.md` | 47 `Owner decision: NOT PROVIDED`; 47 `Approval: PENDING` |
| 48 owner inputs and 5 acknowledgments | `PHASE_6_OWNER_INPUT_TRACKER.md` | 0 received; 0 acknowledged |
| Provider prerequisites | `PHASE_6_EXTERNAL_PROVIDER_SETUP.md` | All preparation only; no provider contacted |
| Configuration shape | `PHASE_6_CONFIGURATION_VALIDATION.md` | Templates contain placeholders/missing values; strict production fails as expected |
| Staging | `PHASE_6_STAGING_RUNBOOK.md` | Compose config valid; environment not deployed |
| Restore | `PHASE_6_RESTORE_RUNBOOK.md` | Scripts syntax-clean; drill not executed |
| Beta | `PHASE_6_BETA_OPERATIONS.md` | Plan only; no cohort or invitation |
| Release | `PHASE_6_RELEASE_READINESS.md` | All launch levels NO-GO |
| Verification evidence | `PHASE_6_TEST_REPORT.md` | Local evidence only; no launch authority |

---

## 3. Sequence A — acknowledge the boundaries first

These five acknowledgments are P0 and appear in every reopening rule. They are not satisfied by documentation or tests.

| ID | Owner action | Non-binding advice |
|---|---|---|
| IN-A1 | Acknowledge that test passes do not authorize launch, payments, email or deployment. | Record in the acknowledgment table with owner, date and reference. |
| IN-A2 | Acknowledge that no real payment, refund, payout, external email or production-data operation is authorized by the checklist. | Keep payment `unconfigured` and mail on `log` until separate approval. |
| IN-A3 | Acknowledge that legal/privacy review is a separate owner obligation and Phase 5/6 documents are not legal advice. | Commission qualified Canadian review before any external cohort. |
| IN-A4 | Acknowledge that gated business features remain disabled until explicitly approved. | Keep proxy bidding, anti-sniping, fees, payouts, MFA enforcement and KYC enforcement off. |
| IN-A5 | Acknowledge that restore, monitoring delivery, mail delivery and provider sandbox validation remain unproven. | Do not mark any of these PASS by assumption. |

**Current result:** 0 of 5 acknowledged. No later sequence should be treated as complete while these remain open.

---

## 4. Sequence B — close the P0 input set

P0 means the item affects the first external/reversible validation path. It is a priority, not a reduction in requirement.

| P0 input IDs | Area | Owner action |
|---|---|---|
| IN-01, IN-02 | Auction/bid basics | Approve format and exact bid input contract. |
| IN-16, IN-19 | Security and bidding access | Decide MFA scope and whether verified email is required to bid. |
| IN-27 | Real-time behavior | Confirm REST polling or approve another transport. |
| IN-28 | Storage | Decide object-storage target and durability ownership. |
| IN-31, IN-32 | Origins and trust | Supply canonical origins, TLS ownership and exact proxy CIDRs. |
| IN-35 | Legal/privacy | Record qualified review and policy approvals. |
| IN-36, IN-37, IN-38 | Backup/restore | Supply RPO/RTO, backup controls and isolated drill authorization. |
| IN-39, IN-40 | Monitoring | Supply destination, on-call routing and numeric thresholds. |
| IN-45 | Release | Authorize version, changelog, release operator and Git identity. |
| IN-46 | Beta | Name cohorts, support contact, escalation path and invitation approval. |
| IN-47 | Data policy | Acknowledge synthetic-only staging/drills. |
| IN-A1–IN-A5 | Boundaries | Acknowledge all five. |

For internal beta, also close `IN-03` (bid increments) even though it is P1 in the tracker, because the tracker's minimum-set rule explicitly includes it. Nothing in this plan changes that classification.

---

## 5. Sequence C — approve decisions by launch level

### 5.1 Internal-beta decisions

| Decisions | Owner action |
|---|---|
| D-01, D-02, D-03 | Auction format, bid input semantics and increments. |
| D-16, D-18, D-21, D-27 | Verification, MFA, email-verification and real-time behavior. |
| D-30, D-31 | Origins, TLS and trusted proxies. |
| D-34, D-35 | Legal/privacy and data retention. |
| D-36, D-37, D-38 | RPO/RTO, backup controls and restore-drill target. |
| D-39, D-40 | Monitoring and performance thresholds. |
| D-44, D-45, D-46 | Git/release, cohorts/invitations and production-data policy. |

**Non-binding advice:** keep every gated feature off until the corresponding rule is approved; do not name a cohort until legal, monitoring, release and restore gates are recorded.

### 5.2 Additional invited-beta decisions

`D-04`–`D-15`, `D-17`, `D-20`, `D-22`–`D-26`, `D-29`, `D-33`, `D-41` and `D-42` must also be approved. These cover auction edge rules, payments, pricing, verification, identity, mobile scope, providers and verification targets.

**Non-binding advice:** use sandbox-only payment evidence; do not approve live mode as part of a beta decision; confirm fees and payouts at zero until the business arithmetic is approved.

### 5.3 Additional production-only decisions

`D-19`, `D-28`, `D-32`, `D-43` and `D-47` must also be approved. These cover breached-password handling, object storage, hosting, penetration testing and session/CSRF architecture.

**Non-binding advice:** production should remain blocked until an external staging pass, restore drill, alert delivery and qualified security/legal reviews are evidenced.

---

## 6. Sequence D — supply provider and verification inputs

| IDs | Owner action | Current state |
|---|---|---|
| IN-22–IN-25 | Payment provider/mode, secret names, webhook endpoint and Connect/payout model. | NOT PROVIDED |
| IN-29, IN-30 | Mail provider, domain/sender, templates, bounce/complaint owner. | NOT PROVIDED |
| IN-33 | Hosting model, operator, window and rollback owner. | NOT PROVIDED |
| IN-34 | Mobile package IDs, signing custody, channel and version scheme. | NOT PROVIDED |
| IN-41–IN-43 | Performance targets, isolated load authorization and accessibility review authorization. | NOT PROVIDED |
| IN-44 | Penetration-test scope and rules of engagement. | NOT PROVIDED |
| IN-48 | Session/CSRF architecture approval. | NOT PROVIDED |

Use `PHASE_6_EXTERNAL_PROVIDER_SETUP.md` for safe sequences. No provider account action, DNS/TLS change, external email, alert delivery, load test or store publication is included in Phase 6.

---

## 7. Sequence E — close external evidence gates after approval

These gates require execution and evidence, not only decisions.

| Gate | Required evidence | Current state |
|---|---|---|
| Sandbox payments | Signed webhook test, idempotency replay, synthetic captured order, refund test if in scope, reconciliation result. | NOT EXECUTED |
| Mail delivery | Controlled-recipient message, SPF/DKIM/DMARC result, provider message ID, bounce owner. | NOT EXECUTED |
| Staging | Isolated deployment, synthetic dataset, migrations, health checks, queue/scheduler and smoke evidence. | NOT DEPLOYED |
| Restore | Approved isolated target, typed confirmation, checksum, pre-restore dump, successful `pg_restore`, RPO/RTO result. | NOT EXECUTED |
| Monitoring | Configured destination, approved thresholds, one delivered critical alert and on-call acknowledgement. | NOT EXECUTED |
| Performance/load | Approved target, representative benchmark and isolated load evidence or written risk acceptance. | NOT EXECUTED |
| Accessibility | Approved WCAG target, qualified manual assistive-technology review and sign-off. | NOT EXECUTED |
| Penetration test | Qualified tester, scope, findings and remediation/risk acceptance. | NOT EXECUTED |
| Release | Reviewed commit/tag, changelog, artifact digests, named operator and rollback version. | NOT AUTHORIZED |
| Mobile | Approved API URL, signed artifact, device review and distribution decision. | NOT AUTHORIZED |

---

## 8. How to submit owner responses

1. Use the exact ID and write the explicit choice in the decision pack. Mark the decision `APPROVED` or `REJECTED`; do not use ambiguous values.
2. In the input tracker, fill `Owner / reference`, `Received date` and `Evidence reference` for each input. Keep status changes paired with evidence.
3. For acknowledgments, replace `NOT ACKNOWLEDGED` with the owner/reference, date and evidence reference.
4. Record secret values only in the owner-controlled secret store. Record only names in project records.
5. Re-run the Phase 6 configuration auditor after any approved non-secret change and record the command, exit code and summary.
6. A launch decision may be revisited only after all applicable inputs, decisions and evidence gates for that level are complete and signed. A new owner-signed record is required before a status can move from NO-GO.

---

## 9. Explicit non-actions in Phase 6

No owner decision was invented. No input or acknowledgment was filled. No recommendation became an approval. No provider, host, domain, certificate, mailbox, pager, store account or Git repository was created or contacted. No deployment, restore, invitation, external message, live payment, payout or publication occurred.

---

## 10. Verdict

**Owner action verdict: PLAN READY / OWNER ACTION REQUIRED.** The implementation team has prepared the questions, safe procedures and validation evidence. The owner must supply 47 decisions, 48 inputs and 5 acknowledgments, and the external evidence gates must be executed, before any launch decision can be reconsidered.

**INTERNAL BETA: NO-GO**  
**INVITED BETA: NO-GO**  
**PRODUCTION: NO-GO**
