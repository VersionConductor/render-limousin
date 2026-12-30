<?php

namespace App\Enums;

enum Currency: string
{
    case USD = 'USD';
    // case EUR = 'EUR';
    // case GBP = 'GBP';
    // case CAD = 'CAD';
    // case AUD = 'AUD';
    // case SGD = 'SGD';
    // case AED = 'AED';
    // case JPY = 'JPY';
    case BDT = 'BDT';

    public function label(): string
    {
        return match ($this) {
            self::USD => 'US Dollar',
            // self::EUR => 'Euro',
            // self::GBP => 'British Pound',
            // self::CAD => 'Canadian Dollar',
            // self::AUD => 'Australian Dollar',
            // self::SGD => 'Singapore Dollar',
            // self::AED => 'UAE Dirham',
            // self::JPY => 'Japanese Yen',
            self::BDT => 'Bangladeshi Taka',
        };
    }

    public function symbol(): string
    {
        return match ($this) {
            self::USD => '$',
            // self::EUR => '€',
            // self::GBP => '£',
            // self::CAD => 'CA$',
            // self::AUD => 'A$',
            // self::SGD => 'S$',
            // self::AED => 'AED ',
            // self::JPY => '¥',
            self::BDT => '৳',
        };
    }

    public function defaultRate(): float
    {
        return match ($this) {
            self::USD => 1.0,
            // self::EUR => 0.92,
            // self::GBP => 0.79,
            // self::CAD => 1.38,
            // self::AUD => 1.52,
            // self::SGD => 1.34,
            // self::AED => 3.67,
            // self::JPY => 152.0,
            self::BDT => (float) config('payment.usd_bdt_rate'),
        };
    }

    public function isZeroDecimal(): bool
    {
        return false;
    }

    /**
     * Helper for validation rules or select dropdowns.
     *
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }
}
