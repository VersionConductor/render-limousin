<?php

use App\Enums\InventoryMovementType;
use App\Enums\OptionType;
use App\Enums\OrderStatus;
use App\Models\Category;
use App\Models\InventoryMovement;
use App\Models\Option;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductDetail;
use App\Models\User;
use App\Services\OrderService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\Schema;

test('all core tables exist after migration', function () {
    $expectedTables = [
        'roles',
        'users',
        'role_user',
        'profiles',
        'addresses',
        'categories',
        'tax_rates',
        'products',
        'options',
        'product_details',
        'product_images',
        'shipping_rates',
        'carts',
        'cart_items',
        'orders',
        'order_items',
        'order_status_histories',
        'transactions',
        'inventory_movements',
    ];

    foreach ($expectedTables as $table) {
        expect(Schema::hasTable($table))->toBeTrue("Missing table: {$table}");
    }
});

test('database seeder runs cleanly and populates realistic data', function () {
    $this->seed(DatabaseSeeder::class);

    expect(Category::count())->toBeGreaterThan(0);
    expect(Option::colors()->count())->toBeGreaterThan(0);
    expect(Option::sizes()->count())->toBeGreaterThan(0);
    expect(Product::count())->toBeGreaterThan(0);
    expect(ProductDetail::count())->toBeGreaterThan(0);
    expect(User::where('email', 'admin@limousine.com')->exists())->toBeTrue();
});

test('order service deducts and restores variant stock with inventory movement ledger', function () {
    $user = User::factory()->create();
    $category = Category::factory()->create();
    $color = Option::create(['type' => OptionType::COLOR->value, 'name' => 'Obsidian', 'hex_code' => '#111111']);
    $size = Option::create(['type' => OptionType::SIZE->value, 'name' => 'L', 'sort_order' => 1]);
    $product = Product::factory()->create(['category_id' => $category->id]);
    $variant = ProductDetail::factory()->create([
        'product_id' => $product->id,
        'color_id' => $color->id,
        'size_id' => $size->id,
        'stock_quantity' => 10,
        'manage_stock' => true,
        'price' => 120.00,
    ]);

    $order = Order::factory()->create(['user_id' => $user->id]);
    OrderItem::create([
        'order_id' => $order->id,
        'product_id' => $product->id,
        'product_variant_id' => $variant->id,
        'product_name' => $product->name,
        'sku' => $variant->sku,
        'color' => $color->name,
        'size' => $size->name,
        'quantity' => 3,
        'unit_price' => 120.00,
        'total_amount' => 360.00,
    ]);

    $service = app(OrderService::class);
    $service->deductStockForOrder($order, $variant->id, 3, $product->name, $user);

    expect($variant->fresh()->stock_quantity)->toBe(7);
    expect(InventoryMovement::where('product_variant_id', $variant->id)->where('type', InventoryMovementType::SALE->value)->exists())->toBeTrue();

    $service->transitionStatus($order, OrderStatus::CANCELLED, 'Customer requested cancellation', $user);

    expect($order->fresh()->status)->toBe(OrderStatus::CANCELLED);
    expect($order->fresh()->cancelled_at)->not->toBeNull();
    expect($variant->fresh()->stock_quantity)->toBe(10);
    expect(InventoryMovement::where('product_variant_id', $variant->id)->where('type', InventoryMovementType::CANCELLATION->value)->exists())->toBeTrue();
});
