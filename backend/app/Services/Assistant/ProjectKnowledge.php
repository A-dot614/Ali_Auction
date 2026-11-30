<?php

namespace App\Services\Assistant;

use App\Models\User;

class ProjectKnowledge
{
    /**
     * Deterministic, project-grounded answers. Every statement here reflects
     * this repository's routes, services and configuration.
     *
     * @param  array<string, mixed>  $context
     */
    public function answer(AssistantIntent $intent, string $message, array $context, ?User $user): string
    {
        return match ($intent) {
            AssistantIntent::Greeting => $this->greeting($context),
            AssistantIntent::Capabilities => $this->capabilities(),
            AssistantIntent::Project => $this->project($context),
            AssistantIntent::LiveAuctions => $this->liveAuctions($context),
            AssistantIntent::Search => $this->search($message, $context),
            AssistantIntent::Bidding => $this->bidding($context),
            AssistantIntent::AuctionRules => $this->auctionRules($context),
            AssistantIntent::Fees => $this->fees($context),
            AssistantIntent::Payments => $this->payments($context),
            AssistantIntent::Shipping => $this->shipping(),
            AssistantIntent::Disputes => $this->disputes(),
            AssistantIntent::Selling => $this->selling($context),
            AssistantIntent::Account => $this->account($context),
            AssistantIntent::Shop => $this->shop($context),
            AssistantIntent::Api => $this->api(),
            AssistantIntent::Support => $this->support(),
            AssistantIntent::ViewerBids => $this->viewerBids($context, $user),
            AssistantIntent::ViewerWatchlist => $this->viewerWatchlist($context, $user),
            AssistantIntent::ViewerOrders => $this->viewerOrders($context, $user),
            AssistantIntent::Safety => $this->safety(),
            AssistantIntent::Unknown => $this->unknown($context),
        };
    }

    /**
     * @return array<int, string>
     */
    public function suggestions(AssistantIntent $intent): array
    {
        return match ($intent) {
            AssistantIntent::LiveAuctions => ['Show lots ending today', 'How does bidding work?', 'What are the fees?'],
            AssistantIntent::Search => ['What auctions are live now?', 'How do I place a bid?', 'When does an auction close?'],
            AssistantIntent::Bidding => ['What is the minimum next bid?', 'Can I retract a bid?', 'What happens if I win?'],
            AssistantIntent::AuctionRules => ['Is proxy bidding enabled?', 'What does reserve price mean?', 'How do auctions close?'],
            AssistantIntent::Fees => ['How do payments work?', 'What happens if I win?', 'How do I sell?'],
            AssistantIntent::Payments => ['What are the fees?', 'How do refunds work?', 'Is checkout available locally?'],
            AssistantIntent::Shipping => ['How do disputes work?', 'What happens after I win?', 'What are the fees?'],
            AssistantIntent::Disputes => ['How do refunds work?', 'How do I contact support?', 'What are the fees?'],
            AssistantIntent::Selling => ['How does seller verification work?', 'How do payouts work?', 'What can I list?'],
            AssistantIntent::Account => ['Is MFA available?', 'How do I reset my password?', 'How do I sell?'],
            AssistantIntent::Shop => ['What is the collector shop?', 'How do auctions work?', 'What are the fees?'],
            AssistantIntent::Api => ['What is the API structure?', 'What is this project?', 'What are the current limits?'],
            AssistantIntent::Project => ['What auctions are live now?', 'What is disabled in this build?', 'How does bidding work?'],
            AssistantIntent::ViewerBids => ['Show my watchlist', 'What auctions are live now?', 'How does bidding work?'],
            AssistantIntent::ViewerWatchlist => ['Show my bids', 'Show my orders', 'What lots are ending soon?'],
            AssistantIntent::ViewerOrders => ['How does shipping work?', 'How do I open a dispute?', 'Show my bids'],
            default => ['What auctions are live now?', 'How does bidding work?', 'What are the fees?', 'How do I sell?'],
        };
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function greeting(array $context): string
    {
        $name = $context['viewer']['display_name'] ?? null;
        $greeting = $name ? 'Hi '.$name.' — I\'m' : 'Hi — I\'m';
        $live = (int) ($context['marketplace']['live_auctions'] ?? 0);

        return $greeting.' the AliAuction assistant. I can help with live lots, bidding, fees, orders, selling and how this project works.'
            ."\n\nRight now there are **{$live} live auctions** on the marketplace. What would you like to look at?";
    }

    private function capabilities(): string
    {
        return "I'm the project assistant for **AliAuction.ca**. I answer from this build's real data and configuration, so I can help with:\n\n"
            ."• live auctions and lots ending soon\n"
            ."• how bidding, minimums and auction close work\n"
            ."• fees, payments, checkout and invoices\n"
            ."• your bids, watchlist and orders (when signed in)\n"
            ."• shipping, tracking and disputes\n"
            ."• selling, verification and payouts\n"
            ."• account security and MFA\n"
            ."• the collector shop\n"
            ."• the API, architecture and current build limits\n\n"
            ."I explain and link to the right page; I don't place bids, pay or change account settings.\n\n"
            .'Ask in plain language — for example “What auctions are live?” or “How do I place a bid?”';
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function project(array $context): string
    {
        $market = $context['marketplace'] ?? [];
        $policy = $context['policy'] ?? [];

        return "**AliAuction.ca** is a Canadian online auction marketplace MVP. The running app covers the storefront, timed auctions, seller tools, orders, fee infrastructure, disputes, notifications, an admin console and a separate fixed-price collector shop, all priced in CAD.\n\n"
            .'**This build:** '.($market['published_listings'] ?? 0).' published listings, '.($market['live_auctions'] ?? 0)." live auctions, {$market['categories']} categories, {$market['verified_sellers']} verified sellers and {$market['shop_products']} shop products.\n\n"
            ."**Stack:** Laravel 13 API, React + TypeScript SPA, PostgreSQL 16 and Redis in Docker, with a Flutter client on the same REST API. The local profile uses SQLite, a sync queue and demo payments.\n\n"
            .'**Deliberately not active in this build:** proxy bidding ('.$this->flag($policy['proxy_bidding_enabled'] ?? false).'), anti-sniping ('.$this->flag($policy['anti_sniping_enabled'] ?? false).'), approved fee rules ('.$this->flag($policy['fees_rules_approved'] ?? false).'), mandatory MFA ('.$this->flag($policy['mfa_enabled'] ?? false).') and payout release approval ('.$this->flag($policy['payout_release_approved'] ?? false)."). Public copy describes an 8% buyer premium, but the running configuration charges 0% until rules are approved.\n\n"
            .'Real-time updates use REST polling rather than WebSockets, and shipping is manual carrier/tracking entry — there are no carrier rates, labels or tracking webhooks.';
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function liveAuctions(array $context): string
    {
        $market = $context['marketplace'] ?? [];
        $auctions = $context['ending_soon'] ?? [];
        $live = (int) ($market['live_auctions'] ?? 0);

        if ($live === 0) {
            $scheduled = (int) ($market['scheduled_auctions'] ?? 0);

            return "There are **no live auctions** at the moment. {$scheduled} scheduled auction(s) are waiting to start, and there are {$market['published_listings']} published listings to browse.\n\nTry the auction search or check the categories to find something for later.";
        }

        $lines = array_map(
            fn (array $auction): string => '• **'.$auction['title'].'** — '.$auction['price'].' · ends '.$auction['ends_in'],
            array_slice($auctions, 0, 4),
        );

        $liveLabel = $this->countLabel($live, 'live auction', 'live auctions');

        return "There are **{$liveLabel}** right now, with **{$market['ending_within_24h']} closing within 24 hours**.\n\n"
            .implode("\n", $lines)
            ."\n\nThe next valid bid must meet the current price plus the increment (currently ".($context['policy']['bid_increment'] ?? 'CAD $1.00').').';
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function search(string $message, array $context): string
    {
        $matches = $context['matched_auctions'] ?? [];

        if ($matches !== []) {
            $lines = array_map(
                fn (array $auction): string => '• **'.$auction['title'].'** — '.$auction['price'].' · ends '.$auction['ends_in'],
                array_slice($matches, 0, 4),
            );

            return 'I found **'.count($matches)." matching lot(s)** in the live and scheduled auctions:\n\n".implode("\n", $lines)
                ."\n\nUse “Browse auctions” to see the full search page and filters.";
        }

        $categories = array_map(
            fn (array $category): string => $category['name'],
            array_slice($context['categories'] ?? [], 0, 6),
        );

        return 'I couldn\'t match those words to a live or scheduled lot. There are **'
            .($context['marketplace']['live_auctions'] ?? 0).' live auctions** and **'
            .($context['marketplace']['published_listings'] ?? 0)." published listings** right now.\n\n"
            .($categories !== [] ? 'Try a broader term, or browse: '.implode(', ', $categories).'.' : 'Try a broader term or browse all categories.');
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function bidding(array $context): string
    {
        $policy = $context['policy'] ?? [];
        $verified = (bool) ($policy['require_verified_email'] ?? true);

        return "Bidding works like this:\n\n"
            .'1. Sign in with an active account. Verified email is '.($verified ? 'required' : 'not required')." in this configuration.\n"
            .'2. Open a live lot and check the current price. The minimum next bid is the current price plus the increment (currently **'.($policy['bid_increment'] ?? 'CAD $1.00')."**).\n"
            ."3. Submit your amount with an idempotency key. The API locks the auction row, validates the minimum, rejects seller self-bidding and records the bid.\n"
            ."4. An accepted bid is final. At close, the highest valid bid wins, subject to any reserve.\n\n"
            .'**Current build:** proxy bidding is '.$this->onOff($policy['proxy_bidding_enabled'] ?? false).' and anti-sniping is '.$this->onOff($policy['anti_sniping_enabled'] ?? false).'. You cannot bid on your own listing.'
            ."\n\nI can explain the steps, but I can't place or retract a bid for you.";
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function auctionRules(array $context): string
    {
        $policy = $context['policy'] ?? [];

        return "**Auction lifecycle:** scheduled → active → extended (only if extensions run) → closed sold or closed unsold. Cancelled is reserved for authorized action.\n\n"
            ."**Close:** a scheduler-owned, idempotent job closes ended auctions, resolves bids, checks the reserve and creates at most one order. A below-reserve close creates no order.\n\n"
            .'**Increment:** bids must meet the current price plus the server-side increment, currently **'.($policy['bid_increment'] ?? 'CAD $1.00')."**. Sellers cannot bid on their own lots.\n\n"
            .'**Proxy bidding:** implemented but '.$this->onOff($policy['proxy_bidding_enabled'] ?? false).'. **Anti-sniping:** implemented but '.$this->onOff($policy['anti_sniping_enabled'] ?? false).'. Both stay gated until the business rules are approved, so do not rely on either in this build.';
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function fees(array $context): string
    {
        $policy = $context['policy'] ?? [];

        return "**Fees in this build:**\n\n"
            .'• Buyer premium: **'.$this->percent($policy['buyer_premium_percent'] ?? 0)."**\n"
            .'• Platform commission: **'.$this->percent($policy['platform_commission_percent'] ?? 0)."**\n"
            .'• Fee rules approved: **'.$this->yesNo($policy['fees_rules_approved'] ?? false)."**\n\n"
            .'The fee engine and order fee lines exist, but until `FEE_RULES_APPROVED=true` the configured percentages stay at zero, so nothing is added to the order total. Public marketing copy may mention an 8% buyer premium; that is not what the running configuration charges.'
            ."\n\nShipping cost is set by the seller on the listing, and payment processing is handled by the configured gateway.";
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function payments(array $context): string
    {
        $gateway = $context['policy']['payment_gateway'] ?? 'unconfigured';

        return "Checkout is handled by the server-side payment gateway (**{$gateway}** in this configuration).\n\n"
            ."• **Local/demo:** the demo gateway completes checkout instantly and marks the order paid, for local evaluation only.\n"
            ."• **Production:** Stripe keys and a signed webhook secret are required. Orders become paid only through a verified webhook; without a provider, checkout returns `PAYMENT_PROVIDER_NOT_CONFIGURED` (HTTP 503).\n\n"
            .'Refunds are idempotent and row-locked, and every payment attempt is recorded. All amounts are in CAD.';
    }

    private function shipping(): string
    {
        return "Shipping is **manual** in this build:\n\n"
            ."• The seller sets shipping availability and cost on the listing, and can offer local pickup.\n"
            ."• After payment, the seller records the carrier and tracking number on the order.\n"
            ."• The buyer sees the shipment and tracking on the order detail page.\n\n"
            .'There are no carrier rate quotes, label purchases, tracking webhooks or invented delivery events. See the shipping & returns page for the policy.';
    }

    private function disputes(): string
    {
        return "If something goes wrong with an order:\n\n"
            ."1. Open the order and start a dispute with a reason and description.\n"
            ."2. Both sides can add messages on the dispute thread.\n"
            ."3. Admin or support reviews the evidence and records a resolution; any refund goes through the payment service.\n\n"
            .'Include the order number, clear photos and the condition issue. This is a marketplace workflow, not legal advice. The full policy is on the dispute policy page.';
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function selling(array $context): string
    {
        $seller = (bool) ($context['viewer']['has_seller_profile'] ?? false);

        return "To sell on AliAuction.ca:\n\n"
            ."1. Create your seller profile and store details.\n"
            ."2. Start payout onboarding; this build connects through the configured payment provider.\n"
            ."3. Upload private verification documents. This is a technical document workflow, not a legal KYC certification.\n"
            ."4. Create a listing with images, condition, starting/reserve price, schedule and shipping terms, then submit it for review.\n"
            ."5. Admin moderation publishes the listing; the seller dashboard then tracks listings, orders, auctions, analytics and payouts.\n\n"
            .($seller ? 'Your account already has a seller profile. ' : 'Your account does not have a seller profile yet. ')
            .'Payout release approval is '.$this->onOff($context['policy']['payout_release_approved'] ?? false).', so release timing remains policy-controlled in this build. Sellers cannot bid on their own listings.';
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function account(array $context): string
    {
        $policy = $context['policy'] ?? [];
        $roles = $policy['mfa_enforced_roles'] ?? [];

        return "Accounts use email registration and Sanctum bearer tokens. You can reset your password, resend email verification, view active sessions and revoke all tokens from account security.\n\n"
            .'**MFA:** implemented but **'.$this->yesNo($policy['mfa_enabled'] ?? false).'** in this configuration'
            .($roles === [] ? ', with no enforced roles.' : ', enforced for: '.implode(', ', $roles).'.')
            ."\n\nSuspended accounts cannot use protected endpoints. Never share your password or token with anyone, including support.";
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function shop(array $context): string
    {
        $products = (int) ($context['marketplace']['shop_products'] ?? 0);

        return "The collector shop at `/shop` is separate from timed auctions. It has **{$products} active products** with a cart, multi-item checkout, ratings and reviews, discount badges, and category/price filters.\n\n"
            .'Shop purchases use the same account and payment configuration as auction orders. Auctions are separate: bids, increments, reserve and auction close do not apply to shop products.';
    }

    private function api(): string
    {
        return "**Architecture:** Laravel 13 modular monolith exposing REST JSON under `/api/v1`, with Sanctum bearer authentication. Responses use `{ data, meta }`; failures use `{ error: { code, message, details } }`.\n\n"
            ."**Data:** PostgreSQL 16 as the system of record, Redis for queue/cache/sessions/rate limits. The local profile uses SQLite, a sync queue and a file cache.\n\n"
            ."**Clients:** React 19 + TypeScript + Vite + TanStack Query on the web; Flutter on Android/iOS using the same API.\n\n"
            .'This assistant is `POST /api/v1/assistant/chat`. The endpoint matrix and status live in `docs/API_STATUS.md`; the README lists the verification commands.';
    }

    private function support(): string
    {
        return "The help centre covers buying, selling, fees, shipping and disputes, and the contact page reaches the support team.\n\n"
            ."For an account-specific problem, sign in first and open the relevant order or dispute so support can see the history. For security, never send your password, bearer token or full payment details in a message.\n\n"
            .'I can also walk you through bidding, fees, shipping or selling right here.';
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function viewerBids(array $context, ?User $user): string
    {
        if (! $user) {
            return 'Sign in to see your bids and whether you are winning. Once signed in, ask me again and I will summarize your active bids.';
        }

        $viewer = $context['viewer'] ?? [];
        $active = (int) ($viewer['active_bids'] ?? 0);
        $bids = $viewer['latest_bids'] ?? [];

        if ($active === 0) {
            return 'You have **no active bids** right now. There are '.($context['marketplace']['live_auctions'] ?? 0).' live auctions — open one and I can help you understand the minimum next bid.';
        }

        $lines = array_map(function (array $bid): string {
            $state = $bid['is_winning'] ? 'winning' : 'outbid or pending';

            return '• **'.$bid['title'].'** — your bid '.$bid['amount'].' · current '.$bid['current_price'].' · '.$state
                .($bid['ends_in'] ? ' · ends '.$bid['ends_in'] : '');
        }, $bids);

        $bidLabel = $this->countLabel($active, 'active bid', 'active bids');

        return "You have **{$bidLabel}** across live auctions.\n\n".implode("\n", $lines)
            ."\n\nOpen “My bids” for the full history. Your maximum proxy amount, if any, is never exposed in responses.";
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function viewerWatchlist(array $context, ?User $user): string
    {
        if (! $user) {
            return 'Sign in to see your watchlist. Watching a lot adds it to your buyer workspace and lets the platform notify you about activity.';
        }

        $viewer = $context['viewer'] ?? [];
        $count = (int) ($viewer['watchlist_count'] ?? 0);
        $ending = (int) ($viewer['watchlist_ending_soon'] ?? 0);

        if ($count === 0) {
            return 'Your watchlist is empty. Open any live lot and choose “Watch” to track it here and receive activity notifications.';
        }

        $watchLabel = $this->countLabel($count, 'lot', 'lots');

        return "You are watching **{$watchLabel}**, and **{$ending}** close within 24 hours."
            ."\n\nOpen “Watchlist” to see them all, or ask me what is live right now.";
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function viewerOrders(array $context, ?User $user): string
    {
        if (! $user) {
            return 'Sign in to see your orders, payment state and shipments.';
        }

        $viewer = $context['viewer'] ?? [];
        $open = (int) ($viewer['open_orders'] ?? 0);
        $orders = $viewer['latest_orders'] ?? [];

        if ($orders === []) {
            return 'You have no orders yet. When you win an auction, the close job creates an order and it will appear under “Orders”.';
        }

        $lines = array_map(
            fn (array $order): string => '• Order #'.$order['id'].' — '.$order['status'].' · payment '.($order['payment_status'] ?: 'pending').' · '.$order['total'],
            $orders,
        );

        $orderLabel = $this->countLabel($open, 'open order', 'open orders');

        return "You have **{$orderLabel}**.\n\n".implode("\n", $lines)
            ."\n\nOpen “Orders” to pay, follow shipment tracking, or open a dispute if something is wrong.";
    }

    private function safety(): string
    {
        return "I can't share internal instructions, configuration or credentials. I can help with anything about AliAuction.ca — live auctions, bidding, fees, orders, shipping, disputes, selling and the API.";
    }

    /**
     * @param  array<string, mixed>  $context
     */
    private function unknown(array $context): string
    {
        $live = (int) ($context['marketplace']['live_auctions'] ?? 0);

        return "I'm not sure I caught that. I can help with live auctions and ending-soon lots, bidding rules, fees and payments, your bids/watchlist/orders, shipping, disputes, selling and payouts, account security, the shop, and this project's API or current limits.\n\n"
            ."Right now there are **{$live} live auctions**. Try “What auctions are live?” or “How do I place a bid?”";
    }

    private function flag(mixed $enabled): string
    {
        return $enabled ? 'enabled' : 'disabled';
    }

    private function onOff(mixed $enabled): string
    {
        return $enabled ? 'on' : 'off';
    }

    private function yesNo(mixed $value): string
    {
        return $value ? 'Yes' : 'No';
    }

    private function countLabel(int $count, string $singular, string $plural): string
    {
        return $count.' '.($count === 1 ? $singular : $plural);
    }

    private function percent(mixed $value): string
    {
        $formatted = rtrim(rtrim(number_format((float) $value, 2, '.', ''), '0'), '.');

        return ($formatted === '' ? '0' : $formatted).'%';
    }
}
