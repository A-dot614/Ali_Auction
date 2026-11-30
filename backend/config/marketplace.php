<?php

return [
    /*
    | Demo accounts are convenience logins for local development. They are
    | always disabled in production regardless of this flag.
    */
    'demo_accounts' => (bool) env('DEMO_ACCOUNTS_ENABLED', true),

    'support_email' => env('MARKETPLACE_SUPPORT_EMAIL', 'support@aliauction.ca'),
];
