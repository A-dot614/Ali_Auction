# Phase 5 Monitoring Validation — AliAuction.ca

**Status:** LOCAL SIGNAL REVIEW PASS / ALERT DELIVERY BLOCKED.  
**Launch effect:** Monitoring is **NOT VALIDATED**. No alert destination is configured, no route is tested and no notification was delivered.

---

## 1. Observed configuration

| Command | Exit | Observed result |
|---|---:|---|
| `php artisan config:show logging.default` (backend, local env) | 0 | `stack` |
| `php artisan config:show logging.channels.stderr.formatter` (backend, local env) | 0 | `null` |
| `curl -sS -o /tmp/phase5-up-body -w 'local_up_status=%{http_code}\n' http://127.0.0.1:8000/up` | 0 | `local_up_status=200`; Laravel health page returned. |
| `php artisan test --compact tests/Feature/TrustedProxyConfigurationTest.php` | 0 | 3 tests / 7 assertions passed. |
| `python3 yaml.safe_load(...)` on `docker/monitoring/alerts.example.yml` | 0 | `YAML OK`. |
| `bash .github/scripts/scan-secrets.sh` | 0 | No obvious secrets found. |

The local development app uses the default `stack` log channel and has no JSON stderr formatter configured. The production and staging env templates declare `LOG_CHANNEL=stderr` and `LOG_STDERR_FORMATTER=Monolog\Formatter\JsonFormatter`; those values have not been loaded because no real `.env.production`/`.env.staging` exists. Therefore structured production logging is configured in templates but is **not verified as effective at runtime**.

The local `/up` response proves the development Laravel health route works. It does not prove the production Nginx `/healthz` + `/up` chain through TLS and a trusted proxy.

First attempt at the proxy test command was run from the workspace root and failed with `Could not open input file: artisan` (exit 1). It was immediately rerun from `backend/` with exit 0; only the corrected result is treated as evidence.

---

## 2. Alert template review

`docker/monitoring/alerts.example.yml` is valid YAML and explicitly states:

- `status: example_only`;
- `destination.configured: false`;
- every alert has `destination: NOT CONFIGURED`;
- thresholds require owner approval;
- signals are generic placeholders;
- payment reconciliation drift is a signal to investigate, not proof of discrepancy;
- backup alerts require an owner-provided job result feed.

Defined signals include application 5xx rate, API p95 latency, PostgreSQL/Redis availability, queue depth, failed jobs, scheduler heartbeat, payment reconciliation drift, webhook failures, email delivery failures, disk usage, memory usage, container health, backup completion and backup failure. These are definitions only. No collector, exporter, dashboard, pager, webhook, account or on-call schedule exists in the workspace.

---

## 3. Proxy and signal reliability

- `TrustedProxyList::parse()` rejects empty, wildcard and broad-range values and accepts explicit IPs/CIDRs.
- A spoofed `X-Forwarded-For` header does not change the apparent client IP when no trusted proxy is configured.
- The env templates leave `TRUSTED_PROXIES` empty. Until exact owner CIDRs are installed and verified, forwarded client IP, rate-limit keys and audit data may be wrong on an exposed deployment.
- CI prints this as an informational blocker; it does not configure or validate the destination.

---

## 4. Delivery validation not performed

| Check | Status | Blocker |
|---|---|---|
| Monitoring provider/destination selected | NOT DONE | D-39 / IN-39 not provided. |
| Secret-store reference for destination | NOT DONE | IN-39 not provided. |
| On-call owner and severity routing | NOT DONE | IN-39 not provided. |
| Numeric thresholds approved | NOT DONE | D-39, D-40 / IN-40 not provided. |
| Signal collection from app/DB/Redis/queue/scheduler | NOT DONE | No external environment. |
| One critical alert delivered end to end | NOT EXECUTED | No destination or credentials. |
| Alert content redaction review | NOT DONE | No provider or real payload path. |
| Production `/healthz` + `/up` through TLS/proxy | NOT EXECUTED | No domain/TLS/proxy CIDRs. |

No monitoring alert, page, SMS, chat message or ticket was created in Phase 5.

---

## 5. Required future validation procedure (not executed)

With owner approval, an operator must:

1. Select a destination and configure it via secret-store references only.
2. Register the on-call owner and severity routing.
3. Approve numeric thresholds and evaluation windows.
4. Wire generic signals to real metrics/logs in the isolated environment.
5. Trigger one controlled critical condition (for example, a synthetic failed health probe) and one warning condition.
6. Confirm delivery, routing, deduplication, resolution and audit trail.
7. Verify the alert payload contains no secret, token, signature, personal data or message body.
8. Verify production health endpoints through the actual TLS/proxy path.
9. Record the alert ID, timestamps, recipient group and resolution in the final validation evidence.

---

## 6. Verdict

**Monitoring validation verdict: BLOCKED for launch.** Local health and proxy-safety code pass, but no alert has ever been delivered to an approved destination. Internal beta, invited beta and production remain NO-GO on this gate until at least one critical alert is proven end to end.
