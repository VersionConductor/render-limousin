<?php

namespace Database\Factories;

use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Order>
 */
class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        $subtotal = fake()->randomFloat(2, 50, 500);
        $shipping = 60.00;
        $phone = '017' . fake()->numerify('########');

        return [
            'uuid' => (string) Str::uuid(),
            'order_number' => 'ORD-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6)),
            'user_id' => User::factory(),
            'customer_name' => fake()->name(),
            'customer_email' => fake()->safeEmail(),
            'customer_phone' => $phone,
            'shipping_recipient_name' => fake()->name(),
            'shipping_address_line' => fake()->streetAddress(),
            'shipping_address_line_2' => null,
            'shipping_city' => 'Dhaka',
            'shipping_state_province' => 'Dhaka',
            'shipping_zip_code' => '1205',
            'shipping_country_code' => 'BD',
            'shipping_phone' => $phone,
            'billing_same_as_shipping' => true,
            'currency' => config('shop.currency', 'USD'),
            'subtotal_amount' => $subtotal,
            'discount_amount' => 0.00,
            'tax_amount' => 0.00,
            'shipping_amount' => $shipping,
            'total_amount' => $subtotal + $shipping,
            'payment_method' => PaymentOption::COD->value,
            'payment_status' => PaymentStatus::PENDING->value,
            'status' => OrderStatus::PENDING->value,
        ];
    }
}
