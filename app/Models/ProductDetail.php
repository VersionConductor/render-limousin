<?php

namespace App\Models;

use App\Enums\StockStatus;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class ProductDetail extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'product_details';

    protected $fillable = [
        'product_id',
        'size_id',
        'color_id',
        'sku',
        'name',
        'price',
        'regular_price',
        'stock_quantity',
        'manage_stock',
        'is_active',
    ];

    protected $attributes = [
        'stock_quantity' => 0,
        'manage_stock' => true,
        'is_active' => true,
    ];

    protected $appends = ['is_sale', 'stock_status'];

    protected function casts(): array
    {
        return [
            'price' => 'decimal:2',
            'regular_price' => 'decimal:2',
            'stock_quantity' => 'integer',
            'manage_stock' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    protected function isSale(): Attribute
    {
        return Attribute::get(
            fn () => (float) $this->regular_price > 0 && (float) $this->price < (float) $this->regular_price
        );
    }

    protected function stockStatus(): Attribute
    {
        return Attribute::get(
            fn () => (! $this->manage_stock || $this->stock_quantity > 0)
                ? StockStatus::INSTOCK->value
                : StockStatus::OUTOFSTOCK->value
        );
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeInStock(Builder $query): Builder
    {
        return $query->where(function (Builder $q) {
            $q->where('manage_stock', false)
                ->orWhere('stock_quantity', '>', 0);
        });
    }

    protected static function booted(): void
    {
        static::creating(function (ProductDetail $detail) {
            if (empty($detail->sku)) {
                do {
                    $candidateSku = 'SKU-' . strtoupper(Str::random(8));
                } while (static::withTrashed()->where('sku', $candidateSku)->exists());
                $detail->sku = $candidateSku;
            }
        });
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class);
    }

    public function size(): BelongsTo
    {
        return $this->belongsTo(Option::class, 'size_id');
    }

    public function color(): BelongsTo
    {
        return $this->belongsTo(Option::class, 'color_id');
    }

    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class, 'product_variant_id');
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class, 'product_variant_id');
    }

    public function inventoryMovements(): HasMany
    {
        return $this->hasMany(InventoryMovement::class, 'product_variant_id');
    }
}
