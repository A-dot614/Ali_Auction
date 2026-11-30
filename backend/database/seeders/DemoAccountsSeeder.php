<?php

namespace Database\Seeders;

use App\Models\Role;
use App\Models\SellerProfile;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Ensures the three documented demo logins exist. Safe to run repeatedly.
 * Demo data itself (listings, auctions, orders) is produced by DemoDataSeeder.
 */
class DemoAccountsSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        if (app()->isProduction()) {
            throw new \RuntimeException('Demo accounts cannot be seeded in production.');
        }

        $password = Hash::make('password');
        $now = now();

        $accounts = [
            ['name' => 'Demo Admin', 'email' => 'admin@example.test', 'role' => 'admin'],
            ['name' => 'Demo Buyer', 'email' => 'buyer@example.test', 'role' => 'buyer'],
            ['name' => 'Demo Seller', 'email' => 'seller@example.test', 'role' => 'seller'],
        ];

        foreach ($accounts as $account) {
            $role = Role::firstOrCreate(['slug' => $account['role']], ['name' => ucfirst($account['role'])]);
            $user = User::firstOrCreate(
                ['email' => $account['email']],
                [
                    'name' => $account['name'],
                    'password' => $password,
                    'status' => 'active',
                    'email_verified_at' => $now,
                ],
            );

            $user->forceFill([
                'status' => 'active',
                'email_verified_at' => $user->email_verified_at ?? $now,
            ])->save();

            $user->roles()->syncWithoutDetaching([$role->id]);

            if ($account['role'] === 'seller') {
                $seller = SellerProfile::firstOrCreate(
                    ['user_id' => $user->id],
                    [
                        'seller_type' => 'business',
                        'legal_name' => 'Demo Collectibles Ltd.',
                        'store_name' => 'Demo Collectibles',
                        'store_slug' => 'demo-collectibles',
                        'description' => 'Demo seller store used to explore the seller dashboard, offers and payouts.',
                        'status' => 'active',
                    ],
                );

                $seller->forceFill(['verification_status' => 'verified', 'status' => 'active'])->save();
            }
        }
    }
}
