<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductDetail;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<OrderItem>
 */
class OrderItemFactory extends Factory
{
    protected $model = OrderItem::class;

    public function definition(): array
    {
        $quantity = fake()->numberBetween(1, 4);
        $unitPrice = fake()->randomFloat(2, 20, 200);
        $product = Product::factory();

        return [
            'order_id' => Order::factory(),
            'product_id' => $product,
            'product_variant_id' => ProductDetail::factory()->for($product, 'product'),
            'product_name' => fake()->words(3, true),
            'sku' => 'SKU-' . strtoupper(fake()->unique()->bothify('????####')),
            'color' => 'Black',
            'size' => 'M',
            'quantity' => $quantity,
            'unit_price' => $unitPrice,
            'discount_amount' => 0.00,
            'tax_rate' => 0.0000,
            'tax_amount' => 0.00,
            'total_amount' => round($quantity * $unitPrice, 2),
        ];
    }
}
