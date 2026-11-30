#!/bin/sh
set -e

# Production entrypoint: no migration, no seeding, no key generation.
# Those are performed by an explicit release job with operator approval.

if [ -z "${APP_KEY}" ]; then
    echo "FATAL: APP_KEY must be injected into the production environment." >&2
    exit 1
fi

if [ "${APP_DEBUG:-false}" = "true" ]; then
    echo "FATAL: APP_DEBUG must be false in production." >&2
    exit 1
fi

if [ "${DB_CONNECTION}" = "pgsql" ]; then
    until php -r '
        $host = getenv("DB_HOST") ?: "db";
        $port = getenv("DB_PORT") ?: "5432";
        $connection = @fsockopen($host, (int) $port, $errno, $errstr, 2);
        if ($connection) { fclose($connection); exit(0); }
        exit(1);
    ' 2>/dev/null; do
        echo "Waiting for PostgreSQL at ${DB_HOST:-db}:${DB_PORT:-5432}..."
        sleep 2
    done
fi

exec "$@"
