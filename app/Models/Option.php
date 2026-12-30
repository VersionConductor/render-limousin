<?php

namespace App\Models;

use App\Enums\OptionType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Option extends Model
{
    use HasFactory;

    protected $fillable = [
        'type',
        'name',
        'hex_code',
        'sort_order',
        'is_active',
    ];

    protected $attributes = [
        'sort_order' => 0,
        'is_active' => true,
    ];

    protected function casts(): array
    {
        return [
            'type' => OptionType::class,
            'sort_order' => 'integer',
            'is_active' => 'boolean',
        ];
    }

    public function colorVariants(): HasMany
    {
        return $this->hasMany(ProductDetail::class, 'color_id');
    }

    public function sizeVariants(): HasMany
    {
        return $this->hasMany(ProductDetail::class, 'size_id');
    }

    public function images(): HasMany
    {
        return $this->hasMany(ProductImage::class, 'color_id');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeColors(Builder $query): Builder
    {
        return $query->where('type', OptionType::COLOR->value)->orderBy('sort_order')->orderBy('name');
    }

    public function scopeSizes(Builder $query): Builder
    {
        return $query->where('type', OptionType::SIZE->value)->orderBy('sort_order')->orderBy('name');
    }
}
