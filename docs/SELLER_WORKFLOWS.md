# Seller Workflows — AliAuction.ca Phase 3

This document describes the seller journeys implemented for Phase 3. Seller data is scoped server-side to the authenticated seller profile; no analytics, verification status or payout state is invented.

## 1. Seller onboarding

1. A user with the seller role opens `/seller/onboarding` (web) or the seller profile screen (mobile).
2. `GET /seller/profile` returns the existing profile or a not-found state.
3. `POST /seller/profile` creates `store_name`, `store_slug`, `seller_type`, `legal_name`, description and location; `PATCH /seller/profile` updates allowed fields.
4. `SellerService::register` attaches the seller role and sets `verification_status=not_submitted`. **This is a status, not verification.**
5. `GET /seller/payout-account` shows the real Stripe Connect status. `POST /seller/payout-account/onboarding` returns `PAYMENT_PROVIDER_NOT_CONFIGURED` until Stripe Connect credentials and an approved account model are supplied.
6. Creating a listing without a seller profile fails with `SELLER_PROFILE_REQUIRED`; the web create page links back to onboarding.

Seller identity/KYC submission, document review and approval are **not implemented** and require business/provider decisions. No seller is presented as verified by this build.

## 2. Listing creation, editing and review

- `/seller/listings/new` creates a listing and its scheduled auction with title, description, category, condition, location, start/end, starting price, optional reserve, shipping/pickup flags and cost, and up to 8 images (JPEG/PNG/WebP, 5 MB each).
- `POST /listings/{id}/submit-for-review` moves a draft into `pending_review`.
- `/seller/listings/:id/edit` uses `PATCH /listings/{id}` for allowed fields and a separate submit-for-review action. Additional images can be posted to the existing media endpoint.
- `/seller/listings` shows title, status, price, bid count and start/end, with links to view, edit and submit.
- Moderation is performed by staff through `POST /admin/listings/{id}/moderate` with an operator-entered reason. Phase 3 removed the earlier hardcoded reason string.

There is no draft autosave, image reorder/delete, preview or delete/cancel action; these remain open product gaps.

## 3. Seller dashboard and analytics

- `/seller` uses `GET /seller/dashboard` for real counts: listings, published/pending listings, active/ended/sold auctions, bids received, unique bidders, orders, GMV and pending payout amount.
- `/seller/analytics` uses `GET /seller/analytics` for the same metrics plus:
  - `sell_through_rate` computed from ended auctions (0 when none);
  - `sales_by_month` from paid orders;
  - `top_listings` by bid count and hammer price.
- All metrics are computed from the seller's own listings, auctions, bids, orders and payout rows. No analytics events or conversion series are fabricated.

## 4. Seller auctions and bids

- `/seller/auctions` uses `GET /seller/auctions` with status filtering and shows current price, bid count, start/end and auction state.
- Seller cannot bid on their own listing; the server enforces this in `AuctionService`.
- Public bid history remains available at `GET /auctions/{id}/bids`; proxy maximums are never exposed to sellers or buyers.

## 5. Seller orders and fulfilment

1. `/seller/orders` uses `GET /seller/orders`, scoped to `order.seller_id`.
2. For a paid, fulfilled order, the seller enters manual shipment details:
   - `carrier` (free text, max 80);
   - `tracking_number` (optional, max 120);
   - `status` (`pending`, `packed`, `shipped`, `in_transit`, `delivered`);
   - `label_path` (optional stored path, not an uploaded label from a carrier).
3. `POST /orders/{id}/shipments` and `PATCH /shipments/{id}` are restricted to the order seller or staff. They update `shipped_at`/`delivered_at` server-side, sync `orders.shipping_status`, write audit/outbox records and notify the buyer.
4. No carrier API is called. No tracking event is invented. Pickup windows and pickup confirmation remain open.

## 6. Payouts and subscriptions

- `/seller/payouts` reads `GET /seller/payouts`. Rows are created by the financial system with status `pending_approval`; there is no release endpoint or UI.
- `PAYOUT_RELEASE_APPROVED` remains false. KYC, payout timing and provider model are unapproved.
- Subscription plans exist in the schema, but no billing, entitlement enforcement, featured-placement purchase or listing-limit automation is implemented. Prices and rules in the business plan require approval.

## 7. Store profile

- Public `/sellers/:storeSlug` renders store name, operator, description and location from `GET /sellers/{store_slug}`.
- Seller reputation/badges are not implemented because criteria are unapproved.

## 8. Mobile seller client

The Flutter client provides read-oriented seller screens: profile/onboarding, dashboard/analytics, listings, orders with manual shipment entry, auctions and payouts. Photo upload and listing creation are intentionally not available in mobile because no image-picker dependency is approved; use the web app for photo-backed listing creation.

## 9. Seller limitations and approval gates

- No KYC/document submission, seller verification queue approval or badge issuance.
- No carrier rate/label integrations; manual tracking only.
- No payout release, subscription billing or featured placement billing.
- No seller-initiated cancellation after the first bid; this policy is open.
- No seller reputation scoring or AI-assisted listing classification.
