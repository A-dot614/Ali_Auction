<?php

namespace Database\Factories;

use App\Models\MfaRecoveryCode;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Facades\Hash;

/**
 * @extends Factory<MfaRecoveryCode>
 */
class MfaRecoveryCodeFactory extends Factory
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
            'code_hash' => Hash::make('AAAA-BBBB-CCCC'),
            'used_at' => null,
        ];
    }

    /**
     * Indicate that the code has already been consumed.
     */
    public function used(): static
    {
        return $this->state(fn (array $attributes): array => ['used_at' => now()]);
    }
}
