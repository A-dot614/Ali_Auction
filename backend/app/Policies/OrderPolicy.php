<?php

namespace App\Policies;

use App\Models\Order;
use App\Models\User;

class OrderPolicy
{
    public function view(User $user, Order $order): bool
    {
        return $order->isParticipant($user);
    }

    public function checkout(User $user, Order $order): bool
    {
        return $order->buyer_user_id === $user->id || $user->hasPermission('payments.manage');
    }

    public function shipments(User $user, Order $order): bool
    {
        return $order->isParticipant($user);
    }

    public function manageShipments(User $user, Order $order): bool
    {
        return $order->seller?->user_id === $user->id || $user->isStaff();
    }

    public function dispute(User $user, Order $order): bool
    {
        return $order->buyer_user_id === $user->id;
    }
}
