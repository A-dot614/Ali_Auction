# Phase 4 Backup and Recovery Readiness — AliAuction.ca

**Status:** TECHNICAL CONTROLS IMPLEMENTED / RECOVERY UNVERIFIED.  
**Blockers:** owner-approved RPO/RTO, off-host target, encryption-key custody and a staging restore drill.

---

## 1. What changed

`docker/backup.sh` and `docker/restore.sh` were hardened without executing a backup or restore and without touching volumes or data.

### Backup controls

- `set -euo pipefail`.
- Strict validation of container, database user and database name.
- Temporary dump before gzip to reduce truncated-artifact risk.
- SHA-256 checksum manifest alongside the artifact.
- `chmod 600` on backup files and manifests.
- `gzip -t` integrity test and checksum comparison before completion.
- Retention cleanup controlled by `BACKUP_RETENTION_DAYS`; only old backup artifacts are pruned.
- Optional encryption via `BACKUP_ENCRYPTION_KEY` using `openssl enc -aes-256-cbc -pbkdf2`; the key is read from the environment and never printed.
- Default DB container remains `aliauction-prod-db`; default filename pattern remains `aliauction-YYYYMMDDTHHMMSSZ.sql.gz`.

### Restore controls

- `set -euo pipefail`.
- Requires an exact backup file path and typed `RESTORE` confirmation.
- Requires `ALLOW_DESTRUCTIVE_RESTORE=true` before any service is stopped.
- Verifies checksum when present and runs `gzip -t` before restore.
- Supports optional decryption with the environment-only key.
- Takes a pre-restore dump.
- Uses `pg_restore --clean --if-exists --no-owner --no-acl --single-transaction --exit-on-error`.
- Restarts services on both success and failure paths without masking stop failures.
- Requires explicit custom-container confirmation for non-prod/staging targets.
- Prints guidance to run `payments:reconcile` after restore.

The scripts still require an operator. They are not part of CI and were not executed during Phase 4.

---

## 2. Operational procedure

```bash
cd /home/bilal/development/ALI_Auction

# Backup
./docker/backup.sh ./backups
# Verify that both .sql.gz and .sha256 exist before treating the backup as usable.

# Restore — destructive; staging drill only until approved
DB_CONTAINER=aliauction-staging-db \
ALLOW_DESTRUCTIVE_RESTORE=true \
./docker/restore.sh ./backups/aliauction-YYYYMMDDTHHMMSSZ.sql.gz
# Type RESTORE only after verifying target, artifact and checksum.
```

Production restore requires the same controls plus owner authorization, a verified target and an incident record.

---

## 3. Safety boundaries

- Never reset Docker volumes or use `docker compose down -v` as recovery.
- Never restore over the dev stack or the unrelated `aliauction-postgres` container.
- PostgreSQL is the source of truth; Redis AOF is derived queue/cache/session state.
- Backups must be copied to an owner-approved off-host destination. No endpoint or credential is bundled here.
- Encryption key custody must be approved; a key stored beside the backup is not acceptable protection.
- A checksum verifies artifact integrity, not business correctness.

---

## 4. Outstanding decisions and evidence

| Item | Status | Required action |
|---|---|---|
| RPO/RTO | Not approved | Owner sets maximum data loss and recovery time. |
| Off-host storage | Not configured | Owner supplies destination and retention policy. |
| Encryption key | Not configured | Owner defines custody, rotation and recovery procedure. |
| Staging restore drill | Not executed | Operations team runs drill, records times, checksum result and reconciliation output. |
| Backup alerting | Example only | Monitoring destination must report success/failure. |
| Orphan container | Must remain untouched | `aliauction-postgres` belongs to another project. |

---

## 5. Conclusion

The backup and restore scripts now contain safer technical controls, but **disaster recovery is not proven**. Production or beta launch must not be authorized until a staging restore drill and owner-approved RPO/RTO/off-host storage are recorded.
