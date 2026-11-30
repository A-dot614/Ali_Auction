# Phase 7 IN-35 Final Owner Decision Response — AliAuction.ca

**Created:** 2026-11-26  
**Status:** OWNER DECISION REQUIRED / NO EXTERNAL ACTION AUTHORIZED  
**Purpose:** Single concise, fillable owner response form for IN-35 legal/privacy commissioning decisions.  
**Launch status:** `INTERNAL BETA NO-GO` · `INVITED BETA NO-GO` · `PRODUCTION NO-GO`

This form is internal documentation only. It is not legal advice, not an engagement, not a fee authorization, not a sharing authorization, and not proof of compliance. No item is `OWNER APPROVED` unless an exact owner response already exists in an authoritative record; none currently exist for these decisions. **A blank field is NOT approval.** A general instruction to continue, silence, or an ambiguous response is NOT approval.

## Authoritative baseline (verified 2026-11-26)

| Record | Verified state |
|---|---|
| Decisions | 47/47 approved; D-34 `APPROVED PATH ONLY` (path only, not legal advice/approval/compliance/launch). |
| Inputs | 48 total: 20 `PROVIDED`, 28 `NOT PROVIDED`. |
| IN-35 | `Legal/privacy policy approvals` — exact requirement: `Counsel review reference; approved Terms, Privacy, Auction Rules, Refund, KYC notice, retention schedule.` Status `NOT PROVIDED`, `P0 / Internal beta`, explicit hold `No` (qualified professional review still required). |
| Holds | 12 explicit no-collection holds intact: IN-10, IN-11, IN-15, IN-22, IN-25, IN-28, IN-33, IN-38, IN-42, IN-44, IN-45, IN-46. |
| Acknowledgments | 5/5 `ACKNOWLEDGED` (IN-A1 YES 2026-11-25T14:57:07Z; IN-A2 yes 2026-11-25T15:15:03Z; IN-A3 yes 2026-11-25T15:33:25Z; IN-A4 yes 2026-11-25T15:45:49Z; IN-A5 yes 2026-11-25T15:57:01Z). |
| Prior exact authorization wording | Preserved unchanged in `docs/PHASE_7_POST_ACKNOWLEDGMENT_NEXT_ACTION_PLAN.md` and `docs/PHASE_7_IN_35_LEGAL_PRIVACY_REVIEW_COMMISSIONING_REQUEST.md` §3; not executed. |

**Conflicts/discrepancies checked:** No conflict found in authoritative counts/statuses/holds/acknowledgments/authorization wording across inspected IN-35 documents. Older planning language in historical docs is historical; this form uses the verified 2026-11-26 baseline above.

## How to respond

For each decision, enter one value: `APPROVE | DECLINE | REVISE | UNDECIDED | NOT APPLICABLE`.  
- **APPROVE** requires exact scope/limitations (and for financial: exact amount, currency, tax treatment; for sharing: exact information, recipient, transfer method; for external permissions: responsible person and exact permitted action).  
- **REVISE** requires replacement wording.  
- **NOT APPLICABLE** requires explanation.  
- **UNDECIDED** means no permission granted. Optional nonessential fields may be left UNDECIDED: C5, E1, E2, E4 only where noted.

## A. Reviewer selection and authority

| ID | Plain-English explanation | Recommended option (recommendation only) | Other options | Permits external action? | Additional approval needed before execution | Owner response (exact) | Scope/limitations/responsible person | Status |
|---|---|---|---|---|---|---|---|---|
| A1 | Who may identify and shortlist prospective Canadian legal/privacy reviewers. | Owner, or owner plus one named delegate, may identify/shortlist only. | Owner only; named delegate; decline identification. | No by itself (identification only). | F1; no contact/sharing/engagement implied. | `APPROVE/DECLINE/REVISE/UNDECIDED/NOT APPLICABLE`: ____ | ____ | `OWNER DECISION REQUIRED` |
| A2 | Who may contact prospective reviewers. | Owner only, or one named delegate using owner-approved channel/purpose/script. | Owner only; named delegate; decline. | Yes, limited contact only if separately approved. | F2, C1, C3; exact purpose limited to availability/qualifications. | ____ | Responsible person/action/channel: ____ | `OWNER DECISION REQUIRED` |
| A3 | Whether owner must personally approve the selected lawyer/firm before engagement. | Yes — owner personally approves selected Canadian lawyer/firm before engagement. | No (not recommended); REVISE with controls. | No (internal gate). | A5, F4 before engagement. | ____ | ____ | `OWNER DECISION REQUIRED` |
| A4 | Who may sign or formally engage counsel. | Owner only, unless owner explicitly names a delegate in writing. | Owner only; named delegate; decline. | Yes, engagement/signature only if separately approved. | F4, E5/E6/E7, D1–D7, A3. | ____ | Signatory/responsible person: ____ | `OWNER DECISION REQUIRED` |
| A5 | Required professional qualifications and experience. | Qualified Canadian lawyer/firm; privacy and technology law experience; relevant e-commerce/marketplace experience; auction-specific experience desirable; can assess federal/provincial requirements and identify other jurisdictions; written findings/reference; conflict disclosure; scope/limitations/assumptions. | Accept as-is; REVISE criteria; decline. | No (selection gate). | A3/F4. | ____ | Required criteria/revisions: ____ | `OWNER DECISION REQUIRED` |

## B. Information-sharing permissions

**Default exclusions (no permission granted):** credentials, passwords, API keys, secrets, tokens/cookies/recovery codes/MFA/private keys, payment-card details, identity documents, private customer records, and real production data. B7 is excluded by default and requires separate explicit review and authorization for any exception. One category approval never implies another.

| ID | Category | Plain-English explanation | Recommended option (recommendation only) | Other options | Permits external action? | Additional approval needed before execution | Owner response | Exact info/version; redaction/synthetic; named recipient; approved transfer; purpose | Status |
|---|---|---|---|---|---|---|---|---|---|
| B1 | Public project information | Already-public information with no confidential content. | Permit only specific named public items. | Permit specific items; decline; REVISE. | Yes, only named items if approved. | F3, C2–C4. | ____ | ____ | `OWNER DECISION REQUIRED` |
| B2 | Non-confidential architecture/features | Sanitized product/technical descriptions without secrets/customer data. | Permit specific redacted/synthetic descriptions only. | Permit specific; decline; REVISE. | Yes, only named items if approved. | F3, C2–C6. | ____ | ____ | `OWNER DECISION REQUIRED` |
| B3 | Draft policies and legal notices | Draft/missing policy texts for counsel review. | Permit only specific draft versions labeled DRAFT. | Permit specific; decline; REVISE. | Yes, only named items if approved. | F3, C2–C6. | ____ | ____ | `OWNER DECISION REQUIRED` |
| B4 | Data-flow and security documentation | Data classes, flows, storage, processors, controls. | Permit redacted/sanitized sections only; exclude sensitive operational details. | Permit specific; decline; REVISE. | Yes, only named items if approved. | F3, C2–C6. | ____ | ____ | `OWNER DECISION REQUIRED` |
| B5 | Internal business decisions | Decision register excerpts/rationale relevant to IN-35. | Permit only specific decision excerpts (e.g., D-34/D-35) if needed. | Permit specific; decline; REVISE. | Yes, only named items if approved. | F3, C2–C6. | ____ | ____ | `OWNER DECISION REQUIRED` |
| B6 | Sensitive operational/security details | Vulnerabilities, incident details, control details, or other sensitive ops/security material. | Default decline; if needed, permit only specific redacted details with separate approval. | Decline; permit specific redacted; REVISE. | Yes, only named items if approved. | F3, C2–C6, counsel-specific need. | ____ | ____ | `OWNER DECISION REQUIRED` |
| B7 | Real customer or production information | Personal records, identity docs, payment data, production logs/data. | **Decline / excluded by default.** Any exception requires separate explicit review and authorization. | Decline; separate review/authorization process (not granted here). | No by default. | Separate explicit review and authorization; not F3 alone. | ____ | If not DECLINE, explain separate review/authorization required: ____ | `OWNER DECISION REQUIRED` |

## C. Communication and confidentiality

| ID | Plain-English explanation | Recommended option (recommendation only) | Other options | Permits external action? | Additional approval needed before execution | Owner response | Details (method/recipient/access/retention/NDA/signatory) | Status |
|---|---|---|---|---|---|---|---|---|
| C1 | Approved initial communication method. | Auditable owner-approved channel (e.g., owner-controlled email or official firm intake) with approved purpose. | Owner-approved alternative; decline; REVISE. | Yes, contact only if F2 approved. | F2, A2, C3. | ____ | ____ | `OWNER DECISION REQUIRED` |
| C2 | Approved confidential document-transfer method. | Secure owner-approved transfer (encrypted portal/equivalent); no public links. | Owner-approved alternative; decline; REVISE. | Yes, sharing only if F3 approved. | F3, C3–C6, B-category approvals. | ____ | ____ | `OWNER DECISION REQUIRED` |
| C3 | Exact named recipients. | Named individual(s) at approved firm only. | Named recipients; decline; REVISE. | No (constrains sharing/contact). | F2/F3. | ____ | ____ | `OWNER DECISION REQUIRED` |
| C4 | Access restrictions and forwarding permissions. | Least privilege, no forwarding, no third-party sharing, time-limited/logged access where possible. | REVISE controls; decline. | No (constrains sharing). | F3/F6. | ____ | ____ | `OWNER DECISION REQUIRED` |
| C5 | Retention and deletion expectations. | Define retention/deletion for shared materials and deliverables; minimum necessary. | Set period; UNDECIDED until before non-public sharing/receipt; REVISE. | No. | F3/F6 before sharing/receipt. | ____ | ____ | `OWNER DECISION REQUIRED` |
| C6 | NDA/confidentiality requirement and who may accept/sign. | Require NDA or equivalent written confidentiality before sharing B2–B6; owner approves signatory. | NDA required; equivalent terms; decline; REVISE. | Yes if signing/accepting NDA is authorized. | F3/F4 as applicable, A4. | ____ | ____ | `OWNER DECISION REQUIRED` |

## D. Budget and financial authority

**Financial rule:** No amount, deposit, invoice, payment, or financial commitment is authorized by implication. CAD is a suggested currency only, not approved. Fee cap must be blank until owner specifies it.

| ID | Plain-English explanation | Recommended option (recommendation only) | Other options | Permits external action? | Additional approval needed before execution | Owner response | Exact amount/currency/tax/approver | Status |
|---|---|---|---|---|---|---|---|---|
| D1 | Currency for quotes/cap/invoices. | CAD suggested only. | CAD; other currency; UNDECIDED. | No. | D2/D3/F5. | ____ | Currency: ____ | `OWNER DECISION REQUIRED` |
| D2 | Maximum total fee cap. | Set a written hard cap before engagement; no spend above cap without new approval. | Specific cap; decline; UNDECIDED. | Yes, financial boundary only if F5 approved. | F5, D1/D3/D6/D7. | ____ | Max total: ____ (blank until owner specifies) | `OWNER DECISION REQUIRED` |
| D3 | Whether taxes are included in the cap. | State explicitly included or excluded. | Included; excluded; REVISE. | No. | D2/F5. | ____ | Tax treatment: ____ | `OWNER DECISION REQUIRED` |
| D4 | Whether an initial consultation is permitted. | Only if free or within approved cap, with no unapproved sharing and no implied engagement. | Permit with limits; decline; REVISE. | Potentially yes (contact/cost) if separately approved. | F2, D2/F5 if paid, B/C controls. | ____ | ____ | `OWNER DECISION REQUIRED` |
| D5 | Whether a deposit is permitted. | Prefer no deposit; if required, named amount within cap only after engagement terms approved. | No; permit specific deposit; REVISE. | Yes, financial commitment only if separately approved. | F4/F5, D2/D7, E5. | ____ | Deposit amount/terms: ____ | `OWNER DECISION REQUIRED` |
| D6 | Whether additional work requires separate written owner approval. | Yes — any out-of-scope/additional work requires separate written owner approval. | Yes; REVISE; decline (not recommended). | No (requires future approval). | F4/F5 for any new work. | ____ | ____ | `OWNER DECISION REQUIRED` |
| D7 | Who approves invoices and payments. | Owner approves invoices and payments; delegate may prepare only if explicitly named. | Owner only; named delegate; REVISE. | Yes, payment only if separately authorized. | F5 and explicit payment authorization. | ____ | Approver: ____ | `OWNER DECISION REQUIRED` |

## E. Engagement terms

| ID | Plain-English explanation | Recommended option (recommendation only) | Other options | Permits external action? | Additional approval needed before execution | Owner response | Terms/details | Status |
|---|---|---|---|---|---|---|---|---|
| E3 | Rush fees. | No rush fees without separate written approval and revised cap. | Prohibit; permit with separate approval; REVISE. | No. | F5/D2 revision if ever allowed. | ____ | ____ | `OWNER DECISION REQUIRED` |
| E5 | Written engagement terms. | Require written engagement terms before engagement: scope limited to IN-35, deliverables, assumptions, confidentiality, fees/cap/taxes, milestones, termination, conflicts. | Require as-is; REVISE; decline (not recommended). | No (prerequisite). | F4. | ____ | ____ | `OWNER DECISION REQUIRED` |
| E6 | Termination and cancellation conditions. | Require clear termination/cancellation terms, including fees owed for completed work. | Require as-is; REVISE. | No (prerequisite). | F4. | ____ | ____ | `OWNER DECISION REQUIRED` |
| E7 | Conflict-of-interest disclosure and handling. | Require written conflict disclosure before engagement and ongoing duty to disclose. | Require as-is; REVISE. | No (prerequisite). | F4, A3. | ____ | ____ | `OWNER DECISION REQUIRED` |

## F. Six separate permissions

**Rule:** Each permission is independent. Approving one never implies another.

| ID | Permission | Exact scope / limitation | Recommended option (recommendation only) | Other options | Permits external action? | Prerequisites / additional approvals | Owner response | Responsible person & exact permitted action | Status |
|---|---|---|---|---|---|---|---|---|---|
| F1 | Identify prospective counsel | Identify/shortlist only; no contact, sharing, engagement, fees. | Approve separately, limited scope. | APPROVE; DECLINE; REVISE; UNDECIDED. | Limited external discovery only if approved. | A1, A5. | ____ | ____ | `OWNER DECISION REQUIRED` |
| F2 | Contact prospective counsel | Preliminary availability/qualifications only; no documents, fees, terms, engagement. | Approve separately with named sender/recipient/channel/purpose. | APPROVE; DECLINE; REVISE; UNDECIDED. | Yes. | A2, C1, C3, F1 recommended. | ____ | ____ | `OWNER DECISION REQUIRED` |
| F3 | Share specifically approved information | Only exact named docs/versions/categories; redacted/synthetic; named recipient; approved transfer; NDA/confidentiality as required. | Approve separately per item/category. | APPROVE; DECLINE; REVISE; UNDECIDED. | Yes. | B1–B7, C2–C6, F2 not implied. | ____ | ____ | `OWNER DECISION REQUIRED` |
| F4 | Sign or formally engage counsel | Sign engagement/NDA only as authorized; scope limited to IN-35; written terms required. | Approve separately after prerequisites. | APPROVE; DECLINE; REVISE; UNDECIDED. | Yes. | A3–A5, C6, D1–D7, E3/E5/E6/E7, F5. | ____ | ____ | `OWNER DECISION REQUIRED` |
| F5 | Approve a defined fee cap | Financial boundary only; no spend above cap; no implied engagement/payment. | Approve separately with exact amount/currency/tax/approver. | APPROVE; DECLINE; REVISE; UNDECIDED. | Yes, financial boundary only. | D1–D3, D6, D7. | ____ | ____ | `OWNER DECISION REQUIRED` |
| F6 | Receive and store deliverables | Receive/store counsel deliverables only; no publication or IN-35 status change. | Approve separately with storage/access/retention controls. | APPROVE; DECLINE; REVISE; UNDECIDED. | Limited operational permission. | C4, C5, secure storage location. | ____ | ____ | `OWNER DECISION REQUIRED` |

## Six required IN-35 deliverables

| Required document | What it governs in AliAuction | What counsel must review | Required written output | Version/review date to record | Owner approval still required |
|---|---|---|---|---|---|
| Terms of Service | Buyer/seller/account use, bidding, orders, disputes, acceptable use, liability allocation as applicable. | Legal sufficiency, consistency with actual product behavior, required disclosures/terms. | Reviewed/approved Terms of Service or written required revisions. | Document version identifier + review date + reviewer reference. | Owner acceptance of final Terms; separate controlled evidence recording. |
| Privacy Policy | Collection/use/disclosure/retention of personal information and user rights/contacts. | Applicable privacy requirements, notices, consent, transfers, processors, rights handling. | Reviewed/approved Privacy Policy or written required revisions. | Version ID + review date + reviewer reference. | Owner acceptance; controlled recording. |
| Auction Rules | Auction conduct, bidding, increments, reserve/close/extension behavior, winner obligations. | Fairness/disclosure/enforceability and consistency with implemented behavior. | Reviewed/approved Auction Rules or written required revisions. | Version ID + review date + reviewer reference. | Owner acceptance; controlled recording. |
| Refund and Cancellation Policy | Refunds, cancellations, disputes, chargebacks, fee handling as applicable. | Legal/policy consistency with payment/refund workflows and required disclosures. | Reviewed/approved Refund/Cancellation Policy or written required revisions. | Version ID + review date + reviewer reference. | Owner acceptance; controlled recording. |
| KYC / Seller Verification Notice | Seller verification, identity/document handling, restrictions, retention, appeals/notices. | KYC/identity notice requirements, privacy, retention, access, enforceability. | Reviewed/approved KYC/Seller Verification Notice or written required revisions. | Version ID + review date + reviewer reference. | Owner acceptance; controlled recording. |
| Data Retention and Deletion Schedule | Retention/deletion/anonymization/legal hold by data class. | Legal minimum/maximum periods, deletion triggers, backup/legal hold handling, PIPEDA/contract mapping. | Reviewed/approved retention schedule or written required revisions. | Version ID + review date + reviewer reference. | Owner acceptance; controlled recording. |

**Required final evidence before IN-35 can be marked PROVIDED:** identifiable qualified Canadian counsel/firm; written counsel review reference; review date; jurisdictional scope; six reviewed policy documents with version identifiers; written approval or required revisions; unresolved legal questions; evidence of owner acceptance. Counsel review alone is not legal compliance. A contact, engagement, invoice, payment, or draft review alone is insufficient. Separate explicit authorization is required before collecting/recording final evidence.

## Compact copy/paste owner response

```text
IN-35 OWNER DECISION RESPONSE (AliAuction.ca)
Date:
Owner:
General note: Blank = NOT APPROVED. APPROVE requires exact scope/limitations. REVISE requires replacement wording. NOT APPLICABLE requires explanation.

A1 Identify/shortlist [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Scope/responsible person: 
A2 Contact [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Responsible person/exact action/channel/purpose: 
A3 Owner personally approves selected lawyer/firm [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
A4 Sign/formally engage [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Signatory/responsible person: 
A5 Required qualifications [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Criteria/revisions: 

B1 Public info [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Exact info/version/redaction/recipient/transfer/purpose: 
B2 Non-confidential architecture/features [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Exact info/version/redaction/recipient/transfer/purpose: 
B3 Draft policies/legal notices [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Exact info/version/redaction/recipient/transfer/purpose: 
B4 Data-flow/security docs [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Exact info/version/redaction/recipient/transfer/purpose: 
B5 Internal business decisions [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Exact info/version/redaction/recipient/transfer/purpose: 
B6 Sensitive operational/security details [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Exact info/version/redaction/recipient/transfer/purpose: 
B7 Real customer/production info [DECLINE recommended | REVISE with separate review/authorization | UNDECIDED | NOT APPLICABLE]: 
  If not DECLINE, separate explicit review/authorization required: 

C1 Initial communication method [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Method/details: 
C2 Confidential transfer method [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Method/details: 
C3 Named recipients [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Names/roles: 
C4 Access/forwarding restrictions [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Restrictions: 
C5 Retention/deletion [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Period/process: 
C6 NDA/confidentiality [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  NDA terms/signatory: 

D1 Currency [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Currency (CAD suggested only): 
D2 Maximum total fee cap [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Exact amount/currency: 
D3 Taxes included in cap [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Included/excluded/exact treatment: 
D4 Initial consultation [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Limits/cost: 
D5 Deposit [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Amount/terms: 
D6 Additional work requires separate written approval [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
D7 Invoice/payment approver [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Approver: 

E3 Rush fees [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
E5 Written engagement terms [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
E6 Termination/cancellation [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
E7 Conflict-of-interest [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 

F1 Permission to identify [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Responsible person/exact action/scope: 
F2 Permission to contact [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Responsible person/exact action/scope: 
F3 Permission to share approved info [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Responsible person/exact info/recipient/transfer: 
F4 Permission to sign/formally engage [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Responsible person/exact action/scope: 
F5 Approval of defined fee cap [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Responsible person/exact amount/currency/tax: 
F6 Permission to receive/store deliverables [APPROVE|DECLINE|REVISE|UNDECIDED|NOT APPLICABLE]: 
  Responsible person/storage/access/retention: 
```

**INTERNAL BETA NO-GO · INVITED BETA NO-GO · PRODUCTION NO-GO**
