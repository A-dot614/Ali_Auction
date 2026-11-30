<?php

namespace Tests\Feature;

use App\Models\Auction;
use App\Models\AuditLog;
use App\Models\Listing;
use App\Models\Notification;
use App\Models\Order;
use App\Models\OutboxEvent;
use App\Models\Role;
use App\Models\SellerProfile;
use App\Models\Shipment;
use App\Models\User;
use Tests\TestCase;

class ShippingFlowTest extends TestCase
{
    public function test_seller_can_create_shipment_and_buyer_is_notified(): void
    {
        $order = $this->order();
        $payload = [
            'carrier' => 'Canada Post',
            'tracking_number' => 'TRACK-123',
            'status' => 'shipped',
            'label_path' => 'labels/order.pdf',
        ];

        $response = $this->actingAs($order->seller->user, 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/shipments", $payload)
            ->assertCreated()
            ->assertJsonPath('data.status', 'shipped')
            ->assertJsonPath('data.carrier', 'Canada Post');

        $this->assertNotNull($response->json('data.shipped_at'));
        $this->assertNull($response->json('data.delivered_at'));
        $this->assertDatabaseHas('shipments', [
            'order_id' => $order->id,
            'tracking_number' => 'TRACK-123',
            'status' => 'shipped',
        ]);
        $this->assertSame('shipped', $order->fresh()->shipping_status);
        $this->assertSame(1, AuditLog::where('action', 'shipment.created')->count());
        $this->assertSame(1, OutboxEvent::where('event_type', 'shipment.created')->count());
        $this->assertSame(1, Notification::where('user_id', $order->buyer_user_id)
            ->where('type', 'shipping.updated')
            ->count());
    }

    public function test_buyer_cannot_create_shipment_for_order(): void
    {
        $order = $this->order();

        $this->actingAs($order->buyer, 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/shipments", [
                'carrier' => 'FedEx',
                'status' => 'pending',
            ])
            ->assertForbidden();

        $this->assertDatabaseCount('shipments', 0);
    }

    public function test_staff_can_update_shipment_to_delivered(): void
    {
        $order = $this->order();
        $shipment = Shipment::factory()->create(['order_id' => $order->id, 'status' => 'pending']);
        $staff = User::factory()->create();
        $staff->roles()->attach(Role::firstOrCreate(['slug' => 'admin'], ['name' => 'Admin']));

        $response = $this->actingAs($staff, 'sanctum')
            ->patchJson("/api/v1/shipments/{$shipment->id}", ['status' => 'delivered'])
            ->assertOk()
            ->assertJsonPath('data.status', 'delivered');

        $this->assertNotNull($response->json('data.shipped_at'));
        $this->assertNotNull($response->json('data.delivered_at'));
        $this->assertSame('delivered', $order->fresh()->shipping_status);
        $this->assertSame(1, AuditLog::where('action', 'shipment.updated')->count());
        $this->assertSame(1, OutboxEvent::where('event_type', 'shipment.updated')->count());
        $this->assertSame(1, Notification::where('user_id', $order->buyer_user_id)
            ->where('type', 'shipping.updated')
            ->count());
    }

    public function test_seller_can_update_tracking_and_status_without_clearing_timestamps(): void
    {
        $order = $this->order();
        $shipment = Shipment::factory()->create([
            'order_id' => $order->id,
            'status' => 'shipped',
            'shipped_at' => now()->subDay(),
        ]);

        $this->actingAs($order->seller->user, 'sanctum')
            ->patchJson("/api/v1/shipments/{$shipment->id}", [
                'tracking_number' => 'NEW-TRACK',
                'status' => 'in_transit',
            ])
            ->assertOk()
            ->assertJsonPath('data.tracking_number', 'NEW-TRACK')
            ->assertJsonPath('data.status', 'in_transit');

        $fresh = $shipment->fresh();
        $this->assertNotNull($fresh->shipped_at);
        $this->assertNull($fresh->delivered_at);
        $this->assertSame('in_transit', $order->fresh()->shipping_status);
    }

    public function test_buyer_cannot_update_shipment(): void
    {
        $order = $this->order();
        $shipment = Shipment::factory()->create(['order_id' => $order->id]);

        $this->actingAs($order->buyer, 'sanctum')
            ->patchJson("/api/v1/shipments/{$shipment->id}", ['status' => 'delivered'])
            ->assertForbidden();

        $this->assertSame('pending', $shipment->fresh()->status);
    }

    public function test_shipment_payload_is_validated(): void
    {
        $order = $this->order();

        $this->actingAs($order->seller->user, 'sanctum')
            ->postJson("/api/v1/orders/{$order->id}/shipments", ['status' => 'teleported'])
            ->assertUnprocessable()
            ->assertJsonPath('error.code', 'VALIDATION_ERROR');

        $this->assertDatabaseCount('shipments', 0);
    }

    private function order(): Order
    {
        $seller = SellerProfile::factory()->create();
        $buyer = User::factory()->create();
        $listing = Listing::factory()->create(['seller_id' => $seller->id]);
        $auction = Auction::factory()->create(['listing_id' => $listing->id]);

        return Order::factory()->create([
            'auction_id' => $auction->id,
            'seller_id' => $seller->id,
            'buyer_user_id' => $buyer->id,
            'shipping_status' => 'pending',
        ]);
    }
}
