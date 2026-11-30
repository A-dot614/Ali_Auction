<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\SellerPayout;
use App\Models\SellerProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<SellerPayout>
 */
class SellerPayoutFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'seller_id' => SellerProfile::factory(),
            'payment_transaction_id' => null,
            'amount_minor' => 10000,
            'currency' => 'CAD',
            'provider' => 'unconfigured',
            'provider_payout_id' => null,
            'status' => 'pending_approval',
            'released_at' => null,
        ];
    }
}
