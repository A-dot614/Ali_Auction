<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\PlatformCommission;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<PlatformCommission>
 */
class PlatformCommissionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'order_id' => Order::factory(),
            'calculation_base_minor' => 10000,
            'rate_basis_points' => 0,
            'amount_minor' => 0,
            'currency' => 'CAD',
            'status' => 'not_applicable',
        ];
    }
}
