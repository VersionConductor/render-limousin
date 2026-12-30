<?php

return [
    // BDT per 1 USD. BDT gateways stay off until this is set.
    'usd_bdt_rate' => env('USD_BDT_RATE'),

    'cod' => ['enabled' => env('COD_ENABLED', true)],

    'stripe' => ['enabled' => env('STRIPE_ENABLED', false)],

    'sslcommerz' => [
        'enabled' => env('SSLCOMMERZ_ENABLED', false),
        'store_id' => env('SSLCOMMERZ_STORE_ID'),
        'store_password' => env('SSLCOMMERZ_STORE_PASSWORD'),
        'base_url' => env('SSLCOMMERZ_BASE_URL', 'https://sandbox.sslcommerz.com'),
    ],

    // Nagad is paid through the SSLCommerz hosted page.
    'nagad' => ['enabled' => env('NAGAD_ENABLED', false)],

    'bkash' => [
        'enabled' => env('BKASH_ENABLED', false),
        'base_url' => env('BKASH_BASE_URL', 'https://tokenized.sandbox.bka.sh/v1.2.0-beta/tokenized/checkout'),
        'username' => env('BKASH_USERNAME'),
        'password' => env('BKASH_PASSWORD'),
        'app_key' => env('BKASH_APP_KEY'),
        'app_secret' => env('BKASH_APP_SECRET'),
    ],
];
