# Phase 3 Audit — AliAuction.ca

**Date:** 2026-11-22  
**Scope:** Full repository audit before Phase 3 implementation: backend, React web client, Flutter client, Docker/CI/deployment, documentation, tests, SEO and release readiness.  
**Method:** Read-only inspection of source, routes, migrations, services, jobs, UI components, API clients, infrastructure files and all planning/Phase 1/Phase 2 documentation. Four independent exploration passes covered backend, React, Flutter and infrastructure/SEO; their findings were reconciled against the source and existing documents. No files outside this audit were changed, no data was deleted, no Docker volume was reset, and no credentials or external services were used.

## Status definitions

| Status | Meaning |
| --- | --- |
| **Complete** | Implemented, wired to real data, tested or directly verified, with no known functional gap in scope. |
| **Partially complete** | Backend or UI exists, but a required part of the workflow, client, state, or test coverage is missing. |
| **Missing** | No implementation found in source. Not merely undocumented. |
| **Broken** | Code exists but has a concrete defect that prevents or corrupts a normal workflow. |
| **Requires external credentials** | Contract/interface exists; real provider, DNS, mail, signing or hosting configuration is unavailable. No simulated success is acceptable. |
| **Requires business approval** | Implemented or structured but deliberately gated because a business rule, policy, rate, or account model is unapproved. |

---

## 1. Executive summary

The existing application is a substantial working MVP plus a completed Phase 2 production-readiness pass. It must be extended, not rebuilt. The approved stack remains Laravel 13, React + TypeScript, REST `/api/v1`, PostgreSQL 16, Redis queues, Docker/Compose, GitHub Actions and Flutter. Bigint IDs, the existing JSON envelope and the current manual bid input semantics are retained.

**Launch readiness verdict: NOT READY.** The auction core, authorization skeleton, financial ledger, webhook trust boundary and production container topology are strong, but several P0/P1 journeys are incomplete on the web and mobile clients, shipping writes and notification preferences are absent, admin operations are only partially exposed, SEO is minimal, and deployment has concrete configuration defects plus unresolved staging, TLS, monitoring, signing and approval gates.

### Verified baseline (from existing documents and source)

- Backend: `php artisan route:list --path=api/v1 --except-vendor --json` reports **49 endpoints**; 23 migrations, 30 models, 13 services, 6 jobs, 30 factories, 12 test classes / 66 test methods, Laravel 13, Sanctum, policies, Form Requests, API Resources and scheduler. The older "51 routes" claim in `IMPLEMENTATION_AUDIT.md` does not match current code.
- Last verified test baseline: **66 backend tests / 204 assertions**, **11 frontend tests**, **4 Flutter tests**; Pint, TypeScript, Oxlint, Flutter analyze, production builds and Compose config checks were clean.
- PostgreSQL is authoritative for bidding, orders and finance. Redis is used for queues/cache/rate limiting and is never the source of truth.
- Default payment gateway is unconfigured: checkout returns `PAYMENT_PROVIDER_NOT_CONFIGURED` (503). Orders become paid only through a signed provider webhook. No fake success is implemented.
- Proxy bidding and anti-sniping are implemented, tested and feature-gated **off**. Buyer premium/commission rates remain 0; seller payouts remain `pending_approval`.
- Demo accounts are no longer default-seeded and are blocked in production unless explicitly allowed on an isolated system.
- The workspace is **not a Git repository**; no commits, tags or pushes can be created without initialization and explicit authorization.

---

## 2. Feature classification matrix

### 2.1 Identity, accounts and roles

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Registration, login, logout | **Complete** | Backend `AuthController`, React `AuthPages`, Flutter `login_screen`/`register_screen` use real API calls. Token is stored by React `localStorage` and Flutter secure storage. |
| Email verification backend | **Complete** | Signed verification route, `hash_equals`, expiry and resend endpoint exist; verification URL removed from debug output. |
| Email verification UI | **Missing** | No React or Flutter verification/resend screen, despite backend routes. |
| Password reset backend | **Complete** | `POST /auth/forgot-password` and `/auth/reset-password` implemented and throttled. |
| Password reset UI | **Missing** | No React or Flutter forgot/reset form. |
| Profile view/update backend | **Complete** | `GET /me`, `PATCH /me` exist. |
| Profile UI | **Partially complete** | React `AccountPage` and Flutter `ProfileScreen` are display-only. No edit form, address book, verification resend or preferences. |
| Account status separate from verification | **Complete** | `EnsureActiveAccount` blocks only `closed`/`suspended`; `pending_verification` users may load `/me` and verify. |
| Role model and object-level policies | **Partially complete** | Roles, permissions tables, gates/policies and role middleware exist; fine-grained permission codes are not yet enforced on all admin routes. |
| MFA for staff/seller accounts | **Requires business approval** | Missing in code; provider and rollout scope must be approved (`SECURITY_AUDIT.md` §7). |
| Seller KYC/verification submission and review | **Requires business approval** | No verification document workflow or review gate; provider, documents and appeal policy are unresolved. |
| Audit logging | **Partially complete** | Core sensitive actions are logged with redaction; role changes, verification decisions, fee changes and sensitive-document access are not fully covered. |
| Bearer-token session security | **Partially complete** | Expiring Sanctum tokens and active-account checks exist; XSS-resistant HttpOnly-cookie/CSRF migration is deferred and requires an approval window. |
| Flutter secure token storage | **Complete** | `flutter_secure_storage` with Android Keystore/iOS Keychain; physical-device verification and dependency approval remain open operational items. |

### 2.2 Listings, catalogue and search

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Categories API and web category chips | **Complete** | `GET /categories`; React `HomePage` renders API-driven chips. Flutter does not consume categories. |
| Listing create with images | **Partially complete** | Backend multipart upload and React `NewListingPage` exist; mobile has no create flow; seller profile prerequisite has no UI. |
| Listing validation | **Complete** | Form Requests validate required fields, timing, MIME types, 8 images × 5 MB and money in minor units. |
| Draft save and edit | **Partially complete** | `PATCH /listings/{listing}` exists, but no draft state, edit form, image reorder/delete or preview UI. React create always submits for review. |
| Submit for review / publish | **Partially complete** | Backend endpoint and admin moderation exist; React defines `submitForReview` but never calls it; no seller action or status workflow UI. |
| Listing moderation | **Partially complete** | Backend and React admin approve/reject exist, but reason is hardcoded and there is no confirmation dialog, filters or pagination UI. |
| Public listing detail | **Partially complete** | React renders images, description, condition, location, shipping, seller, bid state and history. Thumbnails are not clickable; no gallery lightbox, seller ratings or ETA. Flutter detail is reduced to primary image, description, end date and bidding. |
| Public seller profile | **Partially complete** | Backend and React render store name/operator/location. No seller auctions, ratings, reviews, contact or report action. |
| Search, sort, pagination | **Partially complete** | Backend supports `q`, `category`, `sort`, `page` and clamped `per_page`; React supports text search, four sorts and prev/next. No category control on the search page, no faceted filters, no autocomplete. Flutter search is client-side title matching over the first 48 results only. |
| Recently viewed | **Missing** | No storage, API, web or mobile implementation. |
| Featured placement and listing limits | **Requires business approval** | Subscription schema/plans exist; no entitlement enforcement, featured purchase or billing. Prices and policy are unapproved. |
| Image recognition/auto-categorisation | **Requires business approval** | Advanced roadmap item; no implementation. AI must remain advisory with human review. |

### 2.3 Auctions and bidding

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Timed English ascending auctions | **Complete** | One auction per listing, UTC server time, scheduled/active/extended/closed states. Other formats are out of scope. |
| Manual bid placement | **Complete** | Row-locked transaction, server-side eligibility and validation, bidder/seller checks, accepted bid history, React and Flutter forms. Submitted amount is the exact next bid amount. |
| Bid idempotency | **Complete** | Required `idempotency_key`, owner-scoped uniqueness and conflict handling across web and mobile clients. |
| Concurrent bidding correctness | **Complete** | PostgreSQL `lockForUpdate`; Redis never authoritative. Tests cover contention semantics. |
| Winner determination and close | **Complete** | Scheduler-owned idempotent `CloseAuction`; at most one order; below-reserve close creates no order. |
| Reserve price handling | **Requires business approval** | Column and close behaviour implemented; visibility and policy remain open in `OPEN_ISSUES.md`. |
| Bid increment schedule | **Requires business approval** | Single `AUCTION_BID_INCREMENT_MINOR=100` placeholder, explicitly **NOT FOR PRODUCTION**. Price-band/category schedule not approved. |
| Proxy bidding | **Requires business approval** | Implemented and tested with confidential maximums, deterministic tie-break and API/UI/mobile support; `PROXY_BIDDING_ENABLED=false`. |
| Anti-sniping | **Requires business approval** | Implemented and tested with extension events/notifications; `ANTI_SNIPING_ENABLED=false`; numeric policy not approved. |
| Auction events and outbox | **Partially complete** | Bid/extension/close events and outbox rows are written, but `PublishOutboxEvents` only logs the payload and marks it published; no broker/HTTP transport is wired. |
| Watchlist add/remove | **Partially complete** | Backend `POST/DELETE /auctions/{auction}/watchlist` exists; no list endpoint, web button/page or mobile UI. |
| Auction countdown | **Complete** | Server time exposed; React `AuctionCountdown` uses offset. Flutter parses but does not render a live countdown. |
| REST polling fallback | **Complete** | React list/detail polling and Flutter refresh are implemented; agreed fallback instead of WebSockets. |
| Live streaming / real-time transport | **Missing** | No Reverb/WebSocket implementation. Deferred by approved MVP fallback; requires approval before launch change. |
| Seller cancellation after first bid / non-payment policy | **Requires business approval** | No implementation; open business decisions. |
| Proxy maximum disclosure | **Complete** | Resources expose only accepted bids; no proxy maximums in public API. |

### 2.4 Buyer workflows

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Buyer dashboard | **Missing** | No `/buyer/dashboard` route or summary endpoint; no won/lost classification. |
| My bids | **Partially complete** | Real backend/React/Flutter screens; no pagination/filter in web; Flutter list items are not tappable; no won/lost state. |
| Watchlist page | **Missing** | No web/mobile screen and no list API. Add/remove backend routes exist. |
| Won auctions | **Missing** | No dedicated view; orders can be reached only through `/buyer/orders`. |
| Checkout | **Partially complete** | Real intent creation with idempotency and provider redirect in React; backend blocked until gateway is configured; Flutter shows the URL as selectable text and cannot launch it. |
| Payment result screen | **Missing** | No explicit success/failure result page; payment truth remains webhook-driven. |
| Order list/detail | **Partially complete** | Backend and web detail include statuses, line items and fee snapshots; no seller info, shipment timeline or dispute action. |
| Shipment tracking | **Missing** | Backend read route exists but no write API and no web/mobile tracking UI. |
| Dispute centre | **Partially complete** | Backend create/show/admin resolution exist; buyer UI cannot file a dispute and cannot view a case detail. |
| Notifications UI | **Missing** | No bell, list, unread badge, mark-read action or preferences on web/mobile. |
| Profile and addresses | **Partially complete** | Display-only profile; no address workflow. |
| Recent/continued browsing | **Missing** | No recently viewed or saved-search feature. |

### 2.5 Orders, payments and finance

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Order creation at auction close | **Complete** | Deterministic, idempotent, seller/buyer/order lines and fee snapshots. |
| Fee display before payment | **Partially complete** | Server-provided fee snapshots render in React; rates are 0 and allocation is unapproved. |
| Hosted checkout intent | **Requires external credentials** | `UnconfiguredPaymentGateway` throws 503 by design. Stripe gateway exists but needs keys and provider decisions. |
| Signed webhook verification | **Complete** | Provider allowlist, Stripe `t=,v1=` and legacy formats, tolerance, body cap, HMAC with `hash_equals`. |
| Webhook idempotency and amount checks | **Complete** | Event ID uniqueness, provider-scoped payment lookup, captured amount/currency checks when supplied. |
| Payment status from webhook only | **Complete** | Browser redirects never mark an order paid. |
| Refunds | **Partially complete** | Idempotent backend API and tests; no web admin refund UI; live refunds need provider credentials. |
| Chargeback/failure event handling | **Requires external credentials** | No provider-specific chargeback workflow or sandbox events. |
| Append-only financial ledger | **Complete** | Eloquent guard plus PostgreSQL trigger; reconciliation command passes locally. |
| Commission and buyer premium | **Requires business approval** | Integer basis-point infrastructure exists; rates and payer/base are unapproved and disabled. |
| Seller payouts | **Requires business approval** | Rows are `pending_approval`; `PAYOUT_RELEASE_APPROVED=false`; KYC and provider model unresolved. |
| Stripe Connect onboarding | **Requires external credentials** | API structure exists; no real keys, Connect account model or onboarding URLs. |
| PayPal Business | **Requires business approval** | Named in the source plan but not selected or implemented. Marketplace split model unresolved. |
| High-value escrow | **Requires business approval** | Not implemented; legal/provider approval required. |

### 2.6 Shipping and fulfilment

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Seller shipping/pickup configuration | **Partially complete** | Listing form and backend fields for shipping cost, `shipping_available`, `pickup_available`; no estimates by postal code or service level. |
| Shipment model and read API | **Partially complete** | `shipments` table, `ShipmentResource` and paginated `GET /orders/{order}/shipments` exist; no client consumes it. |
| Seller shipment create/update API | **Missing** | No route or service to create a shipment, set carrier/tracking, mark shipped/delivered, or upload a label. `UpdateShipment` job exists but is never dispatched. |
| Manual tracking workflow | **Missing** | Manual carrier entry was approved as the MVP fallback, but only the schema/read endpoint exists. |
| Buyer tracking timeline | **Missing** | Status badge only; no carrier, tracking number, milestones or delivery date. |
| Pickup window/confirmation | **Missing** | No workflow. |
| Canada Post / Purolator / UPS rates, labels, webhooks | **Requires external credentials** | No carrier adapters, contracts or credentials. No fabricated rates or tracking events are permitted. |
| Shipping label screen | **Missing** | No UI; depends on carrier decision or manual label upload. |

### 2.7 Seller tools

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Seller profile API | **Complete** | `GET/POST/PATCH /seller/profile` and public store slug endpoint exist. |
| Seller onboarding UI | **Missing** | No React or Flutter form. `ListingController::store` throws `SELLER_PROFILE_REQUIRED` when no profile exists, so the create flow is effectively blocked for a new seller. |
| Verification status UI | **Missing** | No screen and no review workflow. |
| Seller dashboard | **Missing** | No seller dashboard route or aggregate endpoint. |
| Seller listing list | **Partially complete** | React `SellerListingsPage` shows title/status/date only; no edit, submit, auction link, bids, price or pagination. |
| Create listing web flow | **Partially complete** | Full create form with multipart images, but no draft, preview, edit or seller-profile prerequisite handling. |
| Edit listing / image manager | **Partially complete** | Backend update/media endpoints only; no UI. |
| Seller auction monitoring | **Missing** | No seller-specific auction list or bid view. |
| Seller orders and fulfilment | **Missing** | No seller orders page, shipment form or pickup confirmation. |
| Seller analytics/reporting | **Missing** | No seller metrics endpoint or UI. Admin overview is not seller-scoped. |
| Payout history UI | **Requires business approval** | No UI; backend payout rows are pending-approval only. |
| Subscription plans/billing | **Requires business approval** | Schema/plans exist; no billing or entitlement enforcement. |
| Seller reputation/badges | **Requires business approval** | No criteria or implementation. |

### 2.8 Notifications

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| In-app notification records | **Partially complete** | `NotificationService` creates rows and dispatches `SendNotification`; verified types are `email_verification`, `auction.outbid`, `auction.won`, `auction.sold`, `auction.lost`, `auction.extended` and `payment.captured`. |
| `GET /notifications`, mark-read | **Complete** | Backend endpoints, ownership policy and pagination exist. Mark-all-read and delete are absent. |
| Transactional email job | **Requires external credentials** | Queue job exists and appends `data.url` to the body; no real mail provider credentials in this environment. |
| Outbid / auction ending / win / loss events | **Partially complete** | Implemented for the verified types above; no product-level coverage matrix or user-facing preferences. |
| Payment/shipping/dispute notices | **Missing** | Only `payment.captured` exists; no shipping or dispute notice types are dispatched. |
| Notification preferences | **Missing** | No preferences table, endpoint or UI. |
| Web/mobile notification centre | **Missing** | No API client methods or screens. |

### 2.9 Admin, trust and support

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Admin overview | **Partially complete** | Backend stats exist; React dashboard shows them and pending listings, but moderation reason is hardcoded and no confirmation is required. |
| User list/status change | **Partially complete** | Backend endpoints exist; no React page. |
| Listing moderation queue | **Partially complete** | Backend and basic React queue exist; no filters/pagination/confirmation/reason input. |
| Seller verification queue | **Missing** | No backend workflow or UI. |
| Auction monitoring | **Missing** | No admin auction list/detail endpoint or UI. |
| Reports queue | **Missing** | `FR-070` user/report flow is not implemented. |
| Disputes | **Partially complete** | Backend create/show/list/resolution; React admin list only, no case detail/resolution UI, no buyer filing UI. |
| Orders/payment status admin view | **Partially complete** | Backend `GET /admin/orders` exists; no React page. |
| Refund review | **Partially complete** | Backend refund API exists; no admin review/approval UI or threshold policy. |
| Audit log | **Partially complete** | Backend and basic React table; no filtering/pagination UI and incomplete event coverage. |
| Fee configuration | **Requires business approval** | No admin rate/configuration workflow; rates themselves unapproved. |
| Notification templates | **Missing** | No template management. |
| System health/job failures | **Missing** | No admin page; `/up` and failed-job visibility are operational gaps. |
| Categories/attributes management | **Missing** | Seed/read only; no admin CRUD. |
| Role/permission management | **Missing** | Roles exist; no admin UI or fine-grained permission administration. |

### 2.10 React web client

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Router and role guards | **Partially complete** | 16 routes, role-aware `ProtectedRoute`, real 404. All pages are eagerly imported; buyer routes lack a buyer role check; `state.from` is never used after login. |
| Design system | **Partially complete** | Tailwind CSS v4 with brand palette, focus states and reduced-motion support; no icon library, custom typography, dark mode, skeleton system or approved wireframe. |
| Reusable components | **Complete** | `Layout`, `ListingCard`, `AuctionCountdown`, `BidForm`, `CurrentBid`, `Button`, `Feedback`, `Field`. |
| Real API wiring | **Complete** | No fake datasets or dead links found; all primary pages consume REST. |
| Loading/empty/error states | **Partially complete** | Spinners, empty states and inline errors in most pages; several missing or bare states and no permission-denied/offline/stale-data handling. |
| Error boundary | **Missing** | An unhandled render error can blank the root. |
| Toasts and confirmation dialogs | **Missing** | Success/error is inline; admin moderation and bid submission have no confirmation. |
| Code splitting | **Missing** | No `React.lazy`/`Suspense`; one eager bundle. |
| Accessibility | **Partially complete** | Skip link, labels, focus styles and reduced-motion; no automated a11y tests, gallery labels or full keyboard/focus management. |
| SEO metadata | **Partially complete** | Static title/description and client-side route titles; no canonical, Open Graph, JSON-LD, prerender/SSR, `robots.txt` or `sitemap.xml`. |
| Tests | **Partially complete** | 11 tests cover countdown, auth logout, my-bids/checkout, 404 and API client; major pages, guards, seller/admin flows and E2E are untested. |

### 2.11 Flutter client

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Auth, browse, auction detail, bid history, bid placement | **Partially complete** | Real API flows exist. Detail lacks gallery, seller/shipping info and live countdown. |
| Manual/proxy bid | **Complete** | Real endpoints, idempotency keys and validation; proxy is server-gated. |
| My bids | **Partially complete** | Real API and leading status; list items are not tappable. |
| Orders and order detail | **Partially complete** | Real API, refresh and checkout intent display; no browser launch or payment result handling. |
| Login/register post-auth navigation | **Broken** | Both screens call `Navigator.pop()` after success, but login is the root route on cold start; there is no route to pop to. |
| Search/filter | **Partially complete** | Client-side title substring over one page; backend `q/category/sort` is unused. |
| Watchlist, notifications, shipment tracking, dispute centre, password reset | **Missing** | No screens, routes or endpoint methods. |
| Seller app | **Missing** | No seller routes/screens/API methods or image-picker dependency. |
| API layer | **Partially complete** | 13 methods; no watchlist, notifications, shipments, disputes, profile update, categories, seller or password-reset methods. Transport failures are not wrapped into `ApiException`. |
| Secure storage and HTTPS release guard | **Complete** | Keystore/Keychain storage and release-mode HTTPS check implemented. |
| Error/loading/recovery UX | **Partially complete** | Spinners, empty/error states and pull-to-refresh exist; refresh failures are uncaught, error/empty branches are not refreshable, and there is no offline cache/banner. |
| Responsive/accessibility | **Missing** | No breakpoints, `LayoutBuilder`, semantic labels, text-scale config or accessibility tests. |
| Tests | **Partially complete** | 4 tests: login screen, in-memory store, idempotency keys. No API client, provider, navigation or flow tests. |
| Android/iOS release config | **Requires external credentials** | Release build still uses debug signing; app label and README are placeholders; no production signing key, AAB, artifact upload or iOS release workflow. |
| Mobile documentation | **Missing** | `mobile/README.md` is the untouched Flutter template. |

### 2.12 Infrastructure, CI, deployment and release

| Feature | Status | Evidence / finding |
| --- | --- | --- |
| Dev Docker Compose | **Complete** | Six services with volume persistence, healthchecks for db/redis, dev migrations/seeding and exposed local ports. |
| Production Docker/Compose | **Partially complete** | PHP-FPM, Nginx SPA/API, queue and scheduler services are implemented and smoke-tested; no `web` healthcheck, resource limits, log rotation, immutable image tags or TLS listener. |
| Production health route | **Broken** | Laravel exposes `/up`, but Nginx only proxies `/api/`; external `/up` falls through to SPA `index.html`, so a health check can falsely pass. |
| Production database TLS | **Broken** | Compose and `.env.production.example` set `DB_SSLMODE=require`, but the bundled `postgres:16-alpine` service has no server-side TLS certificate/config; connections can fail until TLS is configured or the value is aligned with the deployment. |
| Backup script | **Partially complete** | `pg_dump -Fc | gzip` helper exists, but default `DB_CONTAINER=aliauction-prod-app-db-1` does not match the Compose-generated service name. |
| Restore script | **Broken** | Uses `docker compose -f docker-compose.prod.yml` without `--env-file .env.production`, so required `${VAR:?...}` interpolation fails unless variables are already exported. It is destructive by design and requires confirmation. |
| TLS/load balancer | **Requires external credentials** | No DNS, certificate, renewal, CDN/WAF or trusted-proxy CIDR configuration. Nginx listens on HTTP only. |
| Staging environment | **Missing** | No staging Compose file/env template, promotion gate or staging smoke procedure. |
| Monitoring/alerting | **Missing** | Structured logs, request IDs and container stdout exist; no Sentry/APM/uptime/queue-depth/DB metrics or alert routing. |
| Secret management | **Partially complete** | Env templates and `.gitignore`/`.dockerignore` are safe; no vault/secrets-manager integration, rotation policy or access control beyond operator discipline. |
| CI verification workflow | **Partially complete** | Backend, frontend, Flutter, Compose builds, production image builds and secret scan run; no static analysis, E2E, accessibility, image scanning, artifact upload or release job. |
| Android release artifact | **Requires external credentials** | Unsigned debug-signed APK builds in CI with placeholder `https://api.example.test/api/v1`; no signing key or upload. Not customer-facing. |
| Release management | **Missing** | No `VERSION`, `CHANGELOG`, semantic-version policy, tags, registry tags or rollback artifact strategy. |
| Deployment documentation | **Partially complete** | Manual first deploy, routine deploy, backup, restore and rollback instructions exist; staging, monitoring, DNS/TLS details, RPO/RTO, owners and secret rotation are missing or inconsistent with scripts. |
| Repository/Git | **Missing** | No `.git` directory. Commits, tags, branches and pushes are impossible until the repository is initialized with authorization. |

---

## 3. Concrete defects found during Phase A

These are not assumptions; each should be fixed or explicitly accepted before release.

1. **Flutter cold-start auth navigation:** `login_screen.dart` and `register_screen.dart` call `Navigator.pop()` after successful authentication, but `AuthGate` uses `LoginScreen` as the root route on cold start. There is no previous route.
2. **New seller cannot create a listing:** backend `ListingController::store` requires a seller profile, but neither React nor Flutter has a seller-profile onboarding screen.
3. **Production health check cannot work through Nginx:** `/up` is not proxied and returns the SPA shell.
4. **Production DB TLS setting is incomplete:** `DB_SSLMODE=require` is set client-side while the bundled Postgres service has no TLS server configuration.
5. **Restore script fails without exported env vars:** required Compose variables are not supplied with `--env-file .env.production`.
6. **Backup default container name is likely wrong:** script default is `aliauction-prod-app-db-1`, but the prod `db` service has no `container_name`.
7. **Flutter network failures are not normalized:** `SocketException`/`TimeoutException` escape `ApiClient`, and `AuthProvider.bootstrap()` runs unawaited, leaving unhandled errors and stale tokens.
8. **React search state can desynchronize:** `SearchPage` initializes `term` once from URL and does not resync on back/forward navigation.
9. **Admin moderation reason is fabricated:** React sends the fixed string `Admin decision from marketplace dashboard.` instead of a real operator-entered reason, weakening audit quality.
10. **Flutter checkout is a dead end:** the checkout URL is displayed as text; no launcher or payment-result screen exists.
11. **No shipment write path:** manual tracking was approved as the MVP fallback, but there is no API to create or update carrier/tracking/status.
12. **No notification preferences or client:** backend notification records exist, but users cannot see or control them on web/mobile.
13. **Outbox is log-only:** `PublishOutboxEvents` writes the full payload to stderr and marks events published, so downstream consumers cannot rely on it.
14. **Local database driver differs from production:** `backend/.env` uses SQLite while production uses PostgreSQL; the append-only financial trigger is only exercised in PostgreSQL, so local tests do not prove that database-level guard.
15. **No dispute-message write path:** `dispute_messages` table and relationship exist, but no route/controller action lets a participant post evidence or a reply.

---

## 4. Required external configuration (no fabricated values)

| Area | Exact missing configuration |
| --- | --- |
| Payments | `PAYMENT_GATEWAY=stripe`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (or legacy `PAYMENT_WEBHOOK_SECRET`), `STRIPE_CONNECT_CLIENT_ID`, approved Connect account/charge model, webhook endpoint in Stripe dashboard, sandbox test mode. |
| Mail | SMTP/API credentials, from address, transactional templates, bounce/complaint handling. |
| Shipping | Carrier account/API credentials if carrier integration is approved; otherwise approved manual carrier list and label-upload storage policy. |
| Hosting | Domain/DNS, TLS certificates and renewal, load balancer IP/CIDRs for `TRUSTED_PROXIES`, S3-compatible object storage if chosen, RPO/RTO targets. |
| Monitoring | Error-reporting DSN, log shipping/retention, uptime checks, queue-depth/failed-job alerts, on-call owner. |
| Mobile | Production `API_BASE_URL`, Android signing keystore/credentials, iOS signing team/certificates, store listings; `ALLOW_INSECURE_API` must remain off for release. |
| Git/release | Repository initialization/remote authorization, release tags, image registry credentials if immutable tags are adopted. |

---

## 5. Required business approvals (do not silently enable)

| Decision | Current safe state |
| --- | --- |
| English ascending auction format | Implemented assumption; needs formal sign-off. |
| Manual bid input = exact next bid amount | Retained; needs formal sign-off. |
| Bid increment schedule | Placeholder `AUCTION_BID_INCREMENT_MINOR=100`; **NOT FOR PRODUCTION**. |
| Proxy tie-break and activation | Highest confidential maximum, then earliest `accepted_at`, then id; gated off. |
| Anti-snipe threshold, extension, max count | Gated off; numeric policy unapproved. |
| Reserve visibility and seller cancellation policy | Open. |
| Winner non-payment/payment window | Open. |
| Buyer premium/commission payer, base and rate | Fee lines at 0%; `FEE_RULES_APPROVED=false`. |
| Seller payout release/KYC | `PAYOUT_RELEASE_APPROVED=false`; payouts `pending_approval`. |
| Stripe Connect model and PayPal availability | Open. |
| Subscription/listing/featured pricing and entitlements | Open. |
| MFA, HttpOnly auth migration, trusted proxy CIDRs | Open security decisions. |
| AI/fraud/reputation/escrow/live streaming | Advanced roadmap; no implementation without approval. |

---

## 6. Phase 3 implementation plan derived from this audit

| Phase | Scope | Planned work |
| --- | --- | --- |
| A | Full audit | **Complete — this document.** |
| B | Buyer workflows | Watchlist list API/UI, buyer dashboard, recently viewed, notifications centre/preferences, profile edit, order/dispute and shipment tracking journeys. |
| C | Seller workflows | Seller profile onboarding UI, dashboard/analytics endpoints and UI, listing edit/submit actions, seller orders and fulfilment. |
| D | Shipping | Manual shipment create/update API with policies/events/notifications; buyer tracking UI; carrier adapter interface only, real credentials documented. |
| E | Notifications | Preferences model/endpoints, lifecycle event coverage, web/mobile notification centre. |
| F | Admin | User/auction/order/report queues, dispute resolution, refund review, audit filters, safe reason fields, confirmation dialogs, permission checks. |
| G | UI/UX | Skeletons, error boundary, toasts, confirmations, offline/permission states, responsive and accessibility polish. |
| H | Flutter | Missing buyer flows, read-only seller flows where possible, API methods, navigation fix, error normalization, tests and release documentation. |
| I | SEO/performance | Route metadata, canonical/OG/JSON-LD, robots/sitemap, lazy routes, query/index and payload improvements, API caching where safe. |
| J | Deployment prep | Fix health/TLS/backup/restore issues, staging config, observability, release/rollback artifacts, deployment documentation. |
| K | Regression | Full backend, frontend, Flutter, lint/typecheck/build, Docker validation and smoke checks. |
| L | Release docs | Required workflow, shipping, deployment, test, API, progress, issues and README updates. |

No business-gated feature will be enabled, no provider response will be fabricated, and no production deployment or Git initialization will be performed without explicit authorization.
