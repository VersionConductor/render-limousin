<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductDetail;
use App\Models\User;

function createTestProductWithVariant(int $stock = 10, float $price = 99.99): array
{
    $category = Category::factory()->create();

    $product = Product::factory()->create([
        'category_id' => $category->id,
        'is_active' => true,
    ]);

    $variant = ProductDetail::factory()->create([
        'product_id' => $product->id,
        'price' => $price,
        'regular_price' => $price + 20,
        'stock_quantity' => $stock,
        'manage_stock' => true,
        'is_active' => true,
    ]);

    return [$product, $variant];
}

test('guest can fetch empty cart', function () {
    $response = $this->getJson('/cart/items');

    $response->assertOk()
        ->assertJson([
            'items' => [],
            'cartQuantity' => 0,
            'cart_items_count' => 0,
        ]);
});

test('guest can add product variant to cart', function () {
    [$product, $variant] = createTestProductWithVariant(stock: 10, price: 49.99);

    $response = $this->postJson('/cart/items', [
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ]);

    $response->assertStatus(201)
        ->assertJson([
            'message' => 'Product added to cart successfully.',
            'cartQuantity' => 2,
            'cart_items_count' => 1,
        ]);

    $this->assertDatabaseHas('cart_items', [
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ]);
});

test('adding same variant increments existing cart item quantity', function () {
    [$product, $variant] = createTestProductWithVariant(stock: 15);
    $headers = ['X-Session-Id' => 'test-session-increment'];

    $this->postJson('/cart/items', [
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ], $headers)->assertStatus(201);

    $response = $this->postJson('/cart/items', [
        'product_variant_id' => $variant->id,
        'quantity' => 3,
    ], $headers);

    $response->assertStatus(201)
        ->assertJson([
            'cartQuantity' => 5,
            'cart_items_count' => 1,
        ]);

    $this->assertDatabaseHas('cart_items', [
        'product_variant_id' => $variant->id,
        'quantity' => 5,
    ]);
});

test('cannot add more than available variant stock', function () {
    [$product, $variant] = createTestProductWithVariant(stock: 3);

    $response = $this->postJson('/cart/items', [
        'product_variant_id' => $variant->id,
        'quantity' => 5,
    ]);

    $response->assertStatus(422)
        ->assertJsonValidationErrors(['quantity']);
});

test('can update, remove, and clear cart items', function () {
    [$product, $variant] = createTestProductWithVariant(stock: 10);
    $headers = ['X-Session-Id' => 'test-session-crud'];

    $add = $this->postJson('/cart/items', [
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ], $headers)->assertStatus(201);

    $itemId = $add->json('items.0.id');

    $this->patchJson("/cart/items/{$itemId}", ['quantity' => 6], $headers)
        ->assertOk()
        ->assertJson(['cartQuantity' => 6]);

    $this->deleteJson("/cart/items/{$itemId}", [], $headers)
        ->assertOk()
        ->assertJson(['cartQuantity' => 0]);

    $this->postJson('/cart/items', [
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ], $headers)->assertStatus(201);

    $this->deleteJson('/cart/items/clear', [], $headers)
        ->assertOk()
        ->assertJson(['cartQuantity' => 0, 'cart_items_count' => 0]);
});

test('guest cart merges into user cart upon login', function () {
    [$product, $variant] = createTestProductWithVariant(stock: 10);
    $user = User::factory()->create();
    $sessionId = 'guest-session-merge';

    $this->postJson('/cart/items', [
        'product_variant_id' => $variant->id,
        'quantity' => 3,
    ], ['X-Session-Id' => $sessionId])->assertStatus(201);

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ], ['X-Session-Id' => $sessionId]);

    $this->actingAs($user)->getJson('/cart/items')
        ->assertOk()
        ->assertJson([
            'cartQuantity' => 3,
            'cart_items_count' => 1,
        ]);
});
