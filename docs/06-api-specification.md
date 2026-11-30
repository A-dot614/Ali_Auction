# REST API Specification — AliAuction.ca

**Backend:** Laravel 13  
**API style:** REST, JSON over HTTPS  
**Base path:** `/api/v1`  
**Clients:** React.js + TypeScript web application and Flutter mobile applications.

This document defines proposed API conventions and example endpoints. These are implementation contracts to build, not evidence that endpoints already exist. Maintain an OpenAPI specification as endpoints are implemented.

## 1. API conventions

- Base application path: `/api/v1`.
- Use HTTPS only outside local development.
- Use JSON request and response bodies with a consistent envelope where appropriate.
- Authenticate using the approved Laravel authentication approach. Laravel Sanctum is the recommended starting point for first-party clients, subject to the final session/token and mobile security design.
- Enforce authorization with Laravel Policies/Gates and service-level checks; never rely on frontend route guards alone.
- Use cursor or page-based pagination consistently for listings, bids, orders and admin queues.
- Return stable application error codes, HTTP status codes and correlation/request IDs.
- Require idempotency keys for payment creation, refunds and other retry-sensitive operations.
- Use server time for auction rules.
- Never expose proxy maximum bids, private addresses, verification documents or provider secrets.
- Publish an OpenAPI contract so React and Flutter use the same API definitions.

## 2. Proposed resource endpoints

### Authentication and account
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `POST /auth/verify-email`
- `GET /me`
- `PATCH /me`

### Sellers and catalogue
- `GET /seller/profile`
- `POST /seller/profile`
- `GET /categories`
- `GET /listings`
- `POST /listings`
- `GET /listings/{listing}`
- `PATCH /listings/{listing}`
- `POST /listings/{listing}/submit-for-review`
- `POST /listings/{listing}/media`

### Auctions and bidding
- `GET /auctions`
- `GET /auctions/{auction}`
- `GET /auctions/{auction}/bids`
- `POST /auctions/{auction}/bids`
- `PUT /auctions/{auction}/proxy-bid` (only after proxy rules are approved and implemented)
- `POST /auctions/{auction}/watchlist`
- `DELETE /auctions/{auction}/watchlist`

### Orders, payments and fulfilment
- `GET /orders`
- `GET /orders/{order}`
- `POST /orders/{order}/checkout`
- `POST /orders/{order}/refund-requests` (staff permission required where applicable)
- `GET /orders/{order}/shipments`
- `POST /orders/{order}/disputes`

### Notifications and administration
- `GET /notifications`
- `PATCH /notifications/{notification}/read`
- `GET /admin/listings`
- `GET /admin/disputes`
- `POST /admin/disputes/{dispute}/resolution`
- `GET /admin/audit-logs`

Endpoint names and methods are proposed. Confirm resource ownership, authorization, filtering and state-transition semantics before implementation.

## 3. Example bid request and response

Request:

```http
POST /api/v1/auctions/123/bids
Authorization: Bearer <access-token>
Idempotency-Key: 9f2d...unique-request-key
Content-Type: application/json
```

```json
{
  "amount_minor": 12500,
  "currency": "CAD"
}
```

Successful response (illustrative):

```json
{
  "data": {
    "accepted": true,
    "bid": {
      "id": "bid_456",
      "amount_minor": 12500,
      "currency": "CAD",
      "accepted_at": "2026-11-21T12:00:00Z"
    },
    "auction": {
      "id": "123",
      "status": "open",
      "current_price_minor": 12500,
      "currency": "CAD",
      "ends_at": "2026-11-21T13:00:00Z"
    }
  },
  "meta": { "request_id": "req_example" }
}
```

The server must validate auction state and bid rules inside a concurrency-safe database transaction. The client must not calculate or decide whether a bid is accepted. The example amount and IDs are illustrative only.

## 4. Error model

Use appropriate HTTP status codes and stable application codes, for example:
- `UNAUTHENTICATED` — 401
- `FORBIDDEN` — 403
- `VALIDATION_ERROR` — 422
- `NOT_FOUND` — 404
- `LISTING_NOT_PUBLISHED` — 409
- `AUCTION_NOT_OPEN` — 409
- `BID_TOO_LOW` — 422 or 409 according to the API error convention
- `SELLER_CANNOT_BID` — 403
- `BIDDER_NOT_ELIGIBLE` — 403
- `IDEMPOTENCY_CONFLICT` — 409
- `PAYMENT_REQUIRES_ACTION` — domain-specific response
- `PAYMENT_FAILED` — domain-specific response
- `RATE_LIMITED` — 429
- `INTERNAL_ERROR` — 500

Do not return stack traces, SQL details or provider secrets to clients. Laravel exception handling should translate internal exceptions into the documented public error format.

## 5. Real-time events (supporting channel, not the application API)

For live auction updates, use Laravel Broadcasting and optionally Laravel Reverb. REST remains the source for commands and authoritative snapshots.

Proposed event names:
- `auction.snapshot.updated`
- `auction.bid.accepted`
- `auction.price.updated`
- `auction.extended`
- `auction.closed`
- `auction.cancelled`
- `notification.created`

Rules:
- Authenticate real-time connections.
- Authorize private/presence channel membership.
- Broadcast only public auction information.
- Never broadcast proxy maximums, personal data or internal fraud flags.
- Events should include event ID, auction ID, event type and server timestamp.
- Clients must recover from missed events by fetching the REST auction snapshot.

## 6. Webhooks

Provider webhook endpoints may use paths such as `/api/v1/webhooks/stripe` and `/api/v1/webhooks/paypal`, subject to provider requirements. They must:
1. Verify provider signatures against the raw request body.
2. Persist the provider event ID and minimum required payload before acknowledging receipt.
3. Deduplicate by `(provider, provider_event_id)`.
4. Acknowledge promptly after durable receipt.
5. Dispatch processing to Laravel's Redis queue.
6. Apply state transitions idempotently.
7. Record failures and retry safely.
8. Never trust a browser redirect as proof of payment.

## 7. Security and performance

- Rate-limit registration, login, password reset, bidding, reports and checkout using Laravel rate limiting (Redis may back the limiter).
- Avoid N+1 database query patterns; use deliberate Eloquent eager loading and query profiling.
- Apply object-level authorization to every private resource.
- Validate all input server-side using Laravel Form Requests.
- Use API Resources to prevent accidental exposure of internal fields.
- Log correlation IDs and outcomes, not secrets or full payment details.
- Define request/response size and latency budgets before launch.
- Version breaking API changes deliberately and keep React/Flutter compatibility in view.
