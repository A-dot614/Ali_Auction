<?php

return [
    /*
    | Project status reports are emailed to these stakeholders. Comma-separate
    | addresses in the environment, then override per deployment from the admin
    | console (/admin/project-status). No address is ever shown publicly.
    */
    'recipients' => array_values(array_filter(array_map(
        'trim',
        explode(',', (string) env('PROJECT_STATUS_RECIPIENTS', '')),
    ))),

    /*
    | How often the scheduler sends the report: "daily", "weekly" or "off".
    */
    'schedule' => env('PROJECT_STATUS_SCHEDULE', 'daily'),

    // Hour of the day (0-23) the report goes out.
    'send_hour' => min(23, max(0, (int) env('PROJECT_STATUS_SEND_HOUR', 8))),

    // Day of the week (1 = Monday, 7 = Sunday) used only when schedule is "weekly".
    'send_weekday' => min(7, max(1, (int) env('PROJECT_STATUS_SEND_WEEKDAY', 1))),
];
