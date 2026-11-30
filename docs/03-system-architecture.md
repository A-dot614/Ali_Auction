# System Architecture — AliAuction.ca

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

## 2. Logical architecture

```text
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
```

## 3. Deployment shape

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
