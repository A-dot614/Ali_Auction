<?php

return [
    'gateway' => env('PAYMENT_GATEWAY', 'unconfigured'),

    'webhook_secret' => env('PAYMENT_WEBHOOK_SECRET'),

    'webhook_tolerance_seconds' => (int) env('PAYMENT_WEBHOOK_TOLERANCE_SECONDS', 300),

    'stripe' => [
        'key' => env('STRIPE_SECRET_KEY'),
        'webhook_secret' => env('STRIPE_WEBHOOK_SECRET'),
        'connect_client_id' => env('STRIPE_CONNECT_CLIENT_ID'),
        'api_base' => env('STRIPE_API_BASE', 'https://api.stripe.com/v1'),
        'api_version' => env('STRIPE_API_VERSION'),
        'onboarding_return_url' => env('STRIPE_ONBOARDING_RETURN_URL'),
        'onboarding_refresh_url' => env('STRIPE_ONBOARDING_REFRESH_URL'),
    ],

    'payout_release_approved' => (bool) env('PAYOUT_RELEASE_APPROVED', false),
];
