<?php

return [
    /*
     * Placeholder increment pending business approval. NOT FOR PRODUCTION.
     * See docs/OPEN_ISSUES.md item 3.
     */
    'bid_increment_minor' => (int) env('AUCTION_BID_INCREMENT_MINOR', 100),

    /*
     * Proposed proxy-bidding policy. Disabled until the tie-breaking rule and
     * price calculation are approved by the business owner. See docs/07 §5
     * and docs/OPEN_ISSUES.md item 4.
     */
    'proxy_bidding' => [
        'enabled' => (bool) env('PROXY_BIDDING_ENABLED', false),
        'tie_break' => 'earliest_maximum',
        'maximum_bid_minor' => (int) env('AUCTION_MAXIMUM_BID_MINOR', 100000000),
    ],

    /*
     * Proposed anti-sniping policy. No numerical values were supplied by the
     * business plan; these are defaults for local evaluation only and remain
     * disabled in production until approved. See docs/07 §6 and OPEN_ISSUES 5.
     */
    'anti_sniping' => [
        'enabled' => (bool) env('ANTI_SNIPING_ENABLED', false),
        'threshold_seconds' => (int) env('ANTI_SNIPE_THRESHOLD_SECONDS', 60),
        'duration_seconds' => (int) env('ANTI_SNIPE_EXTENSION_SECONDS', 300),
        'max_extensions' => (int) env('ANTI_SNIPE_MAX_EXTENSIONS', 3),
    ],

    /*
     * Fee rules are unapproved. No fee is charged until an explicit approval
     * flag is set; percentages are stored as integer basis points to avoid
     * floating-point money arithmetic.
     */
    'fees' => [
        'rules_approved' => (bool) env('FEE_RULES_APPROVED', false),
        'buyer_premium_basis_points' => (int) env('BUYER_PREMIUM_BASIS_POINTS', 0),
        'commission_basis_points' => (int) env('PLATFORM_COMMISSION_BASIS_POINTS', 0),
        'commission_base' => env('PLATFORM_COMMISSION_BASE', 'hammer_price'),
        'commission_payer' => env('PLATFORM_COMMISSION_PAYER', ''),
    ],

    // Kept for backwards compatibility with the Phase 1 config key.
    'buyer_premium_percent' => (float) env('BUYER_PREMIUM_PERCENT', 0),

    'require_verified_email_to_bid' => (bool) env('REQUIRE_VERIFIED_EMAIL_TO_BID', true),

    'allow_seller_bidding' => false,

    'allow_demo_seeding' => (bool) env('ALLOW_DEMO_SEEDING', false),
];
