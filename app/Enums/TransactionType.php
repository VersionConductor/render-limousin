<?php

namespace App\Enums;

enum TransactionType: string
{
    case PAYIN = 'payin';
    case PAYOUT = 'payout';
    case REFUND = 'refund';

    public function label(): string
    {
        return match ($this) {
            self::PAYIN => 'Pay-in',
            self::PAYOUT => 'Payout',
            self::REFUND => 'Refund',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::PAYIN => 'success',
            self::PAYOUT => 'warning',
            self::REFUND => 'danger',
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
