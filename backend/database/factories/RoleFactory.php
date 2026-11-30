<?php

namespace Database\Factories;

use App\Models\Role;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Role>
 */
class RoleFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $slug = fake()->unique()->randomElement([
            'buyer', 'seller', 'admin', 'moderator', 'support', 'finance', 'super_admin',
        ]);

        return [
            'slug' => $slug,
            'name' => ucfirst(str_replace('_', ' ', $slug)),
        ];
    }
}
