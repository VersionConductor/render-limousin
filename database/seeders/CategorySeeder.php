<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = File::json(database_path('data/category.json'));

        foreach ($categories as $index => $category) {
            $slug = Str::slug($category['slug'] ?? $category['name']);

            Category::updateOrCreate(
                ['slug' => $slug],
                [
                    'name' => $category['name'],
                    'description' => $category['description'] ?? null,
                    'is_active' => $category['is_active'] ?? true,
                    'sort_order' => $index + 1,
                ]
            );
        }
    }
}
