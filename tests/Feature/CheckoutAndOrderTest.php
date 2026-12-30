<?php

use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
use App\Models\Address;
use App\Models\Cart;
use App\Models\CartItem;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductDetail;
use App\Models\TaxRate;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function setupVariantWithStock(string $name, int $stock = 10, float $price = 50.00): ProductDetail
{
    $category = Category::firstOrCreate(
        ['slug' => 'general'],
        ['name' => 'General', 'is_active' => true]
    );

    $product = Product::factory()->create([
        'name' => $name,
        'category_id' => $category->id,
        'is_active' => true,
    ]);

    return ProductDetail::factory()->create([
        'product_id' => $product->id,
        'price' => $price,
        'regular_price' => $price + 20,
        'stock_quantity' => $stock,
        'manage_stock' => true,
        'is_active' => true,
    ]);
}

test('guest cannot access checkout and is redirected to login', function () {
    $this->get('/checkout')->assertRedirect('/login');
});

test('authenticated user with empty cart is redirected to shop', function () {
    $user = User::factory()->create();
    $this->actingAs($user)->get('/checkout')->assertRedirect(route('lument.shop'));
});

test('authenticated user with cart items can view checkout page', function () {
    config([
        'shop.default_country' => 'BD',
        'tax.enabled' => true,
        'tax.international_enabled' => false,
    ]);

    TaxRate::updateOrCreate(
        ['code' => 'BD-VAT-5'],
        [
            'name' => 'Bangladesh VAT',
            'rate' => 5.0000,
            'country_code' => 'BD',
            'state_province' => null,
            'is_active' => true,
        ]
    );

    $user = User::factory()->create();
    $variant = setupVariantWithStock('Luxury Wireless Mouse', 15, 60.00);

    $cart = Cart::create(['user_id' => $user->id]);
    CartItem::create([
        'cart_id' => $cart->id,
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ]);

    $address = Address::factory()->create([
        'user_id' => $user->id,
        'is_default' => true,
        'city' => 'Dhaka',
        'state_province' => 'Dhaka',
        'country_code' => 'BD',
    ]);

    $this->actingAs($user)->get('/checkout')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('CheckoutPage')
            ->has('cart.items', 1)
            ->where('cart.subtotal', fn ($val) => (float) $val === 120.0)
            ->where('cart.shipping', fn ($val) => (float) $val === 25.0)
            ->where('cart.tax', fn ($val) => (float) $val === 6.0)
            ->where('cart.total', fn ($val) => (float) $val === 151.0)
            ->has('addresses', 1)
            ->where('addresses.0.id', $address->id)
        );
});

test('user can place an order using Cash On Delivery and snapshots are persisted', function () {
    $user = User::factory()->create(['first_name' => 'Alice', 'last_name' => 'Wonder']);
    $variant = setupVariantWithStock('Mechanical Keyboard Pro', 10, 80.00);

    $cart = Cart::create(['user_id' => $user->id]);
    CartItem::create([
        'cart_id' => $cart->id,
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ]);

    $address = Address::factory()->create([
        'user_id' => $user->id,
        'country_code' => 'BD',
        'address_line' => '10 Downing St',
        'city' => 'Dhaka',
        'state_province' => 'Dhaka',
        'phone' => '01700000001',
    ]);

    $response = $this->actingAs($user)->postJson('/checkout/place-order', [
        'payment_method' => 'cod',
        'address_id' => $address->id,
        'customer_name' => 'Alice Wonder',
    ]);

    $response->assertOk()
        ->assertJson([
            'success' => true,
            'payment_method' => 'cod',
        ]);

    $order = Order::where('uuid', $response->json('order_uuid'))->firstOrFail();

    expect($order->user_id)->toBe($user->id);
    expect($order->order_number)->toStartWith('ORD-');

    // Verify the saved shipping address against the address used by the test.
    expect($order->shipping_address_line)->toBe($address->address_line);
    expect($order->shipping_city)->toBe($address->city);
    expect($order->shipping_country_code)->toBe($address->country_code);

    expect($order->payment_method)->toBe(PaymentOption::COD);
    expect($order->payment_status)->toBe(PaymentStatus::PENDING);
    expect($order->status)->toBe(OrderStatus::PENDING);

    expect((float) $order->subtotal_amount)->toBe(160.00);
    expect((float) $order->shipping_amount)->toBe(25.00);
    expect((float) $order->tax_amount)->toBe(0.00);
    expect((float) $order->total_amount)->toBe(185.00);

    expect($variant->fresh()->stock_quantity)->toBe(8);
    expect($cart->fresh()->cartItems()->count())->toBe(0);

    expect($order->orderItems()->first()->product_name)
        ->toBe('Mechanical Keyboard Pro');

    expect($order->orderItems()->first()->sku)
        ->toBe($variant->sku);
});

test('cannot place order if variant stock is insufficient', function () {
    $user = User::factory()->create();
    $variant = setupVariantWithStock('Limited Edition Sneakers', 1, 200.00);

    $cart = Cart::create(['user_id' => $user->id]);
    CartItem::create([
        'cart_id' => $cart->id,
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ]);

    $address = Address::factory()->create([
        'user_id' => $user->id,
        'country_code' => 'BD',
    ]);

    $this->actingAs($user)->postJson('/checkout/place-order', [
        'payment_method' => 'cod',
        'address_id' => $address->id,
    ])->assertStatus(422)->assertJsonValidationErrors('stock');
});

test('order confirmation page authorizes owner and blocks other users', function () {
    $owner = User::factory()->create();
    $other = User::factory()->create();
    $order = Order::factory()->create(['user_id' => $owner->id]);

    $this->actingAs($owner)->get("/orders/confirmation/{$order->uuid}")
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('OrderConfirmationPage')
            ->where('order.uuid', $order->uuid)
        );

    $this->actingAs($other)->get("/orders/confirmation/{$order->uuid}")
        ->assertForbidden();
});

test('customer dashboard shows user orders, metrics, and saved addresses', function () {
    $user = User::factory()->create();
    Address::factory()->create(['user_id' => $user->id]);

    Order::factory()->count(2)->create([
        'user_id' => $user->id,
        'payment_status' => PaymentStatus::PAID->value,
        'total_amount' => 100.00,
    ]);

    $this->actingAs($user)->get('/dashboard')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->has('orders', 2)
            ->has('addresses', 1)
            ->where('stats.total_orders', 2)
            ->where('stats.total_spent', fn ($val) => (float) $val === 200.0)
        );
});
