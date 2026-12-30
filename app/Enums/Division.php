<?php

namespace App\Enums;

enum Division: string
{
    // case Barishal = "Barishal";
    // case Chattogram = "Chattogram";
    // case Dhaka = "Dhaka";
    // case Khulna = "Khulna";
    // case Mymensingh = "Mymensingh";
    // case Rajshahi = "Rajshahi";
    // case Rangpur = "Rangpur";
    // case Sylhet = "Sylhet";

    public function label(): string
    {
        // return match($this) {
        //     self::Barishal   => "Barishal",
        //     self::Chattogram => "Chattogram",
        //     self::Dhaka      => "Dhaka",
        //     self::Khulna     => "Khulna",
        //     self::Mymensingh => "Mymensingh",
        //     self::Rajshahi   => "Rajshahi",
        //     self::Rangpur    => "Rangpur",
        //     self::Sylhet     => "Sylhet",
        // };

        return "";
    }

    public function values(): array
    {
        // return [
        //     self::Barishal->value,
        //     self::Chattogram->value,
        //     self::Dhaka->value,
        //     self::Khulna->value,
        //     self::Mymensingh->value,
        //     self::Rajshahi->value,
        //     self::Rangpur->value,
        //     self::Sylhet->value,
        // ];

        return [];
    }

    public static function fromLocation(?string $name): ?self
    {
        if (empty($name)) return null;
        $clean = strtolower(trim($name));
        foreach (self::cases() as $case) {
            if (strtolower($case->value) === $clean || strtolower($case->name) === $clean) {
                return $case;
            }
        }
        return null;
    }

    public static function options(): array
    {
        return array_map(fn($case) => [
            'value' => $case->value,
            'label'  => $case->value
        ], self::cases());
    }
}
