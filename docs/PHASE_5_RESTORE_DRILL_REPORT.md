# Phase 5 Restore Drill Report — AliAuction.ca

**Status:** PROCEDURE PREPARED / DRILL NOT EXECUTED.  
**Launch effect:** Backup/restore readiness is **UNPROVEN**. No database, volume, container, backup artifact or service was restored, stopped or overwritten in Phase 5.

---

## 1. Why the drill was not executed

A destructive restore requires an authorized, isolated target and explicit non-overwrite approval. The following prerequisites are absent:

| Requirement | Owner input | Current status |
|---|---|---|
| Written RPO/RTO | D-36 / IN-36 | NOT PROVIDED |
| Off-host backup target and key custody | D-37 / IN-37 | NOT PROVIDED |
| Exact isolated drill target | D-38 / IN-38 | NOT PROVIDED |
| Named operator and maintenance window | IN-38 | NOT PROVIDED |
| Non-overwrite confirmation | D-38 / IN-38 | NOT PROVIDED |
| Synthetic-only data policy acknowledgment | D-46 / IN-47 | NOT PROVIDED |
| Stop/rollback criteria | IN-38 | NOT PROVIDED |

The running `aliauction-db` development container and the unrelated `aliauction-postgres` container were left untouched. No `docker compose down -v`, `pg_restore`, volume deletion or service stop was executed.

---

## 2. Script controls verified in source

`docker/backup.sh` and `docker/restore.sh` were read and syntax-checked.

| Control | Evidence |
|---|---|
| Shell syntax | `bash -n docker/backup.sh`, `bash -n docker/restore.sh` — both exit 0. |
| Backup format | `pg_dump -Fc` custom-format archive; filename retains `.sql.gz` for compatibility. |
| Backup validation | Empty dump rejected; gzip integrity checked; optional encryption decrypt-verified. |
| Checksum | `.sha256` artifact generated and checked at backup time; restore verifies it when present. |
| No overwrite | Backup script refuses to overwrite an existing final artifact. |
| Retention pruning | Restricted to old `aliauction-*.sql.gz*` files in the output directory. |
| Restore target validation | Exact file path; container name/user/db validation; known prod/staging container names or explicit custom-container opt-in. |
| Wrong-target guard | Target must be running and provide `pg_restore`. |
| Explicit confirmation | Operator must type `RESTORE`. |
| Destructive flag | `ALLOW_DESTRUCTIVE_RESTORE=true` required before services are stopped. |
| Integrity before restore | Checksum when available, then gzip test; encrypted archives require key from environment only. |
| Pre-restore dump | Always taken into `BACKUP_DIR/pre-restore` before service stop. |
| Service handling | Stops `web app queue scheduler`, restores in a single transaction with `--exit-on-error`, then restarts services. |
| Post-restore guidance | Output reminds operator to run `payments:reconcile` and review logs; guidance is not executed automatically. |

These controls reduce risk but do not prove a successful restore.

---

## 3. Approved drill procedure (not executed)

This procedure is a template only. It must be copied into an approved change record and filled with owner-supplied values before execution.

### 3.1 Preconditions

1. Owner has recorded RPO/RTO and approved the drill window, operator and isolated target.
2. Target is an isolated staging database/container with a name recognized by the restore script or explicitly approved as a custom target.
3. The target contains only synthetic data and is confirmed not to be production or shared.
4. A recent staging backup artifact and matching `.sha256` file exist.
5. Any encryption key is available in the operator's environment via secret store and is never printed.
6. A separate pre-restore dump location exists and will not overwrite prior artifacts.
7. Rollback/stop criteria are documented, including what to do if `pg_restore` fails.

### 3.2 Commands (template, not run)

```bash
# From the workspace root, with owner-approved isolated values:
DB_CONTAINER=aliauction-staging-db \
DB_USERNAME=aliauction \
DB_DATABASE=aliauction_staging \
BACKUP_DIR=./backups/staging-drill \
docker/restore.sh ./backups/staging-drill/aliauction-TIMESTAMP.sql.gz
```

The operator would be prompted to type `RESTORE`. The destructive environment flag would be set only by the authorized operator at that moment and is deliberately not included in this document as an executed command.

### 3.3 Evidence to record

- drill ID, date/time, operator and approver;
- target container/database and confirmation it was isolated;
- source backup filename and SHA-256 result;
- pre-restore dump path;
- service stop/start results;
- `pg_restore` exit status;
- post-restore row counts or named synthetic markers;
- `php artisan payments:reconcile` output;
- application health and log review;
- RPO/RTO measured against the approved target;
- deviations, rollback use and final disposition.

### 3.4 Explicitly prohibited during the drill

- using production data or production credentials in staging;
- restoring into an unknown/shared container;
- deleting volumes or running `docker compose down -v`;
- skipping checksum/gzip verification;
- suppressing the pre-restore dump;
- printing secrets or personal data into evidence.

---

## 4. Verdict

**Restore drill verdict: NOT EXECUTED / BLOCKED.** Backup and restore scripts contain appropriate safety gates and pass syntax validation, but disaster recovery cannot be marked PASS until an approved isolated drill is performed and its evidence recorded. All three launch levels remain NO-GO on this gate.
