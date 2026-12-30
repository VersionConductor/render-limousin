<?php

namespace Database\Seeders;

use App\Models\Option;
use App\Models\Product;
use App\Models\ProductDetail;
use App\Models\TaxRate;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            AdminSeeder::class,
            ShippingRateSeeder::class,
            ColorAndSizeSeeder::class,
            CategorySeeder::class,
        ]);

        TaxRate::firstOrCreate(
            ['code' => 'BD-VAT-15'],
            [
                'name' => 'Bangladesh Standard VAT (15%)',
                'rate' => 15.0000,
                'country_code' => 'BD',
                'is_active' => true,
            ]
        );

        if (Product::count() === 0) {
            $colors = Option::colors()->take(4)->get();
            $sizes = Option::sizes()->take(3)->get();

            Product::factory()
                ->count(10)
                ->create()
                ->each(function (Product $product) use ($colors, $sizes) {
                    $color = $colors->random();
                    $size = $sizes->random();

                    ProductDetail::create([
                        'product_id' => $product->id,
                        'color_id' => $color?->id,
                        'size_id' => $size?->id,
                        'sku' => 'SKU-' . strtoupper(Str::random(8)),
                        'name' => trim(($color?->name ?? '') . ' / ' . ($size?->name ?? 'Default')),
                        'price' => fake()->randomFloat(2, 49, 499),
                        'regular_price' => fake()->randomFloat(2, 100, 600),
                        'stock_quantity' => fake()->numberBetween(5, 40),
                        'manage_stock' => true,
                        'is_active' => true,
                    ]);
                });
        }
    }
}
