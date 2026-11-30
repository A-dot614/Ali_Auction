# Shipping Integration — AliAuction.ca Phase 3

## 1. Supported model

AliAuction Phase 3 uses **manual fulfilment with seller-entered tracking**. This is the approved MVP fallback while carrier contracts, credentials and Canadian rate/label requirements are validated. The platform does **not** call Canada Post, Purolator, UPS or any other carrier API, and does not invent rates, labels or tracking events.

| Capability | Status | Notes |
| --- | --- | --- |
| Seller shipping/pickup flags on listing | Implemented | `shipping_available`, `pickup_available`, `shipping_cost_minor` in listing create/edit forms. |
| Buyer fulfilment visibility before bidding | Implemented | Listing detail and auction cards show shipping cost or pickup-only state. |
| Shipping cost in order totals | Implemented | `OrderService` copies seller cost into the order subtotal/fee line. |
| Shipment record | Implemented | `shipments` table: carrier, tracking number, optional label path, status, shipped/delivered timestamps. |
| Seller/staff shipment create/update | Implemented | `POST /orders/{order}/shipments`, `PATCH /shipments/{shipment}`. Scoped to the order seller or staff. |
| Buyer shipment read | Implemented | `GET /orders/{order}/shipments`, scoped to order participants. |
| Shipment status timeline | Implemented | Web/mobile order detail renders carrier, tracking number, status and server timestamps. |
| Buyer notification on shipment update | Implemented | `shipping.updated` through `NotificationService`, respecting notification preferences. |
| Carrier rate lookup | Requires external credentials | Not implemented. |
| Carrier label creation/void | Requires external credentials | Not implemented. `label_path` stores a path only; no carrier document is generated. |
| Carrier tracking webhooks/polling | Requires external credentials | Not implemented. |
| Pickup window/confirmation | Requires business approval | Not implemented. |
| Customs/cross-border data | Requires business approval | Out of initial scope. |

## 2. API contract

All routes are under `/api/v1` and require `auth:sanctum` + `active`.

| Method | Path | Authorization | Body |
| --- | --- | --- | --- |
| GET | `/orders/{order}/shipments` | Buyer, seller or staff participant | — |
| POST | `/orders/{order}/shipments` | Order seller or staff | `{carrier, tracking_number?, status, label_path?}` |
| PATCH | `/shipments/{shipment}` | Order seller or staff | Any of `{carrier, tracking_number, status, label_path}` |

Validation:

- `carrier`: required on create, string, max 80 characters.
- `tracking_number`: nullable string, max 120.
- `label_path`: nullable string, max 255. This is a stored file path or operator note, not a generated carrier label.
- `status`: one of `pending`, `packed`, `shipped`, `in_transit`, `delivered`.
- `shipped_at` and `delivered_at` are set by the server when status first reaches the relevant state; clients cannot backdate delivery.

## 3. State transitions

```text
pending -> packed -> shipped -> in_transit -> delivered
```

The service may also move a shipment directly between allowed statuses if an operator corrects a record. Every create/update writes:

- a shipment row;
- the order's `shipping_status` derived from the shipment state;
- an audit log entry with actor, target and safe metadata;
- an outbox event for downstream consumers;
- an in-app notification to the buyer, plus email if `notifications.preferences.shipping` and `email_enabled` permit it.

## 4. Buyer view

Buyers see the real carrier, tracking number and milestones on `/buyer/orders/:id` and in the Flutter order/shipment screens. If no shipment exists, the UI shows `Awaiting fulfilment` rather than a placeholder tracking number. A status of `not_required` is used when the listing had neither shipping nor pickup data captured.

## 5. Manual operating procedure

1. Seller packs the item and obtains tracking from their own carrier account.
2. Seller signs in, opens `/seller/orders`, selects the paid order and enters the carrier and tracking number with status `shipped`.
3. The server records `shipped_at`, updates the order and notifies the buyer.
4. Seller later sets `in_transit` or `delivered` when the carrier confirms it. The platform does not verify those statements against a carrier.
5. If tracking is unavailable, leave `tracking_number` empty and record status honestly; never enter a fabricated number.

## 6. Future carrier adapter contract (not implemented)

If carrier integration is approved, add an adapter behind a `CarrierGateway` interface that can:

- quote rates from origin/destination postal codes, dimensions, weight, service level and declared value;
- create a shipment and return a provider ID and label URL;
- retrieve or receive tracking events;
- void a label;
- expose provider outage/retry behavior.

PostgreSQL remains the source of truth. Provider events must be signed or otherwise authenticated, deduplicated and reconciled. No adapter, credentials, carrier SDK or label storage bucket is configured in this repository.

## 7. Required configuration when carriers are approved

- Carrier account IDs and API credentials/secrets in a secrets manager.
- Sandbox and production endpoints separated.
- Webhook URLs and signature secrets, if the carrier supports webhooks.
- Label document storage path/bucket with access controls and retention.
- Declared-value/insurance rules and supported provinces/countries.
- Data retention and privacy review for postal addresses and tracking history.

Until these are supplied, the manual workflow above is the only supported fulfilment path.
