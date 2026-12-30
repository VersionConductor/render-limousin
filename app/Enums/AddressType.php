<?php

namespace App\Enums;

enum AddressType: string
{
    case SHIPPING = 'shipping';
    case BILLING = 'billing';

    public function label(): string
    {
        return match ($this) {
            self::SHIPPING => 'Shipping',
            self::BILLING => 'Billing',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::SHIPPING => 'info',
            self::BILLING => 'gray',
        };
    }

    /**
     * @return array<string, string>
     */
    public static function options(): array
    {
        return array_combine(
            array_map(fn (self $case) => $case->value, self::cases()),
            array_map(fn (self $case) => $case->label(), self::cases()),
        );
    }

    /**
     * @return array<int, string>
     */
    public static function values(): array
    {
        return array_map(fn (self $case) => $case->value, self::cases());
    }
}
