# Phase 4 Monitoring and Observability Readiness — AliAuction.ca

**Status:** CONFIGURATION AND ALERT DEFINITIONS PREPARED / NO TESTED DESTINATION.  
**Blocker:** OBS-01 / INFRA-13 remain open until an owner-selected monitoring service receives a verified test alert.

---

## 1. Implemented preparation

| Area | Evidence | Limitation |
|---|---|---|
| Structured logs | `.env.production.example` and `.env.staging.example` set `LOG_STDERR_FORMATTER=Monolog\Formatter\JsonFormatter`; `backend/config/logging.php` already reads the variable. | No production log stream was configured or inspected. |
| Request correlation | `X-Request-ID` is propagated and included in API meta/errors. | Operators must preserve the header at the TLS proxy/load balancer. |
| Alert definitions | `docker/monitoring/alerts.example.yml` contains 15 vendor-neutral alert definitions. | Example only; every destination is marked `NOT CONFIGURED`. |
| CI notices | `.github/workflows/ci.yml` prints informational summaries for trusted-proxy and monitoring blockers. | Not an alerting channel. |
| Health endpoints | Nginx serves `/healthz`; `/up` reaches Laravel/PHP-FPM. Prod web healthcheck verifies both. | Liveness/readiness through the external TLS layer is still required. |
| Safe log content | Audit/outbox/notification logging redacts sensitive values and signed URLs. | Provider log handling is outside this repository. |

---

## 2. Alert catalogue

The example file defines alerts for:

- application 5xx rate;
- API p95 latency;
- PostgreSQL unavailable;
- Redis unavailable;
- queue backlog;
- failed jobs;
- scheduler heartbeat missing;
- payment reconciliation drift;
- payment webhook failures;
- email delivery failures;
- disk usage;
- memory usage;
- container health;
- missing backup completion;
- backup job failure.

Thresholds are examples only. No latency, error-rate, queue-depth or backup-interval target has been owner-approved.

---

## 3. Required before beta or production

1. Select monitoring/error-reporting/uptime destination.
2. Configure credentials outside the repository.
3. Map generic signals to real metrics/logs.
4. Approve thresholds and escalation owners.
5. Test delivery of at least one critical alert end to end.
6. Verify JSON logs arrive in the destination without secrets.
7. Confirm on-call/owner contact details.
8. Verify backup success/failure feed and scheduler heartbeat.
9. Verify trusted proxy CIDRs so client IP-derived signals are correct.
10. Record evidence in the release readiness matrix.

---

## 4. Conclusion

Monitoring is **prepared but not operational**. No claim of incident detection or alert delivery is made. This is a launch blocker for internal beta and production.
