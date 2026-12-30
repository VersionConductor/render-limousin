<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use App\Models\ProductDetail;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'category_id' => Category::inRandomOrder()->value('id') ?? Category::create([
                'name' => 'Category ' . Str::random(6),
                'slug' => 'category-' . Str::lower(Str::random(8)),
                'is_active' => true,
            ])->id,
            'name' => ucfirst($name),
            'slug' => Str::slug($name) . '-' . fake()->unique()->numberBetween(1000, 9999),
            'brand' => fake()->company(),
            'description' => fake()->paragraphs(2, true),
            'image' => 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop',
            'is_active' => true,
            'is_trending' => fake()->boolean(25),
            'sort_order' => 0,
        ];
    }

    public function withVariants(int $count = 1): static
    {
        return $this->has(ProductDetail::factory()->count($count), 'variants');
    }

    public function withDetails(): static
    {
        return $this->withVariants(1);
    }
}
