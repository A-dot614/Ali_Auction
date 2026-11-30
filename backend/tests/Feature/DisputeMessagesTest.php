<?php

namespace Tests\Feature;

use App\Models\Dispute;
use App\Models\DisputeMessage;
use App\Models\Order;
use App\Models\SellerProfile;
use App\Models\User;
use Tests\TestCase;

class DisputeMessagesTest extends TestCase
{
    public function test_buyer_can_post_message_and_it_is_returned_in_resource(): void
    {
        $order = $this->order();
        $dispute = Dispute::factory()->create([
            'order_id' => $order->id,
            'opened_by' => $order->buyer_user_id,
        ]);

        $this->actingAs($order->buyer, 'sanctum')
            ->postJson("/api/v1/disputes/{$dispute->id}/messages", ['message' => 'Please check the tracking.'])
            ->assertCreated()
            ->assertJsonPath('data.messages.0.body', 'Please check the tracking.')
            ->assertJsonPath('data.messages.0.user_id', $order->buyer_user_id);

        $this->assertDatabaseHas('dispute_messages', [
            'dispute_id' => $dispute->id,
            'user_id' => $order->buyer_user_id,
            'body' => 'Please check the tracking.',
        ]);
    }

    public function test_seller_can_post_message_and_get_endpoint_includes_messages(): void
    {
        $order = $this->order();
        $dispute = Dispute::factory()->create([
            'order_id' => $order->id,
            'opened_by' => $order->buyer_user_id,
        ]);
        $sellerUser = $order->seller->user;

        DisputeMessage::factory()->create([
            'dispute_id' => $dispute->id,
            'user_id' => $sellerUser->id,
            'body' => 'Existing seller message.',
        ]);

        $this->actingAs($sellerUser, 'sanctum')
            ->postJson("/api/v1/disputes/{$dispute->id}/messages", ['message' => 'Shipment was sent today.'])
            ->assertCreated()
            ->assertJsonCount(2, 'data.messages');

        $this->actingAs($sellerUser, 'sanctum')
            ->getJson("/api/v1/disputes/{$dispute->id}")
            ->assertOk()
            ->assertJsonCount(2, 'data.messages');
    }

    public function test_non_participant_cannot_post_dispute_message(): void
    {
        $order = $this->order();
        $dispute = Dispute::factory()->create(['order_id' => $order->id]);

        $this->actingAs(User::factory()->create(), 'sanctum')
            ->postJson("/api/v1/disputes/{$dispute->id}/messages", ['message' => 'Intruder message'])
            ->assertForbidden();

        $this->assertDatabaseCount('dispute_messages', 0);
    }

    public function test_dispute_message_validation_rejects_empty_and_long_messages(): void
    {
        $order = $this->order();
        $dispute = Dispute::factory()->create([
            'order_id' => $order->id,
            'opened_by' => $order->buyer_user_id,
        ]);

        $this->actingAs($order->buyer, 'sanctum')
            ->postJson("/api/v1/disputes/{$dispute->id}/messages", [])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'VALIDATION_ERROR');

        $this->actingAs($order->buyer, 'sanctum')
            ->postJson("/api/v1/disputes/{$dispute->id}/messages", ['message' => str_repeat('a', 5001)])
            ->assertUnprocessable();

        $this->assertDatabaseCount('dispute_messages', 0);
    }

    private function order(): Order
    {
        return Order::factory()->create([
            'seller_id' => SellerProfile::factory()->create()->id,
            'buyer_user_id' => User::factory()->create()->id,
        ]);
    }
}
