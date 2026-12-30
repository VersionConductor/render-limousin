<?php

namespace App\Http\Controllers\shop;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopDetailController extends Controller
{
    public function __invoke(Request $request, string $slug): Response
    {
        $product = Product::with([
            'category:id,name,slug',
            'images.color:id,name,hex_code',
            'variants' => fn ($q) => $q->active()->with(['color:id,name,hex_code', 'size:id,name,sort_order']),
        ])
            ->active()
            ->where('slug', $slug)
            ->firstOrFail();

        $colors = $product->variants->pluck('color')->filter()->unique('id')->values();
        $sizes = $product->variants->pluck('size')->filter()->unique('id')->sortBy('sort_order')->values();
        $product->setRelation('colors', $colors);
        $product->setRelation('sizes', $sizes);

        $related = Product::query()
            ->with([
                'category:id,name,slug',
                'variants' => fn ($q) => $q->active()->with(['color:id,name,hex_code', 'size:id,name']),
            ])
            ->active()
            ->where('id', '!=', $product->id)
            ->inStock()
            ->orderByRaw('CASE WHEN category_id = ? THEN 0 ELSE 1 END', [$product->category_id])
            ->latest('id')
            ->limit(4)
            ->get()
            ->each(function (Product $item) {
                $item->setRelation('colors', $item->variants->pluck('color')->filter()->unique('id')->values());
            });

        return Inertia::render('ProductDetailPage', [
            'product' => $product,
            'related' => $related,
        ]);
    }
}
