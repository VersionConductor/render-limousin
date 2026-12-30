<?php

namespace App\Enums;

enum ShippingZone: string
{
    case InsideDhaka = 'inside_dhaka';
    case OutsideDhaka = 'outside_dhaka';

    /**
     * Human-friendly label for display.
     */
    public function label(): string
    {
        return match ($this) {
            self::InsideDhaka => 'Inside Dhaka',
            self::OutsideDhaka => 'Outside Dhaka',
        };
    }

    /**
     * Standard shipping charge (BDT).
     * Inside Dhaka: 60.00
     * Outside Dhaka: 120.00
     */
    public function charge(): float
    {
        return match ($this) {
            self::InsideDhaka => 60.00,
            self::OutsideDhaka => 120.00,
        };
    }

    /**
     * Estimated delivery timeline.
     */
    public function estimatedDelivery(): string
    {
        return match ($this) {
            self::InsideDhaka => '24-48 Hours',
            self::OutsideDhaka => '3-5 Business Days',
        };
    }

    /**
     * Determine the shipping zone based on the city and optional division.
     */
    public static function fromLocation(?string $city, ?string $division = null): self
    {
        $cityEnum = City::fromLocation($city);
        if ($cityEnum !== null) {
            return $cityEnum->shippingZone();
        }

        $cleanCity = trim(mb_strtolower($city ?? ''));

        if ($cleanCity === 'dhaka' || $cleanCity === 'dhaka city') {
            return self::InsideDhaka;
        }

        return self::OutsideDhaka;
    }

    /**
     * Get all shipping zones as options with their charges.
     */
    public static function options(): array
    {
        return array_map(fn (self $zone) => [
            'value' => $zone->value,
            'label' => $zone->label(),
            'charge' => $zone->charge(),
            'estimated_delivery' => $zone->estimatedDelivery(),
        ], self::cases());
    }
}
