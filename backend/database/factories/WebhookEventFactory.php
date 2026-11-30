<?php

namespace Database\Factories;

use App\Models\WebhookEvent;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<WebhookEvent>
 */
class WebhookEventFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'provider' => 'stripe',
            'provider_event_id' => (string) Str::uuid(),
            'event_type' => 'payment_intent.succeeded',
            'payload' => [],
            'processing_status' => 'received',
            'last_error' => null,
            'received_at' => now(),
            'processed_at' => null,
        ];
    }
}
