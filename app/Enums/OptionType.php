<?php

namespace App\Enums;

enum OptionType: string
{
    case COLOR = 'color';
    case SIZE = 'size';

    public function label(): string
    {
        return match ($this) {
            self::COLOR => 'Color',
            self::SIZE => 'Size',
        };
    }

    public function color(): string
    {
        return match ($this) {
            self::COLOR => 'primary',
            self::SIZE => 'info',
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
