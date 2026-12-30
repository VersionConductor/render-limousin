<?php

namespace App\Enums;

enum UserRole: string
{
    case ADMIN = 'admin';
    case USER = 'user';
    case GUEST = 'guest';

    public function displayName(): string
    {
        return match ($this) {
            self::ADMIN => 'Administrator',
            self::USER => 'User',
            self::GUEST => 'Guest',
        };
    }

    public function description(): string
    {
        return match ($this) {
            self::ADMIN => 'Has full access to the system.',
            self::USER => 'Has limited access to the system.',
            self::GUEST => 'Has minimal access to the system.',
        };
    }

    public function label(): string
    {
        return $this->displayName();
    }

    public function badgeColor(): string
    {
        return match ($this) {
            self::ADMIN => 'danger',
            self::USER => 'success',
            self::GUEST => 'gray',
        };
    }

    public static function options(): array
    {
        return array_combine(
            array_map(fn (self $case) => $case->value, self::cases()),
            array_map(fn (self $case) => $case->displayName(), self::cases()),
        );
    }

    public static function values(): array
    {
        return [
            self::ADMIN->value,
            self::USER->value,
            self::GUEST->value,
        ];
    }
}
