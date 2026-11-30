<?php

namespace App\Policies;

use App\Models\Listing;
use App\Models\User;

class ListingPolicy
{
    public function update(User $user, Listing $listing): bool
    {
        return $this->owns($user, $listing) || $user->hasPermission('listings.manage_all');
    }

    public function submitForReview(User $user, Listing $listing): bool
    {
        return $this->owns($user, $listing);
    }

    public function storeMedia(User $user, Listing $listing): bool
    {
        return $this->owns($user, $listing);
    }

    public function moderate(User $user, Listing $listing): bool
    {
        return $user->hasPermission('listings.moderate');
    }

    private function owns(User $user, Listing $listing): bool
    {
        return $listing->seller->user_id === $user->id;
    }
}
