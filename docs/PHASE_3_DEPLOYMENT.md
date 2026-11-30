# Phase 3 Deployment — AliAuction.ca

This document describes the launch-ready deployment topology and the operator steps required after the Phase 3 infrastructure pass. It does **not** deploy anything automatically. No production deployment was performed by this build, no production URL is asserted here, and no credentials are committed.

## 1. Topology

| Service | Image / build | Role | Exposure |
| --- | --- | --- | --- |
| `db` | `postgres:16-alpine` | Source of truth for auctions, bids, orders, finance | Internal only; explicit `container_name` default `aliauction-prod-db` |
| `redis` | `redis:7-alpine` with AOF + password | Queue, cache, rate limits | Internal only |
| `app` | `docker/Dockerfile.prod` | PHP-FPM 8.5, no `artisan serve` | FastCGI only |
| `web` | `docker/nginx/Dockerfile` | Built React SPA, Laravel front controller, `/storage`, `/up`, `/healthz` | `${WEB_PORT:-80}`; terminate TLS upstream |
| `queue` | Production PHP image | `queue:work`, restart policy | Internal |
| `scheduler` | Production PHP image | `schedule:work`, restart policy | Internal |

Nginx is the only published application service. TLS must be terminated at a load balancer/reverse proxy in front of `web`, or by a certbot sidecar added by the operator. HSTS is emitted by Laravel for secure production API responses; the Nginx config also emits shared security headers on static responses.

## 2. Phase 3 infrastructure fixes

The full audit found concrete deployment defects. The following are now corrected in source:

1. **Health endpoint:** Nginx proxies exact `/up` to PHP-FPM and serves `/healthz` as a lightweight container probe. Unknown routes still fall back to the SPA shell.
2. **Database TLS consistency:** the bundled internal PostgreSQL service uses `DB_SSLMODE=disable` by default. `.env.production.example` documents that externally managed PostgreSQL must override this to `require` and supply provider certificates. Do not assume the bundled database has TLS enabled.
3. **Backup container name:** production `db` has an explicit `container_name` (`${DB_CONTAINER_NAME:-aliauction-prod-db}`) and `docker/backup.sh` defaults to the same name. Override with `DB_CONTAINER` when using a different Compose project.
4. **Restore env file:** every production Compose call in `docker/restore.sh` now uses `--env-file .env.production`; the typed `RESTORE` confirmation remains mandatory.
5. **Web healthcheck:** the `web` service probes `/healthz` with BusyBox `wget`; `web` continues to depend on `app: service_healthy`.
6. **Compression/caching:** Nginx enables gzip for JSON/text responses, sets `Cache-Control: no-store` for API/PHP responses, keeps `immutable` one-year caching for hashed assets and seven-day caching for `/storage/`.
7. **Staging:** `docker-compose.staging.yml` and `.env.staging.example` provide an isolated override with `APP_ENV=staging`, `APP_DEBUG=false`, `LOG_LEVEL=warning`, separate container names/volumes/network and `${STAGING_WEB_PORT:-8080}`.

`docker/nginx/headers.conf` is a shared snippet so security headers survive locations that add their own headers.

## 3. Required operator configuration

Copy the templates and fill real values outside version control:

```bash
cp .env.production.example .env.production
cp .env.staging.example .env.staging
$EDITOR .env.production .env.staging
```

Mandatory values include `APP_KEY`, `APP_URL`, `DB_PASSWORD`, `REDIS_PASSWORD` and `CORS_ALLOWED_ORIGINS`. `APP_DEBUG` must be `false`; the production entrypoint refuses to start otherwise.

| Area | Required before public launch |
| --- | --- |
| DNS/TLS | Real hostname, DNS records, certificate issuance/renewal, HTTP→HTTPS redirect, trusted proxy CIDRs in `TRUSTED_PROXIES`. |
| Payments | `PAYMENT_GATEWAY=stripe`, Stripe keys, webhook secret and endpoint, approved Connect account/charge model. Until then checkout returns 503; never fake success. |
| Mail | SMTP/API credentials, verified sender, transactional templates, bounce/complaint handling. |
| Shipping | Manual carrier list/training for MVP; carrier credentials only if carrier integration is approved. |
| Monitoring | Error reporting DSN, log retention, uptime probes for `/up` and `/healthz`, queue-depth and failed-job alerts, named on-call owner. |
| Mobile | Production `API_BASE_URL`, Android signing keystore, iOS signing team/certificates. `ALLOW_INSECURE_API` must remain off. |
| Git/release | Repository initialization/remote authorization, release tags, immutable image tags or registry policy. |

No real value from the table above is present in this repository.

## 4. First production deployment

All commands are manual and must be run by an authorized operator from the repository root.

```bash
# 1. Environment
cp .env.production.example .env.production
$EDITOR .env.production                       # fill every required value

# 2. Build the SPA used by the web image
cd frontend
npm ci
npm run build
cd ..

# 3. Build images
docker compose --env-file .env.production -f docker-compose.prod.yml build

# 4. Start data services
docker compose --env-file .env.production -f docker-compose.prod.yml up -d db redis

# 5. Explicit release job — migrations and caches never run from the runtime entrypoint
docker compose --env-file .env.production -f docker-compose.prod.yml run --rm \
  -e RUN_MIGRATIONS=false app php artisan migrate --force --no-interaction
docker compose --env-file .env.production -f docker-compose.prod.yml run --rm \
  app php artisan optimize

# 6. Start application stack
docker compose --env-file .env.production -f docker-compose.prod.yml up -d

# 7. Verify using the real injected domain
curl -fsS "$APP_URL/api/v1/categories"
curl -fsS "$APP_URL/up"
curl -fsS "$APP_URL/healthz"
docker compose --env-file .env.production -f docker-compose.prod.yml exec app \
  php artisan payments:reconcile
```

`php artisan db:seed` is never part of a production release. Demo accounts are blocked unless `ALLOW_DEMO_SEEDING=true` is explicitly set on an isolated test system.

## 5. Staging deployment

```bash
cp .env.staging.example .env.staging
$EDITOR .env.staging
cd frontend && npm ci && npm run build && cd ..
docker compose --env-file .env.staging -f docker-compose.prod.yml -f docker-compose.staging.yml build
docker compose --env-file .env.staging -f docker-compose.prod.yml -f docker-compose.staging.yml up -d
```

Staging uses isolated volumes, network and container names. Confirm `STAGING_WEB_PORT` does not conflict with host services. Run migrations with the same explicit release-job pattern as production, using both Compose files and `.env.staging`.

## 6. Routine deployment

```bash
# After checking out an approved release revision
cd frontend && npm ci && npm run build && cd ..
docker compose --env-file .env.production -f docker-compose.prod.yml build app web
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --no-deps app web queue scheduler
docker compose --env-file .env.production -f docker-compose.prod.yml exec app php artisan optimize
```

Run migrations only as a separate release job when the release includes schema changes. Never use `docker compose down -v` on production or staging.

## 7. Backup and restore

```bash
./docker/backup.sh ./backups
# or: DB_CONTAINER=<container> ./docker/backup.sh ./backups
```

Backups are `pg_dump -Fc | gzip` files. Copy them off-host, encrypt at rest, set a retention policy and test restoration on staging. Redis AOF is derived queue/cache state; PostgreSQL is the source of truth.

```bash
ls -lh backups/<backup-file>.sql.gz
./docker/restore.sh backups/<backup-file>.sql.gz
# type RESTORE exactly when prompted
```

Restore stops `web`, `app`, `queue` and `scheduler`, runs `pg_restore --clean --if-exists --no-owner --no-acl`, restarts services and reminds the operator to run `payments:reconcile`. It is destructive and must never be run against the wrong environment.

## 8. Rollback

1. Stop or drain traffic at the load balancer if available.
2. Restore the previous database backup only if the release changed schema or data.
3. Check out the previous approved revision, rebuild `app` and `web`, then redeploy without removing volumes.
4. Run `php artisan optimize` and `php artisan payments:reconcile`.
5. Verify `/up`, `/healthz`, `/api/v1/categories` and a representative authenticated API call.

Immutable image tags and a registry are not yet configured, so rollback currently depends on rebuilding a known-good revision. This is a release-management gap, not an automatic deployment path.

## 9. Health and operations

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml ps
docker compose --env-file .env.production -f docker-compose.prod.yml logs -f app web queue scheduler
docker compose --env-file .env.production -f docker-compose.prod.yml exec app php artisan queue:failed
docker compose --env-file .env.production -f docker-compose.prod.yml exec app php artisan schedule:list
```

- `/up` is Laravel's health route and returns 503 during maintenance mode.
- `/healthz` is the Nginx container probe and is not a substitute for application correctness.
- Scheduled jobs: activate auctions, close due auctions, publish outbox events and hourly payment reconciliation.
- The outbox publisher is currently log-only; it does not deliver to an external broker.
- Monitoring, alerting, SLOs, RPO/RTO and incident ownership remain open operational decisions.

## 10. CI verification

`.github/workflows/ci.yml` verifies backend, frontend, Flutter, dev/prod/staging Compose configs, production image builds and the secret scanner on pushes/PRs to `main`/`develop` and via `workflow_dispatch`. It uploads the Android APK only as an explicitly named **unsigned smoke artifact**; it is not a release or store artifact. There is no deploy job, no registry push, no secret use and no automatic promotion.

## 11. Go-live checklist

- [ ] `.env.production` filled, injected and not committed.
- [ ] DNS/TLS/renewal and trusted proxy CIDRs configured and verified.
- [ ] `/up`, `/healthz`, `/api/v1/categories` and an authenticated route verified through the TLS layer.
- [ ] Backup completed and restore drill performed on staging.
- [ ] `APP_DEBUG=false`, `APP_KEY` set, demo seeding impossible.
- [ ] `payments:reconcile` clean.
- [ ] Business approvals recorded for increment schedule, proxy, anti-snipe, fees and payout release.
- [ ] Payment provider sandbox and signed webhook tested with real credentials.
- [ ] Mail provider configured and notification preferences verified.
- [ ] Seller KYC decision, MFA decision and HttpOnly/CSRF decision resolved or risk-accepted.
- [ ] Accessibility, load and security review completed.
- [ ] Android/iOS release signing configured if mobile distribution is approved.
- [ ] Product owner and engineering lead sign-off recorded.
