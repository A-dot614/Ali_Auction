<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OutboxEvent;
use App\Models\Shipment;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class ShippingService
{
    public function __construct(
        private readonly AuditService $audit,
        private readonly NotificationService $notifications,
    ) {}

    /**
     * @param  array{carrier: string, tracking_number?: string|null, status: string, label_path?: string|null}  $data
     */
    public function create(Order $order, array $data, User $actor): Shipment
    {
        return DB::transaction(function () use ($order, $data, $actor): Shipment {
            $shipment = Shipment::create([
                'order_id' => $order->id,
                'carrier' => $data['carrier'],
                'tracking_number' => $data['tracking_number'] ?? null,
                'label_path' => $data['label_path'] ?? null,
                'status' => $data['status'],
                'shipped_at' => $this->timestampForStatus($data['status'], 'shipped'),
                'delivered_at' => $this->timestampForStatus($data['status'], 'delivered'),
            ]);

            $this->syncOrder($shipment, $actor, 'shipment.created');

            return $shipment;
        });
    }

    /**
     * @param  array{carrier?: string, tracking_number?: string|null, status?: string, label_path?: string|null}  $data
     */
    public function update(Shipment $shipment, array $data, User $actor): Shipment
    {
        return DB::transaction(function () use ($shipment, $data, $actor): Shipment {
            $attributes = array_intersect_key($data, array_flip(['carrier', 'tracking_number', 'label_path', 'status']));

            if (isset($data['status'])) {
                foreach (['shipped' => 'shipped_at', 'delivered' => 'delivered_at'] as $status => $field) {
                    if ($shipment->{$field} === null && $this->timestampForStatus($data['status'], $status) !== null) {
                        $attributes[$field] = now();
                    }
                }
            }

            $shipment->fill($attributes)->save();
            $this->syncOrder($shipment, $actor, 'shipment.updated');

            return $shipment;
        });
    }

    private function syncOrder(Shipment $shipment, User $actor, string $eventType): void
    {
        $shipment->order->update(['shipping_status' => $shipment->status]);

        $this->audit->record($eventType, 'shipment', (string) $shipment->id, [
            'order_id' => $shipment->order_id,
            'status' => $shipment->status,
        ], null, $actor);

        OutboxEvent::create([
            'aggregate_type' => 'shipment',
            'aggregate_id' => (string) $shipment->id,
            'event_type' => $eventType,
            'payload' => [
                'shipment_id' => $shipment->id,
                'order_id' => $shipment->order_id,
                'status' => $shipment->status,
                'carrier' => $shipment->carrier,
                'tracking_number' => $shipment->tracking_number,
            ],
        ]);

        $buyer = $shipment->order->buyer;

        if ($buyer !== null) {
            $this->notifications->notify(
                $buyer,
                'shipping.updated',
                'Shipment status updated',
                'Your order shipment status is now '.$shipment->status.'.',
                [
                    'order_id' => $shipment->order_id,
                    'shipment_id' => $shipment->id,
                    'status' => $shipment->status,
                ],
            );
        }
    }

    private function timestampForStatus(string $status, string $milestone): ?Carbon
    {
        if ($milestone === 'shipped' && in_array($status, ['shipped', 'in_transit', 'delivered'], true)) {
            return now();
        }

        if ($milestone === 'delivered' && $status === 'delivered') {
            return now();
        }

        return null;
    }
}
