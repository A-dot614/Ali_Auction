<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\Conversation;
use App\Models\Offer;
use App\Models\Order;
use App\Models\User;
use Tests\TestCase;

class EbayMarketplaceFeaturesTest extends TestCase
{
    public function test_buy_it_now_creates_an_order_and_closes_the_auction(): void
    {
        $auction = Auction::factory()->create([
            'status' => 'active',
            'buy_now_price_minor' => 15000,
            'current_price_minor' => 5000,
        ]);
        $buyer = User::factory()->create();

        $response = $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$auction->id}/buy-now");

        $response->assertCreated()
            ->assertJsonPath('data.hammer_price_minor', 15000)
            ->assertJsonPath('data.buyer.id', $buyer->id);

        $auction->refresh();
        $this->assertSame('closed_sold', $auction->status);
        $this->assertDatabaseHas('orders', ['auction_id' => $auction->id, 'buyer_user_id' => $buyer->id]);
    }

    public function test_seller_can_accept_a_best_offer_and_an_order_is_created(): void
    {
        $auction = Auction::factory()->create(['status' => 'active', 'allow_offers' => true]);
        $sellerUser = $auction->listing->seller->user;
        $buyer = User::factory()->create();

        $offer = Offer::create([
            'auction_id' => $auction->id,
            'buyer_user_id' => $buyer->id,
            'amount_minor' => 8000,
            'currency' => 'CAD',
            'status' => 'pending',
        ]);

        $this->actingAs($sellerUser, 'sanctum')
            ->postJson("/api/v1/offers/{$offer->id}/respond", ['action' => 'accept'])
            ->assertOk()
            ->assertJsonPath('data.status', 'accepted');

        $offer->refresh();
        $this->assertNotNull($offer->order_id);
        $this->assertDatabaseHas('orders', ['id' => $offer->order_id, 'hammer_price_minor' => 8000]);
    }

    public function test_buyer_can_counter_and_message_the_seller(): void
    {
        $auction = Auction::factory()->create(['status' => 'active']);
        $buyer = User::factory()->create();

        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/auctions/{$auction->id}/offers", ['amount_minor' => 5000])
            ->assertCreated()
            ->assertJsonPath('data.status', 'pending');

        $response = $this->actingAs($buyer, 'sanctum')
            ->postJson('/api/v1/conversations', [
                'listing_id' => $auction->listing_id,
                'body' => 'Is pickup available this week?',
            ]);

        $response->assertCreated();
        $conversationId = $response->json('data.conversation_id');
        $this->assertDatabaseHas('conversations', ['id' => $conversationId, 'buyer_user_id' => $buyer->id]);
        $this->assertSame(1, Conversation::findOrFail($conversationId)->messages()->count());
    }

    public function test_saved_searches_are_scoped_to_the_owner(): void
    {
        $user = User::factory()->create();

        $created = $this->actingAs($user, 'sanctum')->postJson('/api/v1/saved-searches', [
            'name' => 'Vintage watches',
            'query' => ['q' => 'omega', 'category' => 'watches'],
        ])->assertCreated()->json('data');

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/v1/saved-searches')
            ->assertOk()
            ->assertJsonPath('data.0.name', 'Vintage watches');

        $other = User::factory()->create();
        $this->actingAs($other, 'sanctum')
            ->deleteJson("/api/v1/saved-searches/{$created['id']}")
            ->assertForbidden();
    }

    public function test_buyer_can_leave_feedback_on_a_paid_order(): void
    {
        $buyer = User::factory()->create();
        $order = Order::factory()->paid()->create(['buyer_user_id' => $buyer->id]);

        $this->actingAs($buyer, 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/feedback", ['rating' => 5, 'comment' => 'Perfect packing.'])
            ->assertCreated();

        $this->assertDatabaseHas('seller_feedbacks', [
            'order_id' => $order->id,
            'buyer_user_id' => $buyer->id,
            'rating' => 5,
        ]);

        $slug = $order->seller->store_slug;
        $this->getJson("/api/v1/sellers/{$slug}/feedback")
            ->assertOk()
            ->assertJsonPath('data.count', 1)
            ->assertJsonPath('data.average', 5);
    }
}
