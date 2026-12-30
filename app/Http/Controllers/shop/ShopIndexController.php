<?php

namespace App\Http\Controllers\shop;

use App\Http\Controllers\Controller;
use App\Models\Category;
use App\Models\Option;
use App\Models\Product;
use App\Models\ProductDetail;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ShopIndexController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $searchTerm = $request->query('search', $request->query('query'));
        $category = $request->query('category');
        $sort = $request->query('sort', 'popular');
        $onSale = $request->boolean('sale') || $request->boolean('onSaleOnly');
        $inStock = $request->boolean('in_stock') || $request->boolean('inStockOnly');

        $minPrice = $request->filled('min_price') ? max(0, (float) $request->query('min_price')) : null;
        $maxPrice = $request->filled('max_price') ? max(0, (float) $request->query('max_price')) : null;

        if ($minPrice !== null && $maxPrice !== null && $minPrice > $maxPrice) {
            [$minPrice, $maxPrice] = [$maxPrice, $minPrice];
        }

        $selectedColors = $this->parseListParam($request->query('colors'));
        $selectedSizes = $this->parseListParam($request->query('sizes'));

        $query = Product::with([
            'category:id,name,slug',
            'variants' => fn ($q) => $q->active()->with(['color:id,name,hex_code', 'size:id,name,sort_order']),
        ])
            ->active()
            ->search($searchTerm)
            ->filterByCategory($category);

        if ($minPrice !== null || $maxPrice !== null) {
            $query->whereHas('variants', function ($q) use ($minPrice, $maxPrice) {
                $q->active()
                    ->when($minPrice !== null, fn ($vq) => $vq->where('price', '>=', $minPrice))
                    ->when($maxPrice !== null, fn ($vq) => $vq->where('price', '<=', $maxPrice));
            });
        }

        if ($onSale) {
            $query->whereHas('variants', function ($q) {
                $q->active()
                    ->whereNotNull('regular_price')
                    ->where('price', '>', 0)
                    ->whereColumn('price', '<', 'regular_price');
            });
        }

        if ($inStock) {
            $query->inStock();
        }

        if (! empty($selectedColors)) {
            $query->whereHas('variants.color', fn ($q) => $q->active()->whereIn('name', $selectedColors));
        }

        if (! empty($selectedSizes)) {
            $query->whereHas('variants.size', fn ($q) => $q->active()->whereIn('name', $selectedSizes));
        }

        $minPriceSubquery = ProductDetail::selectRaw('MIN(price)')
            ->whereColumn('product_details.product_id', 'products.id')
            ->where('is_active', true);

        match ($sort) {
            'price-low' => $query->orderBy($minPriceSubquery, 'asc'),
            'price-high' => $query->orderBy($minPriceSubquery, 'desc'),
            'new' => $query->latest('id'),
            default => $query->orderBy('sort_order')->latest('id'),
        };

        $products = $query->paginate(12)->withQueryString();

        $products->getCollection()->each(function (Product $product) {
            $colors = $product->variants->pluck('color')->filter()->unique('id')->values();
            $sizes = $product->variants->pluck('size')->filter()->unique('id')->sortBy('sort_order')->values();
            $product->setRelation('colors', $colors);
            $product->setRelation('sizes', $sizes);
        });

        $categories = Category::active()
            ->withCount(['products' => fn ($q) => $q->active()])
            ->orderBy('sort_order')
            ->orderBy('name')
            ->get()
            ->each(function ($cat) {
                $cat->count = $cat->products_count;
            });

        $availableColors = Option::colors()
            ->active()
            ->whereHas('colorVariants.product', fn ($q) => $q->active())
            ->withCount(['colorVariants as products_count' => fn ($q) => $q->active()])
            ->get(['id', 'name', 'hex_code']);

        $availableSizes = Option::sizes()
            ->active()
            ->whereHas('sizeVariants.product', fn ($q) => $q->active())
            ->withCount(['sizeVariants as products_count' => fn ($q) => $q->active()])
            ->get(['id', 'name', 'sort_order']);

        $activeVariantPrices = ProductDetail::active()
            ->whereHas('product', fn ($q) => $q->active());

        $priceBounds = [
            'min' => (float) floor((clone $activeVariantPrices)->min('price') ?? 0),
            'max' => (float) ceil((clone $activeVariantPrices)->max('price') ?? 2000),
        ];

        $filters = [
            'search' => $searchTerm ?? '',
            'category' => $category ?? 'all',
            'sort' => $sort,
            'sale' => $onSale,
            'in_stock' => $inStock,
            'min_price' => $minPrice,
            'max_price' => $maxPrice,
            'colors' => $selectedColors,
            'sizes' => $selectedSizes,
        ];

        return Inertia::render('ShopAllPage', [
            'categories' => $categories,
            'availableColors' => $availableColors,
            'availableSizes' => $availableSizes,
            'products' => $products,
            'priceBounds' => $priceBounds,
            'filters' => $filters,
            'initialFilters' => $filters,
        ]);
    }

    /**
     * @return array<int, string>
     */
    private function parseListParam(mixed $raw): array
    {
        if (is_array($raw)) {
            $values = $raw;
        } elseif (is_string($raw) && trim($raw) !== '') {
            $values = explode(',', $raw);
        } else {
            return [];
        }

        return array_values(array_unique(array_filter(array_map(fn ($v) => trim((string) $v), $values))));
    }
}
