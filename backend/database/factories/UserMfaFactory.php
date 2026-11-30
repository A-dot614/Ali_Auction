<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\UserMfa;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<UserMfa>
 */
class UserMfaFactory extends Factory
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
            'secret' => 'JBSWY3DPEHPK3PXP',
            'enabled' => false,
            'confirmed_at' => null,
        ];
    }

    /**
     * Indicate that the secret has been confirmed and MFA is active.
     */
    public function confirmed(): static
    {
        return $this->state(fn (array $attributes): array => [
            'enabled' => true,
            'confirmed_at' => now(),
        ]);
    }
}
