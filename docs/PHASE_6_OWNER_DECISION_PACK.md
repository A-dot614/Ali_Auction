# Phase 6 Owner Decision Pack — AliAuction.ca

**Status:** READY FOR OWNER COMPLETION / NO DECISION HAS BEEN RECORDED.  
**Purpose:** Let the owner answer all 47 pending business decisions without reading the technical register.  
**ID policy:** Phase 5 IDs `D-01`…`D-47` are preserved verbatim. No substitute `DEC-xxx` identifier is introduced.

This pack contains recommendations only. A recommendation is not approval. Write an answer in the **Owner decision** field, set **Approval** and **Approval date**, and retain the completed record as the owner-signed decision source. Do not enable a feature merely because a recommendation exists.

---

## Group A — Auction and bidding rules

**Decision ID:** D-01

**Question:** Which auction format should AliAuction use for the MVP?

**Why it matters:** The format defines bid semantics, winner calculation and the auction rules shown to buyers and sellers.

**Option A:** Approve English ascending for MVP — Matches implementation, tests, UI copy and documented assumptions; lowest risk. Consequence: Other formats remain unavailable.

**Option B:** Approve an additional format — Business flexibility. Consequence: Requires new domain model, API contract, UI, tests, legal wording and migration scope; not in the approved Phase 3 baseline.

**Recommendation (non-binding):** Approve English ascending for MVP. This is a recommendation only.

**Advice needed:** Legal review of published auction rules.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Approve English ascending for MVP (selected 2026-11-22T08:16:06Z; selection preserved verbatim).

**Approval:** APPROVED (explicit approval 2026-11-22T10:11:45Z). An earlier approval request at 2026-11-22T08:25:50Z was not accepted ("No — keep OWNER_SELECTED"); this later explicit YES is the approval.

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T10:11:45Z).

**Owner rationale:** Supplied verbatim 2026-11-22T10:11:45Z: "English ascending is approved as the auction format for the AliAuction MVP because it matches the existing Laravel backend, React frontend, Flutter application, REST API contracts, tests, and documented auction assumptions. Keeping one auction format provides a consistent and predictable bidding experience for buyers and sellers, reduces implementation complexity, and allows the project to focus on reliable bidding, winner calculation, transaction correctness, and operational readiness. Other auction formats are outside the MVP scope and must not be introduced without a separate owner decision. Published auction rules and related legal wording must still be reviewed by qualified Canadian counsel before launch."

---

**Decision ID:** D-02

**Question:** When a bidder enters an amount, is it the exact next bid or the most they are willing to pay?

**Why it matters:** Bidders must know what they submit; the API contract and UI copy depend on this meaning.

**Option A:** Keep exact-next-bid — Matches tested behavior and prevents hidden automatic bidding. Consequence: Bidders must submit each increment themselves.

**Option B:** Make proxy maximum the default — Convenient for bidders. Consequence: Changes API meaning, client behavior, tests and disclosure; the proxy feature is currently gated off.

**Option C:** Offer both fields — Supports both behaviors. Consequence: Larger contract, validation, UX and support complexity.

**Recommendation (non-binding):** Keep exact-next-bid; treat proxy separately under D-04. Non-binding recommendation.

**Advice needed:** Product owner; legal review of bid terms.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Keep exact-next-bid (selected 2026-11-22T08:41:43Z).

**Approval:** APPROVED (explicit approval 2026-11-22T08:44:18Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** NOT PROVIDED.

**Owner rationale:** NOT PROVIDED.

---

**Decision ID:** D-03

**Question:** What minimum bid increment should apply, and should it change by price or category?

**Why it matters:** The current value is explicitly not for production and determines valid bids at every price.

**Option A:** Approve fixed CAD $1.00 — Simple, tested and predictable. Consequence: May be inappropriate for high-value categories.

**Option B:** Approve a written price-band schedule — Better fit across price ranges. Consequence: Requires schedule table/config, tests and disclosure.

**Option C:** Approve percentage increments — Scales with price. Consequence: More complex rounding and bidder communication.

**Recommendation (non-binding):** Approve a written schedule before real-money activity; keep the placeholder only for synthetic internal testing. Recommendation only.

**Advice needed:** Legal and product owner review.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Approve fixed CAD $1.00 (selected 2026-11-22T08:48:13Z).

**Approval:** APPROVED (explicit approval 2026-11-22T08:50:07Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** NOT PROVIDED.

**Owner rationale:** NOT PROVIDED.

---

**Decision ID:** D-04

**Question:** Should automatic proxy bidding be offered, and if so, who wins when two bidders have the same maximum?

**Why it matters:** The tie-break must be explicit before the feature can be enabled or advertised.

**Option A:** Keep disabled — Fail-closed and already verified as off. Consequence: Feature is unavailable.

**Option B:** Enable the built rule — Uses existing implementation and tests. Consequence: Requires formal sign-off of tie-break and disclosure.

**Option C:** Use earliest maximum first or another rule — Different business behavior. Consequence: Requires code changes, tests and migration of expectations.

**Recommendation (non-binding):** Keep disabled for MVP unless the owner signs the exact rule. Recommendation only.

**Advice needed:** Legal and product owner review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Keep disabled (explicit approval 2026-11-22T12:51:03Z; selection and approval recorded together after explicit confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T12:51:03Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T12:51:03Z).

**Owner rationale:** Approved verbatim 2026-11-22T12:51:03Z: "Proxy bidding remains disabled for the MVP because the tie-break rule and its disclosure have not been formally signed off and the required IN-04 input is not provided. Keeping the feature fail-closed and verified off avoids enabling bidding behavior that has not been approved and requires no code, configuration or feature-flag change. This accepts that proxy bidding is unavailable. The built rule (highest confidential maximum, then earliest accepted_at, then id) is not approved or enabled by this decision, and no proxy disclosure copy is authorized."

---

**Decision ID:** D-05

**Question:** Should auctions be extended after late bids, and by exactly how much?

**Why it matters:** Late-bid extensions change auction end time and must be numeric and disclosed.

**Option A:** Keep disabled — No surprise extensions; matches current state. Consequence: No snipe protection can be claimed.

**Option B:** Enable approved numbers — Can reduce last-second sniping. Consequence: Requires approved values, tests, notifications and audit rules.

**Option C:** Use category-specific numbers — Tailored behavior. Consequence: Significant configuration and disclosure complexity.

**Recommendation (non-binding):** Keep disabled for MVP; approve values only with a documented policy. Recommendation only.

**Advice needed:** Legal and product owner review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Keep disabled (explicit approval 2026-11-22T12:59:24Z; selection and approval recorded together after explicit confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T12:59:24Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T12:59:24Z).

**Owner rationale:** Approved verbatim 2026-11-22T12:59:24Z: "Anti-sniping extensions remain disabled for the MVP because the extension values have not been approved and the required IN-05 input is not provided. Keeping the feature off avoids changing auction end times without approved numeric values, a scheduler/notification test plan and reviewed legal disclosure copy, and requires no code, configuration or feature-flag change. This accepts that no snipe protection can be claimed. Any later enablement requires approved numeric values, tests, notifications, audit rules and disclosure; none of that is authorized by this decision."

---

**Decision ID:** D-06

**Question:** If the reserve is not met, what happens to the auction and the bidders?

**Why it matters:** Reserve behavior is an unapproved assumption that affects seller expectations and winner creation.

**Option A:** Approve current behavior — Already implemented and tested; prevents post-bid seller manipulation. Consequence: No automatic relist or seller confirmation path.

**Option B:** Auto-relist below reserve — Keeps listing active. Consequence: Requires relist workflow, notifications and abuse controls.

**Option C:** Sell below reserve or require seller confirmation — More flexible. Consequence: Changes contract, UI and support workflow; needs legal wording.

**Recommendation (non-binding):** Approve current behavior or supply a replacement rule. Non-binding recommendation.

**Advice needed:** Legal and product owner review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Approve current behavior (explicit approval 2026-11-22T13:06:53Z; selection and approval recorded together after explicit confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:06:53Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:06:53Z).

**Owner rationale:** Approved verbatim 2026-11-22T13:06:53Z: "Current reserve behavior is approved because it is already implemented and tested and prevents post-bid seller manipulation. This accepts that there is no automatic relist or seller confirmation path when the reserve is not met. The required IN-06 input, auction-rule wording and support workflow are not provided by this decision, and legal and product owner review remains outstanding. No code, configuration or auction-rule change is authorized here."

---

**Decision ID:** D-07

**Question:** Can a seller cancel an auction after someone has bid, and who can approve it?

**Why it matters:** Cancellation policy affects buyer protection and dispute handling.

**Option A:** Keep not permitted — Strong buyer protection and simpler disputes. Consequence: Sellers have no self-service exit.

**Option B:** Allow seller cancellation with notice and refund — More seller flexibility. Consequence: Requires refund workflow, admin review and abuse controls.

**Option C:** Admin-only exceptional cancellation — Controlled exception path. Consequence: Needs documented criteria and audit evidence.

**Recommendation (non-binding):** Keep not permitted for MVP; use documented admin exceptions. Recommendation only.

**Advice needed:** Legal and support review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Keep not permitted (explicit approval 2026-11-22T13:18:05Z; selection and approval recorded together after the explicit Group 1 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:18:05Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:18:05Z).

**Selected option wording:** "Keep not permitted — Strong buyer protection and simpler disputes. Consequence: Sellers have no self-service exit."

**Owner rationale:** Approved verbatim 2026-11-22T13:18:05Z: "Seller cancellation after the first bid remains not permitted because this preserves strong buyer protection and simpler disputes. This accepts that sellers have no self-service exit. The required IN-07 input, refund/dispute policy D-15 and admin runbook are not provided by this decision, and legal and support review remains outstanding. No code, configuration or cancellation-policy change is authorized here."

---

**Decision ID:** D-08

**Question:** If a winner does not pay, how long do we wait and what happens next?

**Why it matters:** Support has no approved workflow or timing for unpaid winning orders.

**Option A:** Manual escalation only — No accidental cancellation; simple implementation. Consequence: Unpaid inventory can remain blocked indefinitely.

**Option B:** Automatic cancel after N hours/days — Predictable inventory release. Consequence: Requires approved window, notices, relist rules and dispute handling.

**Option C:** Relist plus penalty or ban — Deters non-payment. Consequence: Penalties need legal basis and careful abuse review.

**Recommendation (non-binding):** Approve an explicit manual/escalation workflow before invited beta. Recommendation only.

**Advice needed:** Legal, finance and support review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Manual escalation only (explicit approval 2026-11-22T13:18:06Z; selection and approval recorded together after the explicit Group 1 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:18:06Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:18:06Z).

**Selected option wording:** "Manual escalation only — No accidental cancellation; simple implementation. Consequence: Unpaid inventory can remain blocked indefinitely."

**Owner rationale:** Approved verbatim 2026-11-22T13:18:06Z: "Manual escalation is retained for winner non-payment because it avoids accidental cancellation and is simple to implement. This accepts that unpaid inventory may remain blocked indefinitely and that a detailed support workflow and timing remain to be signed off. The required IN-08 input, support owner and notification template approval are not provided by this decision, and legal, finance and support review remains outstanding. No code, configuration or escalation-workflow change is authorized here."

---

## Group B — Financial and payment rules

**Decision ID:** D-09

**Question:** When exactly should a payment be considered captured?

**Why it matters:** Capture timing defines when an order is paid and what evidence is required.

**Option A:** Keep webhook-only capture — Prevents fake success and matches tests. Consequence: Payment state depends on provider webhook delivery.

**Option B:** Authorize then capture later — Supports manual review. Consequence: Requires provider capability, state machine changes and capture jobs.

**Option C:** Capture immediately at checkout — Faster confirmation. Consequence: Insecure if client return is trusted; needs provider-aware flow and new tests.

**Recommendation (non-binding):** Keep webhook-only capture; never infer success from client return. Non-binding recommendation.

**Advice needed:** Payments and finance review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Keep webhook-only capture (explicit approval 2026-11-22T13:18:07Z; selection and approval recorded together after the explicit Group 1 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:18:07Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:18:07Z).

**Selected option wording:** "Keep webhook-only capture — Prevents fake success and matches tests. Consequence: Payment state depends on provider webhook delivery."

**Owner rationale:** Approved verbatim 2026-11-22T13:18:07Z: "Webhook-only payment capture is retained because it prevents fake success and matches the existing tests, and success must never be inferred from client return. This accepts that payment state depends on provider webhook delivery. The required IN-09 input, D-24/D-25 decisions and sandbox webhook validation are not provided by this decision, and payments and finance review remains outstanding. No code, configuration or payment-capture change is authorized here."

---

**Decision ID:** D-13

**Question:** How and when will sellers receive money from sales?

**Why it matters:** Seller funds cannot be released without a model, timing and release conditions.

**Option A:** No release during beta — Fail-closed; no money transmission claim. Consequence: Sellers cannot be paid.

**Option B:** Manual payout after review — Operator control. Consequence: Requires approval workflow, audit and ledger reconciliation.

**Option C:** Stripe Connect standard/express/custom with approved release — Provider-managed onboarding and payouts. Consequence: Requires owner decision on account model, country, fees, onboarding URLs and release rules.

**Recommendation (non-binding):** Decide the model and release timing before any invited seller beta with funds. Recommendation only.

**Advice needed:** Legal, finance, payments and security review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — No release during beta (explicit approval 2026-11-22T13:25:35Z; selection and approval recorded together after the explicit Group 2 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:25:35Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:25:35Z).

**Selected option wording:** "No release during beta — Fail-closed; no money transmission claim. Consequence: Sellers cannot be paid."

**Owner rationale:** Approved verbatim 2026-11-22T13:25:35Z: "No seller payout release is approved during beta because the fail-closed model avoids any money transmission claim. This accepts that sellers cannot be paid. The required IN-11/IN-25 inputs, D-16 and finance and legal approval are not provided by this decision, and legal, finance, payments and security review remains outstanding. No payout, ledger or provider configuration change is authorized here."

---

**Decision ID:** D-14

**Question:** Which currency applies, how are GST/HST handled, and who issues invoices?

**Why it matters:** Tax and invoice language cannot be approved without a jurisdiction and issuer decision.

**Option A:** CAD only with qualified guidance — Matches current docs and simple accounting. Consequence: No multi-currency support.

**Option B:** Multi-currency — Wider market. Consequence: Requires currency conversion, rounding and reconciliation rules.

**Option C:** GST/HST treatment and invoice issuer defined — Compliance clarity. Consequence: Requires tax advice and possible invoice generation work.

**Recommendation (non-binding):** CAD-only beta with qualified tax guidance; do not claim tax calculation. Recommendation only.

**Advice needed:** Canadian tax/legal review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — CAD only with qualified guidance (explicit approval 2026-11-22T13:25:36Z; selection and approval recorded together after the explicit Group 2 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:25:36Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:25:36Z).

**Selected option wording:** "CAD only with qualified guidance — Matches current docs and simple accounting. Consequence: No multi-currency support."

**Owner rationale:** Approved verbatim 2026-11-22T13:25:36Z: "CAD-only operation with qualified guidance is approved because it matches the current documentation and keeps accounting simple. This accepts that there is no multi-currency support and that no tax calculation is claimed. The required IN-12 input, tax advisor reference and finance approval are not provided by this decision, and Canadian tax and legal review remains outstanding. No currency, tax or invoice generation change is authorized here."

---

**Decision ID:** D-15

**Question:** Who can approve a refund, when, and what evidence is required?

**Why it matters:** Support and finance need eligibility, evidence and approval rules.

**Option A:** Admin-reviewed refunds with audit evidence — Matches guarded implementation and limits abuse. Consequence: Requires staffed review process.

**Option B:** Automatic refund within a window — Faster for buyers. Consequence: Needs window, fraud controls and ledger rules.

**Option C:** Seller-initiated with platform review — Operational flexibility. Consequence: More authorization complexity and dispute risk.

**Recommendation (non-binding):** Approve admin-reviewed refunds before invited beta. Non-binding recommendation.

**Advice needed:** Legal, finance and support review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Admin-reviewed refunds with audit evidence (explicit approval 2026-11-22T13:25:37Z; selection and approval recorded together after the explicit Group 2 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:25:37Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:25:37Z).

**Selected option wording:** "Admin-reviewed refunds with audit evidence — Matches guarded implementation and limits abuse. Consequence: Requires staffed review process."

**Owner rationale:** Approved verbatim 2026-11-22T13:25:37Z: "Admin-reviewed refunds with audit evidence are approved because this matches the guarded implementation and limits abuse. This accepts that a staffed review process is required. The required IN-13 input, support and finance runbook and notification copy are not provided by this decision, and legal, finance and support review remains outstanding. No refund policy, ledger or notification workflow change is authorized here."

---

## Group C — Seller verification and trust

**Decision ID:** D-16

**Question:** Will AliAuction verify seller identity, and if so, how and when?

**Why it matters:** Collecting and acting on identity documents requires a lawful policy.

**Option A:** No KYC enforcement in beta — Avoids handling real identity documents. Consequence: Trust signals are limited.

**Option B:** Document review only — Uses existing workflow. Consequence: Requires privacy notice, retention, accessors and reviewer policy.

**Option C:** Third-party KYC or enforced before listing/payout — Stronger assurance. Consequence: Provider contract, data sharing, costs and enforcement gates required.

**Recommendation (non-binding):** No KYC enforcement in beta; obtain legal review before collecting real documents. Recommendation only.

**Advice needed:** Legal/privacy review required.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — No KYC enforcement in beta (explicit approval 2026-11-22T10:42:20Z; selection and approval recorded together after explicit confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T10:42:20Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T10:42:20Z).

**Owner rationale:** Approved verbatim 2026-11-22T10:42:20Z: "No KYC enforcement is approved for the beta because it avoids collecting and handling real seller identity documents and the associated privacy and legal obligations. Trust signals will remain limited, and no verified-seller badge or listing/payout enforcement gate will be enabled. This is an operational scope decision for the beta only; it does not constitute legal advice or privacy compliance, and any future collection of real documents requires a separate owner decision, a lawful privacy notice, retention and accessor policy, and qualified legal review. No configuration was changed by this decision."

---

**Decision ID:** D-17

**Question:** How long are seller identity documents kept, and who can access them?

**Why it matters:** Retention that is too long or too short creates privacy and operational risk.

**Option A:** Delete after review — Minimizes personal data. Consequence: May not satisfy dispute or regulatory needs.

**Option B:** Fixed retention period — Predictable policy. Consequence: Requires deletion job and approved period.

**Option C:** Provider custody — Reduces local storage. Consequence: Requires provider contract and data transfer terms.

**Recommendation (non-binding):** Define retention, accessors and deletion trigger before any real document is uploaded. Recommendation only.

**Advice needed:** Legal/privacy review required.

**Blocks:** Invited beta, production

**Owner decision:** Option B — Fixed retention period (explicit approval 2026-11-22T13:25:38Z; selection and approval recorded together after the explicit Group 2 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:25:38Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:25:38Z).

**Selected option wording:** "Fixed retention period — Predictable policy. Consequence: Requires deletion job and approved period."

**Owner rationale:** Approved verbatim 2026-11-22T13:25:38Z: "A fixed retention period is selected for seller identity documents because it provides a predictable policy. This accepts that a deletion job and an approved retention period are required before it can be implemented. The required IN-15 input, D-16 and legal retention schedule are not provided by this decision, and legal/privacy review remains outstanding. The fixed period must be reconciled with the D-35 per-data-class retention schedule. No retention job, deletion automation or access-control change is authorized here, and no real identity document is approved for upload."

---

**Decision ID:** D-20

**Question:** What bidder information should sellers and other users see?

**Why it matters:** Trust UX depends on what buyers, sellers and admins may see.

**Option A:** Pseudonymous until sale — Protects buyer privacy and matches current state. Consequence: Less seller assurance before sale.

**Option B:** Verified badge only — Signals verification without exposing identity. Consequence: Requires verification policy D-16.

**Option C:** Partial name or real identity after sale — More transparency. Consequence: PII exposure and dispute risk.

**Recommendation (non-binding):** Keep pseudonymous until sale; publish only required data. Recommendation only.

**Advice needed:** Privacy review required.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Pseudonymous until sale (explicit approval 2026-11-22T13:33:56Z; selection and approval recorded together after the explicit Group 3 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:33:56Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:33:56Z).

**Selected option wording:** "Pseudonymous until sale — Protects buyer privacy and matches current state. Consequence: Less seller assurance before sale."

**Owner rationale:** Approved verbatim 2026-11-22T13:33:56Z: "Bidder identities remain pseudonymous until sale because this protects buyer privacy and matches current implementation. This accepts less seller assurance before sale. The required IN-18 input, D-16 and legal/privacy review are not provided by this decision. No API resource, privacy filter, client UI or identity-disclosure change is authorized here, and IDOR protections must remain intact."

---

**Decision ID:** D-22

**Question:** How can a suspended user appeal, and who decides?

**Why it matters:** Support needs consistent suspension and appeal handling.

**Option A:** Manual review only — Simple and controlled. Consequence: No published SLA or appeal path.

**Option B:** Fixed appeal window with email appeal — Clear process for users. Consequence: Requires templates, workflow and staffing.

**Option C:** Manual review plus documented appeal path — Balances control and fairness. Consequence: Needs documented criteria and escalation owner.

**Recommendation (non-binding):** Approve a written appeal path before invited beta. Recommendation only.

**Advice needed:** Legal and support review.

**Blocks:** Invited beta, production

**Owner decision:** Option C — Manual review plus documented appeal path (explicit approval 2026-11-22T13:33:58Z; selection and approval recorded together after the explicit Group 3 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:33:58Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:33:58Z).

**Selected option wording:** "Manual review plus documented appeal path — Balances control and fairness. Consequence: Needs documented criteria and escalation owner."

**Owner rationale:** Approved verbatim 2026-11-22T13:33:58Z: "Manual review plus a documented appeal path is selected because it balances operator control with fairness. This accepts that documented criteria and an escalation owner are required before it can be implemented. The required IN-20 input, support owner and notification copy are not provided by this decision, and legal and support review remains outstanding. No admin tooling, notification, appeal workflow or audit change is authorized here."

---

**Decision ID:** D-23

**Question:** Which seller functions, if any, must be available in the mobile beta?

**Why it matters:** Mobile beta scope is ambiguous without an approved feature list.

**Option A:** Mobile as buyer/smoke client in beta — Matches current implementation and lowers risk. Consequence: Sellers must use web for full management.

**Option B:** Add image picker and seller creation — More parity. Consequence: New dependency, permissions, storage and tests.

**Option C:** Full parity — Best mobile experience. Consequence: Large scope and release risk.

**Recommendation (non-binding):** Include mobile as read-oriented buyer/smoke client unless parity is approved. Recommendation only.

**Advice needed:** Product and store-policy review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Mobile as buyer/smoke client in beta (explicit approval 2026-11-22T13:34:00Z; selection and approval recorded together after the explicit Group 3 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:34:00Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:34:00Z).

**Selected option wording:** "Mobile as buyer/smoke client in beta — Matches current implementation and lowers risk. Consequence: Sellers must use web for full management."

**Owner rationale:** Approved verbatim 2026-11-22T13:34:00Z: "Mobile remains a buyer/smoke client during beta because it matches current implementation and lowers release risk. This accepts that sellers must use the web for full management. The required IN-21 input, D-33 and device matrix are not provided by this decision, and product/store-policy review remains outstanding. No Flutter feature work, image-picker permission, storage or API coverage change is authorized here."

---

## Group D — Account security and MFA

**Decision ID:** D-18

**Question:** Who must use multi-factor authentication?

**Why it matters:** Security claims about MFA depend on an approved scope.

**Option A:** Keep optional/disabled — No rollout risk. Consequence: Cannot claim enforced protection.

**Option B:** Optional for all users — User choice. Consequence: Support burden and unclear adoption.

**Option C:** Mandatory for privileged roles — Strong protection for admin/finance/seller risk. Consequence: Requires recovery policy, rollout and support process.

**Option D:** Mandatory for everyone — Strongest coverage. Consequence: High support and accessibility impact.

**Recommendation (non-binding):** Enable optional MFA for privileged roles only after owner/security approval. Recommendation only.

**Advice needed:** Security review required.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Keep optional/disabled (selected 2026-11-22T08:53:09Z).

**Approval:** APPROVED (explicit approval 2026-11-22T08:56:41Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** NOT PROVIDED.

**Owner rationale:** NOT PROVIDED.

---

**Decision ID:** D-19

**Question:** Should passwords be checked against known breach data?

**Why it matters:** Credential hygiene improvement must be balanced with privacy.

**Option A:** No external check — No third-party data sharing. Consequence: Weaker detection of compromised passwords.

**Option B:** HIBP-style k-anonymity check — Improves password safety. Consequence: Requires provider, privacy review, rate limits and failure handling.

**Recommendation (non-binding):** Decide with security owner; do not enable without privacy review. Non-binding recommendation.

**Advice needed:** Security and privacy review required.

**Blocks:** Production only

**Owner decision:** Option A — No external check (explicit approval 2026-11-22T13:33:55Z; selection and approval recorded together after the explicit Group 3 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:33:55Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:33:55Z).

**Selected option wording:** "No external check — No third-party data sharing. Consequence: Weaker detection of compromised passwords."

**Owner rationale:** Approved verbatim 2026-11-22T13:33:55Z: "No external breached-password check is approved because it avoids sharing password data with any third party. This accepts weaker detection of compromised passwords. The required IN-17 input and security/privacy approval are not provided by this decision, and privacy consent and processor terms remain outstanding. No provider integration, request flow, rate limit, failure handling or privacy-consent change is authorized here."

---

**Decision ID:** D-21

**Question:** Must bidders verify their email address before bidding?

**Why it matters:** This is an account-flow policy assumption that affects bid eligibility.

**Option A:** Require verification to bid — Reduces fake accounts and disputed bids. Consequence: Adds friction; depends on reliable email delivery.

**Option B:** Allow unverified bids — Lower friction. Consequence: Increases fraud and notification risk.

**Option C:** Verify at checkout — Delays verification. Consequence: Complex state and support workflow.

**Recommendation (non-binding):** Keep verification required for bidding. Non-binding recommendation.

**Advice needed:** Product owner and privacy review.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Require verification to bid (explicit approval 2026-11-22T10:34:16Z; selection and approval recorded together after explicit confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T10:34:16Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T10:34:16Z).

**Owner rationale:** Approved verbatim 2026-11-22T10:34:16Z: "Email verification is required before bidding to reduce fake accounts and disputed bids and to protect bid integrity. This matches the current active configuration (`REQUIRE_VERIFIED_EMAIL_TO_BID=true`) and the tested authentication and bid-eligibility checks. It does not confirm that email delivery works: reliable delivery depends on the mail provider decision (D-29) and an actual delivery test, and the verification email copy and consent require privacy review. No configuration was changed by this decision."

---

**Decision ID:** D-47

**Question:** Should the browser keep bearer tokens or move to a CSRF-protected cookie flow?

**Why it matters:** Long-term browser security architecture is not formally approved.

**Option A:** Keep bearer tokens — Matches SPA/mobile implementation and tests. Consequence: Token theft risk depends on client storage; CSRF model differs.

**Option B:** Add CSRF cookie flow — Stronger browser-specific protection. Consequence: Requires SPA stateful config, cookie hardening and mobile compatibility.

**Option C:** Hybrid — Different flows for browser and mobile. Consequence: Most complex to maintain.

**Recommendation (non-binding):** Reconfirm bearer-token architecture before public production. Recommendation only.

**Advice needed:** Security review required.

**Blocks:** Production only

**Owner decision:** Option A — Keep bearer tokens (explicit approval 2026-11-22T13:33:59Z; selection and approval recorded together after the explicit Group 3 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:33:59Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:33:59Z).

**Selected option wording:** "Keep bearer tokens — Matches SPA/mobile implementation and tests. Consequence: Token theft risk depends on client storage; CSRF model differs."

**Owner rationale:** Approved verbatim 2026-11-22T13:33:59Z: "The existing bearer-token architecture is retained because it matches the SPA/mobile implementation and tests. This accepts that token-theft risk depends on client storage and that the CSRF model differs. The required IN-48 input, security review and auth regression tests are not provided by this decision, and session privacy claims must continue to match behavior. No auth middleware, SPA/mobile client, cookie, CSRF or configuration change is authorized here."

---

## Group E — Commercial pricing and subscriptions

**Decision ID:** D-10

**Question:** Who pays any platform commission, what rate applies, and when does it start?

**Why it matters:** No fee may be charged or advertised without a reconciled schedule.

**Option A:** Run beta at 0% — No pricing risk; simple beta accounting. Consequence: No commission revenue in beta.

**Option B:** Buyer premium — Matches existing fee-line infrastructure. Consequence: Requires rate, base and disclosure approval.

**Option C:** Seller commission or split — Different payer economics. Consequence: Requires checkout payload, ledger and reconciliation changes.

**Recommendation (non-binding):** Run beta at 0%; resolve arithmetic in a separate approved schedule. Recommendation only.

**Advice needed:** Financial and legal review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Run beta at 0% (explicit approval 2026-11-22T13:18:08Z; selection and approval recorded together after the explicit Group 1 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:18:08Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:18:08Z).

**Selected option wording:** "Run beta at 0% — No pricing risk; simple beta accounting. Consequence: No commission revenue in beta."

**Owner rationale:** Approved verbatim 2026-11-22T13:18:08Z: "The beta commission is set to 0% because it removes pricing risk and keeps beta accounting simple. This accepts that there is no commission revenue in beta and that the business-plan arithmetic must be reconciled in a separate approved schedule. The required IN-10 input, business-plan correction and finance approval are not provided by this decision, and financial and legal review remains outstanding. No fee may be charged or advertised under this decision and no code or configuration change is authorized here."

---

**Decision ID:** D-11

**Question:** What amount is the fee percentage calculated on?

**Why it matters:** The fee base determines the amount on which any rate is charged.

**Option A:** Hammer price only — Already implemented and simple to explain. Consequence: Excludes shipping and tax from the base.

**Option B:** Hammer plus shipping — Higher fee base. Consequence: Requires order totals, tests and disclosure changes.

**Option C:** Hammer plus tax or realized price — Broadest base. Consequence: Tax complexity and legal review required.

**Recommendation (non-binding):** Keep hammer-price base until approved otherwise. Non-binding recommendation.

**Advice needed:** Financial and tax review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Hammer price only (explicit approval 2026-11-22T13:18:09Z; selection and approval recorded together after the explicit Group 1 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:18:09Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:18:09Z).

**Selected option wording:** "Hammer price only — Already implemented and simple to explain. Consequence: Excludes shipping and tax from the base."

**Owner rationale:** Approved verbatim 2026-11-22T13:18:09Z: "The fee base is the hammer price only because it is already implemented and simple to explain. This accepts that shipping and tax are excluded from the base. The required IN-10/IN-12 inputs, finance approval and legal wording are not provided by this decision, and financial and tax review remains outstanding. Because D-10 sets beta commission to 0%, no fee is charged under this decision; no code or configuration change is authorized here."

---

**Decision ID:** D-12

**Question:** Should sellers pay to list items or subscribe to a plan?

**Why it matters:** Commercial billing cannot be introduced silently.

**Option A:** Free listings during beta — Matches current behavior and reduces friction. Consequence: No subscription revenue.

**Option B:** Per-listing fee — Simple transactional model. Consequence: Requires billing, refunds and entitlement gates.

**Option C:** Seller subscription or featured listings — Recurring/upsell revenue. Consequence: Requires plan enforcement, billing, cancellation and consumer terms.

**Recommendation (non-binding):** Keep free/no billing during beta. Recommendation only.

**Advice needed:** Financial and legal review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Free listings during beta (explicit approval 2026-11-22T13:25:34Z; selection and approval recorded together after the explicit Group 2 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:25:34Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:25:34Z).

**Selected option wording:** "Free listings during beta — Matches current behavior and reduces friction. Consequence: No subscription revenue."

**Owner rationale:** Approved verbatim 2026-11-22T13:25:34Z: "Free listings are retained during beta because this matches current behavior and reduces friction for sellers. This accepts that there is no subscription revenue. The required IN-10 input and product and finance approval are not provided by this decision, and financial and legal review remains outstanding. No listing fee, subscription or billing configuration is authorized by this decision."

---

## Group F — Legal, privacy and data handling

**Decision ID:** D-34

**Question:** Have the Terms, Privacy Policy and auction rules been approved by qualified counsel?

**Why it matters:** No external beta or production can be lawful or authorized without review.

**Option A:** Commissioned Canadian counsel review — Proper jurisdiction-specific review. Consequence: Cost and scheduling required.

**Option B:** Internal policy owner only — Faster. Consequence: May be insufficient for consumer, privacy and payment obligations.

**Option C:** Defer beta — Avoids external exposure. Consequence: No launch progress.

**Recommendation (non-binding):** Obtain qualified Canadian review and approve policies before any external cohort. Non-binding recommendation.

**Advice needed:** Qualified Canadian legal review required.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Commissioned Canadian counsel review (selected 2026-11-22T09:00:49Z).

**Approval:** APPROVED PATH ONLY (explicit approval 2026-11-22T09:03:52Z; legal compliance not proven).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** NOT PROVIDED.

**Owner rationale:** NOT PROVIDED.

---

**Decision ID:** D-35

**Question:** How long will each class of user and operational data be kept?

**Why it matters:** Data may be retained too long or deleted inconsistently.

**Option A:** Short beta retention schedule — Limits exposure. Consequence: Needs deletion automation and user notice.

**Option B:** Fixed statutory retention — Clear rule. Consequence: Requires legal determination by data class.

**Option C:** Per-data-class schedule — Most precise. Consequence: More policy and implementation work.

**Recommendation (non-binding):** Approve a data-class retention schedule before collecting real personal data. Recommendation only.

**Advice needed:** Legal/privacy review required.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option C — Per-data-class schedule (explicit approval 2026-11-22T11:13:01Z; selection and approval recorded together after explicit confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T11:13:01Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T11:13:01Z).

**Owner rationale:** Approved verbatim 2026-11-22T11:13:01Z: "A per-data-class retention schedule is approved as the target retention policy because it is the most precise approach to limiting how long user and operational data is kept. This acknowledges greater policy and implementation work across retention jobs, deletion triggers, backup expiry and audit records. It does not supply the required legal determination: PIPEDA and contractual obligations must still be mapped by qualified legal/privacy review via the D-34 counsel path, and D-17 verification-document retention plus the IN-35/IN-37 inputs remain outstanding. No personal data is collected, deleted or retained differently by this decision, and no configuration was changed."

---

**Decision ID:** D-46

**Question:** May any production data be used outside production?

**Why it matters:** Staging and drill safety depend on an explicit synthetic-only rule.

**Option A:** Synthetic data only — No real personal data outside production. Consequence: Requires representative synthetic datasets.

**Option B:** Anonymized production snapshot — More realistic data. Consequence: Re-identification risk and legal review required.

**Option C:** Full copy prohibited but less strict rule — Some flexibility. Consequence: Requires documented exceptions and controls.

**Recommendation (non-binding):** Prohibit production data in staging and drills; synthetic only. Non-binding recommendation.

**Advice needed:** Privacy/legal review required.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Synthetic data only (explicit approval 2026-11-22T11:57:14Z; selection and approval recorded together after explicit confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T11:57:14Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T11:57:14Z).

**Owner rationale:** Approved verbatim 2026-11-22T11:57:14Z: "Only synthetic data may be used outside production, so no real personal data is placed in staging, test or restore drills. This minimizes accidental PII exposure and supports the approved D-35 per-data-class retention schedule. It requires representative synthetic datasets, seeders, access controls and drill evidence to be prepared separately before use. This is a policy decision only; it does not supply the required privacy/legal review, does not complete the IN-47 or IN-A2 inputs, and does not approve any staging, restore drill or production action. No configuration was changed by this decision."

---

## Group G — Integrations, infrastructure and operations

**Decision ID:** D-24

**Question:** Which payment provider and mode should be prepared for testing?

**Why it matters:** Provider testing cannot start without an approved provider and mode.

**Option A:** Stripe sandbox first — The implemented `stripe` gateway and signed webhook flow can be tested. Consequence: Requires account and credentials; no live money movement.

**Option B:** Stripe live mode — Production capability. Consequence: Requires separate explicit approval, legal/payment readiness and real funds.

**Option C:** PayPal or alternative — Business choice. Consequence: No implemented gateway; requires new integration and approval.

**Option D:** No provider — Keeps fail-closed state. Consequence: No checkout validation possible.

**Recommendation (non-binding):** Approve Stripe sandbox first; live mode requires separate approval. Recommendation only.

**Advice needed:** Payments, finance and legal review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Stripe sandbox first (explicit approval 2026-11-22T13:37:48Z; selection and approval recorded together after the explicit Group 4 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:37:48Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:37:48Z).

**Selected option wording:** "Stripe sandbox first — The implemented `stripe` gateway and signed webhook flow can be tested. Consequence: Requires account and credentials; no live money movement."

**Owner rationale:** Approved verbatim 2026-11-22T13:37:48Z: "Stripe sandbox is approved as the first payment testing mode because the implemented `stripe` gateway and signed webhook flow can be tested there. This accepts that an account and credentials are required and that no live money movement occurs. The required IN-22/IN-23 inputs, D-13, D-25 and sandbox validation are not provided by this decision, and payments, finance and legal review remains outstanding. No live-mode approval, production credential, provider account, checkout configuration or real funds movement is authorized here."

---

**Decision ID:** D-25

**Question:** Where should payment webhooks be delivered, and who holds the signing secret?

**Why it matters:** Payment state depends on verified webhook delivery and replay handling.

**Option A:** Stripe CLI local sandbox — Fast local event delivery. Consequence: Not an external staging proof.

**Option B:** Hosted isolated sandbox endpoint — Tests the real ingress path. Consequence: Requires host, TLS, proxy CIDRs and secret store.

**Option C:** Provider-managed secret store — Reduces local exposure. Consequence: Requires provider capability and owner custody.

**Recommendation (non-binding):** Use an isolated sandbox endpoint with the secret stored outside the repository. Non-binding recommendation.

**Advice needed:** Security and payments review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Stripe CLI local sandbox (explicit approval 2026-11-22T13:37:49Z; selection and approval recorded together after the explicit Group 4 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:37:49Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:37:49Z).

**Selected option wording:** "Stripe CLI local sandbox — Fast local event delivery. Consequence: Not an external staging proof."

**Owner rationale:** Approved verbatim 2026-11-22T13:37:49Z: "Stripe CLI local sandbox is selected for webhook delivery because it provides fast local event delivery. This accepts that it is not an external staging proof. The required IN-23/IN-24 inputs, D-24 and TLS/proxy inputs are not provided by this decision, and security and payments review remains outstanding. No hosted endpoint, TLS certificate, proxy CIDR, secret-store configuration or repository secret change is authorized here, and no webhook signing secret is requested or recorded."

---

**Decision ID:** D-26

**Question:** Will AliAuction use carrier APIs, or manual carrier and tracking entry?

**Why it matters:** Carrier API claims require contracts and credentials.

**Option A:** Manual only for beta — Matches code and operations. Consequence: No automated rates, labels or tracking.

**Option B:** Named carrier APIs — Automated rates/tracking. Consequence: Requires contracts, credentials, webhooks and new tests.

**Option C:** Label purchase — Operational convenience. Consequence: Funds, refunds and provider liability added.

**Recommendation (non-binding):** Keep manual tracking for beta. Recommendation only.

**Advice needed:** Legal/operations review if APIs selected.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Manual only for beta (explicit approval 2026-11-22T13:37:50Z; selection and approval recorded together after the explicit Group 4 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:37:50Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:37:50Z).

**Selected option wording:** "Manual only for beta — Matches code and operations. Consequence: No automated rates, labels or tracking."

**Owner rationale:** Approved verbatim 2026-11-22T13:37:50Z: "Manual carrier and tracking entry is retained for beta because it matches the current code and operations. This accepts that there are no automated rates, labels or tracking. The required IN-26 input and finance and operations approval are not provided by this decision, and legal/operations review remains outstanding. No carrier API contract, credential, webhook, label purchase, rate automation or new test change is authorized here."

---

**Decision ID:** D-27

**Question:** Should auction updates use polling or a real-time transport?

**Why it matters:** Refresh expectations and infrastructure cost depend on this decision.

**Option A:** Keep REST polling — Matches code, tests and approved MVP fallback. Consequence: No instant updates; more requests.

**Option B:** WebSockets/Reverb/Pusher — Lower latency UX. Consequence: New infrastructure, auth, scaling and cost.

**Option C:** SSE — Simpler one-way updates. Consequence: New transport and browser/client work.

**Recommendation (non-binding):** Keep REST polling and disclose the refresh interval. Recommendation only.

**Advice needed:** Technical/product review.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Keep REST polling (explicit approval 2026-11-22T12:23:03Z; selection and approval recorded together after explicit confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T12:23:03Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T12:23:03Z).

**Owner rationale:** Approved verbatim 2026-11-22T12:23:03Z: "REST polling every 5–10 seconds is retained as the auction-update transport because it matches the implemented code, tests and approved MVP fallback, avoiding new infrastructure, authenticated channels, scaling work and added cost. This accepts that updates are not instant and that polling generates more requests, so performance/load targets must be verified separately. The refresh interval must be disclosed accurately. This is a transport decision only; it does not supply the IN-27 input or performance/load targets, and no infrastructure, transport or client change is made by this decision."

---

**Decision ID:** D-28

**Question:** Where should uploaded images and private files be stored?

**Why it matters:** Upload durability, backup scope and data residency are undefined.

**Option A:** Local disk only — Simple local development. Consequence: Not durable or suitable for production.

**Option B:** S3-compatible bucket — Durable and scalable. Consequence: Requires bucket policy, credentials, region and backup ownership.

**Option C:** Managed object storage — Provider operations. Consequence: Vendor lock-in and cost.

**Recommendation (non-binding):** Decide before staging; do not use local disk for production. Non-binding recommendation.

**Advice needed:** Security and legal/data-residency review.

**Blocks:** Production only

**Owner decision:** Option B — S3-compatible bucket (explicit approval 2026-11-22T13:57:17Z; selection and approval recorded together after the explicit Group 6 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:57:17Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:57:17Z).

**Selected option wording:** "S3-compatible bucket — Durable and scalable. Consequence: Requires bucket policy, credentials, region and backup ownership."

**Owner rationale:** Approved verbatim 2026-11-22T13:57:17Z: "S3-compatible object storage is selected as the intended production storage approach because it is durable and scalable. This accepts that a bucket policy, credentials, region and backup ownership are required. The required IN-28 input, D-30/D-32 and the hosting decision are not provided by this decision, and security and legal/data-residency review remains outstanding. No bucket, bucket policy, credential, region, data-residency decision, backup ownership assignment, storage migration or production storage change is authorized here."

---

**Decision ID:** D-29

**Question:** Which provider sends email, from what address, and with which approved templates?

**Why it matters:** No email delivery evidence or invitation can exist without a provider, sender and approved copy.

**Option A:** Log-only beta — Safe local sink; no external email. Consequence: No delivery evidence or user communication.

**Option B:** SMTP provider — Uses existing Laravel SMTP config. Consequence: Requires host, credentials, sender, SPF/DKIM/DMARC and bounce handling.

**Option C:** Transactional API provider — Better delivery telemetry. Consequence: Requires new transport/config and provider contract.

**Recommendation (non-binding):** Approve provider, domain, sender and templates before invited beta. Recommendation only.

**Advice needed:** Legal/privacy and operations review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Log-only beta (explicit approval 2026-11-22T13:37:51Z; selection and approval recorded together after the explicit Group 4 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:37:51Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:37:51Z).

**Selected option wording:** "Log-only beta — Safe local sink; no external email. Consequence: No delivery evidence or user communication."

**Owner rationale:** Approved verbatim 2026-11-22T13:37:51Z: "Log-only email delivery is approved for beta because it is a safe local sink with no external email. This accepts that there is no delivery evidence and no user communication by email. The required IN-29/IN-30 inputs, controlled recipients and D-34 are not provided by this decision, and legal/privacy and operations review remains outstanding. No SMTP/API provider, sender domain, SPF/DKIM/DMARC, bounce handling, invitation, account creation or email send is authorized here, and all five acknowledgment records remain NOT ACKNOWLEDGED."

---

**Decision ID:** D-30

**Question:** What are the real app and API domains, and who owns TLS?

**Why it matters:** External environments, CORS, Sanctum, mobile builds and TLS all depend on canonical origins.

**Option A:** Owner-owned app domain plus API subdomain — Clear separation and routing. Consequence: Requires DNS, certificates and proxy configuration.

**Option B:** Single origin for app and API — Simpler CORS. Consequence: Less flexible routing and mobile config.

**Option C:** Managed TLS — Provider handles certificates. Consequence: Provider dependency and cost.

**Option D:** Self-managed certificates — More control. Consequence: Renewal and key-custody burden.

**Recommendation (non-binding):** Supply canonical app/API origins and TLS owner before any external environment. Non-binding recommendation.

**Advice needed:** Security and legal/privacy review.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Owner-owned app domain plus API subdomain (explicit approval 2026-11-22T13:57:18Z; selection and approval recorded together after the explicit Group 6 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:57:18Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:57:18Z).

**Selected option wording:** "Owner-owned app domain plus API subdomain — Clear separation and routing. Consequence: Requires DNS, certificates and proxy configuration."

**Owner rationale:** Approved verbatim 2026-11-22T13:57:18Z: "Owner-owned app domain plus API subdomain is selected because it provides clear separation and routing. This accepts that DNS, certificates and proxy configuration are required. The required IN-31/IN-32 inputs, D-31, D-33 and the hosting decision are not provided by this decision, and security and legal/privacy review remains outstanding. No domain, DNS record, certificate, TLS ownership assignment, proxy configuration, CORS/Sanctum/mobile API URL change or external environment is authorized here."

---

**Decision ID:** D-31

**Question:** Which proxy IP ranges should Laravel trust?

**Why it matters:** Forwarded client IP, rate limits and audit accuracy are unreliable without exact proxy ranges.

**Option A:** No trusted proxies for direct exposure — Safe if no proxy forwards headers. Consequence: Not compatible with typical hosted proxy/load balancer.

**Option B:** Exact IPv4/IPv6 CIDRs — Correct client IP and rate limits. Consequence: Owner must supply and maintain exact ranges.

**Option C:** Managed proxy range — Provider-specific. Consequence: Requires provider documentation and verification.

**Recommendation (non-binding):** Supply exact CIDRs and verify effective config at deployment. Recommendation only.

**Advice needed:** Security/infrastructure review.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — No trusted proxies for direct exposure (explicit approval 2026-11-22T13:57:19Z; selection and approval recorded together after the explicit Group 6 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:57:19Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:57:19Z).

**Selected option wording:** "No trusted proxies for direct exposure — Safe if no proxy forwards headers. Consequence: Not compatible with typical hosted proxy/load balancer."

**Owner rationale:** Approved verbatim 2026-11-22T13:57:19Z: "No trusted proxies for direct exposure is selected because it is safe when no proxy forwards headers. This accepts that it is not compatible with a typical hosted proxy or load balancer. The required IN-31/IN-32 inputs, hosting decision and proxy spoof test are not provided by this decision, and security/infrastructure review remains outstanding. No trusted-proxy configuration, forwarded-header rule, CIDR list, load balancer, proxy change or rate-limit/audit behavior change is authorized here."

---

**Decision ID:** D-32

**Question:** Where will AliAuction run, and who is authorized to deploy it?

**Why it matters:** Deployment authority, rollback and operational responsibility are unresolved.

**Option A:** Owner-managed VPS with Compose — Matches current artifacts. Consequence: Owner handles host hardening, backups and updates.

**Option B:** Container platform — Managed scaling. Consequence: Requires image build/push and platform config.

**Option C:** Laravel Cloud — Fast managed option. Consequence: Requires explicit approval and migration review.

**Option D:** No deployment — Keeps current NO-GO state. Consequence: No validation environment.

**Recommendation (non-binding):** Decide hosting and named release operator before production. Non-binding recommendation.

**Advice needed:** Security, legal and operations review.

**Blocks:** Production only

**Owner decision:** Option A — Owner-managed VPS with Compose (explicit approval 2026-11-22T13:57:20Z; selection and approval recorded together after the explicit Group 6 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:57:20Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:57:20Z).

**Selected option wording:** "Owner-managed VPS with Compose — Matches current artifacts. Consequence: Owner handles host hardening, backups and updates."

**Owner rationale:** Approved verbatim 2026-11-22T13:57:20Z: "Owner-managed VPS with Compose is selected because it matches the current artifacts. This accepts that the owner handles host hardening, backups and updates. The required IN-33 input, D-30/D-31, D-44 and IN-45 are not provided by this decision, and security, legal and operations review remains outstanding. No host, Compose deployment, image build/push, platform, release operator, rollback procedure, host hardening, backup implementation or deployment action is authorized here."

---

**Decision ID:** D-33

**Question:** Should mobile be included, and if so, how will it be signed and distributed?

**Why it matters:** No mobile build can be installed or distributed without package identity and signing custody.

**Option A:** No mobile in beta — Avoids distribution gates. Consequence: Mobile flows are untested externally.

**Option B:** Internal signed APK — Controlled install. Consequence: Requires keystore custody and approved API URL.

**Option C:** Google Play internal testing — Broader controlled channel. Consequence: Requires developer account, signing and store policy review.

**Option D:** iOS TestFlight — iOS validation. Consequence: Requires Apple account, signing and review.

**Recommendation (non-binding):** Approve package IDs, signing custody and channel if mobile is in scope. Recommendation only.

**Advice needed:** Security and store-policy review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — No mobile in beta (explicit approval 2026-11-22T13:37:52Z; selection and approval recorded together after the explicit Group 4 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:37:52Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:37:52Z).

**Selected option wording:** "No mobile in beta — Avoids distribution gates. Consequence: Mobile flows are untested externally."

**Owner rationale:** Approved verbatim 2026-11-22T13:37:52Z: "No mobile distribution is approved for beta because it avoids package identity, signing and store distribution gates. This accepts that mobile flows are untested externally. The required IN-21/IN-34 inputs, D-30 and D-42 are not provided by this decision, and security and store-policy review remains outstanding. No package ID, keystore, signing certificate, APK, TestFlight build, developer account, store listing or distribution action is authorized here."

---

**Decision ID:** D-36

**Question:** How much data loss and downtime can the business accept?

**Why it matters:** Backup cadence and restore drill cannot be evaluated without targets.

**Option A:** RPO 15 minutes / RTO 4 hours — Concrete operational target. Consequence: May require more automation and cost.

**Option B:** Stricter targets — Lower downtime/data loss. Consequence: Higher cost and complexity.

**Option C:** Looser targets — Cheaper. Consequence: May be unacceptable for a live marketplace.

**Recommendation (non-binding):** Set written RPO/RTO before the staging drill. Non-binding recommendation.

**Advice needed:** Operations and finance review.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — RPO 15 minutes / RTO 4 hours (explicit approval 2026-11-22T13:57:21Z; selection and approval recorded together after the explicit Group 6 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:57:21Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:57:21Z).

**Selected option wording:** "RPO 15 minutes / RTO 4 hours — Concrete operational target. Consequence: May require more automation and cost."

**Owner rationale:** Approved verbatim 2026-11-22T13:57:21Z: "RPO 15 minutes and RTO 4 hours are selected as concrete operational targets. This accepts that more automation and cost may be required. The required IN-36 input, D-37/D-38 and restore drill evidence are not provided by this decision, and operations and finance review remains outstanding. No backup cadence, restore procedure, drill, automation, cost commitment or operational readiness claim is authorized here."

---

**Decision ID:** D-37

**Question:** Where are backups stored, how long, and who holds encryption keys?

**Why it matters:** Disaster recovery is unproven and key custody is undefined.

**Option A:** Current local 14-day retention — Simple local backup. Consequence: No off-site resilience.

**Option B:** Encrypted off-host backup with approved retention — Protects against host loss and theft. Consequence: Requires provider, key custody, cost and restore testing.

**Option C:** Longer retention — More restore points. Consequence: Higher storage cost and privacy exposure.

**Recommendation (non-binding):** Approve off-host target, key custody and retention before production. Recommendation only.

**Advice needed:** Security, operations and legal review.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option B — Encrypted off-host backup with approved retention (explicit approval 2026-11-22T14:15:49Z; selection and approval recorded together after the explicit Group 7 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T14:15:49Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T14:15:49Z).

**Selected option wording:** "Encrypted off-host backup with approved retention — Protects against host loss and theft. Consequence: Requires provider, key custody, cost and restore testing."

**Owner rationale:** Approved verbatim 2026-11-22T14:15:49Z: "Encrypted off-host backup with approved retention is selected as the intended production backup approach because it protects against host loss and theft. This accepts that a provider, key custody, cost and restore testing are required. The required IN-36/IN-37 inputs, D-35/D-36 and D-38 are not provided by this decision, and security, operations and legal review remains outstanding. No backup provider, storage location, encryption-key custody, retention period, cost commitment, backup implementation or restore test is approved or changed by this decision."

---

**Decision ID:** D-38

**Question:** Which isolated target may be restored, by whom, and with what non-overwrite confirmation?

**Why it matters:** Backup success cannot be claimed without a successful isolated restore.

**Option A:** Isolated staging database drill — Demonstrates restore without production risk. Consequence: Requires separate target and approval.

**Option B:** Throwaway container drill — Low collision risk. Consequence: May not match production topology.

**Option C:** No drill — No operational risk. Consequence: Restore remains unproven; NO-GO persists.

**Recommendation (non-binding):** Authorize an isolated non-overwrite drill with an exact target and operator. Non-binding recommendation.

**Advice needed:** Operations and security approval.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Isolated staging database drill (explicit approval 2026-11-22T14:15:50Z; selection and approval recorded together after the explicit Group 7 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T14:15:50Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T14:15:50Z).

**Selected option wording:** "Isolated staging database drill — Demonstrates restore without production risk. Consequence: Requires separate target and approval."

**Owner rationale:** Approved verbatim 2026-11-22T14:15:50Z: "An isolated staging database drill is selected as the intended restore-validation method because it demonstrates restore without production risk. This accepts that a separate target and approval are required. The required IN-36/IN-38 inputs, IN-47, D-36/D-37 and staging runbook are not provided by this decision, and operations and security approval remains outstanding. No staging environment, restore target, drill, operator assignment, non-overwrite confirmation, production data, synthetic dataset or restore result is approved or created by this decision."

---

**Decision ID:** D-39

**Question:** Where should alerts go, who is on call, and what is the severity routing?

**Why it matters:** Incidents may go unseen without a tested delivery path.

**Option A:** Email destination — Simple. Consequence: May not be timely; filtering risk.

**Option B:** SMS or paging — Timely critical alerts. Consequence: Cost and on-call policy required.

**Option C:** Chat webhook or ticketing — Team workflow integration. Consequence: Secret store and routing rules required.

**Option D:** Managed APM — Rich telemetry. Consequence: Higher cost and provider dependency.

**Recommendation (non-binding):** Approve destination and on-call owner; test one critical alert. Recommendation only.

**Advice needed:** Operations and security review.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Email destination (explicit approval 2026-11-22T14:15:51Z; selection and approval recorded together after the explicit Group 7 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T14:15:51Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T14:15:51Z).

**Selected option wording:** "Email destination — Simple. Consequence: May not be timely; filtering risk."

**Owner rationale:** Approved verbatim 2026-11-22T14:15:51Z: "An email destination is selected as the intended alert destination because it is simple. This accepts that it may not be timely and has filtering risk. The required IN-39/IN-40 inputs, D-40 and health/proxy inputs are not provided by this decision, and operations and security review remains outstanding. No mailbox, distribution list, alert rule, severity routing, on-call assignment, critical-alert test, notification send or external email provider is approved or changed by this decision, and the log-only email decision D-29 remains intact."

---

**Decision ID:** D-40

**Question:** What latency, bundle and database targets must AliAuction meet?

**Why it matters:** Performance cannot be passed or failed without numeric targets.

**Option A:** Approve numeric targets before production — Enables objective validation. Consequence: Requires benchmarking work.

**Option B:** Use Phase 5 local measurements as interim baselines — Gives a starting point. Consequence: Not representative of production.

**Option C:** Defer — No immediate work. Consequence: Performance gate remains blocked.

**Recommendation (non-binding):** Approve numeric targets; record local figures as baselines only. Non-binding recommendation.

**Advice needed:** Technical and product review.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Approve numeric targets before production (explicit approval 2026-11-22T13:43:11Z; selection and approval recorded together after the explicit Group 5 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:43:11Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:43:11Z).

**Selected option wording:** "Approve numeric targets before production — Enables objective validation. Consequence: Requires benchmarking work."

**Owner rationale:** Approved verbatim 2026-11-22T13:43:11Z: "Approving numeric performance targets before production is selected because it enables objective validation. This accepts that benchmarking work is required. The required IN-40/IN-41 inputs, D-41 and a synthetic dataset are not provided by this decision, and technical and product review remains outstanding. No numeric target value, measurement result, benchmark run, performance gate or production readiness claim is supplied or authorized by this decision."

---

**Decision ID:** D-41

**Question:** May an approved team run a synthetic load test against isolated staging?

**Why it matters:** Concurrent bidding and refund behavior is unproven.

**Option A:** Approved synthetic load in isolated staging — Tests real contention safely. Consequence: Requires tool, dataset, caps, stop conditions and operator.

**Option B:** Vendor load service — Less local tooling. Consequence: Cost and external access.

**Option C:** No load test — No activity. Consequence: NO-GO on this gate unless formally risk-accepted.

**Recommendation (non-binding):** Authorize synthetic load with explicit caps and stop conditions. Recommendation only.

**Advice needed:** Technical and operations approval.

**Blocks:** Invited beta, production

**Owner decision:** Option A — Approved synthetic load in isolated staging (explicit approval 2026-11-22T13:43:12Z; selection and approval recorded together after the explicit Group 5 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:43:12Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:43:12Z).

**Selected option wording:** "Approved synthetic load in isolated staging — Tests real contention safely. Consequence: Requires tool, dataset, caps, stop conditions and operator."

**Owner rationale:** Approved verbatim 2026-11-22T13:43:12Z: "Synthetic load testing in isolated staging is approved as the intended policy because it tests real contention safely. This accepts that a tool, dataset, caps, stop conditions and an operator are required. The required IN-41/IN-42, IN-47, D-39/D-40 and staging inputs are not provided by this decision, and technical and operations approval remains outstanding. No load test is authorized to run here; no staging environment, tool, dataset, traffic cap, stop condition, operator assignment, external load service or production traffic is approved or changed by this decision."

---

**Decision ID:** D-42

**Question:** Which accessibility standard and review process are required before invited beta?

**Why it matters:** Manual assistive-technology review is required for accessibility claims.

**Option A:** WCAG 2.2 AA audit with qualified reviewer — Clear measurable target. Consequence: Cost and remediation time.

**Option B:** Device/screen-reader matrix review — Practical coverage. Consequence: Needs named devices and reviewers.

**Option C:** Written risk acceptance — Owner accepts residual risk. Consequence: Must be explicit and level-specific; not a technical PASS.

**Recommendation (non-binding):** Approve WCAG 2.2 AA and a qualified manual review. Non-binding recommendation.

**Advice needed:** Accessibility specialist/legal review.

**Blocks:** Invited beta, production

**Owner decision:** Option A — WCAG 2.2 AA audit with qualified reviewer (explicit approval 2026-11-22T13:43:13Z; selection and approval recorded together after the explicit Group 5 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T13:43:13Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T13:43:13Z).

**Selected option wording:** "WCAG 2.2 AA audit with qualified reviewer — Clear measurable target. Consequence: Cost and remediation time."

**Owner rationale:** Approved verbatim 2026-11-22T13:43:13Z: "A WCAG 2.2 AA audit with a qualified reviewer is selected because it provides a clear measurable target. This accepts cost and remediation time. The required IN-43 input, remediation evidence and device matrix are not provided by this decision, and accessibility specialist/legal review remains outstanding. No audit is performed, no reviewer is engaged, no remediation is authorized and no accessibility compliance or PASS claim is made by this decision."

---

**Decision ID:** D-43

**Question:** Will a qualified penetration test be commissioned before production?

**Why it matters:** Production security assurance requires an independent test.

**Option A:** Qualified external tester — Independent evidence. Consequence: Cost, scope and remediation time.

**Option B:** Internal review only — Lower cost. Consequence: May not satisfy assurance needs.

**Option C:** Defer with written risk acceptance — Avoids immediate cost. Consequence: Production NO-GO unless explicitly accepted by owner.

**Recommendation (non-binding):** Commission a scoped penetration test before production. Recommendation only.

**Advice needed:** Security/legal review required.

**Blocks:** Production only

**Owner decision:** Option A — Qualified external tester (explicit approval 2026-11-22T14:15:52Z; selection and approval recorded together after the explicit Group 7 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T14:15:52Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T14:15:52Z).

**Selected option wording:** "Qualified external tester — Independent evidence. Consequence: Cost, scope and remediation time."

**Owner rationale:** Approved verbatim 2026-11-22T14:15:52Z: "A qualified external tester is selected as the intended independent security-assurance approach because it provides independent evidence. This accepts cost, scope and remediation time. The required IN-44 input, qualified tester and remediation owner are not provided by this decision, and security/legal review remains outstanding. No tester is engaged or contacted, no test is commissioned, no scope or purchase is approved and no remediation or production readiness claim is authorized by this decision."

---

**Decision ID:** D-44

**Question:** May the workspace be initialized as a Git repository and tagged for a release?

**Why it matters:** There is no immutable source revision to associate with approvals, tests or rollback.

**Option A:** Authorize Git initialization, commit, tag and push — Creates release identity and history. Consequence: Requires repository, access control and review process.

**Option B:** Owner-managed release without workspace Git — External process. Consequence: Evidence linkage remains weaker.

**Option C:** No release yet — Preserves current state. Consequence: All launch levels remain NO-GO.

**Recommendation (non-binding):** Authorize Git initialization and a release process with named operator and version. Non-binding recommendation.

**Advice needed:** Security and release-management review.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option B — Owner-managed release without workspace Git (explicit approval 2026-11-22T14:15:53Z; selection and approval recorded together after the explicit Group 7 confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T14:15:53Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T14:15:53Z).

**Selected option wording:** "Owner-managed release without workspace Git — External process. Consequence: Evidence linkage remains weaker."

**Owner rationale:** Approved verbatim 2026-11-22T14:15:53Z: "Owner-managed release without workspace Git is selected because it leaves release handling to an external owner process. This accepts that evidence linkage remains weaker. The required IN-45/IN-46 inputs, D-32 and final evidence are not provided by this decision, and security and release-management review remains outstanding. No Git repository initialization, commit, tag, push, remote repository, access-control change, named release operator assignment or release action is authorized here; the workspace remains a non-Git repository."

---

**Decision ID:** D-45

**Question:** Who may participate in each beta, and who supports them?

**Why it matters:** No beta may start without named cohorts and an escalation path.

**Option A:** Internal dogfood only — Small controlled group with synthetic accounts. Consequence: Limited feedback.

**Option B:** Named invited buyers and sellers — Real feedback under controlled conditions. Consequence: Requires legal, mail, payment and support readiness.

**Option C:** Public beta — Broad feedback. Consequence: Highest operational and legal risk.

**Recommendation (non-binding):** Approve cohort names, support escalation and invitation copy separately. Recommendation only.

**Advice needed:** Legal, operations and product approval.

**Blocks:** Internal beta, invited beta, production

**Owner decision:** Option A — Internal dogfood only (explicit approval 2026-11-22T12:41:20Z; selection and approval recorded together after explicit confirmation).

**Approval:** APPROVED (explicit approval 2026-11-22T12:41:20Z).

**Approval date:** 2026-11-22 UTC.

**Owner / reference:** `Project Owner — AliAuction.ca` (supplied 2026-11-22T12:41:20Z).

**Owner rationale:** Approved verbatim 2026-11-22T12:41:20Z: "Internal dogfood only is approved as the beta cohort policy because the project still has outstanding legal counsel findings, email provider readiness, payment readiness, support readiness and operational gates. A small controlled group using synthetic accounts limits legal, operational and PII exposure while those gates remain open. This accepts limited feedback. Cohort names, support escalation and invitation copy are not approved by this decision and must be agreed separately; no cohort is created, no invitation is sent and no account is made. This decision does not supply the required legal, operations or product approvals and does not authorize any beta to start."

---

## Completion control

When completed, this pack must contain 47 explicit owner decisions, 47 approval values and 47 approval dates. Until then, all conservative implementation defaults remain in force and every launch level remains NO-GO.

