#!/usr/bin/env bash
# Restore a PostgreSQL backup. DESTRUCTIVE: existing data is replaced.
# Usage: docker/restore.sh backups/aliauction-TIMESTAMP.sql.gz
#
# Safety gates (all required):
#   - exact backup file path
#   - typed RESTORE confirmation
#   - SHA-256 check when a .sha256 file is present, plus gzip integrity test
#   - ALLOW_DESTRUCTIVE_RESTORE=true before any service is stopped
#   - DB_CONTAINER must be a known prod/staging name, otherwise an explicit
#     DB_CONTAINER plus ALLOW_CUSTOM_DB_CONTAINER=true and compose file paths
# A pre-restore dump is always taken first. This script is never run in CI.
set -euo pipefail

die() {
    echo "ERROR: $*" >&2
    exit 1
}

if (( $# != 1 )); then
    echo "Usage: $0 <backup-file.sql.gz>" >&2
    exit 1
fi

BACKUP_FILE="$1"
[[ "$BACKUP_FILE" == /* ]] || BACKUP_FILE="$PWD/$BACKUP_FILE"
[[ -f "$BACKUP_FILE" ]] || die "Backup file not found: $BACKUP_FILE"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR/.."

DB_CONTAINER="${DB_CONTAINER:-aliauction-prod-db}"
DB_USER="${DB_USERNAME:-aliauction}"
DB_NAME="${DB_DATABASE:-aliauction}"

[[ "$DB_CONTAINER" =~ ^[A-Za-z0-9][A-Za-z0-9_.-]*$ ]] || die "Invalid DB_CONTAINER: $DB_CONTAINER"
[[ "$DB_USER" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || die "Invalid DB_USERNAME: $DB_USER"
[[ "$DB_NAME" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || die "Invalid DB_DATABASE: $DB_NAME"

command -v docker >/dev/null 2>&1 || die "docker is not available."
command -v gzip >/dev/null 2>&1 || die "gzip is not available."
command -v sha256sum >/dev/null 2>&1 || die "sha256sum is not available."

case "$DB_CONTAINER" in
    aliauction-prod-db)
        COMPOSE_ENV_FILE=".env.production"
        compose_files=(docker-compose.prod.yml)
        ;;
    aliauction-staging-db)
        COMPOSE_ENV_FILE=".env.staging"
        compose_files=(docker-compose.prod.yml docker-compose.staging.yml)
        ;;
    *)
        [[ "${ALLOW_CUSTOM_DB_CONTAINER:-}" == "true" ]] || die "Refusing nonstandard DB_CONTAINER '$DB_CONTAINER'. Expected aliauction-prod-db or aliauction-staging-db. For a verified drill, set DB_CONTAINER explicitly plus ALLOW_CUSTOM_DB_CONTAINER=true."
        COMPOSE_ENV_FILE="${COMPOSE_ENV_FILE:-}"
        [[ -n "$COMPOSE_ENV_FILE" ]] || die "COMPOSE_ENV_FILE is required for a custom DB_CONTAINER."
        COMPOSE_FILE="${COMPOSE_FILE:-}"
        [[ -n "$COMPOSE_FILE" ]] || die "COMPOSE_FILE is required for a custom DB_CONTAINER."
        compose_files=("$COMPOSE_FILE")
        ;;
esac

[[ -f "$COMPOSE_ENV_FILE" ]] || die "Compose env file not found: $COMPOSE_ENV_FILE"
for compose_file in "${compose_files[@]}"; do
    [[ -f "$compose_file" ]] || die "Compose file not found: $compose_file"
done

compose_args=()
for compose_file in "${compose_files[@]}"; do
    compose_args+=(-f "$compose_file")
done

docker inspect "$DB_CONTAINER" >/dev/null 2>&1 || die "Container not found: $DB_CONTAINER"
[[ "$(docker inspect -f '{{.State.Running}}' "$DB_CONTAINER")" == "true" ]] || die "Container is not running: $DB_CONTAINER"
docker exec "$DB_CONTAINER" pg_restore --version >/dev/null 2>&1 || die "Container $DB_CONTAINER does not provide pg_restore; refusing to restore into the wrong target."

echo "RESTORE TARGET: database '$DB_NAME' in container '$DB_CONTAINER'"
echo "SOURCE:         $BACKUP_FILE"
printf 'This will REPLACE all data in %s. Type RESTORE to continue: ' "$DB_NAME"
IFS= read -r CONFIRM || die "No confirmation received. Aborted."
[[ "$CONFIRM" == "RESTORE" ]] || die "Confirmation mismatch. Aborted."

[[ "${ALLOW_DESTRUCTIVE_RESTORE:-}" == "true" ]] || die "Refusing destructive restore. Set ALLOW_DESTRUCTIVE_RESTORE=true only for an approved prod/staging restore or staging drill."

SUM_FILE="$BACKUP_FILE.sha256"
if [[ -f "$SUM_FILE" ]]; then
    echo "Verifying SHA-256 checksum..."
    (cd "$(dirname "$BACKUP_FILE")" && sha256sum --check "$(basename "$SUM_FILE")") || die "Checksum verification failed."
else
    echo "WARNING: no .sha256 file found for $BACKUP_FILE; continuing with gzip integrity check only." >&2
fi

TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/aliauction-restore.XXXXXX")"
trap 'rm -rf "$TMP_DIR"' EXIT

PLAIN_GZ="$BACKUP_FILE"
if [[ "$BACKUP_FILE" == *.enc ]]; then
    [[ -n "${BACKUP_ENCRYPTION_KEY:-}" ]] || die "Encrypted backup requires BACKUP_ENCRYPTION_KEY (from the environment only)."
    command -v openssl >/dev/null 2>&1 || die "openssl is required for an encrypted backup."
    echo "Decrypting backup (key supplied via environment; never printed)..."
    openssl enc -d -aes-256-cbc -pbkdf2 -md sha256 \
        -in "$BACKUP_FILE" -out "$TMP_DIR/restore.gz" -pass env:BACKUP_ENCRYPTION_KEY
    PLAIN_GZ="$TMP_DIR/restore.gz"
elif [[ -n "${BACKUP_ENCRYPTION_KEY:-}" ]]; then
    echo "WARNING: BACKUP_ENCRYPTION_KEY is set but backup is not .enc; using the plaintext archive." >&2
fi

gzip -t "$PLAIN_GZ" || die "gzip integrity check failed. Aborted."

BACKUP_DIR="${BACKUP_DIR:-./backups}"
PRE_RESTORE_DIR="$BACKUP_DIR/pre-restore"
mkdir -p "$PRE_RESTORE_DIR"
echo "Taking pre-restore dump into $PRE_RESTORE_DIR ..."
DB_CONTAINER="$DB_CONTAINER" DB_USERNAME="$DB_USER" DB_DATABASE="$DB_NAME" \
    "$SCRIPT_DIR/backup.sh" "$PRE_RESTORE_DIR"

echo "Stopping application services..."
if ! docker compose --env-file "$COMPOSE_ENV_FILE" "${compose_args[@]}" stop web app queue scheduler; then
    die "Failed to stop services; database was not touched."
fi

restore_status=0
if gzip -dc "$PLAIN_GZ" | docker exec -i "$DB_CONTAINER" pg_restore \
        --clean --if-exists --no-owner --no-acl --single-transaction --exit-on-error \
        -U "$DB_USER" -d "$DB_NAME"; then
    :
else
    restore_status=$?
fi

echo "Restarting application services..."
if ! docker compose --env-file "$COMPOSE_ENV_FILE" "${compose_args[@]}" start app web queue scheduler; then
    echo "WARNING: automatic restart failed; start services manually." >&2
fi

if (( restore_status != 0 )); then
    die "pg_restore failed with exit code $restore_status. Services were restarted; inspect the database and the pre-restore dump in $PRE_RESTORE_DIR."
fi

echo "Restore complete from: $BACKUP_FILE"
echo "Pre-restore dump retained in: $PRE_RESTORE_DIR"
echo "Next step (guidance only, not executed here): verify payment state with"
echo "  docker compose --env-file $COMPOSE_ENV_FILE ${compose_args[*]} exec app php artisan payments:reconcile"
echo "and review application logs before re-enabling traffic."
