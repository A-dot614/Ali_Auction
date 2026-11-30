<?php

namespace App\Services;

use App\Exceptions\DomainException;
use App\Models\Role;
use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SellerService
{
    public function __construct(private readonly AuditService $audit) {}

    /**
     * @param  array{seller_type: string, store_name: string, legal_name?: string, description?: string}  $data
     */
    public function register(User $user, array $data): SellerProfile
    {
        if ($user->sellerProfile()->exists()) {
            throw DomainException::conflict('A seller profile already exists.', 'SELLER_PROFILE_EXISTS');
        }

        return DB::transaction(function () use ($user, $data): SellerProfile {
            $slug = Str::slug($data['store_name']).'-'.Str::lower(Str::random(6));

            $seller = SellerProfile::create([
                'user_id' => $user->id,
                'seller_type' => $data['seller_type'],
                'store_name' => $data['store_name'],
                'store_slug' => $slug,
                'legal_name' => $data['legal_name'] ?? null,
                'description' => $data['description'] ?? null,
                'verification_status' => 'not_submitted',
                'status' => 'active',
            ]);

            $sellerRole = Role::firstOrCreate(['slug' => 'seller'], ['name' => 'Seller']);
            $user->roles()->syncWithoutDetaching([$sellerRole->id]);

            $this->audit->record('seller.profile_created', 'seller_profile', (string) $seller->id, [], null, $user);

            return $seller->load('user');
        });
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(SellerProfile $seller, array $data): SellerProfile
    {
        $seller->fill($data)->save();
        $this->audit->record('seller.profile_updated', 'seller_profile', (string) $seller->id, []);

        return $seller->load('user');
    }
}
