<?php

namespace App\Jobs;

use App\Models\Shipment;
use App\Services\AuditService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;

class UpdateShipment implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;

    public function __construct(
        public readonly int $shipmentId,
        public readonly string $status,
        public readonly ?string $trackingNumber = null,
    ) {}

    public function handle(AuditService $audit): void
    {
        $shipment = Shipment::find($this->shipmentId);

        if ($shipment === null) {
            return;
        }

        $shipment->fill([
            'status' => $this->status,
            'tracking_number' => $this->trackingNumber ?? $shipment->tracking_number,
            'shipped_at' => $this->status === 'shipped' ? ($shipment->shipped_at ?? now()) : $shipment->shipped_at,
            'delivered_at' => $this->status === 'delivered' ? ($shipment->delivered_at ?? now()) : $shipment->delivered_at,
        ])->save();

        $shipment->order->update(['shipping_status' => $this->status]);

        $audit->record('shipment.updated', 'shipment', (string) $shipment->id, [
            'status' => $this->status,
        ]);
    }
}
