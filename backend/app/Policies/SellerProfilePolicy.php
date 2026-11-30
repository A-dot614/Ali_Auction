<?php

namespace App\Policies;

use App\Models\SellerProfile;
use App\Models\User;

class SellerProfilePolicy
{
    public function update(User $user, SellerProfile $sellerProfile): bool
    {
        return $sellerProfile->user_id === $user->id || $user->hasPermission('sellers.manage_all');
    }
}
