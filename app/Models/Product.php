<?php

namespace App\Models;

use App\Enums\StockStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
use Override;

class Product extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'category_id',
        'tax_rate_id',
        'name',
        'slug',
        'brand',
        'image',
        'description',
        'is_active',
        'is_trending',
        'meta_title',
        'meta_description',
        'sort_order',
    ];

    protected $attributes = [
        'is_active' => true,
        'is_trending' => false,
        'sort_order' => 0,
    ];

    protected $appends = ['is_new', 'is_sale', 'price', 'regular_price', 'stock', 'stock_status', 'sku'];

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'is_trending' => 'boolean',
            'sort_order' => 'integer',
        ];
    }

    /**
     * Return a fully resolved image URL.
     */
    protected function image(): Attribute
    {
        return Attribute::make(
            get: function (?string $value) {
                if (empty($value)) {
                    return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=800&auto=format&fit=crop';
                }

                if (str_starts_with($value, 'http://') || str_starts_with($value, 'https://')) {
                    return $value;
                }

                return asset('storage/' . ltrim($value, '/'));
            }
        );
    }

    public function getRouteKeyName(): string
    {
        return 'slug';
    }

    /**
     * Resolve the active default variant from loaded relations without triggering N+1 queries.
     */
    protected function resolveDefaultVariant(): ?ProductDetail
    {
        if ($this->relationLoaded('variants')) {
            return $this->variants->firstWhere('is_active', true) ?? $this->variants->first();
        }

        if ($this->relationLoaded('defaultVariant')) {
            return $this->defaultVariant;
        }

        return $this->defaultVariant()->first();
    }

    protected function price(): Attribute
    {
        return Attribute::get(fn () => $this->resolveDefaultVariant()?->price);
    }

    protected function regularPrice(): Attribute
    {
        return Attribute::get(fn () => $this->resolveDefaultVariant()?->regular_price);
    }

    protected function sku(): Attribute
    {
        return Attribute::get(fn () => $this->resolveDefaultVariant()?->sku);
    }

    protected function stock(): Attribute
    {
        return Attribute::get(function () {
            if ($this->relationLoaded('variants')) {
                return (int) $this->variants->where('is_active', true)->sum('stock_quantity');
            }

            return (int) ($this->resolveDefaultVariant()?->stock_quantity ?? 0);
        });
    }

    protected function stockStatus(): Attribute
    {
        return Attribute::get(
            fn () => $this->stock > 0 ? StockStatus::INSTOCK->value : StockStatus::OUTOFSTOCK->value
        );
    }

    protected function isNew(): Attribute
    {
        return Attribute::get(
            fn () => $this->created_at?->gt(now()->subDays(14)) ?? false
        );
    }

    protected function isSale(): Attribute
    {
        return Attribute::get(function () {
            $variant = $this->resolveDefaultVariant();
            if (! $variant) {
                return false;
            }

            return (float) $variant->regular_price > 0 && (float) $variant->price < (float) $variant->regular_price;
        });
    }

    public function scopeWithSlug(Builder $query, string $slug): Builder
    {
        return $query->where('slug', $slug);
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeTrending(Builder $query): Builder
    {
        return $query->where('is_trending', true);
    }

    public function scopeInStock(Builder $query): Builder
    {
        return $query->whereHas('variants', function (Builder $variantQuery) {
            $variantQuery->where('is_active', true)->where('stock_quantity', '>', 0);
        });
    }

    public function scopeFilterByCategory(Builder $query, $category): Builder
    {
        return $query->when($category && $category !== 'all', function (Builder $q) use ($category) {
            if (is_numeric($category)) {
                $q->where('category_id', (int) $category);
            } else {
                $q->whereHas('category', function (Builder $catQuery) use ($category) {
                    $catQuery->where(function (Builder $sub) use ($category) {
                        $sub->where('slug', $category)->orWhere('name', $category);
                    });
                });
            }
        });
    }

    public function scopeSearch(Builder $query, ?string $term): Builder
    {
        $term = trim((string) $term);

        return $query->when($term !== '', function (Builder $query) use ($term) {
            $query->where(function (Builder $q) use ($term) {
                $q->where('name', 'LIKE', "%{$term}%")
                    ->orWhere('brand', 'LIKE', "%{$term}%")
                    ->orWhere('description', 'LIKE', "%{$term}%")
                    ->orWhereHas('variants', function (Builder $variantQuery) use ($term) {
                        $variantQuery->where('sku', 'LIKE', "%{$term}%");
                    })
                    ->orWhereHas('category', function (Builder $catQuery) use ($term) {
                        $catQuery->where('name', 'LIKE', "%{$term}%")
                            ->orWhere('slug', 'LIKE', "%{$term}%");
                    });
            });
        });
    }

    #[Override]
    protected static function booted(): void
    {
        static::creating(function (Product $product) {
            if (empty($product->slug)) {
                $baseSlug = Str::slug($product->name);
                $uniqueSlug = $baseSlug;
                $counter = 1;
                while (static::withTrashed()->where('slug', $uniqueSlug)->exists()) {
                    $uniqueSlug = "{$baseSlug}-" . ($counter++);
                }
                $product->slug = $uniqueSlug;
            }
        });

        static::updating(function (Product $product) {
            if (empty($product->slug) && filled($product->name)) {
                $baseSlug = Str::slug($product->name);
                $uniqueSlug = $baseSlug;
                $counter = 1;
                while (static::withTrashed()->where('slug', $uniqueSlug)->where('id', '!=', $product->id)->exists()) {
                    $uniqueSlug = "{$baseSlug}-" . ($counter++);
                }
                $product->slug = $uniqueSlug;
            }
        });
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function taxRate(): BelongsTo
    {
        return $this->belongsTo(TaxRate::class);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductDetail::class);
    }

    public function defaultVariant(): HasOne
    {
        return $this->hasOne(ProductDetail::class)->where('is_active', true)->orderBy('id');
    }

    public function details(): HasOne
    {
        return $this->defaultVariant();
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class)
            ->orderByDesc('is_primary')
            ->orderBy('sort_order');
    }
}
