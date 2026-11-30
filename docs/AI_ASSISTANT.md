# AliAuction Assistant (Ask Ali)

`POST /api/v1/assistant/chat` powers the floating **Ask Ali** panel shown on every
storefront page. It answers questions from this repository's real marketplace data
and configuration. It is not a generic auction chatbot.

## What it can answer

| Area | Examples |
| --- | --- |
| Live marketplace | live auction count, lots ending soon, keyword search across lots |
| Bidding | steps, minimum next bid, verified-email requirement, self-bidding rule |
| Auction rules | lifecycle, reserve, scheduler close, increment, proxy/anti-snipe status |
| Fees & payments | current percentages, approval flags, demo vs Stripe checkout, refunds |
| Viewer data | own active bids, watchlist, open orders and notifications summary |
| Shipping | manual carrier/tracking, pickup, no carrier-rate or label integration |
| Disputes | open from an order, messages, admin/support resolution, refund path |
| Selling | profile, verification documents, listing review, payouts, current limits |
| Accounts | registration, email verification, password reset, sessions, MFA status |
| Shop | fixed-price collector shop, cart, checkout, reviews |
| Project/API | stack, `/api/v1` contract, clients, verification and known limits |

The assistant does **not** place bids, pay, refund, change account settings or read
another user's data. It explains and links to the page where the action happens.

## How a reply is produced

```
message + page
        │
        ▼
AssistantIntentClassifier  (ordered keyword routing)
        │
        ▼
ProjectContext  (bounded live queries)
  ├─ marketplace counts, categories, ending-soon auctions, keyword matches
  ├─ viewer bids/watchlist/orders/notifications (only when signed in)
  └─ policy snapshot from config/auction.php, config/payments.php, config/mfa.php
        │
        ▼
ProjectKnowledge  (verified deterministic answer)
        │
        ├─ optional AssistantLanguageModel: rewrites only the public reference
        │  answer and public context, then falls back on timeout/error
        ▼
reply + suggestions + actions + sources + small context summary
```

### Grounding rules

- Exact facts (fees, policy flags, live auction lists, keyword matches) always use
  the deterministic engine, even when an LLM key is configured.
- Signed-in viewer data (`my bids`, `watchlist`, `orders`) is answered locally and
  **never** included in an external model request.
- The optional model receives only public marketplace context plus the verified
  reference answer. It is instructed not to add facts.
- Prompt-injection attempts are classified as `safety` and return a fixed refusal.
- Replies are capped at 4,000 characters; input is capped at 1,000 characters.
- The API is stateless: the widget keeps the visible thread in `sessionStorage`,
  but conversation history is not forwarded to the external model.

## Configuration

Set these in `backend/.env`:

| Variable | Default | Purpose |
| --- | --- | --- |
| `ASSISTANT_ENABLED` | `true` | Master switch for the endpoint; when off it returns `ASSISTANT_DISABLED` (503) |
| `ASSISTANT_API_KEY` | empty | Optional OpenAI-compatible key; also falls back to `OPENAI_API_KEY` |
| `ASSISTANT_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible base URL |
| `ASSISTANT_MODEL` | `gpt-4o-mini` | Model name |
| `ASSISTANT_TIMEOUT_SECONDS` | `10` | Request timeout; failures fall back locally |
| `ASSISTANT_MAX_OUTPUT_TOKENS` | `600` | Narration cap |
| `ASSISTANT_MAX_MESSAGE_CHARS` | `1000` | Server-side input cap |

Without a key the assistant is fully functional using the grounded engine. No
external request is made.

## API contract

### Request

```http
POST /api/v1/assistant/chat
Content-Type: application/json
Authorization: Bearer <optional Sanctum token>
```

```json
{
  "message": "What auctions are live now?",
  "page": "/search"
}
```

`message` is required. `page` is optional and only labels the current screen. A
valid bearer token adds the viewer's own summary; guests can use the same endpoint.
Each request is independent; the visible conversation is kept client-side only.

### Response

```json
{
  "data": {
    "reply": "There are **12 live auctions** right now…",
    "intent": "live_auctions",
    "suggestions": ["Show lots ending today", "How does bidding work?"],
    "actions": [
      { "label": "1911 Canadian Silver Dollar", "href": "/listings/1911-canadian-silver-dollar" },
      { "label": "Browse all auctions", "href": "/search" }
    ],
    "sources": [],
    "context": {
      "authenticated": false,
      "live_auctions": 12,
      "page": "Auction search"
    }
  },
  "meta": { "request_id": "…" }
}
```

Replies use a small safe subset of Markdown: `**bold**`, backticks, blank-line
paragraphs and `•` bullets. The widget renders links from `actions` and `sources`,
not from raw HTML.

## Rate limits

The named `assistant` limiter allows:

- 20 requests/minute per signed-in user (or per IP for guests)
- 60 requests/minute per IP

## Frontend

`frontend/src/features/assistant/AssistantWidget.tsx`:

- floating launcher and panel in the house style (forest/ink/brass/cream)
- suggested prompts, message log, typing state, retry, reset
- page-aware request (`pathname + search`)
- conversation persisted in `sessionStorage` (max 24 messages)
- Escape closes; input receives focus on open; `role="dialog"` and `aria-live`
- action/source links close the panel and navigate

Mounted in `src/components/layout/Layout.tsx`, so it appears site-wide.

## Verified project facts the assistant states

- Buyer premium and platform commission are **0%**; fee rules are **not approved**
  (`FEE_RULES_APPROVED=false`). Public marketing copy that mentions 8% is not the
  running configuration.
- Proxy bidding (`PROXY_BIDDING_ENABLED=false`) and anti-sniping
  (`ANTI_SNIPING_ENABLED=false`) are implemented but disabled.
- Bid increment defaults to CAD $1.00 and is a placeholder pending approval.
- Local checkout uses the demo gateway; production requires Stripe keys and a
  signed webhook or checkout returns `PAYMENT_PROVIDER_NOT_CONFIGURED`.
- Shipping is manual carrier/tracking entry only; no rates, labels or webhooks.
- MFA exists but is disabled by default; seller document review is not legal KYC.
- Real-time uses REST polling, not WebSockets.

If a policy flag changes, the assistant reads the new value from configuration on
the next request. Update `ProjectKnowledge.php` for product copy that is not driven
by configuration.

## Tests

```bash
cd backend
php artisan test --compact --filter=AssistantTest

cd ../frontend
npx vitest run src/features/assistant/AssistantWidget.test.tsx
```

The backend suite covers guest bidding guidance, live-data grounding, keyword
search, private viewer summaries without other users' data, prompt-injection
refusal, unknown fallback, validation and fee-flag accuracy. The widget test covers
open → send → grounded reply/action rendering and Escape-to-close.
