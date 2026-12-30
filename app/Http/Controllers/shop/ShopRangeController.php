<?php

namespace App\Http\Controllers\shop;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ShopRangeController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'min_price' => ['required', 'numeric', 'min:0'],
            'max_price' => ['required', 'numeric', 'gte:min_price'],
        ]);

        $min = (float) $validated['min_price'];
        $max = (float) $validated['max_price'];

        $products = Product::active()
            ->with(['category:id,name,slug', 'variants' => fn ($q) => $q->active()])
            ->whereHas('variants', fn ($q) => $q->active()->whereBetween('price', [$min, $max]))
            ->get();

        return response()->json([
            'products' => $products,
            'message' => 'Product price range results',
        ], 200);
    }
}
