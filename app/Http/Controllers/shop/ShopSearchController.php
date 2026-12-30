<?php

namespace App\Http\Controllers\shop;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ShopSearchController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $searchTerm = $request->query('search');

        $products = Product::with([
            'category:id,name,slug',
            'variants' => fn ($q) => $q->active()->with(['color:id,name,hex_code', 'size:id,name']),
        ])
            ->active()
            ->search($searchTerm)
            ->limit(5)
            ->get();

        return response()->json([
            'products' => $products,
            'message' => 'Search result',
        ], 200);
    }
}
