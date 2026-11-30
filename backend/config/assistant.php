<?php

return [

    /*
    |--------------------------------------------------------------------------
    | AliAuction Assistant
    |--------------------------------------------------------------------------
    |
    | The assistant always has a deterministic, project-grounded engine. When
    | an OpenAI-compatible key is configured it can additionally rewrite
    | narrative answers, using public marketplace context only.
    |
    */

    'enabled' => (bool) env('ASSISTANT_ENABLED', true),

    'api_key' => env('ASSISTANT_API_KEY') ?: env('OPENAI_API_KEY'),

    'base_url' => env('ASSISTANT_BASE_URL', 'https://api.openai.com/v1'),

    'model' => env('ASSISTANT_MODEL', 'gpt-4o-mini'),

    'timeout_seconds' => (int) env('ASSISTANT_TIMEOUT_SECONDS', 10),

    'connect_timeout_seconds' => (int) env('ASSISTANT_CONNECT_TIMEOUT_SECONDS', 4),

    'max_output_tokens' => (int) env('ASSISTANT_MAX_OUTPUT_TOKENS', 600),

    'temperature' => (float) env('ASSISTANT_TEMPERATURE', 0.2),

    'max_message_chars' => (int) env('ASSISTANT_MAX_MESSAGE_CHARS', 1000),

];
