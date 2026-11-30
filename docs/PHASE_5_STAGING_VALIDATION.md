# Phase 5 Staging Validation — AliAuction.ca

**Status:** CONFIGURATION VALIDATION PASS / ENVIRONMENT DEPLOYMENT NOT PERFORMED.  
**Launch effect:** Staging is **NOT PROVEN** as an external validation environment. No staging host, DNS, TLS, credentials or synthetic cohort exists.

The only staging implementation in the workspace is a local Compose override layered on the production topology. It is suitable for future isolated validation, not evidence of an operating staging environment.

---

## 1. Configuration evidence

Run from the workspace root with throwaway dummy values:

| Command | Exit | Observed result |
|---|---:|---|
| `APP_KEY=... APP_URL=http://localhost:8080 DB_PASSWORD=dummy-dev-only-value REDIS_PASSWORD=dummy-dev-only-value CORS_ALLOWED_ORIGINS=http://localhost:8080 docker compose --env-file /dev/null -f docker-compose.prod.yml -f docker-compose.staging.yml config -q` | 0 | Staging Compose valid. |
| Same environment with `config --format json` and Python extraction | 0 | Isolation values listed below. |
| `python3 yaml.safe_load(...)` on Compose-related YAML and alert template | 0 | `YAML OK`. |

Extracted effective values:

| Setting | Value |
|---|---|
| Containers | `aliauction-staging-app`, `aliauction-staging-db`, `aliauction-staging-queue`, `aliauction-staging-redis`, `aliauction-staging-scheduler`, `aliauction-staging-web` |
| Volumes | `aliauction-staging-app-storage`, `aliauction-staging-db-data`, `aliauction-staging-redis-data` |
| Network | `aliauction-staging` |
| Web port | `8080:80` |
| `APP_ENV` | `staging` |
| `SESSION_SECURE_COOKIE` | `false` (documented staging HTTP override) |
| `PAYMENT_GATEWAY` | `unconfigured` |

No container named `aliauction-staging-*` was started in Phase 5. The running development stack and the unrelated `aliauction-postgres` container were not modified.

---

## 2. Isolation review

The staging override preserves production hardening while replacing names/ports:

- separate container names for all six services;
- separate named volumes for database, Redis and app storage;
- separate network;
- separate host port (`8080` by default);
- `APP_DEBUG=false`, stderr JSON logging and reduced staging log level;
- inherited healthchecks, log rotation, resource limits, capability drops and `/healthz` + `/up` web checks;
- no volume removal directive and no `down -v` usage;
- restore script recognizes `aliauction-staging-db` and selects the staged Compose files plus `.env.staging`.

This is a topology check, not proof that an external host is hardened or reachable.

---

## 3. Environment template review

`.env.staging.example` contains placeholders only and explicitly requires:

- generated staging `APP_KEY`, not the production key;
- owner-supplied app/staging origin and CORS/Sanctum values;
- exact proxy CIDRs before any exposed deployment;
- mail provider values if delivery testing is approved;
- payment gateway credentials if sandbox testing is approved;
- `TRUSTED_PROXIES` left empty until owner values arrive;
- no production credentials or volumes;
- no off-host backup target or encryption key.

No `.env.staging` file with real values was created.

---

## 4. Validation not performed

| Staging check | Status | Blocker |
|---|---|---|
| Start isolated staging stack | NOT EXECUTED | No authorized external host; requirement to avoid unintended local port/container conflicts. |
| Run migrations on staging database | NOT EXECUTED | Staging stack not started; synthetic dataset not approved. |
| Seed isolated synthetic users/auctions/orders | NOT EXECUTED | IN-47 production-data prohibition and synthetic dataset not provided. |
| Verify `/healthz` and `/up` through TLS/proxy | NOT EXECUTED | No domain, TLS or proxy CIDRs (IN-31/IN-32). |
| Verify effective `TRUSTED_PROXIES` | NOT EXECUTED | IN-32 not provided. |
| Queue/scheduler heartbeat check | NOT EXECUTED | Staging stack not started; monitoring destination absent. |
| Sandbox payment/webhook test | NOT EXECUTED | See `PHASE_5_PAYMENT_VALIDATION.md`. |
| Controlled email delivery test | NOT EXECUTED | See `PHASE_5_EMAIL_VALIDATION.md`. |
| Backup and restore drill | NOT EXECUTED | See `PHASE_5_RESTORE_DRILL_REPORT.md`. |
| Monitoring alert delivery | NOT EXECUTED | See `PHASE_5_MONITORING_VALIDATION.md`. |

---

## 5. Required future staging acceptance procedure (not executed)

With explicit owner approval and a clean isolated target, an operator must:

1. Confirm no production data, credentials, volumes or container names will be reused.
2. Create `.env.staging` from the example with synthetic values and secret-store references.
3. Validate Compose config again with the real env file, without printing secret values.
4. Start only the isolated staging stack.
5. Run migrations and seed a synthetic dataset; record counts, not personal data.
6. Exercise registration, bidding, auction close, checkout failure path, webhook simulation, notification queue, admin reads and health endpoints.
7. Run `php artisan payments:reconcile` and confirm no inconsistencies.
8. Run the backup script against the staging DB container and verify checksum/integrity.
9. Execute the approved restore drill procedure.
10. Stop or retain staging only according to the owner's documented approval; never run `docker compose down -v`.
11. Record evidence, deviations and sign-off in an updated staging report.

---

## 6. Verdict

**Staging validation verdict: BLOCKED for launch.** The Compose topology and isolation design pass local validation, but no operating staging environment has been proven. Do not treat local Compose config success as staging acceptance.
