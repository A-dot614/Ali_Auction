# System Architecture — AliAuction.ca

<<<<<<< HEAD
**Architecture status:** Proposed implementation baseline aligned to the project owner's stack  
**Approved stack:** GitHub, Laravel 13, React.js, REST APIs, PostgreSQL 16, Docker, TypeScript, Redis queue and Flutter.

## 1. Architecture principles

1. Laravel 13 is the backend and the sole owner of business rules and authoritative state transitions.
2. React.js + TypeScript is the web frontend; Flutter is the Android/iOS client.
3. Web and mobile clients communicate with Laravel through versioned REST APIs using JSON over HTTPS.
4. PostgreSQL 16 is the durable source of truth for users, listings, auctions, bids, orders and financial records.
5. Redis supports Laravel queues, caching, rate limits and short-lived coordination; it is not the permanent record of bids or payments.
6. Payment, webhook and auction-close operations must be idempotent.
7. Use Laravel queue workers for asynchronous work and scheduled tasks for time-based processing.
8. Start with a modular monolith. Split services only when scale, reliability or team boundaries justify the added operational cost.
9. Use Docker for reproducible environments and GitHub Actions for automated quality checks and deployment workflows.
10. Keep production data and backups in approved Canadian regions where required by the final privacy/data-residency assessment.
=======
**Architecture status:** Proposed baseline, subject to technical review  
**Business-plan stack:** Next.js/React, Tailwind, Node.js/Express, GraphQL, PostgreSQL, Redis, Socket.io, AWS Canada, Stripe Connect/PayPal, Elasticsearch, React Native, Docker/Kubernetes, GitHub Actions, Datadog.

## 1. Architecture principles

1. Keep financial and auction state changes server-authoritative.
2. Treat PostgreSQL as the durable source of truth.
3. Use Redis for ephemeral coordination/cache, not as the only record of bids or payments.
4. Make payment and auction-close operations idempotent.
5. Separate public marketplace data from private user, payment and moderation data.
6. Use asynchronous jobs for notifications, image processing, search indexing and carrier updates.
7. Start with a modular backend; split into independently deployed services only when scale or team boundaries justify it.
8. Keep production data and backups in approved Canadian regions where required by the final privacy/data-residency assessment.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718

## 2. Logical architecture

```text
<<<<<<< HEAD
Web users                         Mobile users
     |                                  |
React.js + TypeScript                Flutter
     |                                  |
     +----------- HTTPS / JSON ---------+
                      |
              REST API (/api/v1)
                      |
              Laravel 13 Application
     |----------------|-------------------------|
     |                |                         |
 Identity & RBAC   Marketplace              Auction & Bidding
 Sellers           Listings / Categories     Bid validation / closing
 Orders            Payments                  Shipping / subscriptions
 Trust & Safety    Notifications              Admin / reporting
     |                |                         |
     +----------------+-------------------------+
                      |
       +--------------+-------------------+
       |              |                   |
 PostgreSQL 16      Redis              Object storage
 source of truth    Laravel queue      listing media/documents
                    cache/locks
       |
 Laravel queue workers + scheduler
       |---- email / SMS / push notifications
       |---- payment webhook processing
       |---- auction start/end and close jobs
       |---- image processing and scanning
       |---- search indexing and carrier updates

Optional real-time channel:
Laravel Broadcasting / Reverb <----> React.js and Flutter clients

External integrations: payment providers, Canada Post, Purolator, UPS,
email/SMS providers and approved cloud services.
=======
Browser / PWA
   |
   | HTTPS
   v
Next.js Web Application
   |
   | GraphQL over HTTPS
   v
Node.js / Express API
   |---- Authentication & Authorization
   |---- Users / Seller Profiles
   |---- Listings / Categories
   |---- Auction & Bidding Domain
   |---- Orders / Payments
   |---- Shipping / Fulfilment
   |---- Subscriptions / Fees
   |---- Trust / Disputes / Admin
   |
   |---- PostgreSQL (durable relational data)
   |---- Redis (cache, locks, rate limits, transient state)
   |---- Elasticsearch (search index)
   |---- Object Storage (listing images and documents)
   |---- Job Queue / Workers
              |---- Email / SMS / Push
              |---- Payment webhooks
              |---- Carrier APIs
              |---- Image processing / AI
              |---- Analytics events

Socket.io gateway <---- authenticated real-time events ----> Browser/PWA
External providers: Stripe Connect, PayPal, Canada Post, Purolator, UPS
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
```

## 3. Deployment shape

<<<<<<< HEAD
Deploy the Laravel application as a modular monolith with separate runtime processes/containers for HTTP requests, Redis queue workers and the Laravel scheduler. React web assets may be built and served through an appropriate web server/CDN. Flutter applications are built and distributed through their respective mobile release channels.

Docker should define reproducible local development services, including the Laravel app, web server as needed, PostgreSQL 16 and Redis. Production may use managed PostgreSQL and Redis services while running the same application images. Do not require Kubernetes for the initial release; choose an operationally supportable container platform and revisit orchestration when justified.

Suggested infrastructure capabilities:
- HTTPS load balancer / reverse proxy.
- Laravel application containers.
- Independently scalable Laravel queue worker containers.
- One controlled scheduler process (or a platform scheduler invoking Laravel schedule:run).
- PostgreSQL 16 with automated backups and tested restores.
- Redis with persistence/availability configured according to queue reliability needs.
- Object storage for listing images and generated documents.
- CDN for public media and frontend assets.
- Secrets manager, encryption key management, centralized logs, metrics and alerts.

If AWS Canada (`ca-central-1`) is selected, confirm each required managed service's availability, data residency and contractual suitability before finalizing the topology.

## 4. Laravel module boundaries

| Laravel domain/module | Owns |
|---|---|
| Identity | Users, authentication, sessions/tokens, verification, MFA |
| Access Control | Roles, permissions, policies and administrative authorization |
| Seller | Seller profiles, verification, seller plan entitlements |
| Catalogue | Categories, attributes, listings and media metadata |
| Auction | Auction state, bids, proxy maximums, increments and closing |
| Checkout | Orders, fee snapshots and checkout state |
| Payments | Provider intents, transactions, refunds, payouts and webhooks |
| Fulfilment | Shipping options, labels, tracking and pickup |
| Subscription | Plans, subscriptions, billing events and entitlements |
| Trust & Safety | Reports, moderation, disputes and risk flags |
| Notifications | Templates, preferences and delivery attempts |
| Admin | Role assignment, configuration and audit views |
| Search | Search indexing and query orchestration |

Keep controllers thin. Put validation in Form Requests, authorization in Policies/Gates, business operations in application/domain services, persistence in Eloquent models/repositories where useful, and asynchronous work in queued Jobs. Avoid putting auction or payment rules directly in controllers.

## 5. REST API architecture

- Prefix application endpoints with `/api/v1`.
- Use resource-oriented routes and JSON request/response bodies.
- Use Laravel Form Requests for input validation and API Resources for stable response shapes.
- Use Laravel Policies/Gates for object-level authorization.
- Use pagination and filtering conventions consistently.
- Use idempotency keys for payment creation, refunds and other retry-sensitive operations.
- Return consistent HTTP status codes, stable application error codes and correlation/request IDs.
- Generate and maintain an OpenAPI specification for React and Flutter integration.
- Keep provider webhooks under dedicated signed endpoints, outside normal user-authenticated flows.

## 6. Real-time bidding architecture

1. React or Flutter sends a bid request to the Laravel REST API.
2. Laravel authenticates the user and checks authorization and bidder eligibility.
3. Auction service starts a PostgreSQL transaction and locks the auction row (or uses an equivalent concurrency-safe strategy).
4. Service checks auction status, server time, bidder eligibility and minimum bid.
5. Bid is written to PostgreSQL and auction state is updated in the same transaction.
6. A transactional outbox event (or reliable after-commit event strategy) is recorded/published.
7. Laravel broadcasting, optionally via Reverb, sends the accepted public auction update to authorized subscribers.
8. Clients reconcile events with server state; reconnecting clients fetch the latest REST auction snapshot.

Never accept the browser/mobile countdown or client timestamp as authoritative. A broadcast is an update signal, not proof of a financial transaction.

## 7. Redis queues and event processing

Use Laravel's Redis queue connection for:
- Auction start/end scheduling and close processing.
- Email/SMS/push delivery.
- Payment webhook processing after durable receipt.
- Search indexing.
- Image resizing, scanning and moderation assistance.
- Shipping tracking updates.
- Subscription renewal reconciliation.
- Fraud/risk review tasks.
- Analytics event delivery.

Configure retry/backoff, job timeouts, worker supervision and failed-job monitoring. Make every retryable job idempotent. For critical domain events, use a transactional outbox or equivalent durable publication design so a committed database change cannot silently lose its downstream event.

## 8. Data consistency

- PostgreSQL 16 is the source of truth for users, listings, auctions, bids, orders and payments.
- Redis queue payloads are work instructions, not the permanent business record.
- Redis cache values may expire and must be reconstructable.
- Search indexes are derived projections and must be rebuildable.
- Payment state must be reconciled using signed provider webhooks and periodic reconciliation.
- Notifications are generated from committed domain events, not uncommitted browser actions.

## 9. Security zones

- Public: published listing summaries and public seller storefront details.
- Authenticated: buyer watchlists, bid actions and user profile.
- Participant-only: order details, shipping addresses and dispute evidence.
- Staff-only: moderation queue, risk flags and verification records.
- Restricted financial: provider references, payout state and reconciliation data.
- Secrets: provider credentials, signing secrets and encryption keys; never expose to web/mobile clients.

## 10. Key architecture decisions to approve

- Laravel authentication model for React and Flutter (Sanctum/session vs token strategy).
- REST API route/versioning and OpenAPI contract conventions.
- Laravel broadcasting/Reverb requirement and scaling approach for live auctions.
- Redis queue reliability, worker count, retry policy and failed-job operations.
- Transactional outbox implementation for critical events.
- Managed PostgreSQL 16 and Redis product selection.
- Payment-provider selection and marketplace account model.
- Search platform timing: PostgreSQL search for MVP or a dedicated search engine later.
- Hosting region, backups, RPO/RTO and data-retention design.
=======
For the first production release, prefer a modular monolith with separately scalable web, API and worker processes. The business plan mentions Kubernetes; use it when operational maturity and workload justify it. A small MVP can be deployed on managed container infrastructure first, while preserving container portability.

Suggested AWS Canada deployment components:
- VPC with private subnets for database and internal services.
- Public load balancer / ingress for HTTPS traffic.
- Container workloads for web, API, Socket.io and workers.
- Managed PostgreSQL service.
- Managed Redis-compatible cache.
- Object storage for uploaded images and generated documents.
- CDN for public images and static assets.
- Central secrets manager and key management.
- Centralized logs, metrics, tracing and alerting.
- Encrypted backups and tested restore procedures.

**Region note:** The source identifies AWS `ca-central-1` (Montreal). Confirm the exact region and service availability with the cloud architect and privacy counsel.

## 4. Backend module boundaries

| Module | Owns |
|---|---|
| Identity | Users, sessions, verification, MFA |
| Seller | Seller profiles, verification, seller plan entitlements |
| Catalogue | Categories, attributes, listings, media |
| Auction | Auction state, bids, proxy maximums, increments, closing |
| Checkout | Orders, fee snapshots, checkout state |
| Payments | Provider intents, transactions, refunds, payouts and webhooks |
| Fulfilment | Shipping options, labels, tracking, pickup |
| Subscription | Plans, subscriptions, billing events and entitlements |
| Trust & Safety | Reports, moderation, disputes, risk flags |
| Notifications | Templates, preferences, delivery attempts |
| Admin | Role assignment, configuration, audit views |
| Search | Indexing and query orchestration |

## 5. Real-time bidding architecture

1. Browser sends a bid mutation to the API.
2. API authenticates user and checks permissions.
3. Auction service starts a database transaction and locks the auction row (or uses an equivalent concurrency-safe strategy).
4. Service checks auction status, server time, bidder eligibility and minimum bid.
5. Bid is written to PostgreSQL; auction state is updated in the same transaction.
6. An outbox event is committed with the bid.
7. A worker or event publisher broadcasts the accepted bid to authorized auction rooms through Socket.io.
8. Clients reconcile the event with server state; reconnecting clients fetch the latest auction snapshot.

Never accept the browser's displayed countdown or client timestamp as authoritative.

## 6. Background jobs and event processing

Use a durable queue or transactional outbox for:
- Auction start/end scheduling.
- Proxy-bid processing if not performed synchronously.
- Auction close and order creation.
- Payment webhook processing.
- Email/SMS/push delivery.
- Search indexing.
- Image resizing/scanning.
- Shipping tracking updates.
- Subscription renewal reconciliation.
- Fraud/risk review tasks.

All jobs must be retry-safe and idempotent. Dead-letter failed jobs and provide operator visibility.

## 7. Data consistency

- PostgreSQL is the source of truth for users, listings, auctions, bids, orders and payments.
- Payment provider status must be reconciled using signed webhooks and periodic reconciliation.
- Search index is a derived projection and can be rebuilt from database records.
- Redis values may expire and must be reconstructable.
- Notifications are generated from committed domain events, not uncommitted browser actions.

## 8. Security zones

- Public: published listing summaries and public seller storefront details.
- Authenticated: buyer watchlists, bid actions and user profile.
- Participant-only: order details, shipping addresses, dispute evidence.
- Staff-only: moderation queue, risk flags, user verification records.
- Restricted financial: provider references, payout state and reconciliation data.
- Secrets: provider credentials, signing secrets and encryption keys; never expose to browser.

## 9. Key architecture decisions to approve

- GraphQL-only or GraphQL plus REST webhook endpoints.
- Modular monolith versus independently deployed services.
- Queue technology and transactional outbox implementation.
- Managed PostgreSQL and Redis product selection.
- Payment-provider selection and marketplace account model.
- Search platform timing: PostgreSQL search for MVP or Elasticsearch from launch.
- WebSocket scaling and sticky-session/pub-sub strategy.
- Cloud region, backups, RPO/RTO and data-retention design.
>>>>>>> c716af6bb17f6c409f62f8abbaef8cc861720718
