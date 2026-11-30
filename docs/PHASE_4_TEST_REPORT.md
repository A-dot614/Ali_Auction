# Phase 4 Test Report — AliAuction.ca

**Date:** 2026-11-22  
**Repository:** `/home/bilal/development/ALI_Auction`  
**Scope:** final local verification for backend, frontend, Flutter, infrastructure, database, security and documentation.  
**Authorization boundary:** no deployment, Git commit/tag/push, provider transaction, external email, monitoring delivery or beta invitation was performed.

All commands below were executed on this machine with the observed results shown. Dummy values used for Compose validation are throwaway placeholders. A passing automated command is evidence only; it is not production, beta, legal or provider approval.

---

## 1. Backend — Laravel 13

Run from `/home/bilal/development/ALI_Auction/backend` unless stated otherwise.

| Command | Exit code | Observed result |
|---|---:|---|
| `vendor/bin/pint --format agent` | 0 | `{"tool":"pint","result":"passed"}` |
| `php artisan test --compact` | 0 | `{"tool":"phpunit","result":"passed","tests":163,"passed":163,"assertions":664,"duration_ms":10578}` |
| `php artisan route:list --path=api/v1 --except-vendor --json \| python3 -c 'import json,sys; print("api routes:", len(json.load(sys.stdin)))'` | 0 | `api routes: 86` |
| `php artisan route:list --json \| python3 -c 'import json,sys; print("all routes:", len(json.load(sys.stdin)))'` | 0 | `all routes: 92` |
| `composer audit --locked` | 0 | `No security vulnerability advisories found.` |
| `php artisan schedule:list \| tail -14` | 0 | Hourly `payments:reconcile`; weekly `queue:prune-failed --hours=168`; auction activation/close and outbox publish jobs present. |
| `composer show --direct` | 0 | Reported Laravel 13.43.0, PHPUnit 12.5.45, Pint 1.32.3 and no Stripe SDK dependency (observed during Stage 3 implementation). |

### Test coverage added in Phase 4

The final backend suite includes Phase 4 regression coverage for:

- password reset preserving `pending_verification`;
- change-password, token list and revoke-all with token revocation;
- named login/checkout/webhook/MFA throttles and no single-failure account lockout;
- recursive audit redaction and neutral failed-login audit;
- checkout/refund authorization, paid-only GMV, failed-job redaction, self-suspension guard and role middleware semantics;
- disabled-by-default MFA enrollment, confirmation, challenge, recovery codes and rate limiting;
- trusted-proxy parsing, empty default, wildcard/broad-range rejection and forwarded-header spoof protection;
- payment session/PaymentIntent identity storage, refund target selection and duplicate-key handling;
- webhook ID mapping, multi-signature verification, terminal-event safety and refund evidence checks;
- admin/finance webhook retry authorization and auditing;
- private seller verification document upload/list/delete/download/review flows and authorization;
- after-commit notification dispatch and failed-job pruning schedule.

---

## 2. Database and application containers

Run from `/home/bilal/development/ALI_Auction`.

| Command | Exit code | Observed result |
|---|---:|---|
| `docker compose exec -T app php artisan migrate --force --no-interaction` | 0 | Applied MFA, payment-intent ID, finance CHECK constraints and seller verification document migrations; all reported `DONE`. |
| `docker compose exec -T app php artisan payments:reconcile` | 0 | `Payment reconciliation found no inconsistencies.` |
| `docker compose ps` | 0 | `app`, `db`, `frontend`, `queue`, `redis`, `scheduler` running. `aliauction-postgres` also running and belongs to another project; it was not touched. |

Applied migrations observed:

```text
2026_11_22_054155_create_user_mfa_table ...................... 165.46ms DONE
2026_11_22_054156_create_mfa_recovery_codes_table ............ 214.63ms DONE
2026_11_22_061024_add_provider_payment_intent_id_to_payment_transactions_table 75.29ms DONE
2026_11_22_061025_add_nonnegative_money_check_constraints_to_finance_tables 125.79ms DONE
2026_11_22_061026_create_seller_verification_documents_table . 441.18ms DONE
```

No volume was reset, no container was restarted, and `docker compose down -v` was not used.

---

## 3. Frontend — React + TypeScript

Run from `/home/bilal/development/ALI_Auction/frontend`.

| Command | Exit code | Observed result |
|---|---:|---|
| `npm run typecheck` | 0 | No TypeScript errors. |
| `npm run lint` | 0 | No lint errors/warnings. |
| `npm run test -- --run` | 0 | `Test Files 22 passed (22)`, `Tests 57 passed (57)`. |
| `npm run build` | 0 | Built successfully; app entry `index-4xq_7fMF.js` 40.79 kB / gzip 11.68 kB; vendor chunks React 210.54 kB, router 92.50 kB, Axios 57.39 kB, query 36.69 kB. |
| `npm audit --omit=dev` | 0 | `found 0 vulnerabilities`. |
| `npm audit --audit-level=high` | 1 | Non-blocking informational result: 3 dev-only advisories (1 moderate, 2 critical) in `tinypool`/Vitest tooling; fix requires breaking `vitest@5.1.1`. CI reports this without changing dependencies. |

The full-audit finding is recorded, not hidden or auto-fixed. Owner triage is required for the dev-tool advisories.

---

## 4. Flutter

Run from `/home/bilal/development/ALI_Auction/mobile`.

| Command | Exit code | Observed result |
|---|---:|---|
| `flutter analyze` | 0 | `No issues found! (ran in 10.1s)` |
| `flutter test` | 0 | `All tests passed!` — 73 tests. |
| `flutter build apk --release --dart-define=API_BASE_URL=https://api.example.test/api/v1` | 0 | Built `build/app/outputs/flutter-apk/app-release.apk` (52.8 MB). |
| `sha256sum mobile/build/app/outputs/flutter-apk/app-release.apk` | 0 | `4f0409d56097110e4de882798080e2bc7b730ec6aaba49bece1f6eea73b5c88c` |

The APK is an internal smoke artifact using a non-production placeholder URL. It is not signed for stores and was not published.

---

## 5. Infrastructure, security and configuration

Run from `/home/bilal/development/ALI_Auction`.

| Command | Exit code | Observed result |
|---|---:|---|
| `bash -n docker/backup.sh` | 0 | Pass. |
| `bash -n docker/restore.sh` | 0 | Pass. |
| `bash -n docker/entrypoint.sh` | 0 | Pass. |
| `bash -n docker/entrypoint.prod.sh` | 0 | Pass. |
| `bash -n .github/scripts/scan-secrets.sh` | 0 | Pass. |
| `docker compose -f docker-compose.yml config -q` | 0 | Dev Compose valid. |
| `APP_KEY=... APP_URL=https://app.example.test DB_PASSWORD=dummy-dev-only-value REDIS_PASSWORD=dummy-dev-only-value CORS_ALLOWED_ORIGINS=https://app.example.test docker compose --env-file /dev/null -f docker-compose.prod.yml config -q` | 0 | Prod Compose valid. |
| Same dummy env with `-f docker-compose.prod.yml -f docker-compose.staging.yml config -q` | 0 | Staging Compose valid; isolated names preserved. |
| `python3` `yaml.safe_load` on `.github/dependabot.yml`, `.github/workflows/ci.yml`, `docker/monitoring/alerts.example.yml` | 0 | `YAML OK`. |
| `bash .github/scripts/scan-secrets.sh` | 0 | `No obvious secrets found.` |
| Unapproved production-domain grep across tracked source/docs (excluding dependencies/build output) | 1 | No matches for legacy production-domain variants; exit 1 is the expected no-match result. |

Compose validation used throwaway dummy values only. No real credentials were supplied, printed or committed.

---

## 6. Test-result summary

| Area | Final result |
|---|---|
| Backend | 163 tests / 664 assertions passed; Pint clean; 86 API routes; 92 total routes; Composer audit clean. |
| Database | Five Phase 4 additive migrations applied; reconciliation clean. |
| Frontend | Typecheck/lint clean; 57 tests passed; production build passed; production npm audit clean. |
| Flutter | Analyze clean; 73 tests passed; release smoke APK built. |
| Infrastructure | Shell syntax, dev/prod/staging Compose and YAML all valid. |
| Security | Secret scan clean; no unapproved production-looking domains found; trusted-proxy spoof tests pass. |
| Non-blocking advisories | 3 dev-only npm advisories require owner triage. |

---

## 7. Tests deliberately not performed

| Test | Reason |
|---|---|
| Formal penetration test | Requires qualified external tester and authorization. |
| Staging restore drill | Requires approved staging environment, RPO/RTO and off-host backup target. |
| Load/performance test | Requires owner-approved targets and isolated synthetic environment. |
| Live Stripe sandbox/live transaction | Requires provider credentials and approval. |
| Real email delivery | Requires mail provider credentials and approved sender/domain. |
| Monitoring alert delivery | Requires monitoring destination and credentials. |
| Store publication | Requires signing material and explicit owner authorization. |
| PostgreSQL-specific concurrency load | Sequential lock simulation only; true multi-process contention remains a load-test gate. |

These remain launch gates in [`PHASE_4_RELEASE_READINESS.md`](PHASE_4_RELEASE_READINESS.md).
