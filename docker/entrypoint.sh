#!/bin/sh
set -e

# Wait for PostgreSQL to become reachable before running Artisan commands.
if [ "${DB_CONNECTION}" = "pgsql" ]; then
    until php -r "
        \$host = getenv('DB_HOST') ?: 'db';
        \$port = getenv('DB_PORT') ?: '5432';
        \$connection = @fsockopen(\$host, (int) \$port, \$errno, \$errstr, 2);
        if (\$connection) { fclose(\$connection); exit(0); }
        exit(1);
    " 2>/dev/null; do
        echo "Waiting for PostgreSQL at ${DB_HOST:-db}:${DB_PORT:-5432}..."
        sleep 2
    done
fi

# Generate an application key if one is not configured yet. Never boot with
# an empty key — encrypted cookies and signed URLs would be predictable.
if [ -z "${APP_KEY}" ]; then
    if [ -f .env ]; then
        php artisan key:generate --force
    else
        echo "FATAL: APP_KEY is empty and no backend/.env was mounted. Set APP_KEY or create backend/.env." >&2
        exit 1
    fi
fi

if [ "${RUN_MIGRATIONS:-false}" = "true" ]; then
    php artisan migrate --force --no-interaction
fi

if [ "${RUN_SEEDERS:-false}" = "true" ]; then
    php artisan db:seed --force --no-interaction
fi

exec "$@"
