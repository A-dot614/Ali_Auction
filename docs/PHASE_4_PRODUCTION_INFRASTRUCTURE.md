# Phase 4 Production Infrastructure Readiness — AliAuction.ca

**Status:** COMPOSE AND CI HARDENING IMPLEMENTED / DEPLOYMENT BLOCKED on owner configuration.  
**Supersedes:** stale operational commands in `docs/PRODUCTION_DEPLOYMENT.md`; that file should be read as historical unless this Phase 4 document says otherwise.

---

## 1. Topology

| Service | Role | Exposure |
|---|---|---|
| `web` | Nginx serving built React SPA, Laravel front controller and `/storage` | `${WEB_PORT:-80}`; TLS must terminate upstream |
| `app` | PHP-FPM 8.5, no `artisan serve` | FastCGI only |
| `queue` | Laravel queue worker with bounded jobs/memory | internal |
| `scheduler` | Laravel scheduler worker | internal |
| `db` | PostgreSQL 16 | internal only; stable `aliauction-prod-db` name |
| `redis` | Redis 7 with AOF and password | internal only |

Staging is an isolated Compose override with separate container names, volumes, network and host port. It is not an externally deployed environment.

---

## 2. Hardening implemented

- Dev PostgreSQL and Redis host ports bind to `127.0.0.1`; the weak default DB password is labelled dev-only.
- Production services use `init`, `no-new-privileges`, JSON-file log rotation and CPU/memory limits.
- `cap_drop: ALL` is applied to app/web/queue/scheduler; web retains `NET_BIND_SERVICE` for in-container port 80. PostgreSQL and Redis retain native entrypoint capabilities.
- Web healthcheck verifies both `/healthz` and Laravel `/up`.
- Queue worker uses `--max-jobs=1000 --memory-limit=256M`.
- `.env.production.example` and `.env.staging.example` use `*.example.test`/localhost placeholders only and require owner-supplied domain, origins and mail sender.
- Structured JSON stderr logging is configured through `LOG_STDERR_FORMATTER`.
- Backup env variables, MFA flags, session/key-rotation settings and proxy-trust placeholders were added.
- CI creates `backend/.env` from the example before dev Compose validation, checks shell syntax, validates dev/prod/staging Compose, keeps production npm audit blocking and reports full npm audit non-blocking.
- Dependabot config was added for Composer, npm and GitHub Actions.
- No deployment, container restart, volume reset, DNS change, certificate mount or secret was added.

---

## 3. Trusted proxies

`TRUSTED_PROXIES` is present in templates and passed into containers, empty by default. Laravel 13 wiring is implemented using `Middleware::trustProxies()` with IP/CIDR parsing. Wildcard, `/0` and invalid entries are ignored; standard forwarded headers are preserved. Spoof-protection and empty-default behavior are covered by backend tests recorded in [`PHASE_4_TEST_REPORT.md`](PHASE_4_TEST_REPORT.md).

Before release, the owner must supply exact load-balancer IPv4/IPv6 CIDRs and the operator must verify the effective values. Until then, forwarded client IP, secure-request detection, rate limiting and audit IP may be wrong behind a proxy.

---

## 4. Known limitations

| Item | Status | Action |
|---|---|---|
| TLS | BLOCKED | Terminate at approved upstream proxy; no certs/domain bundled. |
| Redis password on command line | PARTIAL / documented | Prefer ACL/config-file mechanism before broader exposure. |
| App/queue healthchecks | Liveness only | `/up` through web and DB/Redis probes give stronger readiness. |
| Monitoring destination | BLOCKED | Configure and test; see `PHASE_4_MONITORING.md`. |
| RPO/RTO and off-host backup | BLOCKED | Owner approval required; see `PHASE_4_BACKUP_RECOVERY.md`. |
| Orphan `aliauction-postgres` container | PRESERVED | Belongs to another project; scripts must not target it. |
| External object storage | OPEN | Local disk remains default; no invented storage bucket. |

---

## 5. Validation boundary

Compose configs and shell/YAML syntax were validated with dummy environment values; no real credentials were used. Full commands, exit codes and observed output are in `PHASE_4_TEST_REPORT.md`.

---

## 6. Conclusion

Infrastructure definitions are safer and validation-ready, but production deployment remains unauthorized and blocked on domain/TLS/proxy/monitoring/backup decisions. No external environment was deployed.
