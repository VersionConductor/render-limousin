<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

class ShippingRate extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'code',
        'zone_type',
        'cost',
        'free_shipping_threshold',
        'estimated_delivery',
        'divisions',
        'cities',
        'is_active',
        'is_default',
        'sort_order',
    ];

    protected $casts = [
        'cost' => 'decimal:2',
        'free_shipping_threshold' => 'decimal:2',
        'divisions' => 'array',
        'cities' => 'array',
        'is_active' => 'boolean',
        'is_default' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Check if this rate qualifies for free shipping given the subtotal.
     */
    public function qualifiesForFreeShipping(float $subtotal): bool
    {
        if ($this->free_shipping_threshold === null) {
            return false;
        }

        return $subtotal >= (float) $this->free_shipping_threshold;
    }

    /**
     * Get the final effective cost of shipping after considering free shipping threshold.
     */
    public function getEffectiveCost(float $subtotal): float
    {
        if ($this->qualifiesForFreeShipping($subtotal)) {
            return 0.00;
        }

        return (float) $this->cost;
    }

    /**
     * Check if a city and division match this shipping rate.
     */
    public function matchesLocation(?string $city, ?string $division): bool
    {
        if (!$this->is_active) {
            return false;
        }

        $cleanCity = trim(mb_strtolower($city ?? ''));
        $cleanDivision = trim(mb_strtolower($division ?? ''));

        // If zone_type is 'all', matches everywhere unless restricted by specific cities
        if ($this->zone_type === 'all') {
            return true;
        }

        // Zone: inside_dhaka
        if ($this->zone_type === 'inside_dhaka') {
            return $cleanCity === 'dhaka' || (str_contains($cleanCity, 'dhaka') && !str_contains($cleanCity, 'outside'));
        }

        // Zone: dhaka_suburbs (Gazipur, Narayanganj, Savar, Keraniganj)
        if ($this->zone_type === 'dhaka_suburbs') {
            $suburbs = ['gazipur', 'narayanganj', 'savar', 'keraniganj'];
            return in_array($cleanCity, $suburbs, true);
        }

        // Zone: outside_dhaka (anywhere other than Dhaka city)
        if ($this->zone_type === 'outside_dhaka') {
            return $cleanCity !== '' && $cleanCity !== 'dhaka';
        }

        // Check explicit divisions array
        if (!empty($this->divisions) && is_array($this->divisions)) {
            $matchedDiv = false;
            foreach ($this->divisions as $d) {
                if (trim(mb_strtolower($d)) === $cleanDivision) {
                    $matchedDiv = true;
                    break;
                }
            }
            if (!$matchedDiv) {
                return false;
            }
        }

        // Check explicit cities array
        if (!empty($this->cities) && is_array($this->cities)) {
            foreach ($this->cities as $c) {
                if (trim(mb_strtolower($c)) === $cleanCity) {
                    return true;
                }
            }
            return false;
        }

        return true;
    }

    /**
     * Scope for shipping
     */
    public function scopeCurrent(Builder $query): Builder {
        return $query->where('is_default', true);
    }
}
