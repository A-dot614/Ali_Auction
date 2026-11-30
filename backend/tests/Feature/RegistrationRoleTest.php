<?php

namespace Tests\Feature;

use App\Models\SellerProfile;
use App\Models\User;
use Tests\TestCase;

class RegistrationRoleTest extends TestCase
{
    public function test_seller_registration_assigns_seller_role_and_store(): void
    {
        $response = $this->postJson('/api/v1/auth/register', [
            'name' => 'Sam Seller',
            'email' => 'sam.seller@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'account_type' => 'seller',
            'store_name' => 'Maple Finds',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.email', 'sam.seller@example.com');

        $user = User::where('email', 'sam.seller@example.com')->firstOrFail();
        $this->assertTrue($user->hasRole('seller'));
        $this->assertTrue($user->hasRole('buyer'));
        $this->assertDatabaseHas('seller_profiles', [
            'user_id' => $user->id,
            'store_name' => 'Maple Finds',
            'status' => 'draft',
        ]);
    }

    public function test_buyer_is_the_default_registration_role(): void
    {
        $this->postJson('/api/v1/auth/register', [
            'name' => 'Bea Buyer',
            'email' => 'bea.buyer@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertCreated();

        $user = User::where('email', 'bea.buyer@example.com')->firstOrFail();
        $this->assertTrue($user->hasRole('buyer'));
        $this->assertFalse($user->hasRole('seller'));
        $this->assertSame(0, SellerProfile::where('user_id', $user->id)->count());
    }
}
