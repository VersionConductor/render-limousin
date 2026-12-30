<?php

namespace App\Enums;

enum PaymentOption: string
{
    case COD = 'cod';
    case STRIPE = 'stripe';

    case SSLCOMMERZ = 'sslcommerz';
    case BKASH = 'bkash';
    case NAGAD = 'nagad';

    // Legacy case retained so historical database rows never throw ValueError on Eloquent hydration.
    case ROCKET = 'rocket';

    public function label(): string
    {
        return match ($this) {
            self::COD    => 'Cash on delivery',
            self::STRIPE => 'Card & Digital Wallets',
            self::SSLCOMMERZ => 'Cards & Mobile Banking (SSLCommerz)',
            self::BKASH  => 'bKash',
            self::NAGAD  => 'Nagad',
            self::ROCKET => 'Rocket (Legacy)',
        };
    }

    public function isLegacy(): bool
    {
        return $this === self::ROCKET;
    }

    /**
     * All valid backing values (including legacy records).
     */
    public static function values(): array
    {
        return array_map(fn (self $case) => $case->value, self::cases());
    }

    /**
     * Payment methods currently allowed for new checkout orders.
     *
     * @return array<int, self>
     */
    public static function activeCases(): array
    {
        return [
            self::COD,
            self::STRIPE,
            self::SSLCOMMERZ,
            self::BKASH,
            self::NAGAD,
        ];
    }

    /**
     * @return array<int, string>
     */
    public static function activeValues(): array
    {
        return array_map(fn (self $case) => $case->value, self::activeCases());
    }

    /**
     * Format active cases for Inertia checkout frontend props.
     */
    public static function options(): array
    {
        return array_map(fn (self $case) => [
            'value' => $case->value,
            'label' => $case->label(),
        ], self::activeCases());
    }
}
