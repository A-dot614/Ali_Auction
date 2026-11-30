<?php

namespace App\Policies;

use App\Models\Shipment;
use App\Models\User;

class ShipmentPolicy
{
    public function update(User $user, Shipment $shipment): bool
    {
        return $shipment->order->seller?->user_id === $user->id || $user->isStaff();
    }
}
