<?php

namespace Database\Factories;

use App\Models\NotificationPreference;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<NotificationPreference>
 */
class NotificationPreferenceFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'email_enabled' => true,
            'outbid' => true,
            'auction_result' => true,
            'auction_extended' => true,
            'payment' => true,
            'shipping' => true,
            'dispute' => true,
            'marketing' => false,
        ];
    }
}
