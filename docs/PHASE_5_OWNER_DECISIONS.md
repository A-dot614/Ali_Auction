# Phase 5 Owner Decisions — AliAuction.ca

**Status:** COLLECTION REQUESTED / NO DECISION RECEIVED.  
**Effect of silence:** If a decision is not explicitly recorded below, the existing conservative behavior remains in force and the relevant launch level remains **NO-GO**. No placeholder in source or documentation is an approval.

This register converts the open issues in `OPEN_ISSUES.md`, Phase 4 readiness reports and the Phase 5 audit into explicit decisions. Each row states current behavior, alternatives, consequence of no decision, recommendation and approval status. The owner may approve, reject or modify a recommendation; recording a different choice is acceptable if it is explicit and lawful.

---

## 1. Auction rules

| ID | Decision | Current safe behavior | Alternatives | Consequence of no decision | Recommendation | Approval status |
|---|---|---|---|---|---|---|
| D-01 | Auction format | English ascending only. | Dutch/descending, sealed-bid, multi-unit. | Formal approval of the implemented format is absent. | Approve English ascending for MVP. | PENDING / NOT APPROVED |
| D-02 | Bid input semantics | `amountMinor` is the exact next bid amount, not a proxy maximum. | Proxy maximum as default; separate fields for both. | Bidders may misunderstand what they submit; proxy endpoint stays off. | Keep exact-next-bid for direct bids; proxy remains separately gated by D-04. | PENDING / NOT APPROVED |
| D-03 | Bid increments | Single server-side `AUCTION_BID_INCREMENT_MINOR=100` (CAD $1.00). | Price-band schedule, category schedule, percentage increments. | Placeholder remains labeled NOT FOR PRODUCTION. | Approve a written increment schedule before any real-money beta. | PENDING / NOT APPROVED |
| D-04 | Proxy bidding tie-break | Disabled. Built rule: highest confidential maximum, then earliest `accepted_at`, then id; challenger must exceed current maximum. | Keep disabled; earliest max first; random/lot tie-break; disclosed proxy. | Feature cannot be enabled or advertised. | Keep disabled for MVP unless owner signs the exact rule. | PENDING / NOT APPROVED |
| D-05 | Anti-sniping numbers | Disabled; threshold 60s, extension 300s, max 3 are local placeholders. | Keep disabled; approve numeric values and categories. | No snipe protection can be claimed. | Keep disabled for MVP; approve values only with a documented policy. | PENDING / NOT APPROVED |
| D-06 | Reserve price | Optional; immutable after first accepted bid; below-reserve close creates no order. | Auto-relist, sell below reserve, seller confirmation. | Reserve behavior is an unapproved assumption. | Approve current behavior or supply replacement rule. | PENDING / NOT APPROVED |
| D-07 | Seller cancellation after first bid | Not permitted. | Seller cancellation with buyer notice/refund, admin-only cancellation. | Dispute policy cannot be finalized. | Keep not permitted for MVP; use admin cancellation for exceptional cases. | PENDING / NOT APPROVED |
| D-08 | Winner non-payment | Order stays `awaiting_payment`; no automatic cancellation or relist. | Automatic cancel after N hours/days, relist, penalty, manual review only. | Support team has no approved workflow or timing. | Approve an explicit manual/escalation workflow before invited beta. | PENDING / NOT APPROVED |
| D-09 | Payment timing / capture | Payment state changes only from verified provider webhook. | Capture at checkout, authorize-then-capture, manual capture. | No provider-aware capture policy is approved. | Keep webhook-only capture; never infer success from client return. | PENDING / NOT APPROVED |

---

## 2. Fees, money and payouts

| ID | Decision | Current safe behavior | Alternatives | Consequence of no decision | Recommendation | Approval status |
|---|---|---|---|---|---|---|
| D-10 | Commission payer and rate | Fee infrastructure exists; buyer premium default 0%. Business plan arithmetic is inconsistent. | Buyer premium, seller commission, split, no fee in beta. | Fee lines cannot be activated or advertised. | Run beta at 0%; resolve arithmetic in a separate approved fee schedule. | PENDING / NOT APPROVED |
| D-11 | Fee base | Hammer price only when a premium is enabled. | Hammer + shipping, hammer + tax, subtotal, realized price. | Fee calculation cannot be validated financially. | Keep hammer-price base until approved otherwise. | PENDING / NOT APPROVED |
| D-12 | Listing fees / subscriptions | Schema and plans exist; no billing is charged. | Free listings, per-listing fee, seller subscription, featured listing. | No commercial charge may be made. | Keep free/no billing during beta. | PENDING / NOT APPROVED |
| D-13 | Payout release model | `PAYOUT_RELEASE_APPROVED=false`; pending payouts only, no release. | Stripe Connect standard/express/custom; manual payout; platform-held ledger. | Sellers cannot be paid and payout claims must not be made. | Decide Connect model and release timing before any invited seller beta with funds. | PENDING / NOT APPROVED |
| D-14 | Currency, tax and invoicing | Amounts stored in minor units; CAD assumed in docs. | CAD only; multi-currency; GST/HST treatment; invoice issuer. | Tax/invoice language cannot be approved. | CAD-only beta with qualified tax guidance; no tax calculation claimed. | PENDING / NOT APPROVED |
| D-15 | Refund/dispute policy | Refund endpoints and ledger guards exist; policy is not approved. | Automatic refund, admin-approved refund, seller-initiated with review, fixed window. | Support and finance workflows remain undefined. | Approve admin-reviewed refunds with audit evidence before invited beta. | PENDING / NOT APPROVED |

---

## 3. Seller, buyer and account rules

| ID | Decision | Current safe behavior | Alternatives | Consequence of no decision | Recommendation | Approval status |
|---|---|---|---|---|---|---|
| D-16 | Seller KYC / verification | Private document workflow only; no enforcement or badge. | No KYC in beta; document review only; third-party KYC provider; enforced before listing/payout. | Cannot request, retain or act on identity documents lawfully without policy. | No KYC enforcement in beta; obtain legal review before collecting real documents. | PENDING / NOT APPROVED |
| D-17 | Verification document retention | Documents stored privately with authorization/audit; no retention schedule approved. | Delete after review, fixed retention, provider custody. | Retention may exceed need or conflict with policy. | Define retention, accessors and deletion trigger before any real document is uploaded. | PENDING / NOT APPROVED |
| D-18 | MFA enrollment/enforcement | `MFA_ENABLED=false`; no enforced roles. | Optional MFA for all; mandatory for admins/finance/sellers; mandatory for everyone. | Security control cannot be claimed as enforced. | Enable optional MFA for privileged roles only after owner/security approval. | PENDING / NOT APPROVED |
| D-19 | Breached-password check | Not enabled by default. | Enable HIBP-style check, no check. | Password policy remains weaker than a possible requirement. | Decide with security owner; do not enable without privacy review. | PENDING / NOT APPROVED |
| D-20 | Bidder identity visibility | Not published; authorization checks prevent IDOR. | Anonymous pseudonyms, verified badge only, partial name, real identity to seller after sale. | Buyer/seller trust UX cannot be finalized. | Keep pseudonymous until sale; publish only data required by law/contract. | PENDING / NOT APPROVED |
| D-21 | Email verification to bid | `REQUIRE_VERIFIED_EMAIL_TO_BID=true` in env template. | Allow unverified bids, verify at registration only, verify at checkout. | Account-flow policy is an assumption. | Keep verification required for bidding. | PENDING / NOT APPROVED |
| D-22 | Account suspension/appeal | Admin can suspend; self-suspension guard exists; no appeal policy. | Fixed appeal window, email appeal, manual review only. | Support cannot consistently handle suspensions. | Approve a written appeal path before invited beta. | PENDING / NOT APPROVED |
| D-23 | Mobile seller feature parity | Mobile seller screens are read-oriented plus manual fulfilment; photo upload remains web-only. | Add image picker, full parity, web-only seller onboarding. | Mobile beta scope is ambiguous. | Include mobile as read-only buyer/smoke client in beta unless parity is approved. | PENDING / NOT APPROVED |

---

## 4. Integrations, commercial configuration and legal

| ID | Decision | Current safe behavior | Alternatives | Consequence of no decision | Recommendation | Approval status |
|---|---|---|---|---|---|---|
| D-24 | Payment provider and mode | `PAYMENT_GATEWAY=unconfigured`; no fake success. | Stripe sandbox, Stripe live, PayPal, another provider. | Checkout remains 503; no payment validation possible. | Approve Stripe sandbox first; live mode requires separate explicit approval. | PENDING / NOT APPROVED |
| D-25 | Webhook endpoint/secrets | Signature verification implemented; no endpoint or secret configured. | Stripe CLI local, hosted staging endpoint, provider-managed secret store. | Webhook-driven payment state cannot be tested end to end. | Use isolated sandbox endpoint with secret stored outside the repo. | PENDING / NOT APPROVED |
| D-26 | Shipping carriers | Seller-entered cost and manual tracking. | Canada Post/Purolator/UPS APIs, label purchase, tracking webhooks. | Carrier claims are not supported. | Keep manual tracking for beta. | PENDING / NOT APPROVED |
| D-27 | Real-time transport | REST polling 5–10s. | WebSockets/Reverb/Pusher, SSE. | Real-time behavior cannot be promised. | Keep REST polling and disclose refresh interval. | PENDING / NOT APPROVED |
| D-28 | Object storage | Local disk in dev; S3-compatible env config ready. | Local disk only, S3-compatible bucket, managed object storage. | Upload durability and backup scope are undefined. | Decide storage before staging; do not use local disk for production. | PENDING / NOT APPROVED |
| D-29 | Mail provider/sender/templates | `MAIL_MAILER=log` default; no provider or approved sender. | SMTP, transactional API, provider-specific templates. | No email delivery evidence or invitation email may be sent. | Approve provider, domain, sender and templates before invited beta. | PENDING / NOT APPROVED |
| D-30 | Production domain/API URL/TLS | No approved domain; `*.example.test` placeholders only. | Owner-owned domain, subdomain split, managed TLS, self-managed certs. | Deployments cannot use real URLs; mobile release builds cannot be configured. | Supply canonical app/API origins and TLS owner before any external environment. | PENDING / NOT APPROVED |
| D-31 | Trusted proxy CIDRs | Empty; wildcard/broad ranges rejected in source. | Exact LB CIDRs, none for direct exposure, managed proxy range. | Forwarded IP, rate limiting and audit accuracy are unreliable. | Supply exact IPv4/IPv6 CIDRs and verify effective config at deploy. | PENDING / NOT APPROVED |
| D-32 | Hosting/deployment model | Compose templates only; no deploy job. | Owner-managed VPS, container platform, Laravel Cloud after explicit approval. | No production host or operator is authorized. | Decide hosting and named release operator before production. | PENDING / NOT APPROVED |
| D-33 | Mobile package/signing/store | Unsigned placeholder-URL smoke APK only. | Internal signed APK, Play internal testing, iOS TestFlight, no mobile in beta. | Mobile artifact cannot be distributed. | Approve package IDs, signing custody and distribution channel if mobile is in scope. | PENDING / NOT APPROVED |
| D-34 | Legal/privacy approvals | Technical checklist only; not legal advice. | Canadian counsel review, internal policy owner, defer beta. | No beta or production can be lawful/authorized. | Obtain qualified Canadian review and approve policies before any external cohort. | PENDING / NOT APPROVED |
| D-35 | Privacy/data retention | No approved retention map for personal data, documents, logs or backups. | Short beta retention, fixed statutory retention, per-data-class schedule. | Data may be retained longer than necessary. | Approve a data-class retention schedule before collecting real personal data. | PENDING / NOT APPROVED |

---

## 5. Infrastructure, operations and verification

| ID | Decision | Current safe behavior | Alternatives | Consequence of no decision | Recommendation | Approval status |
|---|---|---|---|---|---|---|
| D-36 | RPO/RTO | Not defined. | e.g. RPO 15 min / RTO 4 h; stricter or looser targets. | Backup cadence and restore drill cannot be evaluated. | Set written RPO/RTO before staging drill. | PENDING / NOT APPROVED |
| D-37 | Backup retention/encryption/off-host | `BACKUP_RETENTION_DAYS=14`; no encryption key or off-host target in templates. | Longer retention, encrypted backups, provider bucket, no off-host copy. | Disaster recovery is unproven; key custody undefined. | Approve off-host target, key custody and retention before production. | PENDING / NOT APPROVED |
| D-38 | Restore drill target/approval | Not executed. | Isolated staging DB, throwaway container, no drill. | No evidence restore works. | Authorize isolated non-overwrite drill with exact target and operator. | PENDING / NOT APPROVED |
| D-39 | Monitoring provider/destination/on-call | Alert template has `destination: NOT CONFIGURED`. | Email, SMS, chat webhook, ticketing, managed APM. | No alert delivery evidence; incidents may go unseen. | Approve destination and on-call owner; test one critical alert. | PENDING / NOT APPROVED |
| D-40 | Performance targets | No approved p95/latency/bundle/DB targets. | Owner-defined targets; use Phase 4 measurements as baseline; defer. | Performance cannot be passed or failed. | Approve numeric targets before production. | PENDING / NOT APPROVED |
| D-41 | Load/concurrency authorization | Functional tests only; no load test. | Approved synthetic load in isolated env, vendor load tool, no load test. | Concurrent bidding/refund behavior is unproven. | Authorize synthetic load test with explicit caps and stop conditions. | PENDING / NOT APPROVED |
| D-42 | Accessibility standard/review | Automated/static checks and 48px targets; no WCAG sign-off. | WCAG 2.2 AA audit, device/screen-reader review, risk acceptance. | Invited beta accessibility gate cannot close. | Approve WCAG 2.2 AA target and qualified manual review. | PENDING / NOT APPROVED |
| D-43 | Penetration test | Not performed. | Qualified external tester, internal review only, defer with risk acceptance. | Production security gate cannot close. | Commission a scoped pen test before production. | PENDING / NOT APPROVED |
| D-44 | Git/release authorization | Workspace is not a Git repo; no tag or artifact identity. | Initialize repo/commit/tag/push; owner-managed release; no release yet. | No immutable release identity or changelog exists. | Authorize Git initialization and release process with named operator and version. | PENDING / NOT APPROVED |
| D-45 | Beta cohorts and invitations | No participants, invitations or support contact. | Internal dogfood only; named invited buyers/sellers; public beta. | No beta may be started. | Approve cohort names, support escalation and invitation copy separately. | PENDING / NOT APPROVED |
| D-46 | Production data policy | No production data copied anywhere. | Synthetic only, anonymized snapshot, full copy prohibited. | Staging/drill safety cannot be assured. | Prohibit production data in staging; synthetic data only. | PENDING / NOT APPROVED |
| D-47 | Session/cookie/CSRF architecture | Sanctum bearer tokens for SPA/mobile; test coverage exists. | Keep bearer tokens, add CSRF cookie flow, hybrid. | Long-term browser security architecture is not formally approved. | Reconfirm bearer-token architecture before public production. | PENDING / NOT APPROVED |

---

## 6. Decision status summary

| Count | Status |
|---:|---|
| 47 | PENDING / NOT APPROVED |
| 0 | APPROVED |
| 0 | REJECTED |
| 0 | PARTIALLY APPROVED |

**No owner decision has been received in this workspace.** The implementation therefore continues to use the conservative behaviors recorded above. Passing Phase 5 tests does not convert any PENDING decision to APPROVED.
