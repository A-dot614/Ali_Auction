# Buyer Workflows — AliAuction.ca Phase 3

This document describes the buyer journeys implemented for Phase 3. All money is rendered from server-provided integer minor units, all auction rules are enforced server-side, and no payment success is inferred from a browser redirect.

## 1. Discovery and browsing

| Step | Web | Mobile | API |
| --- | --- | --- | --- |
| Home | `/` shows live auctions, category chips and search CTA | `HomeScreen` fetches auctions | `GET /auctions?live=1&sort=ending_soon` |
| Search | `/search` supports `q`, `category`, `sort`, `page`; category can be changed and cleared | Home search sends server-side `q`, `category`, `sort` | `GET /auctions`, `GET /categories` |
| Listing detail | `/listings/:slug` shows gallery, condition, location, fulfilment, seller, current bid, countdown, reserve state and bid history | `/auction` shows primary image, seller/fulfilment summary, server-time countdown and bid history | `GET /listings/:slug`, `GET /auctions/:id`, `GET /auctions/:id/bids` |
| Recently viewed | Detail pages record a view; `/buyer/recently-viewed` is available from the dashboard | Detail pages record a view; a recently viewed screen is available from the dashboard | `POST /me/recently-viewed/:id`, `GET /me/recently-viewed`, `DELETE /me/recently-viewed` |

Search is PostgreSQL-backed (`LIKE`/`ILIKE`) and paginated. Elasticsearch or another search service is not configured; no search results are fabricated.

## 2. Watchlist

- Web listing detail has an Add/Remove watchlist control. `/buyer/watchlist` lists saved auctions with current price, bid count and countdown.
- Mobile auction detail has the same toggle and a watchlist screen.
- `GET /me/watchlist` returns only the authenticated user's saved auctions, newest first.
- Auction extension notices are sent to watchers by the server (`auction.extended`); this notification is feature-gated with anti-sniping.

## 3. Bidding

1. Buyer opens a published auction.
2. Web/mobile render `minimum_next_bid_minor` from `AuctionResource`; the client does not decide acceptance.
3. `POST /auctions/{id}/bids` sends `amount_minor`, `currency` and a unique `idempotency_key`. The submitted amount is the **exact next bid amount**, not a proxy maximum.
4. PostgreSQL row locking serializes bids; seller self-bidding, ineligible states, suspension, currency mismatch and low amounts are rejected with stable error codes.
5. Accepted bids appear in public bid history. Proxy maximums are never exposed.
6. Optional `PUT /auctions/{id}/proxy-bid` sends a confidential maximum. It remains disabled by `PROXY_BIDDING_ENABLED=false` pending business approval.
7. Anti-sniping may extend an auction only when `ANTI_SNIPING_ENABLED=true`; the numeric policy is still unapproved.

**Important:** `AUCTION_BID_INCREMENT_MINOR=100` is a placeholder, marked **NOT FOR PRODUCTION**. Do not launch real auctions until the increment schedule is approved.

## 4. Bid status and results

- `/buyer/bids` and mobile `/my-bids` show bid amount, manual/proxy label, leading status and auction status. Mobile rows link to the auction.
- On close, `CloseAuction` deterministically determines the winner. The winning buyer receives `auction.won`; other bidders receive `auction.lost` when the auction closes unsold; the seller receives `auction.sold`.
- `/buyer/dashboard` shows real counts from `GET /me/dashboard`: active bids, leading bids, won auctions, orders, orders awaiting payment, unread notifications and watchlist count.

## 5. Checkout and payment

1. Winner opens `/buyer/orders/:id` (web) or `/order` (mobile).
2. The order shows hammer price, shipping, server-calculated fee lines, total and payment status.
3. `POST /orders/{id}/checkout` creates an idempotent provider intent. With the default `UnconfiguredPaymentGateway`, this returns HTTP 503 `PAYMENT_PROVIDER_NOT_CONFIGURED`; no checkout is faked.
4. When a real gateway is configured, the web client redirects to the provider-hosted checkout URL. The mobile client shows/copies the URL because no `url_launcher` dependency is approved.
5. The order becomes paid **only** after `POST /webhooks/payments/{provider}` verifies the provider signature, event ID, amount and currency. Browser return URLs never mark an order paid.
6. There is no separate payment-result page that claims success; the authoritative state is the refreshed order/payment record.

## 6. Orders, fulfilment and disputes

- `/buyer/orders` lists orders with status, payment status and total.
- Order detail shows line items, fee lines and a shipment timeline from `GET /orders/{id}/shipments`: carrier, tracking number, status and server timestamps. Manual tracking is entered by the seller/staff; the platform does not invent carrier events.
- Buyer opens a dispute with `POST /orders/{id}/disputes`, then views `/disputes/:id` and posts messages with `POST /disputes/{id}/messages`.
- Existing disputes are deduplicated while open/in-review.

## 7. Notifications

- Web `/notifications` and the mobile notifications screen list in-app notifications with unread state, mark-one and mark-all actions.
- Preferences are stored per user and returned by `GET /notifications/preferences`; `PUT /notifications/preferences` controls email and per-topic in-app/email delivery for outbid, auction result, extension, payment, shipping, dispute and marketing notices.
- Security notices such as email verification are always delivered regardless of marketing preferences.
- Email delivery requires real mail credentials; the queue job and preference checks exist, but no provider is configured in this repository.

## 8. Profile and account

- `/account` shows server profile state. `/account/edit` updates name, phone and province via `PATCH /me`.
- Password reset and email verification endpoints exist on the API. Flutter gained forgot/reset password screens in Phase 3; the web app and both clients still have no email verification/resend screen. Real mail delivery remains blocked on provider credentials.
- Account status (`active`, `pending_verification`, `suspended`, `closed`) and verification state remain separate. Only `closed`/`suspended` accounts are blocked by `EnsureActiveAccount`.

## 9. Buyer limitations and approval gates

- No live-streaming/real-time bidding; REST polling is the agreed fallback.
- No buyer verification requirement, deposits or high-value escrow: these are open business decisions.
- Fee payer/base/rate and payout policy remain unapproved; fee lines are currently 0%.
- Carrier rates, labels and tracking webhooks require provider credentials; manual tracking is the supported fallback.
