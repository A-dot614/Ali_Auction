# Auction Rules — Counsel Review Draft

**Draft version:** 0.1.1  
**Date:** 2026-11-26  
**Status:** `DRAFT — NOT LEGALLY APPROVED`  
**Intended jurisdiction/scope:** Canada-focused AliAuction.ca auction marketplace rules; consumer protection, fair trading, auction practice, and provincial enforceability requirements require qualified Canadian counsel confirmation.  
**Not legal advice / not approved for publication.**

## 1. Purpose
Internal factual draft for counsel review. Describes observed/implemented auction behavior and identifies decisions/gaps. Not for publication.

## 2. Verified technical/product facts used (implemented vs planned/unverified)
### Implemented/observed in code
- Auctions/listings/bids models and API endpoints exist (`routes/api.php`, models, migrations).
- `config/auction.php` defines defaults: bid increment minor 100 (placeholder pending business approval), proxy bidding disabled by default (max 100000000 minor, tie break earliest_maximum), anti-sniping disabled by default (threshold 60s, duration 300s, max 3), fee rules unapproved by default, verified email to bid default true, seller bidding false. These are code defaults/configuration, not owner-approved production policy.
- `AuctionService` uses DB transactions/locking for bid placement and close; enforces eligibility, auction open/time, currency match, minimum next bid, max bid limit; records bids/events/outbox/notifications.
- Proxy bidding is feature-gated and deterministic when enabled; confidential max stored per bidder/auction.
- Anti-sniping is feature-gated and extends within threshold up to max extensions when enabled.
- Close logic selects highest bid then earliest accepted/id; reserve unmet or no valid winning bid results in unsold; sold creates order via `OrderService`.

### Planned/unverified/config-dependent
- Final increment amounts, proxy/anti-sniping enablement, fees/buyer premium/commission rules (fee rules unapproved by default; IN-10 hold).
- Bidder identity visibility policy (IN-18 unresolved).
- Payment settlement, non-payment, relist/second-chance, and dispute outcomes require owner/counsel-approved policies.

## 3. Owner decisions required
- Binding bid rule, bid retraction/correction policy, and non-payment consequences.
- Reserve price disclosure, buy-now/fixed-price behavior (if any), and lot/auction cancellation rules.
- Proxy bidding and anti-sniping enablement and user-facing disclosure text.
- Minimum increments, buyer premium/fees/taxes, and settlement deadlines.
- Dispute/escalation process, seller/buyer suspension appeals (IN-20).

## 4. Legal questions for qualified Canadian counsel
- What disclosures are required for reserve, proxy bidding, anti-sniping, increments, and bid binding effect?
- How should auction contracts be formed and evidenced under applicable e-commerce/consumer laws?
- What rules apply to cancelled auctions, errors, shill bidding/fraud prevention, and enforcement?
- Are there province-specific requirements for consumer auctions, disclosures, or language?

## 5. Unresolved policy issues
- IN-10/IN-18/IN-20 unresolved/held as applicable.
- Auction config includes placeholders/business-approval comments; not production policy approval.
- No published final Auction Rules; no counsel review.

## 6. References to relevant technical evidence
- `docs/PHASE_7_IN_35_TECHNICAL_EVIDENCE_PACKAGE.md`
- `backend/config/auction.php`, `backend/app/Services/AuctionService.php`, `backend/routes/api.php`
- `docs/07-auction-engine-and-business-rules.md`

## 7. Change history
| Version | Date | Author | Change |
|---|---|---|---|
| 0.1 | 2026-11-26 | OpenCode (local draft prep) | Initial factual counsel-review draft created; not reviewed/approved. |
| 0.1.1 | 2026-11-26 | OpenCode (local draft prep) | Factual consistency pass: clarified config defaults are not owner-approved production policy. |

## 8. Required statement
This document is `DRAFT — NOT LEGALLY APPROVED`, not legal advice, not counsel-reviewed, and not approved for publication or external use.
