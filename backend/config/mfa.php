<?php

return [
    'enabled' => (bool) env('MFA_ENABLED', false),

    'enforced_roles' => array_values(array_filter(
        array_map('trim', explode(',', (string) env('MFA_ENFORCED_ROLES', ''))),
        fn (string $role): bool => $role !== '',
    )),

    'recovery_codes_count' => max(1, (int) env('MFA_RECOVERY_CODES_COUNT', 8)),

    'totp_window' => max(0, (int) env('MFA_TOTP_WINDOW', 1)),

    'challenge_ttl_seconds' => max(30, (int) env('MFA_CHALLENGE_TTL_SECONDS', 300)),
];
