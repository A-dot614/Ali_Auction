<?php

namespace App\Services\Assistant;

enum AssistantIntent: string
{
    case Greeting = 'greeting';
    case Capabilities = 'capabilities';
    case Project = 'project';
    case LiveAuctions = 'live_auctions';
    case Search = 'search';
    case Bidding = 'bidding';
    case AuctionRules = 'auction_rules';
    case Fees = 'fees';
    case Payments = 'payments';
    case Shipping = 'shipping';
    case Disputes = 'disputes';
    case Selling = 'selling';
    case Account = 'account';
    case Shop = 'shop';
    case Api = 'api';
    case Support = 'support';
    case ViewerBids = 'viewer_bids';
    case ViewerWatchlist = 'viewer_watchlist';
    case ViewerOrders = 'viewer_orders';
    case Safety = 'safety';
    case Unknown = 'unknown';

    /**
     * Intents that touch the signed-in viewer's private data. These are always
     * answered by the local grounded engine and never sent to an external LLM.
     */
    public function isPrivate(): bool
    {
        return in_array($this, [
            self::ViewerBids,
            self::ViewerWatchlist,
            self::ViewerOrders,
        ], true);
    }

    /**
     * Exact-fact intents use the deterministic engine even when an LLM is
     * configured, so prices, policy flags and auction lists cannot drift.
     */
    public function allowsGenerativeAnswer(): bool
    {
        return ! $this->isPrivate() && ! in_array($this, [
            self::Safety,
            self::Fees,
            self::AuctionRules,
            self::LiveAuctions,
            self::Search,
            self::Greeting,
            self::Selling,
        ], true);
    }
}
