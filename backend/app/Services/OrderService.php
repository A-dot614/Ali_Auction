<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Auction;
use App\Models\Bid;
use App\Models\Offer;
use App\Models\Order;
use App\Models\OrderFeeLine;
use App\Models\OrderItem;
use App\Models\OutboxEvent;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderService
{
    public function __construct(
        private readonly FeeService $fees,
        private readonly LedgerService $ledger,
    ) {}

    public function createFromAuction(Auction $auction, Bid $winningBid): Order
    {
        return $this->persistOrder($auction, (int) $winningBid->amount_minor, (int) $winningBid->bidder_user_id, 'auction');
    }

    public function createFromOffer(Auction $auction, Offer $offer): Order
    {
        return DB::transaction(function () use ($auction, $offer): Order {
            $order = $this->persistOrder($auction, (int) $offer->amount_minor, (int) $offer->buyer_user_id, 'offer');

            $auction->update([
                'status' => 'closed_sold',
                'closed_at' => now(),
                'winning_bid_id' => null,
            ]);
            $auction->listing->update(['status' => 'sold']);

            return $order;
        });
    }

    public function createBuyNow(Auction $auction, User $buyer): Order
    {
        if (! $auction->hasBuyNow()) {
            throw DomainException::unprocessable('Buy It Now is not available for this auction.', 'BUY_NOW_UNAVAILABLE');
        }

        return DB::transaction(function () use ($auction, $buyer): Order {
            /** @var Auction $locked */
            $locked = Auction::whereKey($auction->id)->lockForUpdate()->firstOrFail();

            if (in_array($locked->status, ['closed_sold', 'closed_unsold', 'cancelled'], true) && $locked->order !== null) {
                throw DomainException::conflict('This item has already been sold.', 'AUCTION_ALREADY_SOLD');
            }

            if ($locked->listing->seller?->user_id === $buyer->id) {
                throw DomainException::unprocessable('You cannot buy your own item.', 'OWN_ITEM');
            }

            $order = $this->persistOrder($locked, (int) $locked->buy_now_price_minor, (int) $buyer->id, 'buy_now');

            $locked->update([
                'status' => 'closed_sold',
                'closed_at' => now(),
                'winning_bid_id' => null,
            ]);
            $locked->listing->update(['status' => 'sold']);

            return $order;
        });
    }

    private function persistOrder(Auction $auction, int $hammer, int $buyerUserId, string $source): Order
    {
        $existing = Order::where('auction_id', $auction->id)->first();

        if ($existing !== null) {
            return $existing;
        }

        $listing = $auction->listing;
        $shipping = $listing->shipping_cost_minor;
        $subtotal = $hammer + $shipping;
        // The published schedule charges the buyer premium on the hammer price
        // only; shipping is passed through at cost.
        $premium = $this->fees->buyerPremiumMinor($hammer);
        $total = $subtotal + $premium;

        $order = Order::create([
            'auction_id' => $auction->id,
            'buyer_user_id' => $buyerUserId,
            'seller_id' => $listing->seller_id,
            'status' => 'awaiting_payment',
            'payment_status' => 'unpaid',
            'shipping_status' => $listing->shipping_available ? 'pending' : 'not_required',
            'currency' => $auction->currency,
            'hammer_price_minor' => $hammer,
            'subtotal_minor' => $subtotal,
            'total_minor' => $total,
            'tracking_reference' => $this->trackingReference(),
        ]);

        OrderItem::create([
            'order_id' => $order->id,
            'listing_id' => $listing->id,
            'title_snapshot' => $listing->title,
            'unit_price_minor' => $hammer,
            'quantity' => 1,
        ]);

        if ($premium > 0) {
            OrderFeeLine::create([
                'order_id' => $order->id,
                'fee_code' => 'buyer_premium',
                'description' => 'Buyer premium ('.rtrim(rtrim(number_format((int) config('auction.fees.buyer_premium_basis_points', 0) / 100, 2, '.', ''), '0'), '.').'%)',
                'amount_minor' => $premium,
                'currency' => $order->currency,
                'created_at' => now(),
            ]);
        }

        if ($shipping > 0) {
            OrderFeeLine::create([
                'order_id' => $order->id,
                'fee_code' => 'shipping',
                'description' => 'Shipping',
                'amount_minor' => $shipping,
                'currency' => $order->currency,
                'created_at' => now(),
            ]);
        }

        OrderFeeLine::create([
            'order_id' => $order->id,
            'fee_code' => 'hammer_price',
            'description' => $source === 'buy_now' ? 'Buy It Now price' : ($source === 'offer' ? 'Accepted offer' : 'Winning bid'),
            'amount_minor' => $hammer,
            'currency' => $order->currency,
            'created_at' => now(),
        ]);

        $this->ledger->recordCommission($order);

        OutboxEvent::create([
            'aggregate_type' => 'order',
            'aggregate_id' => (string) $order->id,
            'event_type' => 'order.created',
            'payload' => ['order_id' => $order->id, 'auction_id' => $auction->id, 'total_minor' => $total, 'source' => $source],
        ]);

        return $order->load('items', 'feeLines');
    }

    public function markPaid(Order $order, int $capturedAmountMinor): Order
    {
        if ($capturedAmountMinor !== $order->total_minor) {
            throw DomainException::unprocessable(
                'Captured amount does not match the order total.',
                'PAYMENT_AMOUNT_MISMATCH',
            );
        }

        $order->update([
            'status' => 'paid',
            'payment_status' => 'paid',
            'paid_at' => $order->paid_at ?? now(),
        ]);

        return $order;
    }

    private function trackingReference(): string
    {
        do {
            $reference = 'ALI-'.Str::upper(Str::random(10));
        } while (Order::where('tracking_reference', $reference)->exists());

        return $reference;
    }
}
