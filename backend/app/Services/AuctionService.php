<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Jobs\CloseAuction;
use App\Models\Auction;
use App\Models\AuctionEvent;
use App\Models\Bid;
use App\Models\Order;
use App\Models\OutboxEvent;
use App\Models\ProxyBid;
use App\Models\User;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class AuctionService
{
    public function __construct(
        private readonly OrderService $orders,
        private readonly NotificationService $notifications,
        private readonly AuditService $audit,
    ) {}

    /**
     * Places a manual bid. PostgreSQL row locking on the auction serializes
     * all bid paths; the unique request_id index is the final guard against
     * duplicate submissions.
     *
     * @return array{bid: Bid, auction: Auction}
     */
    public function placeBid(Auction $auction, User $bidder, int $amountMinor, string $requestId, string $currency = 'CAD'): array
    {
        try {
            return DB::transaction(function () use ($auction, $bidder, $amountMinor, $requestId, $currency): array {
                /** @var Auction $locked */
                $locked = Auction::whereKey($auction->id)->lockForUpdate()->firstOrFail();

                $existing = Bid::where('request_id', $requestId)->first();

                if ($existing !== null) {
                    $this->assertIdempotencyOwner($existing->auction_id, $existing->bidder_user_id, $locked->id, $bidder->id);

                    return ['bid' => $existing, 'auction' => $locked];
                }

                $this->assertBidderEligible($locked, $bidder);
                $this->assertOpen($locked);

                if ($currency !== $locked->currency) {
                    throw DomainException::unprocessable('Bid currency does not match the auction.', 'CURRENCY_MISMATCH');
                }

                if ($amountMinor > (int) config('auction.proxy_bidding.maximum_bid_minor')) {
                    throw DomainException::unprocessable('The bid amount exceeds the platform limit.', 'BID_TOO_HIGH');
                }

                $minimum = $locked->minimumNextBidMinor();

                if ($amountMinor < $minimum) {
                    throw DomainException::unprocessable(
                        "Bid must be at least {$minimum} minor units.",
                        'BID_TOO_LOW',
                        ['minimum_bid_minor' => $minimum],
                    );
                }

                $bid = $this->recordBid($locked, $bidder, $amountMinor, $requestId, 'manual');

                if ((bool) config('auction.proxy_bidding.enabled')) {
                    $this->resolveProxyBids($locked);
                }

                $this->maybeExtend($locked);

                return ['bid' => $bid, 'auction' => $locked->fresh()];
            });
        } catch (QueryException $exception) {
            return $this->recoverIdempotentBid($exception, $requestId, $auction->id, $bidder->id);
        }
    }

    /**
     * Stores a confidential proxy maximum and resolves the public bid chain.
     *
     * @return array{proxy_bid: ProxyBid, bid: Bid|null, auction: Auction}
     */
    public function placeProxyBid(Auction $auction, User $bidder, int $maximumMinor, string $requestId, string $currency = 'CAD'): array
    {
        if (! (bool) config('auction.proxy_bidding.enabled')) {
            throw DomainException::conflict(
                'Proxy bidding is not enabled until its rules are approved.',
                'NOT_IMPLEMENTED_PENDING_DECISION',
            );
        }

        try {
            return DB::transaction(function () use ($auction, $bidder, $maximumMinor, $requestId, $currency): array {
                /** @var Auction $locked */
                $locked = Auction::whereKey($auction->id)->lockForUpdate()->firstOrFail();

                $existing = ProxyBid::where('request_id', $requestId)->first();

                if ($existing !== null) {
                    $this->assertIdempotencyOwner($existing->auction_id, $existing->bidder_user_id, $locked->id, $bidder->id);

                    return [
                        'proxy_bid' => $existing,
                        'bid' => Bid::where('auction_id', $locked->id)->orderByDesc('id')->first(),
                        'auction' => $locked,
                    ];
                }

                $this->assertBidderEligible($locked, $bidder);
                $this->assertOpen($locked);

                if ($currency !== $locked->currency) {
                    throw DomainException::unprocessable('Bid currency does not match the auction.', 'CURRENCY_MISMATCH');
                }

                if ($maximumMinor > (int) config('auction.proxy_bidding.maximum_bid_minor')) {
                    throw DomainException::unprocessable('The maximum bid exceeds the platform limit.', 'BID_TOO_HIGH');
                }

                $minimum = $locked->minimumNextBidMinor();

                if ($maximumMinor < $minimum) {
                    throw DomainException::unprocessable(
                        "Maximum bid must be at least {$minimum} minor units.",
                        'BID_TOO_LOW',
                        ['minimum_bid_minor' => $minimum],
                    );
                }

                $proxyBid = ProxyBid::updateOrCreate(
                    ['auction_id' => $locked->id, 'bidder_user_id' => $bidder->id],
                    [
                        'maximum_minor' => $maximumMinor,
                        'currency' => $locked->currency,
                        'status' => 'active',
                        'request_id' => $requestId,
                        'accepted_at' => now(),
                    ],
                );

                $newBid = $this->resolveProxyBids($locked);
                $this->maybeExtend($locked);
                $this->audit->record('auction.proxy_maximum_set', 'auction', (string) $locked->id, [
                    'proxy_bid_id' => $proxyBid->id,
                ]);

                return [
                    'proxy_bid' => $proxyBid,
                    'bid' => $newBid,
                    'auction' => $locked->fresh(),
                ];
            });
        } catch (QueryException $exception) {
            $existing = ProxyBid::where('request_id', $requestId)->first();

            if ($existing !== null && $existing->auction_id === $auction->id && $existing->bidder_user_id === $bidder->id) {
                return [
                    'proxy_bid' => $existing,
                    'bid' => Bid::where('auction_id', $auction->id)->orderByDesc('id')->first(),
                    'auction' => Auction::findOrFail($auction->id),
                ];
            }

            throw $exception;
        }
    }

    public function activateDueAuctions(): int
    {
        $activated = 0;
        $now = now();

        Auction::where('status', 'scheduled')
            ->where('starts_at', '<=', $now)
            ->select('id')
            ->chunkById(100, function ($auctions) use (&$activated): void {
                foreach ($auctions as $candidate) {
                    DB::transaction(function () use ($candidate, &$activated): void {
                        /** @var Auction $auction */
                        $auction = Auction::whereKey($candidate->id)->lockForUpdate()->firstOrFail();

                        if ($auction->status !== 'scheduled' || $auction->listing->status !== 'published') {
                            return;
                        }

                        $auction->update(['status' => 'active']);
                        $activated++;

                        $this->auctionEvent($auction, 'auction.activated', ['auction_id' => $auction->id]);
                        $this->outbox($auction, 'auction.activated', ['auction_id' => $auction->id]);
                    });
                }
            });

        return $activated;
    }

    /**
     * Idempotent close. Re-running with the same auction never creates a second order.
     */
    public function closeAuction(int $auctionId): ?Order
    {
        try {
            return DB::transaction(function () use ($auctionId): ?Order {
                /** @var Auction $auction */
                $auction = Auction::whereKey($auctionId)->lockForUpdate()->firstOrFail();

                if (in_array($auction->status, ['closed_sold', 'closed_unsold', 'cancelled'], true)) {
                    return $auction->order;
                }

                if (now()->lessThan($auction->ends_at)) {
                    throw DomainException::conflict('The auction has not ended yet.', 'AUCTION_NOT_ENDED');
                }

                if ((bool) config('auction.proxy_bidding.enabled')) {
                    $this->resolveProxyBids($auction);
                }

                /** @var Bid|null $winningBid */
                $winningBid = $auction->bids()
                    ->orderByDesc('amount_minor')
                    ->orderBy('accepted_at')
                    ->orderBy('id')
                    ->first();

                $reserveMet = $auction->reserve_price_minor === null
                    || ($winningBid !== null && $winningBid->amount_minor >= $auction->reserve_price_minor);

                $sold = $winningBid !== null && $reserveMet;

                $auction->update([
                    'status' => $sold ? 'closed_sold' : 'closed_unsold',
                    'winning_bid_id' => $sold ? $winningBid->id : null,
                    'closed_at' => now(),
                ]);

                $order = null;

                if ($sold) {
                    $order = $this->orders->createFromAuction($auction, $winningBid);
                }

                $auction->listing->update(['status' => $sold ? 'sold' : 'expired']);

                $this->auctionEvent($auction, $sold ? 'auction.closed_sold' : 'auction.closed_unsold', [
                    'winning_bid_id' => $winningBid?->id,
                    'order_id' => $order?->id,
                    'final_price_minor' => $winningBid?->amount_minor,
                ]);
                $this->outbox($auction, $sold ? 'auction.closed_sold' : 'auction.closed_unsold', [
                    'auction_id' => $auction->id,
                    'winning_bid_id' => $winningBid?->id,
                    'order_id' => $order?->id,
                    'final_price_minor' => $winningBid?->amount_minor,
                ]);

                $this->audit->record('auction.closed', 'auction', (string) $auction->id, [
                    'status' => $auction->status,
                    'winning_bid_id' => $winningBid?->id,
                ]);

                DB::afterCommit(function () use ($auction, $winningBid, $sold, $order): void {
                    $sellerUser = $auction->listing->seller->user;

                    if ($winningBid !== null && $sold) {
                        $this->notifications->notify(
                            $winningBid->bidder,
                            'auction.won',
                            'You won an auction',
                            'Congratulations. Your winning order is ready for checkout.',
                            ['order_id' => $order?->id, 'auction_id' => $auction->id],
                        );
                        $this->notifications->notify(
                            $sellerUser,
                            'auction.sold',
                            'Your auction sold',
                            'Your auction has closed with a winning bid.',
                            ['order_id' => $order?->id, 'auction_id' => $auction->id],
                        );
                    } else {
                        foreach ($auction->bids->pluck('bidder')->unique('id') as $bidder) {
                            $this->notifications->notify(
                                $bidder,
                                'auction.lost',
                                'Auction ended',
                                'The auction you participated in has ended without a sale.',
                                ['auction_id' => $auction->id],
                            );
                        }
                    }
                });

                return $order;
            });
        } catch (QueryException $exception) {
            $auction = Auction::findOrFail($auctionId);

            if (in_array($auction->status, ['closed_sold', 'closed_unsold', 'cancelled'], true)) {
                return $auction->order;
            }

            throw $exception;
        }
    }

    /**
     * Deterministic proxy resolution: the highest confidential maximum that
     * can beat the current public price becomes the leader. Ties are resolved
     * in favour of the maximum submitted earliest (accepted_at, then id).
     * Every public step is recorded as a bid; maximums are never exposed.
     */
    private function resolveProxyBids(Auction $auction): ?Bid
    {
        $lastBid = null;
        $increment = max(1, $auction->bid_increment_minor);

        for ($step = 0; $step < 50; $step++) {
            /** @var Bid|null $leader */
            $leader = $auction->bids()
                ->orderByDesc('amount_minor')
                ->orderBy('accepted_at')
                ->orderBy('id')
                ->first();

            $currentPrice = $leader?->amount_minor ?? $auction->current_price_minor;
            $minimum = $currentPrice > 0 ? $currentPrice + $increment : $auction->starting_price_minor;

            // When the current leader is itself a proxy bidder, a challenger can
            // only take the lead with a strictly higher maximum. This makes an
            // exact-tie resolve in favour of the maximum submitted earliest.
            /** @var int|null $leaderMaximum */
            $leaderMaximum = $leader === null ? null : ProxyBid::where('auction_id', $auction->id)
                ->where('bidder_user_id', $leader->bidder_user_id)
                ->where('status', 'active')
                ->value('maximum_minor');

            $challengerQuery = ProxyBid::where('auction_id', $auction->id)
                ->where('status', 'active')
                ->where('bidder_user_id', '!=', $leader?->bidder_user_id ?? 0)
                ->where('maximum_minor', '>=', $minimum)
                ->orderByDesc('maximum_minor')
                ->orderBy('accepted_at')
                ->orderBy('id');

            if ($leaderMaximum !== null) {
                $challengerQuery->where('maximum_minor', '>', $leaderMaximum);
            }

            /** @var ProxyBid|null $challenger */
            $challenger = $challengerQuery->first();

            if ($challenger === null) {
                return $lastBid;
            }

            $amount = min($challenger->maximum_minor, $minimum);
            $bidder = $challenger->bidder;

            if ($bidder === null || $bidder->status !== 'active') {
                $challenger->update(['status' => 'inactive']);

                continue;
            }

            $lastBid = $this->recordBid(
                $auction,
                $bidder,
                $amount,
                (string) Str::uuid(),
                'proxy',
            );
        }

        return $lastBid;
    }

    private function assertOpen(Auction $auction): void
    {
        $now = now();

        if (! in_array($auction->status, ['active', 'extended'], true)) {
            if ($auction->status === 'scheduled'
                && $auction->starts_at->lessThanOrEqualTo($now)
                && $auction->listing->status === 'published') {
                $auction->update(['status' => 'active']);
            } else {
                throw DomainException::conflict('This auction is not open for bidding.', 'AUCTION_NOT_OPEN');
            }
        }

        if ($now->lessThan($auction->starts_at)) {
            throw DomainException::conflict('This auction has not started yet.', 'AUCTION_NOT_STARTED');
        }

        if ($now->greaterThanOrEqualTo($auction->ends_at)) {
            CloseAuction::dispatch($auction->id)->afterCommit();

            throw DomainException::conflict('This auction has ended.', 'AUCTION_CLOSED');
        }
    }

    private function recordBid(Auction $auction, User $bidder, int $amountMinor, string $requestId, string $bidType): Bid
    {
        /** @var int|null $previousLeaderId */
        $previousLeaderId = $auction->bids()
            ->orderByDesc('amount_minor')
            ->orderBy('accepted_at')
            ->orderBy('id')
            ->value('bidder_user_id');

        /** @var Bid $bid */
        $bid = Bid::create([
            'auction_id' => $auction->id,
            'bidder_user_id' => $bidder->id,
            'amount_minor' => $amountMinor,
            'currency' => $auction->currency,
            'bid_type' => $bidType,
            'request_id' => $requestId,
            'accepted_at' => now(),
        ]);

        // Keep the leader pointer consistent with the accepted-bid chain so
        // clients can show the current leading bidder before the auction closes.
        $auction->update([
            'current_price_minor' => $amountMinor,
            'winning_bid_id' => $bid->id,
        ]);

        $this->auctionEvent($auction, 'auction.bid.accepted', [
            'bid_id' => $bid->id,
            'amount_minor' => $amountMinor,
            'bid_type' => $bidType,
        ], $bidder->id);
        $this->outbox($auction, 'auction.bid.accepted', [
            'auction_id' => $auction->id,
            'bid_id' => $bid->id,
            'amount_minor' => $amountMinor,
            'public_current_price_minor' => $amountMinor,
            'accepted_at' => $bid->accepted_at->toIso8601String(),
        ]);

        if ($previousLeaderId !== null && $previousLeaderId !== $bidder->id) {
            $previousBidder = User::find($previousLeaderId);

            if ($previousBidder !== null) {
                $this->notifications->notify(
                    $previousBidder,
                    'auction.outbid',
                    'You have been outbid',
                    'A new bid of '.$amountMinor.' minor units was accepted on an auction you follow.',
                    ['auction_id' => $auction->id, 'listing_id' => $auction->listing_id],
                );
            }
        }

        $this->audit->record('auction.bid_accepted', 'auction', (string) $auction->id, [
            'bid_id' => $bid->id,
            'amount_minor' => $amountMinor,
            'bid_type' => $bidType,
        ]);

        return $bid;
    }

    private function maybeExtend(Auction $auction): void
    {
        if (! (bool) config('auction.anti_sniping.enabled')) {
            return;
        }

        $threshold = $auction->extension_threshold_seconds ?? (int) config('auction.anti_sniping.threshold_seconds');
        $duration = $auction->extension_duration_seconds ?? (int) config('auction.anti_sniping.duration_seconds');
        $maximum = $auction->max_extensions ?? (int) config('auction.anti_sniping.max_extensions');

        if ($threshold <= 0 || $duration <= 0 || $auction->extension_count >= $maximum) {
            return;
        }

        $now = now();

        if ($now->lessThan($auction->ends_at->copy()->subSeconds($threshold))) {
            return;
        }

        $originalEndsAt = $auction->original_ends_at ?? $auction->ends_at;
        $newEndsAt = $now->copy()->addSeconds($duration);

        if ($auction->ends_at->greaterThan($newEndsAt)) {
            $newEndsAt = $auction->ends_at->copy();
        }

        $auction->update([
            'original_ends_at' => $originalEndsAt,
            'ends_at' => $newEndsAt,
            'extension_count' => $auction->extension_count + 1,
            'status' => 'extended',
        ]);

        $this->auctionEvent($auction, 'auction.extended', [
            'previous_ends_at' => $originalEndsAt->toIso8601String(),
            'new_ends_at' => $newEndsAt->toIso8601String(),
            'extension_count' => $auction->extension_count,
        ]);
        $this->outbox($auction, 'auction.extended', [
            'auction_id' => $auction->id,
            'new_ends_at' => $newEndsAt->toIso8601String(),
            'extension_count' => $auction->extension_count,
        ]);

        foreach ($auction->watchers as $watcher) {
            $this->notifications->notify(
                $watcher->user,
                'auction.extended',
                'Auction extended',
                'An auction you follow was extended after a late bid.',
                ['auction_id' => $auction->id],
            );
        }
    }

    private function assertBidderEligible(Auction $auction, User $bidder): void
    {
        if ($bidder->status !== 'active' || $bidder->email_verified_at === null) {
            throw DomainException::forbidden('You are not eligible to bid.', 'BIDDER_NOT_ELIGIBLE');
        }

        if ($auction->listing->seller->user_id === $bidder->id) {
            throw DomainException::forbidden('Sellers cannot bid on their own listings.', 'SELLER_CANNOT_BID');
        }
    }

    private function assertIdempotencyOwner(int $resourceAuctionId, int $resourceUserId, int $auctionId, int $userId): void
    {
        if ($resourceAuctionId !== $auctionId || $resourceUserId !== $userId) {
            throw DomainException::conflict('This idempotency key was already used.', 'IDEMPOTENCY_CONFLICT');
        }
    }

    /**
     * @return array{bid: Bid, auction: Auction}
     */
    private function recoverIdempotentBid(QueryException $exception, string $requestId, int $auctionId, int $userId): array
    {
        $existing = Bid::where('request_id', $requestId)->first();

        if ($existing !== null && $existing->auction_id === $auctionId && $existing->bidder_user_id === $userId) {
            return ['bid' => $existing, 'auction' => Auction::findOrFail($auctionId)];
        }

        throw $exception;
    }

    private function auctionEvent(Auction $auction, string $eventType, array $payload, ?int $actorUserId = null): void
    {
        AuctionEvent::create([
            'auction_id' => $auction->id,
            'event_type' => $eventType,
            'payload' => $payload,
            'actor_user_id' => $actorUserId,
            'occurred_at' => now(),
        ]);
    }

    private function outbox(Auction $auction, string $eventType, array $payload): void
    {
        OutboxEvent::create([
            'aggregate_type' => 'auction',
            'aggregate_id' => (string) $auction->id,
            'event_type' => $eventType,
            'payload' => $payload,
        ]);
    }
}
