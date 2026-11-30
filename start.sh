#!/usr/bin/env bash
# AliAuction.ca — local launcher (SQLite + demo payment gateway)
# Usage: ./start.sh            start both servers
#        ./start.sh stop       stop both servers
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
API_PORT="${API_PORT:-8000}"
WEB_PORT="${WEB_PORT:-5173}"
RUN_DIR="$ROOT/.run"
mkdir -p "$RUN_DIR"

stop_all() {
  for name in api web; do
    if [[ -f "$RUN_DIR/$name.pid" ]]; then
      pid="$(cat "$RUN_DIR/$name.pid")"
      kill "$pid" 2>/dev/null || true
      rm -f "$RUN_DIR/$name.pid"
      echo "stopped $name ($pid)"
    fi
  done
}

if [[ "${1:-start}" == "stop" ]]; then
  stop_all
  exit 0
fi

if [[ ! -f "$ROOT/backend/.env" ]]; then
  cp "$ROOT/backend/.env.example" "$ROOT/backend/.env"
  echo "created backend/.env from example"
fi

if [[ ! -f "$ROOT/backend/database/database.sqlite" ]]; then
  touch "$ROOT/backend/database/database.sqlite"
  (cd "$ROOT/backend" && php artisan migrate --force >/dev/null && php artisan db:seed --class=RolePermissionSeeder --force >/dev/null)
  echo "database created"
fi

if [[ "$(cd "$ROOT/backend" && php artisan tinker --execute='echo App\Models\Listing::count();' 2>/dev/null | tail -1)" == "0" ]]; then
  (cd "$ROOT/backend" && php artisan db:seed --class=DemoDataSeeder --force)
fi

# --- API ---
if curl -s -o /dev/null --max-time 2 "http://127.0.0.1:$API_PORT/up"; then
  echo "api already running on :$API_PORT"
else
  (cd "$ROOT/backend" && setsid nohup php artisan serve --host=0.0.0.0 --port="$API_PORT" \
      </dev/null >"$RUN_DIR/api.log" 2>&1 &
   echo $! >"$RUN_DIR/api.pid")
  echo "api started on :$API_PORT (log: .run/api.log)"
fi

# --- Web ---
if curl -s -o /dev/null --max-time 2 "http://127.0.0.1:$WEB_PORT/"; then
  echo "web already running on :$WEB_PORT"
else
  (cd "$ROOT/frontend" && setsid nohup npm run dev -- --host=0.0.0.0 --port="$WEB_PORT" \
      </dev/null >"$RUN_DIR/web.log" 2>&1 &
   echo $! >"$RUN_DIR/web.pid")
  echo "web started on :$WEB_PORT (log: .run/web.log)"
fi

cat <<EOF

AliAuction.ca is running:
  Storefront  http://localhost:$WEB_PORT
  API         http://localhost:$API_PORT/api/v1

Demo accounts (password: password)
  admin@example.test    admin
  seller@example.test   seller
  buyer@example.test    buyer

Stop everything with: ./start.sh stop
EOF
