# Phase 4 Controlled Beta Plan — AliAuction.ca

**Status:** PLAN ONLY — no invitations, emails, announcements, public beta, real-money activation or external deployment has been authorized or performed.

This plan defines a controlled beta that may be run only after owner approval and after the Phase 4 release-readiness gates are satisfied. It does not authorize launch activity.

---

## 1. Beta principles

- Start internal, then invited, then consider broader access only after exit criteria are met.
- Keep sandbox/payment-test activity separate from any real-money activity.
- Use synthetic data and named test accounts; never use real customer payment information.
- Do not enable business-gated rules (proxy bidding, anti-sniping, fees, payout release) without written approval.
- Do not claim email delivery, carrier tracking, KYC compliance, monitoring or payment success unless the relevant provider/configuration has been tested.
- Preserve rollback capability before every beta phase.

---

## 2. Phase 0 — internal verification gate

**Participants:** engineering, QA, security, operations, product owner.

**Scope**
- Full automated suite from `docs/PHASE_4_TEST_REPORT.md`.
- Review of `docs/PHASE_4_RELEASE_READINESS.md`; no FAIL or unapproved BLOCKED gate in critical areas.
- Verify production/staging configuration with dummy or approved values; never use production secrets in docs or logs.
- Confirm backup integrity and staging restore drill before any participant data is added.
- Confirm monitoring destination and alert delivery.
- Confirm legal policies and owner approvals.

**Exit criteria**
- All critical blockers are PASS or explicitly accepted in writing by the owner.
- Rollback procedure has been rehearsed or documented with an owner.
- Support and incident contacts are named.

---

## 3. Phase 1 — internal dogfood beta

**Participants:** small internal team only.  
**Accounts:** synthetic buyers, sellers and admins created explicitly (for example via `DemoDataSeeder` where permitted; never by default in production).

**Test listing strategy**
- Low-value synthetic items only.
- Clearly labelled internal test listings with no real goods changing hands.
- Short, controlled auctions to exercise bid, close, order, dispute and shipping writes.
- No real money; payment gateway remains `unconfigured` unless an approved sandbox is configured.
- Manual shipping only; do not invent carrier tracking.

**Exercises**
- Register/login/logout, password recovery, email verification/resend (with approved mail sandbox).
- Buyer flows: watchlist, bids, dashboard, notifications, disputes, recently viewed.
- Seller flows: onboarding, listing, analytics, manual shipment status.
- Admin flows: moderation, user status, audit logs, failed jobs, seller verification review.
- Mobile flows on debug/internal build with a controlled API endpoint.

**Exit criteria**
- No critical or high defect remains open.
- Audit logs contain no secrets or raw failed-job exceptions.
- Queue, scheduler, webhook and reconciliation checks are clean.

---

## 4. Phase 2 — invited buyer beta

**Participants:** small invited buyer group approved by the owner.  
**Invitation method:** manual, approved by owner; no automated announcement or bulk email until a real mail provider is configured and approved.

**Scope**
- Buyer browsing, bidding, watchlist, notifications, checkout in sandbox mode only.
- Test orders with synthetic sellers and synthetic shipping updates.
- Feedback captured through an approved channel (form, spreadsheet or issue tracker).

**Separation rules**
- Sandbox payment credentials only; no live keys.
- No real goods, real funds or real identity documents.
- Clearly communicate that the environment is a beta and values are synthetic.

**Exit criteria**
- No unresolved P1/P2 buyer defects.
- Notification preferences and delivery behaviour reviewed.
- Response-time and error-rate measurements reviewed against owner-approved targets.
- Rollback criteria not triggered.

---

## 5. Phase 3 — invited seller beta

**Participants:** small invited seller group approved by the owner.  
**Scope**
- Seller onboarding, listing creation, auction management, analytics and manual fulfilment.
- Verification document workflow may be exercised only with synthetic documents and private storage access controls; no legal KYC claim.
- Payout onboarding only in provider sandbox if the provider/model is approved; payout release remains disabled.

**Exit criteria**
- No unauthorized access to other sellers' data.
- Uploaded verification documents are not publicly accessible.
- Review/rejection/resubmission history is complete.
- Seller support process and feedback channel are working.

---

## 6. Phase 4 — combined invited marketplace beta

**Participants:** approved buyer and seller cohorts together.  
**Scope**
- End-to-end auctions from listing through close, order, sandbox checkout, manual shipping and dispute handling.
- Controlled load and concurrency tests using synthetic accounts only.
- Admin moderation and incident response exercises.

**Exit criteria**
- Auction concurrency and payment event tests pass.
- Monitoring alerts were delivered to the configured destination.
- Backup/restore drill evidence is current.
- Owner approves transition to any broader release.

---

## 7. Support and bug reporting

| Item | Requirement |
|---|---|
| Support channel | Named channel approved by owner; no public support address invented. |
| Bug report template | Steps, expected/actual, account role, request ID from API response, timestamp, browser/app version, screenshot without secrets. |
| Severity | P1 critical security/financial/data-loss; P2 major workflow blocked; P3 minor; P4 cosmetic. |
| Triage cadence | Daily during active beta; immediate for P1. |
| Escalation | P1 to security/release owner and project owner; payment issues to finance owner; legal/privacy issues to legal owner. |
| Sensitive data | Never attach passwords, tokens, webhook secrets, full card data, signing keys or unredacted logs. |
| Request IDs | API responses include `request_id`; include it in reports but not secrets. |

---

## 8. Incident escalation

1. **Detect** — monitoring alert, participant report or internal observation.
2. **Contain** — pause affected beta phase or feature; do not delete data.
3. **Preserve** — capture request IDs, logs, audit records and timestamps without secrets.
4. **Assess** — severity and affected data/accounts.
5. **Notify** — internal owner/security/legal contacts; external notifications only as legally required and owner-approved.
6. **Remediate** — fix, test, document.
7. **Resume** — owner approval after verification.

No external incident report is sent by this plan.

---

## 9. Rollback criteria

Pause or roll back a beta phase if any of the following occurs:

- Unauthorized access, privilege escalation or IDOR evidence.
- Payment state divergence, duplicate capture, over-refund or unreconciled financial event.
- Public exposure of identity documents, tokens, webhook secrets or logs containing secrets.
- Data loss or failed restore verification.
- Auction state corruption, invalid winners or repeated concurrency failures.
- Email sent to unintended recipients.
- Live provider credentials used without approval.
- Legal/privacy policy gap identified after participants joined.
- Owner instructs rollback.

Rollback must preserve data. Use the documented release rollback/restore procedure and never reset volumes or restore over the wrong environment.

---

## 10. Feedback collection

- Use an owner-approved form or tracker.
- Ask for workflow-specific feedback: clarity, errors, accessibility, mobile usability and performance observations.
- Record request IDs rather than sensitive data.
- Do not publish feedback or participant identities without permission.
- Review feedback at the end of each phase and map it to `docs/OPEN_ISSUES.md`.

---

## 11. Beta exit criteria summary

| Criterion | Evidence |
|---|---|
| Security | Phase 4 security report reviewed; no critical/high open issue. |
| Authentication | Verification/reset tested; MFA policy decision recorded; no forced lockout. |
| Payments | Sandbox validation only; no live payments; reconciliation clean. |
| KYC | Workflow tested with synthetic documents; no compliance claim. |
| Shipping | Manual flow tested; no fabricated carrier events. |
| Email | Provider tested in staging if used for invitations; otherwise no claims. |
| Monitoring | Test alert delivered to configured destination. |
| Backups | Staging restore drill passed. |
| Legal | Counsel/owner approvals recorded. |
| Accessibility/performance/load | Reports reviewed; owner-approved targets met where applicable. |
| Mobile | Correct API build configuration; no external distribution. |
| Release control | Owner-authorized version, changelog and rollback plan. |

**Current status:** PLAN ONLY. No beta participant has been invited and no phase has been activated.
