<?php

namespace App\Policies;

use App\Models\SellerVerificationDocument;
use App\Models\User;

class SellerVerificationDocumentPolicy
{
    public function view(User $user, SellerVerificationDocument $document): bool
    {
        if ($document->sellerProfile?->user_id === $user->id) {
            return true;
        }

        return $user->hasRole('admin') || $user->hasRole('super_admin');
    }

    public function delete(User $user, SellerVerificationDocument $document): bool
    {
        return $document->sellerProfile?->user_id === $user->id
            && $document->status === 'pending';
    }
}
