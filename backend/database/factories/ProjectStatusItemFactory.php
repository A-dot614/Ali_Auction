<?php

namespace Database\Factories;

use App\Models\ProjectStatusItem;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<ProjectStatusItem>
 */
class ProjectStatusItemFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => ucfirst(fake()->words(4, true)),
            'detail' => fake()->sentence(),
            'status' => fake()->randomElement([
                ProjectStatusItem::STATUS_DONE,
                ProjectStatusItem::STATUS_IN_PROGRESS,
            ]),
            'area' => fake()->randomElement(['Storefront', 'Bidding', 'Payments', 'Admin', 'Mobile']),
            'created_by' => null,
        ];
    }

    /**
     * Mark the item as finished work.
     */
    public function done(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ProjectStatusItem::STATUS_DONE,
        ]);
    }

    /**
     * Mark the item as work still underway.
     */
    public function inProgress(): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => ProjectStatusItem::STATUS_IN_PROGRESS,
        ]);
    }
}
