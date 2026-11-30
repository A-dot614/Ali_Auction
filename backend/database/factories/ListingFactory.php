<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Listing;
use App\Models\SellerProfile;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Listing>
 */
class ListingFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->unique()->sentence(4);

        return [
            'seller_id' => SellerProfile::factory(),
            'category_id' => Category::factory(),
            'title' => $title,
            'slug' => fake()->unique()->slug().'-'.fake()->unique()->numerify('###'),
            'description' => fake()->paragraph(),
            'condition' => fake()->randomElement(['new', 'like_new', 'good', 'fair']),
            'status' => 'published',
            'currency' => 'CAD',
            'location_city' => fake()->city(),
            'location_province' => fake()->randomElement(['AB', 'BC', 'ON', 'QC', 'SK']),
            'location_postal_prefix' => fake()->postcode(),
            'shipping_available' => true,
            'pickup_available' => fake()->boolean(),
            'shipping_cost_minor' => fake()->numberBetween(0, 5000),
            'published_at' => now()->subDay(),
        ];
    }

    /**
     * Indicate that the listing is still a draft.
     */
    public function draft(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'draft',
            'published_at' => null,
        ]);
    }
}
