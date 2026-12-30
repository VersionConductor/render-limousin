<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\ProductDetail;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<ProductDetail>
 */
class ProductDetailFactory extends Factory
{
    protected $model = ProductDetail::class;

    public function definition(): array
    {
        $regularPrice = fake()->randomFloat(2, 40, 500);
        $isOnSale = fake()->boolean(40);
        $price = $isOnSale ? round($regularPrice * fake()->randomFloat(2, 0.7, 0.9), 2) : $regularPrice;

        return [
            'product_id' => Product::factory(),
            'size_id' => null,
            'color_id' => null,
            'sku' => 'SKU-' . strtoupper(Str::random(8)),
            'name' => 'Default',
            'price' => $price,
            'regular_price' => $regularPrice,
            'stock_quantity' => fake()->numberBetween(5, 50),
            'manage_stock' => true,
            'is_active' => true,
        ];
    }
}
