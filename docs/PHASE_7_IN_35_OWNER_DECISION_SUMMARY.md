# Phase 7 IN-35 Owner Decision Summary (Draft) — AliAuction.ca

**Created:** 2026-11-26  
**Status:** OWNER DECISION REQUIRED / NO EXTERNAL ACTION AUTHORIZED  
**Purpose:** Plain-language summary of what IN-35 means, what is missing, and what the owner must decide before any external commissioning.  
**Launch status:** `INTERNAL BETA NO-GO` · `INVITED BETA NO-GO` · `PRODUCTION NO-GO`

This document is internal preparation only. It is not legal advice, not an engagement, not a fee authorization and not proof of compliance. No external action is authorized.

## 1. Why IN-35 blocks internal beta

IN-35 is `Legal/privacy policy approvals` (P0 / Internal beta, `NOT PROVIDED`). D-34 selected a commissioned Canadian counsel review path, but D-34 is `APPROVED PATH ONLY` — not legal advice, not policy approval, not compliance confirmation and not launch authorization. Until qualified counsel reviews the required policies and the owner accepts the resulting approved documents through the controlled input process, internal beta remains blocked.

## 2. What the lawyer must review

The six required policy documents and evidence:

1. Terms of Service
2. Privacy Policy
3. Auction Rules
4. Refund and Cancellation Policy
5. KYC / Seller Verification Notice
6. Data Retention and Deletion Schedule

Counsel must also assess the 20-topic scope in `docs/PHASE_7_IN_35_LEGAL_PRIVACY_REVIEW_COMMISSIONING_REQUEST.md` §8.1 (privacy, consent, access/deletion, retention, cookies/tracking, payments/processors, seller verification, incidents/breach, transfers, subprocessors, marketing, disputes/enforcement, age restrictions, and applicable jurisdictions). Counsel determines which laws and jurisdictions apply.

## 3. What documents are currently missing or incomplete

| Required policy document | Draft exists? | Exact project file path | Current version / last modified | Complete/incomplete/missing | Product behavior it describes | Questions requiring legal judgment | Evidence counsel must return | Owner approval still required |
|---|---|---|---|---|---|---|---|---|
| Terms of Service | No | None found (searched repo outside `docs/`) | N/A | Missing | Account, bidding, orders, disputes, seller/buyer obligations (behavior exists in code/docs) | Governing law, liability, enforceability, consumer/auction terms, acceptance mechanism | Reviewed/approved Terms; version ID; review date; reviewer reference; required changes | Owner must accept final approved Terms and authorize recording evidence |
| Privacy Policy | No | None found | N/A | Missing | Collection/use of account, bid, order, dispute, notification, payment-reference data | Applicable privacy laws, notices, consent, cross-border transfers, processor disclosures | Reviewed/approved Privacy Policy; version ID; review date; reviewer reference | Owner acceptance and controlled recording |
| Auction Rules | No | None found | N/A | Missing | Listings, increments, reserve, close, proxy/anti-sniping (feature-gated), winning bid/order flow | Auction-practice disclosures, fairness, enforceability, prohibited conduct | Reviewed/approved Auction Rules; version ID; review date; reviewer reference | Owner acceptance and controlled recording |
| Refund and Cancellation Policy | No | None found | N/A | Missing | Refund records, disputes, admin-reviewed refunds (D-15), Stripe webhook states | Refund/cancellation rights, timelines, chargebacks, fee allocation | Reviewed/approved Refund/Cancellation policy; version ID; review date; reviewer reference | Owner acceptance and controlled recording |
| KYC / Seller Verification Notice | No | None found | N/A | Missing | Seller verification docs on private disk, role-restricted review; D-16 no KYC enforcement in beta | KYC/identity requirements, notices, retention, access, appeals, provincial/federal obligations | Reviewed/approved KYC/Seller Verification notice; version ID; review date; reviewer reference | Owner acceptance and controlled recording |
| Data Retention and Deletion Schedule | No | None found | N/A | Missing | D-35 per-data-class target; D-17 fixed seller-doc period; audit logs, backups, payment refs, notifications | Legal minimum/maximum retention, deletion/anonymization, legal holds, PIPEDA/contract mapping | Reviewed/approved retention schedule; version ID; review date; reviewer reference | Owner acceptance and controlled recording |

## 4. What the owner must decide

All decisions are in `docs/PHASE_7_IN_35_OWNER_DECISION_WORKSHEET.md`. No item is approved by default. Essential before any external action: A1–A5, B1–B7, C1–C4/C6, D1–D7, E3/E5/E6/E7, and the six separate final permissions F1–F6 as applicable to the action. C5, E1, E2, E4 may be left `UNDECIDED` until the relevant action requires them.

## 5. Recommended approach

Use the narrowest possible path: owner approves reviewer selection criteria and personally approves the selected Canadian counsel/firm (A3). Before any contact, approve sender/channel/purpose (A2/C1/C3). Before sharing any non-public material, approve exact items, redaction/synthetic handling, secure transfer, named recipients, access controls and NDA/confidentiality (B/C). Before engagement or any spend, require written engagement terms, conflict disclosure, termination/cancellation, rush-fee prohibition and an explicit fee cap with tax treatment and approvers (D/E). Do not share B7 real customer/production information. Record IN-35 as `PROVIDED` only after counsel deliverables are received and owner separately authorizes controlled evidence collection.

## 6. What information must be prepared

- Confirm which existing docs may be shared: `PHASE_4_LEGAL_AND_PRIVACY_READINESS.md`, `10-security-privacy-and-compliance.md`, `PHASE_4_SELLER_TRUST.md`, `PHASE_4_PAYMENTS_AND_PAYOUTS.md`, `PHASE_6_DECISION_REGISTER.md` excerpts, and this IN-35 package — only if owner approves specific categories/versions.
- Prepare synthetic/redacted examples for any needed data flows; no real personal data.
- Prepare a list of product behaviors that exist vs. planned/gated (feature flags, no KYC enforcement in beta, log-only mail, no active payment provider configured in repo).
- Prepare owner-approved engagement constraints: scope, fee cap, timeline, confidentiality, termination.

## 7. Expected deliverables

Written counsel review reference; reviewed/approved Terms, Privacy, Auction Rules, Refund/Cancellation, KYC/Seller Verification notice, retention schedule; required product changes; unresolved legal questions; jurisdictional scope and assumptions; review date; reviewer identity; version identifiers; confirmation whether further legal work is required. Drafts, informal comments, invoices or quotes alone do not satisfy IN-35.

## 8. What the owner must approve before commissioning

Before identification: A1/F1. Before contact: A2/C1/C3/F2. Before sharing: B1–B7 decisions, C2/C4/C5/C6/F3, and exact item list. Before engagement: A3/A4/A5, D1–D7, E3/E5/E6/E7, F4/F5. Before receiving/storing deliverables: C4/C5/F6. Each permission is separate.

## 9. Evidence needed to complete IN-35

Before IN-35 can be marked `PROVIDED`, all of the following must be present and separately authorized for controlled recording: identifiable qualified Canadian counsel/firm; written counsel review reference; review date; jurisdictional scope; six reviewed policy documents; version identifiers for each document; written approval or required revisions; any unresolved legal questions; evidence of owner acceptance of resulting policies. A contact, engagement, invoice, payment or draft review alone is insufficient.

## 10. Why legal approval does not automatically authorize beta or production

Legal/policy approval satisfies only part of IN-35 evidence. It does not clear the other 27 `NOT PROVIDED` inputs, does not override the 12 no-collection holds, does not satisfy D-34's compliance limitation, does not complete security/operations/provider/testing evidence, does not authorize Stage 3, and does not change launch status. All launch levels remain `INTERNAL BETA NO-GO` · `INVITED BETA NO-GO` · `PRODUCTION NO-GO`.

## Consolidated unresolved owner decisions

| ID | Decision | Essential before external action? | Recommended | Status |
|---|---|---|---|---|
| A1 | Who may identify prospective reviewers | Yes (identification) | Owner or owner+n amed delegate; identification only | `OWNER DECISION REQUIRED` |
| A2 | Who may contact prospective reviewers | Yes (contact) | Owner or named delegate with approved script/channel | `OWNER DECISION REQUIRED` |
| A3 | Owner personally approves selected lawyer | Yes (selection/engagement) | Yes | `OWNER DECISION REQUIRED` |
| A4 | Who may sign/formally engage counsel | Yes (engagement) | Owner only unless explicit delegate | `OWNER DECISION REQUIRED` |
| A5 | Reviewer qualifications | Yes (selection) | Canadian qualified lawyer/firm; privacy/tech; marketplace preferred; federal/provincial; other jurisdictions; written findings; conflicts; scope/limits | `OWNER DECISION REQUIRED` |
| B1 | Public project information sharing | Yes (if sharing) | Specific named items only | `OWNER DECISION REQUIRED` |
| B2 | Non-confidential architecture/features | Yes (if sharing) | Redacted/synthetic specific docs only | `OWNER DECISION REQUIRED` |
| B3 | Draft policies/legal notices | Yes (if sharing) | Specific draft versions only, labeled draft | `OWNER DECISION REQUIRED` |
| B4 | Data-flow/security documentation | Yes (if sharing) | Redacted specific sections only | `OWNER DECISION REQUIRED` |
| B5 | Internal business decisions | Yes (if sharing) | Specific decision excerpts only | `OWNER DECISION REQUIRED` |
| B6 | Sensitive operational/security details | Yes (if sharing) | Default no; only specific redacted details with separate approval | `OWNER DECISION REQUIRED` |
| B7 | Real customer/production information | Always excluded | Do not share; synthetic/redacted only; separate review if ever considered | `OWNER DECISION REQUIRED` |
| C1 | Initial communication method | Yes (contact) | Owner-approved auditable channel | `OWNER DECISION REQUIRED` |
| C2 | Confidential document transfer | Yes (sharing) | Secure approved transfer, no public links | `OWNER DECISION REQUIRED` |
| C3 | Named recipients | Yes (contact/sharing) | Named individuals only | `OWNER DECISION REQUIRED` |
| C4 | Access restrictions | Yes (sharing/receiving) | Least privilege, no forwarding, time-limited/logged where possible | `OWNER DECISION REQUIRED` |
| C5 | Retention/deletion | Before non-public sharing/receipt | Define retention and deletion; can be `UNDECIDED` until then | `OWNER DECISION REQUIRED` |
| C6 | NDA/confidentiality | Yes (non-public sharing) | Require NDA/equivalent before B2–B6 sharing | `OWNER DECISION REQUIRED` |
| D1 | Currency | Yes (fee cap/engagement) | CAD recommended | `OWNER DECISION REQUIRED` |
| D2 | Maximum total fee | Yes (fee cap/engagement) | Written hard cap; no spend above without new approval | `OWNER DECISION REQUIRED` |
| D3 | Tax inclusion | Yes (fee cap) | Explicitly included or excluded | `OWNER DECISION REQUIRED` |
| D4 | Initial consultation | If consultation used | Only if free or within cap and no unapproved sharing | `OWNER DECISION REQUIRED` |
| D5 | Deposit | If deposit requested | Prefer no; if yes, named amount within cap after terms approved | `OWNER DECISION REQUIRED` |
| D6 | Additional work approval | Yes (engagement) | Separate written owner approval required | `OWNER DECISION REQUIRED` |
| D7 | Invoice/payment approver | Yes (any payment) | Owner approves; delegate may prepare only if named | `OWNER DECISION REQUIRED` |
| E3 | Rush fees | Yes (engagement) | Prohibited unless separately approved with revised cap | `OWNER DECISION REQUIRED` |
| E5 | Written engagement terms | Yes (engagement) | Required before engagement | `OWNER DECISION REQUIRED` |
| E6 | Termination/cancellation | Yes (engagement) | Required before engagement | `OWNER DECISION REQUIRED` |
| E7 | Conflict-of-interest | Yes (engagement) | Written disclosure before engagement | `OWNER DECISION REQUIRED` |
| F1 | Identify prospective counsel | Yes (identification) | Separate approval | `OWNER DECISION REQUIRED` |
| F2 | Contact prospective counsel | Yes (contact) | Separate approval | `OWNER DECISION REQUIRED` |
| F3 | Share approved information | Yes (sharing) | Separate approval per item/category | `OWNER DECISION REQUIRED` |
| F4 | Sign/formally engage counsel | Yes (engagement) | Separate approval | `OWNER DECISION REQUIRED` |
| F5 | Approve fee cap | Yes (spend) | Separate approval | `OWNER DECISION REQUIRED` |
| F6 | Receive/store deliverables | Yes (receipt/storage) | Separate approval | `OWNER DECISION REQUIRED` |
