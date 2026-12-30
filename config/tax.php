<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Tax Calculation Settings
    |--------------------------------------------------------------------------
    | Enable or disable automatic tax calculation during checkout.
    | Rates are expressed as decimal fractions (e.g., 0.08 = 8%).
    */
    'enabled' => (bool) env('TAX_ENABLED', true),

    'international_enabled' => (bool) env('TAX_INTERNATIONAL_ENABLED', false),

    'default_rate' => (float) env('TAX_DEFAULT_RATE', 0.05),

    'apply_to_shipping' => (bool) env('TAX_APPLY_TO_SHIPPING', false),

    /*
    |--------------------------------------------------------------------------
    | Country-Level Tax Rates (ISO 3166-1 alpha-2)
    |--------------------------------------------------------------------------
    */
    'country_rates' => [
        'BD' => 0.05, // 5% VAT (Bangladesh)
        'US' => 0.08, // 8% average sales tax (overridden by state below)
        'CA' => 0.13, // 13% HST default (Canada)
        'GB' => 0.20, // 20% VAT (United Kingdom)
        'AU' => 0.10, // 10% GST (Australia)
        'NZ' => 0.15, // 15% GST (New Zealand)
        'SG' => 0.09, // 9% GST (Singapore)
        'IN' => 0.18, // 18% GST (India)
        'JP' => 0.10, // 10% Consumption Tax (Japan)
        'AE' => 0.05, // 5% VAT (UAE)
        'DE' => 0.19, // 19% VAT (Germany)
        'FR' => 0.20, // 20% VAT (France)
        'ES' => 0.21, // 21% VAT (Spain)
        'IT' => 0.22, // 22% VAT (Italy)
        'NL' => 0.21, // 21% VAT (Netherlands)
        'SE' => 0.25, // 25% VAT (Sweden)
        'NO' => 0.25, // 25% VAT (Norway)
        'DK' => 0.25, // 25% VAT (Denmark)
        'CH' => 0.081, // 8.1% VAT (Switzerland)
        'MY' => 0.08, // 8% SST (Malaysia)
        'QA' => 0.00, // 0% (Qatar)
        'HK' => 0.00, // 0% (Hong Kong)
    ],

    /*
    |--------------------------------------------------------------------------
    | Optional Regional / State Overrides
    |--------------------------------------------------------------------------
    | Keys are uppercase country code => [lowercase state/province => rate].
    */
    'region_rates' => [
        'US' => [
            'ca' => 0.0825,
            'california' => 0.0825,
            'ny' => 0.08875,
            'new york' => 0.08875,
            'tx' => 0.0625,
            'texas' => 0.0625,
            'fl' => 0.06,
            'florida' => 0.06,
            'or' => 0.00,
            'oregon' => 0.00,
            'de' => 0.00,
            'delaware' => 0.00,
        ],
    ],
];
