<?php

namespace App\Enums;

enum OrderStatus: string
{
    case PENDING = 'pending';
    case CONFIRMED = 'confirmed';
    case PROCESSING = 'processing';
    case SHIPPED = 'shipped';
    case DELIVERED = 'delivered';
    case CANCELLED = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::PENDING    => 'Placed',
            self::CONFIRMED  => 'Confirmed',
            self::PROCESSING => 'Processing',
            self::SHIPPED    => 'Shipped',
            self::DELIVERED  => 'Delivered',
            self::CANCELLED  => 'Cancelled',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::PENDING    => 'text-amber-700 dark:text-amber-300',
            self::CONFIRMED  => 'text-sky-700 dark:text-sky-300',
            self::PROCESSING => 'text-indigo-700 dark:text-indigo-300',
            self::SHIPPED    => 'text-purple-700 dark:text-purple-300',
            self::DELIVERED  => 'text-emerald-700 dark:text-emerald-300',
            self::CANCELLED  => 'text-rose-700 dark:text-rose-300',
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::PENDING    => 'warning',
            self::CONFIRMED  => 'info',
            self::PROCESSING => 'primary',
            self::SHIPPED    => 'info',
            self::DELIVERED  => 'success',
            self::CANCELLED  => 'danger',
        };
    }

    public function stepIndex(): int
    {
        return match ($this) {
            self::PENDING    => 0,
            self::CONFIRMED  => 1,
            self::PROCESSING => 2,
            self::SHIPPED    => 3,
            self::DELIVERED  => 4,
            self::CANCELLED  => -1,
        };
    }

    public function next(): ?self
    {
        return match ($this) {
            self::PENDING    => self::CONFIRMED,
            self::CONFIRMED  => self::PROCESSING,
            self::PROCESSING => self::SHIPPED,
            self::SHIPPED    => self::DELIVERED,
            self::DELIVERED, self::CANCELLED => null,
        };
    }

    public function canCancel(): bool
    {
        return in_array($this, [self::PENDING, self::CONFIRMED, self::PROCESSING], true);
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
        return array_map(fn (self $case) => $case->value, self::cases());
    }
}
