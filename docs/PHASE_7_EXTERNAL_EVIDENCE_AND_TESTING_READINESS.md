# Phase 7 External Evidence and Testing Readiness — AliAuction.ca

**Created:** 2026-11-27  
**Status:** PREPARED — NOT EXECUTED — NO EXTERNAL ACTION AUTHORIZED  
**Purpose:** Single operational readiness package for remaining external/provider/counsel/independent-testing requirements. Does not contact parties, activate providers, spend money, share docs externally, release holds, or change statuses.  
**Launch status:** `INTERNAL BETA NO-GO` · `INVITED BETA NO-GO` · `PRODUCTION NO-GO`

## 1. Counsel research (public-source, internal comparison only)

**Authorization boundary:** public-source research only; no contact, no document sharing, no NDA, no engagement, no fees/payment, no qualification claim beyond cited public sources. A1 owner response is `APPROVE` but **incomplete** (responsible person/role, exact scope, limits/exclusions NOT PROVIDED). Do not record proposed A1 details as owner-approved.

| Candidate (public) | Official site | Jurisdiction / offices | Relevant public practice areas | Public contact channel | Verification date | Uncertainties / suitability limits |
|---|---|---|---|---|---|---|
| McCarthy Tétrault LLP | https://www.mccarthy.ca/en | Canada (national; Toronto, Vancouver, Montréal, Calgary, Québec City) | Cyber/Data Protection, Privacy, Technology, Retail/E-Commerce marketplace matters (per public site) | https://www.mccarthy.ca/en/contact-us (general inquiry/intake portal) | 2026-11-27 | Marketing material only; auction-specific experience not independently verified; no suitability/qualification determination; conflicts/capacity/fees unknown; requires owner authorization before contact. |
| Blake, Cassels & Graydon LLP (Blakes) | https://www.blakes.com/ | Canada (national; Toronto, Vancouver, Calgary, Montréal, Ottawa) | Privacy, Cybersecurity, Technology, Commercial/Consumer, digital marketplaces (per public site) | https://www.blakes.com/contact/ (online general inquiry form) | 2026-11-27 | Marketing material only; auction-specific experience not independently verified; no suitability/qualification determination; conflicts/capacity/fees unknown. |
| Osler, Hoskin & Harcourt LLP | https://www.osler.com/en/ | Canada (national; Toronto, Calgary, Vancouver, Montréal, Ottawa) | Privacy and Data Management (AccessPrivacy), Technology, Fintech, E-Commerce (per public site) | https://www.osler.com/en/about-us/contact-us (new business/client inquiry) | 2026-11-27 | Marketing material only; auction-specific experience not independently verified; no suitability/qualification determination; conflicts/capacity/fees unknown. |
| Torys LLP | https://www.torys.com/ | Canada (national; Toronto, Montréal, Calgary, Halifax) | Privacy, Technology, Payments/Fintech, Consumer (per public site) | https://www.torys.com/contact | 2026-11-27 | Marketing material only; auction-specific experience not independently verified; no suitability/qualification determination; conflicts/capacity/fees unknown. |
| Gowling WLG (Canada) LLP | https://www.gowlingwlg.com/ | Canada (national; Toronto, Ottawa, Vancouver, Calgary, Montréal, Hamilton, Waterloo) | Information Technology, E-Commerce retail platforms, Data Protection/Privacy (per public site) | `mail.ca@gowlingwlg.com` / https://www.gowlingwlg.com/en/contact | 2026-11-27 | Marketing material only; auction-specific experience not independently verified; no suitability/qualification determination; conflicts/capacity/fees unknown. |
| Borden Ladner Gervais LLP (BLG) | https://www.blg.com/ | Canada (national; Toronto, Vancouver, Montréal, Calgary, Ottawa) | Privacy & Data Protection, Advertising, Marketing & E-Commerce, Consumer Protection (per public search) | Public firm website contact page (`blg.com`) | 2026-11-27 | Marketing material only; auction-specific experience not independently verified; no suitability/qualification determination; conflicts/capacity/fees unknown. |
| Fasken Martineau DuMoulin LLP | https://www.fasken.com/ | Canada (national; Toronto, Vancouver, Montréal, Calgary, Ottawa, Québec City) | Privacy & Cybersecurity, Consumer Protection, Retail/Technology (per public search) | Public firm website contact page (`fasken.com`) | 2026-11-27 | Marketing material only; auction-specific experience not independently verified; no suitability/qualification determination; conflicts/capacity/fees unknown. |

**Required before any counsel action:** complete A1 details; complete F1-F6 decisions; separate explicit execution instruction per action; approved sharing scope/redaction/NDA/fee cap as applicable.

## 2. Provider readiness matrix & checklists

Never infer provider readiness from configuration shapes or dummy Compose checks.

| Integration area | 1. Local impl complete | 2. Config shape validated | 3. Sandbox evidence | 4. Prod credentials refs | 5. Provider activated | 6. Independent verification | Blockers / Holds |
|---|---|---|---|---|---|---|---|
| Payment / Checkout (`IN-22`, `IN-23`) | Yes (unconfigured fail-closed + gateway contract) | Yes (`.env.*.example` audited) | No | No | No (`PAYMENT_GATEWAY=unconfigured`) | No | `IN-22` (hold), `IN-23` |
| Payout / Connect (`IN-11`, `IN-25`) | Yes (`StripeConnectGateway`, `PAYOUT_RELEASE_APPROVED=false`) | Yes | No | No | No | No | `IN-11` (hold), `IN-25` (hold) |
| Webhooks (`IN-24`) | Yes (signature/idempotency + queue) | Yes | No (local mock tests only) | No | No | No | `IN-24`, `IN-22` (hold) |
| Email / DNS (`IN-29`, `IN-30`) | Yes (`MAIL_MAILER=log`, notification prefs) | Yes | No (`MAIL_HOST`/auth missing in staging/prod examples) | No | No | No | `IN-29`, `IN-30` |
| Hosting / DNS / TLS (`IN-31`, `IN-32`, `IN-33`) | Yes (Nginx/Compose/TrustedProxy) | Yes (dummy env Compose checks) | No | N/A | No | No | `IN-31`, `IN-32`, `IN-33` (hold) |
| Object storage (`IN-28`) | Yes (`config/filesystems.php` + `local_private` KYC) | Partial (`FILESYSTEM_DISK` missing in prod example) | No | No | No (local disk only) | No | `IN-28` (hold) |
| Monitoring / Alerting (`IN-39`) | Yes (health endpoints & `alerts.example.yml`) | Template only | No | No | No | No | `IN-39` |
| Backup & restore (`IN-38`) | Yes (`backup.sh`, `restore.sh`, runbooks) | Shape only (`BACKUP_*` missing in prod example) | No | No | Local only (no off-host target) | No | `IN-38` (hold) |
| Mobile distribution (`IN-34`) | Yes (Flutter app & tests) | Partial (debug signing TODO; release API URL required) | Local unit/widget tests only | No | No | No | `IN-34` |

### Provider evidence checklists
- **Payment (`IN-22` held, `IN-23`/`IN-24`/`IN-25`):** provider/mode decision, merchant approval, supported methods, secret-store references only, webhook endpoint/signature config, refund/payout/Connect/settlement/reconciliation evidence; requires owner decision + hold release + authorized env setup.
- **Email (`IN-29`/`IN-30`):** provider/domain/sender approval, SPF/DKIM/DMARC, bounce/complaint handling, templates, delivery monitoring.
- **Hosting/DNS/TLS (`IN-31`/`IN-32`/`IN-33` held):** hosting model, domain/DNS control, TLS certs, trusted proxy CIDRs, CORS origins, prod env config, deploy/rollback runbook.
- **Monitoring (`IN-39`):** destination, on-call ownership, severity routing, live alert test, incident runbooks.
- **Backups/Restore (`IN-38` held):** off-host target, encryption key custody, retention, RPO/RTO, authorized isolated restore drill report.
- **Mobile release (`IN-34`):** package/bundle IDs, production HTTPS API URL, signing custody, release build config, store/privacy disclosures.

## 3. Independent testing & release readiness matrix (not executed)

| Area / Hold | Scope | Prerequisites | Required authorization | Responsible party | Test method | Evidence required | Acceptance criteria | Failure handling | Smallest unblocking owner action |
|---|---|---|---|---|---|---|---|---|---|
| Penetration test (`IN-44` held) | Auth, API, web/mobile surfaces, infra config; excludes DoS/social engineering/prod data | Isolated staging + synthetic data | Release `IN-44` + explicit ROE/scope auth | Owner security lead + independent tester | Grey/black-box pentest against isolated staging | Report, repro steps, severity, remediation retest | Critical/High findings remediated and retested | Block beta/prod until remediated or formally accepted | Owner releases `IN-44` with ROE/scope |
| Load & concurrency test (`IN-42` held) | Bidding, PostgreSQL `lockForUpdate`, refunds/webhooks, search | Isolated staging PostgreSQL 16 + synthetic data | Release `IN-42` + ramp/stop limits auth | Performance tester / ops | Multi-process k6/Locust load & concurrency harness | Test plan, throughput/latency/error report, DB lock metrics | Meets `IN-41` targets; zero duplicate/corrupt ledger or refund rows | Abort load; fix bottlenecks/locks before retest | Owner releases `IN-42` with synthetic target/limits |
| Backup & restore drill (`IN-38` held) | `pg_dump`/`pg_restore` to isolated DB, RPO/RTO timing | `IN-37`, `IN-47`, approved backup & isolated target | Release `IN-38` + explicit drill auth (`RESTORE`) | Ops / DBA / tester | Controlled `restore.sh` against isolated non-prod container | Pre/post dumps, SHA256, measured RPO/RTO, row-count verification | Restored DB boots & passes integrity checks within RPO/RTO | Do not touch prod; investigate dump/script and re-drill | Owner releases `IN-38` naming isolated target |
| Accessibility review (`IN-43`) | Web key flows against WCAG 2.2 AA (no PII needed) | Local/staging web build | Owner `IN-43` scope/vendor authorization | Accessibility specialist + frontend lead | Screen reader + keyboard + contrast manual audit | Audit report, issue severity list, retest confirmation | All WCAG 2.2 AA blocking defects fixed & verified | Remediate failing flows before Invited Beta | Owner sets `IN-43` scope/reviewer |
| Mobile release signing (`IN-34`) | Android release signing, app ID, iOS provisioning, HTTPS API URL | Hosting origin (`IN-31`) & store account | Owner `IN-34` + separate key custody/build auth | Owner / mobile release owner | Signed release build verification without debug fallback | Key custody ref, bundle IDs, release build log, store checklist | Zero debug signing/TODO; verified HTTPS endpoint | Halt release build until signing custody confirmed | Owner supplies `IN-34` IDs, URL, signing custody |
| Git & release controls (`IN-45` held) | GitHub repo init, branch protection, CI/CD, tags/artifacts | Release owner & repo policy | Release `IN-45` + explicit Git/publish auth | Owner / release operator | Repo setup, CI verification, signed tag/artifact traceability | Repo URL, protection rules, CI logs, changelog | Reproducible tagged artifacts; protected main branch | Block release tagging until repo governance fixed | Owner releases `IN-45` with repo/branch policy |
| Beta cohort & support (`IN-46` held) | Participant eligibility, invites, support channel/SLA, entry/exit criteria | `IN-35` P0 legal, `IN-39` monitoring, mail/ops readiness | Release `IN-46` + cohort/invite auth | Owner / support lead | Controlled cohort dry-run & escalation drill | Approved participant list, support SLA/runbook, entry/exit sign-off | Support path live; cohort bounded cleanly | Pause invites/dogfood until SLA/incidents resolved | Owner releases `IN-46` defining cohort & SLA |

## 4. Evidence-driven closure matrix (summary)

| Requirement | Class | Missing evidence | Blocks | Next action |
|---|---|---|---|---|
| Local tech/tests/validators | CLOSED — EVIDENCE VERIFIED (local) | Affected reruns on change | None local | Maintain |
| IN-35 form A1-A5,B1-B7,C1-C6,D1-D7,E3,E5,E6,E7,F1-F6 | OWNER DECISION REQUIRED | Complete required fields; A1 missing responsible person/scope/limits | Internal beta+ | Owner completes form/template |
| 28 NOT PROVIDED inputs | OWNER/PROVIDER/COUNSEL/INDEPENDENT REVIEW/HELD | Per input evidence/decision | Beta/prod per priority | Resolve by authorized path; preserve holds |
| 12 holds | HELD — OWNER RELEASE REQUIRED | Explicit keep/release/revise/undecided per hold | As mapped | Owner decision per hold |
| IN-35 counsel review | QUALIFIED PROFESSIONAL REVIEW REQUIRED | Counsel identity, written review ref/date/scope, 6 reviewed deliverables, acceptance, recording auth | Internal beta+ | Owner decisions + separate auth + counsel review |
| External provider evidence | EXTERNAL PROVIDER REQUIRED | Provider-specific config/evidence | Beta/prod per dependency | Owner-authorized provider setup/evidence |
| Independent tests | INDEPENDENT TESTING REQUIRED / HELD | Reports/remediation/retests | Beta/prod | Owner auth/scope + execute by authorized reviewers |

**No status changes made. No holds released. No external actions performed.**
