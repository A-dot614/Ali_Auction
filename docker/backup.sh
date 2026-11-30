#!/usr/bin/env bash
# Create a compressed PostgreSQL backup of a running Compose stack.
# Usage: docker/backup.sh [output-directory]
#
# Notes:
# - The .sql.gz filename is kept for compatibility, but the payload is a
#   pg_dump -Fc custom-format archive; restore it with pg_restore, not psql.
# - If BACKUP_ENCRYPTION_KEY is set, the final artifact is
#   aliauction-TIMESTAMP.sql.gz.enc with a matching .sha256 file. The key is
#   read from the environment only and is never printed or logged.
# - Retention prunes only old backup artifacts in the output directory. This
#   script never deletes database data, volumes or unrelated files.
set -euo pipefail

OUTPUT_DIR="${1:-./backups}"
DB_CONTAINER="${DB_CONTAINER:-aliauction-prod-db}"
DB_USER="${DB_USERNAME:-aliauction}"
DB_NAME="${DB_DATABASE:-aliauction}"
RETENTION_DAYS="${BACKUP_RETENTION_DAYS:-14}"

die() {
    echo "ERROR: $*" >&2
    exit 1
}

# Strict validation: never interpolate attacker-controlled or accidental
# values into a container name, SQL identifier or find expression.
[[ -n "$OUTPUT_DIR" ]] || die "Output directory must not be empty."
[[ "$DB_CONTAINER" =~ ^[A-Za-z0-9][A-Za-z0-9_.-]*$ ]] || die "Invalid DB_CONTAINER: $DB_CONTAINER"
[[ "$DB_USER" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || die "Invalid DB_USERNAME: $DB_USER"
[[ "$DB_NAME" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]] || die "Invalid DB_DATABASE: $DB_NAME"
[[ "$RETENTION_DAYS" =~ ^[0-9]+$ ]] || die "BACKUP_RETENTION_DAYS must be an integer >= 0."

command -v docker >/dev/null 2>&1 || die "docker is not available."
command -v gzip >/dev/null 2>&1 || die "gzip is not available."
command -v sha256sum >/dev/null 2>&1 || die "sha256sum is not available."
if [[ -n "${BACKUP_ENCRYPTION_KEY:-}" ]]; then
    command -v openssl >/dev/null 2>&1 || die "openssl is required when BACKUP_ENCRYPTION_KEY is set."
fi

docker inspect "$DB_CONTAINER" >/dev/null 2>&1 || die "Container not found: $DB_CONTAINER"
[[ "$(docker inspect -f '{{.State.Running}}' "$DB_CONTAINER")" == "true" ]] || die "Container is not running: $DB_CONTAINER"
docker exec "$DB_CONTAINER" pg_dump --version >/dev/null 2>&1 || die "Container $DB_CONTAINER does not provide pg_dump; refusing to back up the wrong target."

mkdir -p "$OUTPUT_DIR"
[[ -d "$OUTPUT_DIR" ]] || die "Output directory is not usable: $OUTPUT_DIR"

STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BASE_NAME="aliauction-$STAMP.sql.gz"
TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/aliauction-backup.XXXXXX")"
trap 'rm -rf "$TMP_DIR"' EXIT

RAW_DUMP="$TMP_DIR/dump.dump"
GZ_FILE="$TMP_DIR/$BASE_NAME"
ENC_FILE="$TMP_DIR/$BASE_NAME.enc"

echo "Backing up database '$DB_NAME' from container '$DB_CONTAINER'..."
docker exec "$DB_CONTAINER" pg_dump -U "$DB_USER" -d "$DB_NAME" -Fc > "$RAW_DUMP"
[[ -s "$RAW_DUMP" ]] || die "pg_dump produced an empty file; refusing to publish a backup."

chmod 600 "$RAW_DUMP"
gzip -c "$RAW_DUMP" > "$GZ_FILE"
gzip -t "$GZ_FILE" || die "gzip integrity check failed; refusing to publish a backup."

if [[ -n "${BACKUP_ENCRYPTION_KEY:-}" ]]; then
    openssl enc -aes-256-cbc -pbkdf2 -md sha256 -salt \
        -in "$GZ_FILE" -out "$ENC_FILE" -pass env:BACKUP_ENCRYPTION_KEY
    ARTIFACT="$ENC_FILE"
    FINAL_NAME="$BASE_NAME.enc"
    # Verify that the ciphertext decrypts and still yields a valid gzip stream.
    openssl enc -d -aes-256-cbc -pbkdf2 -md sha256 \
        -in "$ENC_FILE" -out "$TMP_DIR/verify.gz" -pass env:BACKUP_ENCRYPTION_KEY
    gzip -t "$TMP_DIR/verify.gz" || die "Encrypted backup failed gzip integrity check."
else
    ARTIFACT="$GZ_FILE"
    FINAL_NAME="$BASE_NAME"
fi

FINAL_PATH="$OUTPUT_DIR/$FINAL_NAME"
[[ ! -e "$FINAL_PATH" ]] || die "Refusing to overwrite existing file: $FINAL_PATH"
mv "$ARTIFACT" "$FINAL_PATH"
chmod 600 "$FINAL_PATH"

SUMMARY_FILE="$FINAL_PATH.sha256"
(
    cd "$OUTPUT_DIR"
    sha256sum "$FINAL_NAME" > "$FINAL_NAME.sha256"
)
chmod 600 "$SUMMARY_FILE"
(
    cd "$OUTPUT_DIR"
    sha256sum --check "$FINAL_NAME.sha256" >/dev/null
) || die "SHA-256 verification failed for $FINAL_NAME"

if (( RETENTION_DAYS > 0 )); then
    echo "Pruning backup artifacts older than $RETENTION_DAYS day(s) in $OUTPUT_DIR..."
    find "$OUTPUT_DIR" -maxdepth 1 -type f -name 'aliauction-*.sql.gz*' -mtime "+$RETENTION_DAYS" -print -delete
fi

echo "Backup complete: $FINAL_PATH"
echo "SHA-256 checksum: $SUMMARY_FILE"
