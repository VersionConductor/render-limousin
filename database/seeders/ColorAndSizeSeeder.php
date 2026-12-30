<?php

namespace Database\Seeders;

use App\Enums\OptionType;
use App\Models\Option;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;

class ColorAndSizeSeeder extends Seeder
{
    public function run(): void
    {
        $colors = File::json(database_path('data/colors.json'));

        foreach ($colors as $index => $color) {
            Option::updateOrCreate(
                [
                    'type' => OptionType::COLOR->value,
                    'name' => $color['name'],
                ],
                [
                    'hex_code' => $color['hex_code'] ?? null,
                    'sort_order' => $index + 1,
                    'is_active' => $color['is_active'] ?? true,
                ]
            );
        }

        $sizes = File::json(database_path('data/sizes.json'));

        foreach ($sizes as $index => $size) {
            Option::updateOrCreate(
                [
                    'type' => OptionType::SIZE->value,
                    'name' => $size['name'],
                ],
                [
                    'hex_code' => null,
                    'sort_order' => (int) ($size['sort_order'] ?? ($index + 1)),
                    'is_active' => $size['is_active'] ?? true,
                ]
            );
        }
    }
}
