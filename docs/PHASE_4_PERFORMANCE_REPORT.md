# Phase 4 Performance Report — AliAuction.ca

**Status:** CLIENT IMPROVEMENTS MEASURED / SERVER PERFORMANCE TARGETS NOT APPROVED.  
**Related:** [`PHASE_4_LOAD_TEST_REPORT.md`](PHASE_4_LOAD_TEST_REPORT.md), [`PHASE_4_TEST_REPORT.md`](PHASE_4_TEST_REPORT.md).

---

## 1. Web client performance work

| Change | Evidence | Effect / limitation |
|---|---|---|
| Manual vendor chunks in `vite.config.ts` | React, router, React Query and Axios chunks emitted during `npm run build`. | Entry bundle reduced from the Phase 4 audit baseline of 424.62 kB / gzip 134.64 kB to 40.79 kB / gzip 11.68 kB for the app entry. Vendor chunks are still downloaded as needed by the browser. |
| Abort signals in query functions | Query calls pass request abort signals. | Reduces stale/duplicate work on navigation. Not a server latency measurement. |
| Explicit listing image dimensions | Listing cards/home/search image elements provide dimensions. | Reduces layout shift; no Lighthouse run was performed. |
| Isolated countdown widgets | Web/mobile countdowns no longer tick the whole page/screen. | Reduces re-render scope; no CPU profiling was performed. |
| Error states and pagination | Failed catalogue/admin requests render explicit errors; pagination parameters were added. | Prevents silent stale data and unbounded page-1-only views. |

Build output observed in the web Stage 2 verification:

- `react-vendor` 210.54 kB / gzip 65.70 kB
- `router-vendor` 92.50 kB / gzip 30.54 kB
- `axios-vendor` 57.39 kB / gzip 21.30 kB
- `query-vendor` 36.69 kB / gzip 11.59 kB
- app entry 40.79 kB / gzip 11.68 kB
- route chunks for admin, seller, listing detail, auth and buyer pages

---

## 2. Mobile performance work

- Isolated auction countdown widget prevents full-screen one-second rebuilds.
- Thumbnails use `cacheWidth` where displayed.
- Seller listing thumbnails include semantics and bounded image decoding.
- Logout state resets safely.
- `flutter analyze` and `flutter test` pass; no device CPU/battery profiling was done.

---

## 3. Backend/database performance review

- Existing query/eager-loading patterns were preserved; no broad rewrite was attempted.
- PostgreSQL is authoritative for bid/financial correctness.
- No query-count proof, cache-hit measurement or representative API latency benchmark was collected.
- `PERF-04` therefore remains NOT TESTED.

---

## 4. Owner approvals still required

- API p95/p99 latency targets.
- Error-rate budget.
- Concurrent bidder and auction-close throughput expectations.
- Queue depth and scheduler heartbeat thresholds.
- Mobile device performance baseline.
- Accessibility/performance audit scope.

---

## 5. Conclusion

Measurable client bundle improvements were made and verified from build output. This is **not** a server performance pass. No production latency or throughput claim is made until an owner-approved load test is executed in an isolated environment.
