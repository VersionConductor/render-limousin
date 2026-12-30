<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Storefront Currency
    |--------------------------------------------------------------------------
    |
    | Default ISO-4217 currency code used across orders, transactions,
    | and checkout calculations when not explicitly overridden.
    |
    */
    'currency' => env('SHOP_CURRENCY', 'USD'),

    /*
    |--------------------------------------------------------------------------
    | Default Country Code
    |--------------------------------------------------------------------------
    */
    'default_country' => env('SHOP_COUNTRY', 'BD'),
];
