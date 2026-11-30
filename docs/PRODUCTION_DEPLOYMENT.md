# Production Deployment — AliAuction.ca

**Status:** OPERATOR PROCEDURE ONLY / PRODUCTION NO-GO. Neither Phase 4, Phase 5 nor Phase 6 deployed anything. See [`PHASE_4_PRODUCTION_INFRASTRUCTURE.md`](PHASE_4_PRODUCTION_INFRASTRUCTURE.md), [`PHASE_4_BACKUP_RECOVERY.md`](PHASE_4_BACKUP_RECOVERY.md), [`PHASE_6_EXTERNAL_PROVIDER_SETUP.md`](PHASE_6_EXTERNAL_PROVIDER_SETUP.md), [`PHASE_6_STAGING_RUNBOOK.md`](PHASE_6_STAGING_RUNBOOK.md), [`PHASE_6_RESTORE_RUNBOOK.md`](PHASE_6_RESTORE_RUNBOOK.md) and the current gates in [`PHASE_6_RELEASE_READINESS.md`](PHASE_6_RELEASE_READINESS.md).

This document describes the Docker-based production topology. All commands are manual and require an operator. No automatic deployment, registry push, DNS change or secret use is configured.

---

## 1. Architecture

| Service | Image / build | Role | Network exposure |
|---|---|---|---|
| `db` | `postgres:16-alpine` | Source of truth for auctions, bids, orders and finance | Internal only |
| `redis` | `redis:7-alpine` with AOF + password | Queue, cache, sessions | Internal only |
| `app` | `docker/Dockerfile.prod` | PHP-FPM, **no** `artisan serve` | FastCGI only |
| `web` | `docker/nginx/Dockerfile` | Nginx serving built React SPA + Laravel front controller + `/storage` | `${WEB_PORT:-80}` |
| `queue` | same PHP image | `php artisan queue:work` with bounded jobs/memory | Internal |
| `scheduler` | same PHP image | Laravel scheduler | Internal |

Nginx listens on HTTP. TLS must terminate at an owner-supplied reverse proxy/load balancer in front of `web`. No production domain or certificate is bundled.

---

## 2. Prerequisites

- Docker Engine 24+ and Compose v2.
- Verified backup and owner-approved RPO/RTO/off-host target.
- Owner-supplied DNS, TLS termination and exact proxy CIDRs.
- Filled `.env.production` copied from `.env.production.example`; never committed.
- `APP_DEBUG=false`; production entrypoint rejects missing `APP_KEY` and debug mode.
- Owner approval before enabling proxy bidding, anti-sniping, fees, Stripe live mode or payout release.
- Monitoring destination configured and one test alert delivered.
- All applicable Phase 6 decisions, inputs and acknowledgments recorded with owner/reference, date and evidence.
- Restore drill completed through the procedure in `PHASE_6_RESTORE_RUNBOOK.md`; no Phase 6 drill was executed.

---

## 3. Required environment values

From `.env.production.example`:

- `APP_KEY`, `APP_URL`, `DB_PASSWORD`, `REDIS_PASSWORD`, `CORS_ALLOWED_ORIGINS` are mandatory for Compose validation.
- Replace every `*.example.test` placeholder with an owner-supplied value before release.
- Keep all secret values out of this repository.
- `TRUSTED_PROXIES` remains empty until exact CIDRs are supplied; wildcard trust is not supported.
- `MFA_ENABLED=false` and `MFA_ENFORCED_ROLES=` remain off unless explicitly approved.
- `PAYMENT_GATEWAY=unconfigured` remains until an approved sandbox/live provider is configured.
- Bundled PostgreSQL uses `DB_SSLMODE=disable`; externally managed databases must override to `require` with provider certificates.

---

## 4. First deployment

```bash
cd /home/bilal/development/ALI_Auction

cp .env.production.example .env.production
$EDITOR .env.production                      # fill every owner-supplied value

cd frontend
npm ci
npm run build
cd ..

docker compose --env-file .env.production -f docker-compose.prod.yml build

# Release job: migrations and caches are explicit, not runtime entrypoint actions.
docker compose --env-file .env.production -f docker-compose.prod.yml run --rm \
  -e RUN_MIGRATIONS=false app php artisan migrate --force --no-interaction
docker compose --env-file .env.production -f docker-compose.prod.yml run --rm \
  app php artisan optimize

docker compose --env-file .env.production -f docker-compose.prod.yml up -d
```

Never seed production. Demo accounts require an explicit isolated-system exception.

---

## 5. Routine deployment

Use the approved release identity from `PHASE_5_GIT_RELEASE_READINESS.md` once owner authorization exists. There is still no `git pull` instruction because the workspace is not a Git repository and Git operations remain unauthorized.

```bash
cd frontend && npm ci && npm run build && cd ..
docker compose --env-file .env.production -f docker-compose.prod.yml build app web
docker compose --env-file .env.production -f docker-compose.prod.yml up -d --no-deps app web queue scheduler
docker compose --env-file .env.production -f docker-compose.prod.yml exec app php artisan optimize
```

Run migrations only in an explicit release job. Verify health through the TLS layer and run `payments:reconcile`.

---

## 6. Backup and restore

Use `docker/backup.sh` and `docker/restore.sh` as documented in [`PHASE_4_BACKUP_RECOVERY.md`](PHASE_4_BACKUP_RECOVERY.md). Verify the checksum and artifact before any restore. A staging restore drill is required before production reliance.

---

## 7. Rollback

1. Stop/drain traffic at the owner-controlled proxy if available.
2. Redeploy the previous approved artifact.
3. Restore the database only if the release changed schema/data and rollback requires it.
4. Run `php artisan optimize` and `php artisan payments:reconcile`.
5. Verify health, logs and alerts.
6. Never use `docker compose down -v` as rollback.
7. Never target the unrelated `aliauction-postgres` container.

---

## 8. Operations

```bash
docker compose --env-file .env.production -f docker-compose.prod.yml ps
docker compose --env-file .env.production -f docker-compose.prod.yml logs -f app web queue scheduler
docker compose --env-file .env.production -f docker-compose.prod.yml exec app php artisan queue:failed
docker compose --env-file .env.production -f docker-compose.prod.yml exec app php artisan schedule:list
docker compose --env-file .env.production -f docker-compose.prod.yml exec app php artisan payments:reconcile
```

Scheduled jobs activate/close auctions, publish outbox events and reconcile payments. Alert destinations are not configured by this repository.

---

## 9. Go-live checklist

- [ ] `.env.production` filled, not committed, and no `example.test` placeholder remains.
- [ ] HTTPS, HSTS and proxy CIDRs verified.
- [ ] PostgreSQL/Redis not published to the public internet.
- [ ] Backup checksum verified and staging restore drill passed.
- [ ] Monitoring destination and test alert verified.
- [ ] `APP_DEBUG=false`, `APP_KEY` set, demo seeding impossible.
- [ ] `payments:reconcile` clean.
- [ ] Legal/privacy, payment, KYC and business approvals recorded.
- [ ] Restore drill and load/accessibility gates closed or risk-accepted in writing.
- [ ] Release identity, changelog and rollback artifact approved.
- [ ] Owner authorization recorded for deployment.
- [ ] Phase 6 decision pack, input tracker, action plan and 15-area release matrix all closed for the selected launch level.
- [ ] No substitute decision IDs, invented owners, unacknowledged boundaries or downgraded inputs.

**No deployment was performed during Phase 4, Phase 5 or Phase 6. Current production decision: NO-GO.**
