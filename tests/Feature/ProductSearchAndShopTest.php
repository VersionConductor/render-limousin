<?php

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductDetail;
use Inertia\Testing\AssertableInertia as Assert;

function makeShopProduct(string $name, Category $category, string $brand = 'LumenBrand', int $stock = 10, float $price = 100.00): Product
{
    $product = Product::factory()->create([
        'name' => $name,
        'brand' => $brand,
        'description' => "High quality description for {$name}",
        'category_id' => $category->id,
        'is_active' => true,
    ]);

    ProductDetail::factory()->create([
        'product_id' => $product->id,
        'price' => $price,
        'regular_price' => $price + 25.00,
        'stock_quantity' => $stock,
        'manage_stock' => true,
        'is_active' => true,
    ]);

    return $product;
}

test('shop all page renders successfully with products and categories', function () {
    $catA = Category::factory()->create(['name' => 'Audio']);
    $catB = Category::factory()->create(['name' => 'Wearables']);

    makeShopProduct('Wireless Headphones', $catA);
    makeShopProduct('Smart Watch', $catB);

    $this->get('/shopall')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ShopAllPage')
            ->has('products.data', 2)
            ->has('categories', 2)
            ->has('initialFilters')
        );
});

test('shop all page filters by category', function () {
    $catA = Category::factory()->create(['name' => 'Audio', 'slug' => 'audio']);
    $catB = Category::factory()->create(['name' => 'Watches', 'slug' => 'watches']);

    $audioProduct = makeShopProduct('Studio Headphones', $catA);
    $watchProduct = makeShopProduct('Digital Watch', $catB);

    $this->get('/shopall?category=' . $catA->id)
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ShopAllPage')
            ->has('products.data', 1)
            ->where('products.data.0.id', $audioProduct->id)
        );

    $this->get('/shopall?category=watches')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ShopAllPage')
            ->has('products.data', 1)
            ->where('products.data.0.id', $watchProduct->id)
        );
});

test('shop all page filters by search term across name and brand', function () {
    $cat = Category::factory()->create(['name' => 'Gear']);

    $p1 = makeShopProduct('Gaming Mouse Pro', $cat, brand: 'RazerCorp');
    $p2 = makeShopProduct('Mechanical Keyboard', $cat, brand: 'Keychron');

    $this->get('/shopall?search=Gaming')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ShopAllPage')
            ->has('products.data', 1)
            ->where('products.data.0.id', $p1->id)
        );

    $this->get('/shopall?search=Keychron')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ShopAllPage')
            ->has('products.data', 1)
            ->where('products.data.0.id', $p2->id)
        );
});

test('search api endpoint returns matching products', function () {
    $cat = Category::factory()->create(['name' => 'Displays']);

    $prod = makeShopProduct('UltraWide 4K Monitor', $cat, brand: 'LG Electronics');
    makeShopProduct('Ergonomic Chair', $cat, brand: 'HermanMiller');

    $this->getJson('/shopall/search?search=UltraWide')
        ->assertOk()
        ->assertJsonStructure([
            'products' => [
                '*' => ['id', 'name', 'price', 'stock', 'category' => ['id', 'name']],
            ],
            'message',
        ])
        ->assertJsonPath('products.0.id', $prod->id);
});

test('shop all page filters by price range using a single matching variant', function () {
    $cat = Category::factory()->create(['name' => 'Audio']);

    $inRange = makeShopProduct('Mid Range Speaker', $cat, price: 150.00);
    makeShopProduct('Budget Earbuds', $cat, price: 20.00);
    makeShopProduct('Flagship DAC', $cat, price: 500.00);

    // Product with variants outside the [100, 200] window must NOT match
    $splitProduct = Product::factory()->create([
        'name' => 'Split Variant Product',
        'category_id' => $cat->id,
        'is_active' => true,
    ]);
    ProductDetail::factory()->create([
        'product_id' => $splitProduct->id,
        'price' => 10.00,
        'is_active' => true,
    ]);
    ProductDetail::factory()->create([
        'product_id' => $splitProduct->id,
        'price' => 400.00,
        'is_active' => true,
    ]);

    $this->get('/shopall?min_price=100&max_price=200')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ShopAllPage')
            ->has('products.data', 1)
            ->where('products.data.0.id', $inRange->id)
        );
});
