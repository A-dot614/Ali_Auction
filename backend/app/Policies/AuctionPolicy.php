<?php

namespace App\Policies;

use App\Models\Auction;
use App\Models\User;

class AuctionPolicy
{
    /**
     * Draft, pending and removed listings must never be exposed through the
     * public auction read endpoints. Sellers and staff may still inspect them.
     */
    public function view(?User $user, Auction $auction): bool
    {
        $listing = $auction->listing;

        if ($listing === null) {
            return false;
        }

        if ($listing->status === 'published') {
            return true;
        }

        if ($user === null) {
            return false;
        }

        return $listing->seller?->user_id === $user->id || $user->isStaff();
    }

    public function bid(User $user, Auction $auction): bool
    {
        if (! $user->isActive()) {
            return false;
        }

        if (config('auction.require_verified_email_to_bid') && $user->email_verified_at === null) {
            return false;
        }

        $listing = $auction->listing;

        if ($listing === null) {
            return false;
        }

        return $listing->seller?->user_id !== $user->id;
    }

    public function watch(User $user, Auction $auction): bool
    {
        return $user->isActive();
    }
}
