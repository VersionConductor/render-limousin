<?php

namespace App\Enums;

enum StockStatus: string
{
    case INSTOCK = "in stock";
    case OUTOFSTOCK = "out of stock";

    public function label(): string
    {
        return match($this) {
            self::INSTOCK => "In Stock",
            self::OUTOFSTOCK => "Out of Stock",
        };
    }

    public function color(): string
    {
        return match($this) {
            self::INSTOCK   => "text-green-700",
            self::OUTOFSTOCK => "text-red-700",
        };
    }

    public function toggle(): self
    {
        return match($this) {
            self::INSTOCK   => self::OUTOFSTOCK,
            self::OUTOFSTOCK => self::INSTOCK,
        };
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::INSTOCK => 'success',
            self::OUTOFSTOCK => 'danger',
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
            self::INSTOCK->value,
            self::OUTOFSTOCK->value
        ];
    }
}
