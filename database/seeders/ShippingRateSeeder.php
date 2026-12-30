<?php

namespace Database\Seeders;

use App\Enums\ShippingZone;
use App\Models\ShippingRate;
use Illuminate\Database\Seeder;

class ShippingRateSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $rates = [
            [
                'name' => 'Inside Dhaka Delivery',
                'code' => 'inside_dhaka_standard',
                'zone_type' => ShippingZone::InsideDhaka->value,
                'cost' => ShippingZone::InsideDhaka->charge(), // 60.00
                'free_shipping_threshold' => null,
                'estimated_delivery' => ShippingZone::InsideDhaka->estimatedDelivery(), // 24-48 Hours
                'divisions' => ['Dhaka'],
                'cities' => ['Dhaka'],
                'is_active' => true,
                'is_default' => true,
                'sort_order' => 1,
            ],
            [
                'name' => 'Outside Dhaka Delivery',
                'code' => 'outside_dhaka_standard',
                'zone_type' => ShippingZone::OutsideDhaka->value,
                'cost' => ShippingZone::OutsideDhaka->charge(), // 120.00
                'free_shipping_threshold' => null,
                'estimated_delivery' => ShippingZone::OutsideDhaka->estimatedDelivery(), // 3-5 Business Days
                'divisions' => null,
                'cities' => null,
                'is_active' => true,
                'is_default' => false,
                'sort_order' => 2,
            ],
        ];

        foreach ($rates as $rate) {
            ShippingRate::updateOrCreate(
                ['code' => $rate['code']],
                $rate
            );
        }
    }
}
