<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Application;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $categories = Category::active()
            ->has('products')
            ->withCount(['products' => fn ($q) => $q->active()])
            ->orderBy('sort_order')
            ->get();

        $heroSlides = Product::active()
            ->with([
                'category:id,name,slug',
                'variants' => fn ($q) => $q->active()->with(['color:id,name,hex_code', 'size:id,name']),
            ])
            ->whereHas('variants', fn ($q) => $q->active())
            ->latest('id')
            ->take(3)
            ->get()
            ->each(fn (Product $product) => $this->appendCatalogMeta($product));

        $trendingProducts = Product::active()
            ->with([
                'category:id,name,slug',
                'variants' => fn ($q) => $q->active()->with(['color:id,name,hex_code', 'size:id,name']),
            ])
            ->trending()
            ->orderBy('sort_order')
            ->latest('id')
            ->take(2)
            ->get()
            ->each(fn (Product $product) => $this->appendCatalogMeta($product));

        $products = Product::active()
            ->with([
                'category:id,name,slug',
                'variants' => fn ($q) => $q->active()->with(['color:id,name,hex_code', 'size:id,name']),
            ])
            ->whereHas('variants', fn ($q) => $q->active()->inStock())
            ->orderBy('sort_order')
            ->latest('id')
            ->get()
            ->each(fn (Product $product) => $this->appendCatalogMeta($product));

        return Inertia::render('HomePage', [
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
            'laravelVersion' => Application::VERSION,
            'phpVersion' => PHP_VERSION,
            'products' => $products,
            'categories' => $categories,
            'hero_slides' => $heroSlides,
            'trendingProducts' => $trendingProducts,
        ]);
    }

    private function appendCatalogMeta(Product $product): void
    {
        $colors = $product->variants
            ->pluck('color')
            ->filter()
            ->unique('id')
            ->values();

        $product->setRelation('colors', $colors);
        $product->color = $colors->pluck('hex_code')->filter()->values();
    }
}
