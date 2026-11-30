# Phase 7 IN-35 Owner Decision Worksheet (Draft) — AliAuction.ca

**Created:** 2026-11-26  
**Status:** OWNER DECISION REQUIRED / NO EXTERNAL ACTION AUTHORIZED  
**Purpose:** Capture every owner decision needed before any external IN-35 legal/privacy commissioning action.  
**Launch status:** `INTERNAL BETA NO-GO` · `INVITED BETA NO-GO` · `PRODUCTION NO-GO`

This worksheet is internal preparation only. It is not legal advice, not an engagement, not a fee authorization, not a sharing authorization and not proof of compliance. No decision is `OWNER APPROVED` unless the owner directly approves that specific item. Silence, a general instruction to continue or an ambiguous response does not create approval. Optional items may be left `UNDECIDED`.

## Status key

| Status | Meaning |
|---|---|
| `OWNER DECISION REQUIRED` | No decision recorded; no permission granted. |
| `OWNER APPROVED` | Owner directly approved this specific item. |
| `OWNER DECLINED` | Owner directly declined this specific item. |
| `UNDECIDED` | Owner intentionally left the item undecided (only for nonessential items). |
| `NOT APPLICABLE` | Not applicable by explicit owner decision. |

## A. Reviewer selection

| ID | Decision | What it means | Recommended option | Why recommended | Risks/consequences | If left undecided | Grants external-action permission? | Required supporting info | Status |
|---|---|---|---|---|---|---|---|---|---|
| A1 | Who may identify prospective reviewers? | Names the person/role allowed to research or shortlist qualified Canadian counsel. | Owner, or owner plus one named delegate, may identify only. | Keeps discovery low-risk while preserving owner control. | Wrong delegate may shortlist unqualified or conflicted counsel. | No identification work should proceed; commissioning remains blocked. | No. Identification is not contact, sharing or engagement. | Delegate name/role, if any. | `OWNER DECISION REQUIRED` |
| A2 | Who may contact prospective reviewers? | Names who may send preliminary availability/qualification inquiries. | Owner only, or one named delegate with owner-approved script/channel. | Minimizes accidental disclosure and unauthorized commitments. | Unauthorized contact could share information or imply authority. | No contact can occur. | Yes, limited contact only when separately approved with channel and purpose. | Sender name, channel, approved purpose. | `OWNER DECISION REQUIRED` |
| A3 | Must owner personally approve selected lawyer? | Requires owner sign-off on the specific counsel/firm before engagement. | **Yes — owner personally approves selected Canadian lawyer or law firm before engagement.** | D-34 is owner-accountable; counsel identity, conflicts and scope must be accepted by owner. | Without owner approval, wrong counsel could be engaged. | No engagement can proceed. | No. Approval is an internal decision gate. | Counsel name, firm, qualifications, conflict disclosure. | `OWNER DECISION REQUIRED` |
| A4 | Who may sign or formally engage counsel? | Names who can sign engagement letter/NDA as authorized. | Owner only, unless owner explicitly names a delegate. | Engagement creates legal/financial obligations. | Unauthorized signer may create invalid or unwanted commitments. | No engagement can be signed. | Yes, engagement/signature only when separately approved with written terms. | Signatory name, authority, written terms. | `OWNER DECISION REQUIRED` |
| A5 | What qualifications must reviewer demonstrate? | Minimum criteria for acceptable counsel. | Qualified Canadian lawyer/law firm; privacy and technology law experience; marketplace/e-commerce/auction experience preferred; can assess federal/provincial requirements and identify other jurisdictions; provides written findings, conflict disclosure, scope/limitations/assumptions. | Matches D-34/D-35 and IN-35 evidence needs. | Unqualified reviewer may miss required issues; work product may not satisfy IN-35. | No reviewer can be selected. | No. Qualification criteria are a selection gate. | Counsel CV/firm profile, jurisdictions, conflict disclosure. | `OWNER DECISION REQUIRED` |

## B. Information sharing

| ID | Information type | What it means | Recommended option | Why recommended | Risks/consequences | If left undecided | Grants external-action permission? | Required supporting info | Status |
|---|---|---|---|---|---|---|---|---|---|
| B1 | Public project information | Already-public facts with no confidential content. | Permit only specific named public items after owner approval. | Low risk if truly public. | "Public" may be misclassified; avoid accidental internal detail. | No sharing. | Yes, only for the named public items. | Exact items/URLs/versions. | `OWNER DECISION REQUIRED` |
| B2 | Non-confidential architecture and feature descriptions | Sanitized technical/product descriptions without secrets or customer data. | Permit specific redacted/synthetic descriptions only. | Counsel needs product behavior context. | Can expose security-sensitive design if unsanitized. | Counsel review will lack context or be blocked. | Yes, only for named descriptions. | Exact docs/sections, redactions. | `OWNER DECISION REQUIRED` |
| B3 | Draft policies and legal notices | Draft or missing policy texts to be reviewed. | Permit only after owner confirms exact draft versions to share. | Core IN-35 deliverable input. | Drafts may be mistaken as approved policy. | Counsel cannot review required documents. | Yes, only for named drafts/versions. | Exact files, versions, "DRAFT" labels. | `OWNER DECISION REQUIRED` |
| B4 | Data-flow and security documentation | Data classes, flows, storage, processors, security controls. | Permit redacted/sanitized sections only; exclude sensitive operational details. | Needed for privacy/security review. | Over-sharing can increase security risk. | Counsel cannot assess privacy/security obligations accurately. | Yes, only for named docs/sections. | Exact docs/sections, redaction log. | `OWNER DECISION REQUIRED` |
| B5 | Internal business decisions | Decision register entries, rationale, commercial/operational choices. | Permit only specific decision references (e.g., D-34/D-35 excerpts) if needed. | Provides context for approved policy directions. | May expose internal deliberations or sensitive business information. | Counsel may miss decision constraints. | Yes, only for named decision excerpts. | Exact decision IDs/excerpts. | `OWNER DECISION REQUIRED` |
| B6 | Sensitive operational or security details | Credentials handling, incident details, vulnerabilities, internal controls not safe to broadly share. | Default: do not share. Share only specific redacted details if counsel requires and owner separately approves. | High security risk. | Could create security exposure or contractual risk. | Review may be limited; owner can approve narrow redacted supplement later. | Yes, only for explicitly named redacted details. | Specific question from counsel, redacted content, NDA. | `OWNER DECISION REQUIRED` |
| B7 | Real customer or production information | Personal records, identity docs, payment data, production logs/data. | **Do not share.** If ever considered, require separate review and explicit owner authorization; use synthetic/redacted examples instead. | Contains regulated/sensitive personal data. | Privacy breach, contractual breach, legal exposure. | No impact; synthetic examples should be used. | No, unless separately reviewed and explicitly authorized later. | Separate legal/privacy review and explicit authorization. | `OWNER DECISION REQUIRED` |

## C. Secure communication

| ID | Decision | What it means | Recommended option | Why recommended | Risks/consequences | If left undecided | Grants external-action permission? | Required supporting info | Status |
|---|---|---|---|---|---|---|---|---|---|
| C1 | Initial communication method | How first contact is made. | Owner-approved email from owner-controlled account or counsel's official intake channel; no messaging apps unless approved. | Creates auditable record. | Informal channels can lose records or leak info. | No contact. | Yes, only for the approved channel/purpose. | Account/channel, sender, recipient. | `OWNER DECISION REQUIRED` |
| C2 | Confidential document transfer | How non-public docs are sent. | Secure file transfer approved by owner and counsel (encrypted portal or equivalent), never ad-hoc public links. | Reduces interception/misdelivery risk. | Public links/email attachments can be forwarded or exposed. | No non-public sharing. | Yes, only for named transfer method. | Transfer system, access controls, expiry. | `OWNER DECISION REQUIRED` |
| C3 | Named recipients | Who at counsel firm may receive material. | Named individual(s) at the engaged/approved firm only. | Least privilege and accountability. | Unnamed recipients broaden exposure. | No sharing. | No; it constrains sharing permission. | Recipient names/roles. | `OWNER DECISION REQUIRED` |
| C4 | Access restrictions | Controls on who can view/download/forward. | Least privilege, no forwarding, no third-party sharing, access logging where possible, time-limited access. | Limits exposure. | Weak controls increase leak risk. | No sharing. | No; constrains sharing. | Access policy, tool settings. | `OWNER DECISION REQUIRED` |
| C5 | Retention and deletion | How long shared materials/deliverables are kept and when deleted. | Keep only as needed for IN-35 evidence and legal obligations; define deletion/revocation after review or on request. | Data minimization. | Over-retention increases exposure. | Can be left `UNDECIDED` before contact, but must be decided before sharing non-public material. | No. | Retention period, deletion owner/process. | `OWNER DECISION REQUIRED` |
| C6 | Confidentiality agreement/NDA | Whether NDA/confidentiality terms are required before sharing non-public material. | Require NDA or equivalent written confidentiality terms before sharing B2–B6 non-public material; owner approves signatory. | Reduces disclosure risk. | Sharing without confidentiality terms increases risk. | No non-public sharing. | Yes, signing NDA is a separate external commitment if owner authorizes. | NDA terms, signatory, scope. | `OWNER DECISION REQUIRED` |

## D. Fees and financial authorization

| ID | Decision | What it means | Recommended option | Why recommended | Risks/consequences | If left undecided | Grants external-action permission? | Required supporting info | Status |
|---|---|---|---|---|---|---|---|---|---|
| D1 | Currency | Currency for quotes/cap/invoices. | CAD, unless owner has a specific reason otherwise. | Project is Canada-focused; avoids FX ambiguity. | FX confusion and budget overruns. | No fee cap can be finalized. | No. | Owner preference. | `OWNER DECISION REQUIRED` |
| D2 | Maximum total fee | Hard spending cap. | Set a written max total fee before engagement; require new approval above cap. | Prevents uncontrolled spend. | Unlimited or unclear spend. | No engagement/payment authorization. | Yes, only up to approved cap when separately authorized. | Quote(s), scope, cap amount. | `OWNER DECISION REQUIRED` |
| D3 | Tax inclusion | Whether cap includes taxes. | Cap should state whether GST/HST/PST included or excluded. | Avoids accidental over-cap spend. | Tax surprise can exceed budget. | Fee authorization ambiguous. | No. | Tax treatment in quote. | `OWNER DECISION REQUIRED` |
| D4 | Initial consultation | Whether a paid/free initial consult is allowed. | Allow only if free or within pre-approved cap and with no document sharing beyond separately approved items. | Can clarify fit/scope. | Consultation can create cost or disclosure risk. | No consultation. | Potentially yes, if consultation involves external contact/cost and is separately approved. | Consult terms, cost, agenda. | `OWNER DECISION REQUIRED` |
| D5 | Deposit | Whether upfront deposit is allowed. | Prefer no deposit; if required, only named amount within cap and after engagement terms approved. | Reduces upfront financial risk. | Loss of deposit on poor fit/cancellation. | No deposit. | Yes, financial commitment when separately approved. | Deposit amount, refund terms. | `OWNER DECISION REQUIRED` |
| D6 | Additional work | Approval for out-of-scope work. | Require separate written owner approval for any additional work/scope expansion. | Controls scope creep and cost. | Unexpected invoices and expanded sharing. | No additional work authorized. | No; it requires future approval. | Change-order process. | `OWNER DECISION REQUIRED` |
| D7 | Invoice/payment approval | Who can approve and pay invoices. | Owner approves invoices and payments; delegate may prepare but not approve unless explicitly named. | Financial control. | Unauthorized payment. | No payment. | Yes, payment only when separately authorized. | Approver name, payment method/process. | `OWNER DECISION REQUIRED` |

## E. Engagement terms

| ID | Decision | What it means | Recommended option | Why recommended | Risks/consequences | If left undecided | Grants external-action permission? | Required supporting info | Status |
|---|---|---|---|---|---|---|---|---|---|
| E3 | Rush fees | Whether expedited fees are allowed. | Prohibit rush fees unless owner gives separate written approval with revised cap. | Prevents surprise cost. | Unexpected premium charges. | No rush work authorized. | No. | Timeline/cost impact. | `OWNER DECISION REQUIRED` |
| E5 | Written engagement terms | Required engagement letter/scope terms. | Require written engagement terms before formal engagement: scope, deliverables, assumptions, confidentiality, fees, termination, conflicts. | Creates clear authorization boundary. | Ambiguous scope or obligations. | No engagement. | No; prerequisite for engagement permission. | Draft engagement letter. | `OWNER DECISION REQUIRED` |
| E6 | Termination/cancellation | How either side can end engagement. | Require clear termination/cancellation terms, including fees owed for work completed. | Exit protection. | Stuck in unsuitable engagement. | No engagement. | No; prerequisite. | Termination clause. | `OWNER DECISION REQUIRED` |
| E7 | Conflict-of-interest | Counsel conflict checks/disclosures. | Require written conflict disclosure before engagement and ongoing duty to disclose. | Protects independence and trust. | Conflicted advice. | No engagement. | No; prerequisite. | Conflict disclosure statement. | `OWNER DECISION REQUIRED` |

## F. Final authorization

| Permission | What it means | Recommended option | Why recommended | Risks/consequences | If left undecided | Grants external-action permission? | Required supporting info | Status |
|---|---|---|---|---|---|---|---|---|
| F1 Identify prospective counsel | Research/shortlist candidates. | Approve separately, limited to named person(s). | Low-risk first step. | Can drift into contact. | No identification. | Limited internal/external discovery only as approved. | A1. | `OWNER DECISION REQUIRED` |
| F2 Contact prospective counsel | Send preliminary inquiries. | Approve separately with sender, recipient, channel, purpose. | Controls disclosure. | Unauthorized commitments/disclosures. | No contact. | Yes. | A2, C1, C3. | `OWNER DECISION REQUIRED` |
| F3 Share approved information | Share only named docs/categories. | Approve separately per document/category and transfer method. | Data minimization. | Leakage of sensitive data. | No sharing. | Yes. | B1–B7, C2–C6. | `OWNER DECISION REQUIRED` |
| F4 Sign/formally engage counsel | Execute engagement/NDA as authorized. | Approve separately after A3/A4/E5/E6/E7 satisfied. | Creates binding obligations. | Unwanted legal/financial commitment. | No engagement. | Yes. | A3, A4, D1–D7, E3/E5/E6/E7. | `OWNER DECISION REQUIRED` |
| F5 Approve fee cap | Authorize max spend under defined terms. | Approve separately with D1–D7 complete. | Financial control. | Unbounded spend. | No spend. | Yes, financial boundary only. | D1–D7. | `OWNER DECISION REQUIRED` |
| F6 Receive and store deliverables | Receive counsel work product and store as evidence. | Approve separately with storage/access/retention rules. | Preserves evidence. | Mishandling confidential/legal docs. | Deliverables cannot be accepted/stored. | Limited operational permission. | C4, C5, storage location. | `OWNER DECISION REQUIRED` |

## Essential before any external commissioning

Must be decided/approved before the corresponding external action: A1 before identification; A2/C1/C3 before contact; A3/A5 before selecting counsel; B1–B7/C2/C4/C6 before sharing non-public material; D1–D3/D6/D7/E3/E5/E6/E7/A4 before engagement or any financial commitment; F6/C4/C5 before receiving/storing deliverables. B7 real customer/production information remains excluded unless separately reviewed and explicitly authorized.
