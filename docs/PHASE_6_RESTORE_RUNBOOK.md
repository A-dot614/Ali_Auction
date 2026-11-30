# Phase 6 Restore Runbook — AliAuction.ca

**Status:** RUNBOOK PREPARED / RESTORE DRILL NOT EXECUTED.  
**Effect:** No database, volume, container, backup artifact or service was restored, stopped or overwritten in Phase 6. All launch levels remain **NO-GO** on backup/restore readiness.

This runbook documents the actual safety gates in `docker/backup.sh` and `docker/restore.sh` and the exact future drill procedure. It is a change-record template, not authorization to run a destructive restore.

---

## 1. Current read-only evidence

| Command | Exit | Observed result |
|---|---:|---|
| `bash -n docker/backup.sh` | 0 | Backup script syntax valid. |
| `bash -n docker/restore.sh` | 0 | Restore script syntax valid. |
| Source review of `docker/backup.sh` | 0 | `pg_dump -Fc`, gzip integrity, optional AES-256-CBC encryption with environment-only key, SHA-256 sidecar, no-overwrite final artifact, retention limited to old `aliauction-*.sql.gz*` files. |
| Source review of `docker/restore.sh` | 0 | Exact file path, typed `RESTORE`, checksum/gzip checks, explicit destructive flag, known target rules, pre-restore dump, single-transaction `pg_restore`, service restart and post-restore reconciliation guidance. |

These checks prove source structure only. They do not prove a successful restore.

---

## 2. Owner gates before any future drill

| Gate | Owner input / decision | Current state |
|---|---|---|
| Written RPO and RTO | D-36 / IN-36 | NOT PROVIDED |
| Off-host backup target and encryption key custody | D-37 / IN-37 | NOT PROVIDED |
| Exact isolated drill target and database name | D-38 / IN-38 | NOT PROVIDED |
| Named operator, approver and maintenance window | IN-38 | NOT PROVIDED |
| Non-overwrite confirmation | D-38 / IN-38 | NOT PROVIDED |
| Stop/rollback criteria | IN-38 | NOT PROVIDED |
| Synthetic-only data policy acknowledgment | D-46 / IN-47 | NOT PROVIDED |
| Approval for any custom container target | D-38 / IN-38 | NOT PROVIDED |
| Monitoring/alert evidence for drill failures | D-39 / IN-39 | NOT PROVIDED |

A drill must not start while any of these is missing.

---

## 3. Script safety gates

### 3.1 Backup script

- Validates output directory, container name, database user, database name and retention days.
- Requires `docker`, `gzip`, `sha256sum`, and `openssl` only when encryption is used.
- Requires the target container to exist, be running and provide `pg_dump`.
- Rejects empty dumps and failed gzip checks.
- Encrypts only when `BACKUP_ENCRYPTION_KEY` is supplied from the environment; the key is never printed.
- Decrypt-verifies encrypted artifacts before publishing.
- Refuses to overwrite an existing final artifact.
- Writes a `.sha256` sidecar and verifies it.
- Prunes only old `aliauction-*.sql.gz*` files in the chosen output directory. It does not delete database data or volumes.

### 3.2 Restore script

- Requires exactly one explicit backup file path.
- Validates container name, database user and database name before tool checks.
- Recognizes `aliauction-prod-db` and `aliauction-staging-db`; any other target requires `ALLOW_CUSTOM_DB_CONTAINER=true` plus explicit `COMPOSE_ENV_FILE` and `COMPOSE_FILE`.
- Requires the associated env file and Compose file(s) to exist.
- Requires the target container to exist, be running and provide `pg_restore`.
- Typed `RESTORE` confirmation: prints the target database/container and source file, then requires the operator to type exactly `RESTORE`.
- Requires `ALLOW_DESTRUCTIVE_RESTORE=true` before any service is stopped.
- Verifies the `.sha256` sidecar when present, then runs `gzip -t`.
- Decrypts `.enc` artifacts using `BACKUP_ENCRYPTION_KEY` from the environment only.
- Always takes a pre-restore dump into `BACKUP_DIR/pre-restore` before stopping services.
- Stops `web app queue scheduler`, runs `pg_restore --clean --if-exists --no-owner --no-acl --single-transaction --exit-on-error`, then restarts services.
- Prints guidance to run `payments:reconcile` and review logs; it does not execute those checks automatically.

---

## 4. Safe backup procedure — future only

With owner approval and an isolated target, an operator may run:

```bash
DB_CONTAINER=aliauction-staging-db \
DB_USERNAME=aliauction \
DB_DATABASE=aliauction_staging \
BACKUP_DIR=./backups/staging-drill \
docker/backup.sh ./backups/staging-drill
```

This is a template, not a Phase 6 action. The operator must record the artifact filename, checksum result, target container, timestamp and retention decision. Never print secrets or personal data.

---

## 5. Future restore drill — NOT EXECUTED

### 5.1 Preconditions

1. Approve RPO/RTO, target, window, operator, approver and stop/rollback criteria in a change record.
2. Confirm the target is isolated, synthetic-only and not production or shared.
3. Confirm the exact backup file and `.sha256` sidecar exist and are intended for this target.
4. Confirm any encryption key is available through the operator's environment/secret store and will not be printed.
5. Confirm `BACKUP_DIR/pre-restore` will not overwrite prior evidence.
6. Confirm no unrelated container is in scope, including `aliauction-postgres`.

### 5.2 Command template

```bash
# From the workspace root, with owner-approved isolated values:
DB_CONTAINER=aliauction-staging-db \
DB_USERNAME=aliauction \
DB_DATABASE=aliauction_staging \
BACKUP_DIR=./backups/staging-drill \
docker/restore.sh ./backups/staging-drill/aliauction-TIMESTAMP.sql.gz
```

The operator will be prompted to type `RESTORE`. The required destructive flag is deliberately not presented here as an executed command; it must be set only by the authorized operator at the approved moment.

### 5.3 Post-restore verification

- Confirm `pg_restore` exit status and service stop/start results.
- Confirm the pre-restore dump path and checksum.
- Verify synthetic markers/row counts expected for the dataset.
- Run `docker compose --env-file .env.staging -f docker-compose.prod.yml -f docker-compose.staging.yml exec app php artisan payments:reconcile` and record the result.
- Check `/healthz`, `/up`, queue and scheduler processes.
- Review application logs for secret leakage or unexpected external calls.
- Measure RPO/RTO against the approved targets.
- Record deviations, rollback use and final disposition.

---

## 6. Explicit prohibitions

- No restore into production, an unknown container or a shared database.
- No production data in staging or drill artifacts.
- No `docker compose down -v`, volume deletion, `prune`, reset or destructive workaround.
- No skipping typed confirmation, checksum, gzip integrity or pre-restore dump.
- No printing encryption keys, passwords, personal data or payment data into evidence.
- No marking the drill PASS without an actual executed, isolated restore and signed evidence.

---

## 7. Evidence record template

| Field | Value |
|---|---|
| Drill ID / approval reference | NOT PROVIDED |
| Operator / approver / window | NOT PROVIDED |
| Exact isolated target and confirmation | NOT PROVIDED |
| Source backup filename and checksum result | NOT PROVIDED |
| Pre-restore dump path | NOT PROVIDED |
| Typed confirmation and destructive flag approval | NOT EXECUTED |
| Service stop/start results | NOT EXECUTED |
| `pg_restore` exit status | NOT EXECUTED |
| Synthetic markers / row counts | NOT EXECUTED |
| Reconciliation and health results | NOT EXECUTED |
| RPO/RTO measured result | NOT EXECUTED |
| Deviations, rollback and sign-off | NOT PROVIDED |

---

## 8. Verdict

**Restore verdict: NOT EXECUTED / BLOCKED.** The scripts contain appropriate safety gates and pass syntax validation, but disaster recovery cannot be marked PASS until an approved isolated drill is performed and evidenced. INTERNAL BETA, INVITED BETA and PRODUCTION remain **NO-GO**.
