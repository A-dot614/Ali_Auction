<?php

return [
    /*
     * Technical seller-verification workflow only. This configuration does
     * not implement or claim legal KYC compliance, and no listing or payout
     * gate is derived from it.
     */
    'document_types' => ['identity', 'address', 'business_registration'],

    'allowed_mimes' => ['pdf', 'jpeg', 'png'],

    'max_file_size_kb' => 5120,

    'disk' => 'private',

    'storage_directory' => 'seller-verifications',

    'review_statuses' => ['approved', 'rejected', 'resubmission_required'],
];
