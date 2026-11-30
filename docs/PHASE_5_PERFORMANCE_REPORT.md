# Phase 5 Performance Report — AliAuction.ca

**Status:** LOCAL BUILD METRICS RECORDED / PERFORMANCE TARGETS NOT APPROVED.  
**Launch effect:** Performance is **NOT PASSED** for invited beta or production because no owner-approved thresholds or representative benchmark exist.

---

## 1. Local build and bundle evidence

Measured in `frontend/` after the Phase 5 dev-dependency correction:

| Command | Exit | Observed result |
|---|---:|---|
| `npm run build` | 0 | Typecheck + Vite build succeeded; build completed in 1.37s on this machine. |
| Python `gzip`/filesize summary over `dist/assets` | 0 | 44 assets (43 JS, 1 CSS); 613,857 raw bytes; 198,908 gzip bytes. |
| `npm run test -- --run` | 0 | 57 tests passed. |
| `php artisan test --compact` (backend) | 0 | 163 tests / 664 assertions passed. |

Largest JS chunks (raw):

| Chunk | Raw bytes |
|---|---:|
| `react-vendor-CIqNc8z1.js` | 210,544 |
| `router-vendor-DazQNLmZ.js` | 92,508 |
| `axios-vendor-DZANTest.js` | 57,399 |
| `index-4xq_7fMF.js` | 40,796 |
| `query-vendor-DIF3KsiJ.js` | 36,697 |

The app entry chunk is small and vendor code is split. These are local build artifacts, not field performance.

---

## 2. Implemented performance patterns

- Vite route/vendor chunk splitting.
- Lazy image loading and async decode in listing cards and gallery thumbnails.
- Query cancellation signals in API endpoint methods and admin pagination tests.
- Memoized auth context values and callbacks.
- Isolated countdown widgets to limit rerender scope.
- Bounded queue worker and resource limits in production Compose.
- PostgreSQL/Redis healthchecks and JSON log rotation.
- REST polling at 5–10s rather than a real-time transport, per approved MVP fallback.

---

## 3. Measurements not performed

| Measurement | Status | Reason |
|---|---|---|
| Lighthouse performance score | NOT EXECUTED | No approved target environment or score target. |
| API p95/p99 latency under representative data | NOT EXECUTED | No synthetic dataset or targets (D-40 / IN-41). |
| Database query plan / N+1 profiling at scale | NOT EXECUTED | No representative volume or approved budget. |
| Time to first byte through production proxy/TLS | NOT EXECUTED | No domain/hosting. |
| Mobile startup/jank on physical devices | NOT EXECUTED | No approved device matrix or signed build. |
| Long-task / INP measurement | NOT EXECUTED | No browser instrumentation or target. |
| CDN/cache behavior | NOT EXECUTED | No CDN decision. |
| Frontend bundle budget pass/fail | NOT DONE | No approved ceiling. |

The local 1.37s build time and bundle sizes are baselines only. They must not be reported as a performance pass.

---

## 4. Required future validation (not executed)

With IN-41 provided, an authorized operator must:

1. Deploy or run the approved build in an isolated representative environment.
2. Load a synthetic dataset approved under IN-42/IN-47.
3. Measure web Core Web Vitals on defined devices/connections.
4. Measure API p50/p95/p99 for the highest-traffic endpoints.
5. Profile slow SQL and N+1 behavior against PostgreSQL.
6. Verify queue depth and scheduler heartbeat under sustained load.
7. Compare results with owner-approved targets.
8. Record command/tool versions, dataset size, environment and raw results without exposing data.
9. Record any risk acceptance explicitly.

---

## 5. Verdict

**Performance verdict: PARTIAL / BLOCKED.** Local implementation and build evidence pass, but there are no approved numeric targets and no representative benchmark. Performance cannot be marked PASS for any launch level.
