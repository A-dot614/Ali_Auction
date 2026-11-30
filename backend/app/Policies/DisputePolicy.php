<?php

namespace App\Policies;

use App\Models\Dispute;
use App\Models\User;

class DisputePolicy
{
    public function view(User $user, Dispute $dispute): bool
    {
        return $dispute->opened_by === $user->id
            || $dispute->order->buyer_user_id === $user->id
            || $dispute->order->seller->user_id === $user->id
            || $user->hasPermission('disputes.manage');
    }

    public function addMessage(User $user, Dispute $dispute): bool
    {
        return $this->view($user, $dispute);
    }

    public function resolve(User $user, Dispute $dispute): bool
    {
        return $user->hasPermission('disputes.manage');
    }
}
