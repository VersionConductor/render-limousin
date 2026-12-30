<?php

namespace App\Enums;

enum PaymentStatus: string
{
    case PENDING = "pending";
    case PAID = "paid";
    case FAILED = "failed";
    case CANCELLED = "cancelled";
    case REFUNDED = "refunded";


    public function label(): string
    {
        return match($this) {
            self::PAID      => "Paid",
            self::PENDING   => "Pending",
            self::FAILED    => "Failed",
            self::CANCELLED => "Cancelled",
            self::REFUNDED  => "Refunded",
        };
    }

    public function color(): string
    {
        return match($this) {
            self::PENDING   => "text-yellow-700",
            self::PAID      => "text-green-700",
            self::FAILED    => "text-red-700",
            self::CANCELLED => "text-slate-600",
            self::REFUNDED  => "text-purple-700",
        };
    }

    public function toggle(): self
    {
        return match ($this) {
            self::PENDING   => self::PAID,
            self::PAID      => self::PENDING,
            self::FAILED    => self::PENDING,
            self::CANCELLED => self::PENDING,
            self::REFUNDED  => self::PAID,
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::PENDING   => 'warning',
            self::PAID      => 'success',
            self::FAILED    => 'danger',
            self::CANCELLED => 'gray',
            self::REFUNDED  => 'info',
        };
    }

    public static function options(): array
    {
        return array_combine(
            array_map(fn (self $case) => $case->value, self::cases()),
            array_map(fn (self $case) => $case->label(), self::cases()),
        );
    }

    public static function values(): array
    {
        return [
            self::PAID->value,
            self::PENDING->value,
            self::FAILED->value,
            self::CANCELLED->value,
            self::REFUNDED->value,
        ];
    }
}
