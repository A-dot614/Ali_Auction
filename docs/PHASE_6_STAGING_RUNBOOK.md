# Phase 6 Staging Runbook — AliAuction.ca

**Status:** RUNBOOK PREPARED / STAGING ENVIRONMENT NOT DEPLOYED.  
**Definition:** Staging is an isolated local Compose override, not an external deployed environment.  
**Effect:** No stack was started, migrated, seeded, exposed, restored or deleted in Phase 6. All launch levels remain **NO-GO**.

This runbook records what was verified from configuration only and the exact procedure that must remain future work until the owner supplies approvals and inputs. It is not authorization to deploy.

---

## 1. Current verified topology

Safe read-only checks were re-run with throwaway dummy values:

| Command | Exit | Observed result |
|---|---:|---|
| `bash -n docker/backup.sh` | 0 | Backup script syntax valid. |
| `bash -n docker/restore.sh` | 0 | Restore script syntax valid. |
| `APP_KEY=... APP_URL=http://localhost:8080 DB_PASSWORD=dummy-dev-only-value REDIS_PASSWORD=dummy-dev-only-value CORS_ALLOWED_ORIGINS=http://localhost:8080 DB_DATABASE=aliauction_staging DB_CONTAINER_NAME=aliauction-staging-db docker compose --env-file /dev/null -f docker-compose.prod.yml -f docker-compose.staging.yml config -q` | 0 | Staging Compose override is structurally valid. |
| Same command with `config --format json` and Python extraction | 0 | Containers `aliauction-staging-{app,db,queue,redis,scheduler,web}`; logical volumes `app_storage`, `db_data`, `redis_data`; network `aliauction`; web port `8080:80`; `APP_ENV=staging`; `PAYMENT_GATEWAY=unconfigured`. |

The full effective volume and network names are controlled by the staging override defaults (`aliauction-staging-*`). No container named `aliauction-staging-*` was started. The development stack and the unrelated `aliauction-postgres` container were not touched.

---

## 2. Isolation guarantees in the override

`docker-compose.staging.yml` is layered on `docker-compose.prod.yml` and:

- replaces container names for all six services with `aliauction-staging-*`;
- replaces named volumes with `aliauction-staging-*` names;
- replaces the network with `aliauction-staging`;
- replaces the production `80:80` mapping with `${STAGING_WEB_PORT:-8080}:80`;
- sets `APP_ENV=staging`, `APP_DEBUG=false`, stderr logging and reduced log level;
- inherits production hardening, log rotation, resource limits and `/healthz` + `/up` web health checks;
- contains no volume-removal directive and is never paired with `down -v`.

These are configuration facts. They do not prove an external host is hardened or that an application deployment works.

---

## 3. Owner gates before any future deployment

| Gate | Owner input / decision | Current state |
|---|---|---|
| Canonical staging origin, CORS and Sanctum values | D-30 / IN-31 | NOT PROVIDED |
| TLS owner and exact proxy IPv4/IPv6 CIDRs | D-30, D-31 / IN-32 | NOT PROVIDED |
| Hosting model, named operator, deployment window and rollback owner | D-32 / IN-33 | NOT PROVIDED |
| Release identity and Git authorization | D-44 / IN-45 | NOT PROVIDED |
| Synthetic-only data acknowledgment and dataset | D-46 / IN-47 | NOT PROVIDED |
| RPO/RTO, off-host backup target and encryption key custody | D-36, D-37 / IN-36, IN-37 | NOT PROVIDED |
| Restore drill target and operator | D-38 / IN-38 | NOT PROVIDED |
| Mail/provider testing decisions | D-24, D-25, D-29 / IN-22–IN-24, IN-29, IN-30 | NOT PROVIDED |
| Legal/privacy approval for any real participant data | D-34, D-35 / IN-35 | NOT PROVIDED |

No gate in this table may be inferred from a passing Compose config or configuration audit.

---

## 4. Read-only preflight (safe to repeat)

From the workspace root:

```bash
python3 .github/scripts/phase6_config_audit.py \
  --env-file .env.staging.example --profile staging

APP_KEY=base64:phase6-dummy-key-not-for-use \
APP_URL=http://localhost:8080 \
DB_PASSWORD=dummy-dev-only-value \
REDIS_PASSWORD=dummy-dev-only-value \
CORS_ALLOWED_ORIGINS=http://localhost:8080 \
DB_DATABASE=aliauction_staging \
DB_CONTAINER_NAME=aliauction-staging-db \
docker compose --env-file /dev/null \
  -f docker-compose.prod.yml -f docker-compose.staging.yml config -q
```

The first command reports configuration shape only; the second validates Compose structure with dummy values. Neither starts a service nor creates a volume. The auditor's Phase 6 staging result was `CONFIGURED 24, MISSING 14, INVALID 0, PLACEHOLDER 6, NOT REQUIRED 18`.

---

## 5. Future deployment procedure — NOT EXECUTED

Every step below requires an approved change record with named operator and evidence owner.

1. **Confirm gates.** Verify every applicable row in section 3 is approved/received. Stop if any value remains NOT PROVIDED.
2. **Confirm isolation.** Record that the target host contains no production data, production credentials or production volumes in scope. Confirm the unrelated `aliauction-postgres` container is out of scope.
3. **Create environment.** Copy `.env.staging.example` to a non-committed `.env.staging`; fill owner-approved origins and secret-store references only. Use a fresh staging `APP_KEY`; never reuse production.
4. **Validate before start.** Re-run the auditor and `docker compose ... config -q` with `.env.staging`. Confirm no secret values appear in output and no `aliauction-prod-*` name appears in the effective config.
5. **Start only staging.** With explicit approval, start the isolated stack using the two Compose files and `.env.staging`. Do not use `--remove-orphans`, `down`, `down -v`, volume deletion or production env files.
6. **Verify container scope.** Confirm only `aliauction-staging-*` containers and volumes are present for this stack. Stop if a production resource is affected.
7. **Migrate.** Run `php artisan migrate --force` only in the staging app container after confirming the target database is `aliauction_staging`.
8. **Seed synthetic data.** Seed only an owner-approved synthetic dataset. Never import a production snapshot, partial export or anonymized production data without explicit legal approval.
9. **Health checks.** Verify nginx `/healthz`, Laravel `/up`, database health, Redis health, queue process and scheduler process. Repeat through TLS/proxy only after IN-31/IN-32 are supplied.
10. **Functional smoke.** Exercise registration, email verification failure path, bidding, auction close, checkout fail-closed path, webhook simulation, notification queue, admin reads and `payments:reconcile`. Do not send external email or create provider transactions unless separately approved.
11. **Backup evidence.** Run `docker/backup.sh` against `aliauction-staging-db`, verify gzip and checksum, and retain the artifact reference. No off-host sync is assumed.
12. **Restore drill.** Execute only the approved isolated drill in `PHASE_6_RESTORE_RUNBOOK.md`.
13. **Disposition.** Stop or retain staging only according to the owner's documented approval. Never delete volumes or run `docker compose down -v`.
14. **Record evidence.** Record command, exit code, timestamp, operator, environment, synthetic record counts, health results, deviations and sign-off. Do not record secrets or personal data.

---

## 6. Explicit prohibitions

- No production data, credentials, volumes or container names in staging.
- No external host, DNS, TLS or proxy change in Phase 6.
- No live payment, real payout, external email, invitation or monitoring alert.
- No `docker compose down -v`, volume deletion, `prune` or destructive reset.
- No Git initialization, commit, tag, push, deploy, release artifact or store publication.
- No claim that local Compose config success is staging acceptance.

---

## 7. Evidence record template

| Field | Value |
|---|---|
| Change record / approval reference | NOT PROVIDED |
| Operator and approver | NOT PROVIDED |
| Environment and exact target | NOT PROVIDED |
| Synthetic dataset reference | NOT PROVIDED |
| Compose config command / exit | NOT EXECUTED |
| Auditor command / exit / summary | READ-ONLY RUN RECORDED IN SECTION 4 |
| Migration and synthetic counts | NOT EXECUTED |
| Health / smoke / reconciliation results | NOT EXECUTED |
| Backup artifact reference | NOT PROVIDED |
| Restore drill reference | NOT EXECUTED |
| Deviations and sign-off | NOT PROVIDED |

---

## 8. Verdict

**Staging verdict: CONFIGURATION VALIDATED / ENVIRONMENT UNPROVEN.** No operating staging environment exists in Phase 6. Internal beta, invited beta and production remain **NO-GO** on staging readiness.
