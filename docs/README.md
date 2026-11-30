# AliAuction.ca Documentation Pack

This pack is based on the owner's approved technology stack:

- GitHub
- Laravel 13 (PHP backend)
- React.js + TypeScript (web frontend)
- REST `/api/v1` JSON APIs
- PostgreSQL 16
- Redis-backed Laravel queues/cache/sessions
- Docker Compose
- Flutter (Android and iOS)

See `00-implementation-document-index.md` for the original planning index and `03-system-architecture.md` for the architecture. The previous Next.js, Node.js/Express, GraphQL and React Native proposal is not the implementation baseline. Laravel Broadcasting/Reverb is optional only; the shipped application uses REST polling.

---

## Current status

Phase 4 is the current production-readiness pass. It builds on the completed Phase 3 baseline without changing approved business rules or enabling externally gated features.

Start with:

| Document | Purpose |
|---|---|
| `PHASE_4_AUDIT.md` | Baseline audit, issue register and verified working controls |
| `PHASE_4_SECURITY_REPORT.md` | Auth, authorization, redaction and MFA hardening |
| `PHASE_4_PAYMENT_READINESS.md` | Payment/webhook/refund/reconciliation readiness |
| `PHASE_4_SELLER_TRUST.md` | Seller verification document workflow and policy gates |
| `PHASE_4_NOTIFICATION_READINESS.md` | Notification/queue safety and provider gaps |
| `PHASE_4_BACKUP_RECOVERY.md` | Backup/restore controls and recovery drill gate |
| `PHASE_4_MONITORING.md` | Alert definitions and monitoring destination blocker |
| `PHASE_4_PRODUCTION_INFRASTRUCTURE.md` | Compose, env, CI and hosting readiness |
| `PHASE_4_PERFORMANCE_REPORT.md` | Measured client improvements and performance blockers |
| `PHASE_4_LOAD_TEST_REPORT.md` | Load-test status and required isolated test plan |
| `PHASE_4_MOBILE_RELEASE.md` | Flutter/Android/iOS release readiness |
| `PHASE_4_LEGAL_AND_PRIVACY_READINESS.md` | Canadian legal/privacy review checklist |
| `PHASE_4_BETA_PLAN.md` | Controlled internal/invited beta plan |
| `PHASE_4_RELEASE_MANAGEMENT.md` | Versioning, approval and rollback checklist |
| `PHASE_4_RELEASE_READINESS.md` | Final go/no-go matrix |
| `PHASE_4_TEST_REPORT.md` | Exact verification commands, exit codes and observed results |

Current operational and status documents:

| Document | Purpose |
|---|---|
| `API_STATUS.md` | Authoritative `/api/v1` endpoint matrix |
| `IMPLEMENTATION_PROGRESS.md` | Phase status tracker |
| `OPEN_ISSUES.md` | Launch gates, approvals and missing external configuration |
| `PRODUCTION_DEPLOYMENT.md` | Manual operator deployment and rollback procedure |
| `BUYER_WORKFLOWS.md` | Buyer journeys |
| `SELLER_WORKFLOWS.md` | Seller journeys |
| `SHIPPING_INTEGRATION.md` | Manual fulfilment contract |
| `PHASE_3_DEPLOYMENT.md` | Historical Phase 3 deployment notes |
| `PHASE_3_TEST_REPORT.md` | Historical Phase 3 regression results |

Earlier baselines remain in `IMPLEMENTATION_AUDIT.md`, `PHASE_2_AUDIT.md`, `PHASE_2_TEST_REPORT.md`, `PHASE_3_AUDIT.md` and `SECURITY_AUDIT.md`. Their route/test counts are historical; use the Phase 4 reports for current status.

No external deployment, beta invitation, store publication, Git commit/tag/push or production data change is authorized by these documents.
