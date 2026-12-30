<?php

namespace App\Services;

use App\Models\ShippingRate;
use Illuminate\Support\Collection;

class ShippingService
{
    /**
     * Get available shipping options in USD.
     */
    public function getAvailableRates(?string $country = null, float $subtotal = 0.00): Collection
    {
        $countryCode = strtoupper(trim((string) $country));

        $dbRates = ShippingRate::where('is_active', true)
            ->when($countryCode !== '', function ($query) use ($countryCode) {
                $query->where(function ($q) use ($countryCode) {
                    $q->where('zone_type', 'all')
                        ->orWhere('zone_type', $countryCode);
                });
            }, function ($query) {
                $query->where('zone_type', 'all');
            })
            ->orderBy('sort_order')
            ->get();

        if ($dbRates->isNotEmpty()) {
            return $dbRates->map(function (ShippingRate $rate) use ($subtotal) {
                $isFree = $rate->qualifiesForFreeShipping($subtotal);
                $effectiveCost = $rate->getEffectiveCost($subtotal);

                return [
                    'id' => $rate->id,
                    'zone' => $rate->zone_type ?: 'all',
                    'name' => $rate->name,
                    'code' => $rate->code,
                    'base_cost' => (float) $rate->cost,
                    'effective_cost' => (float) $effectiveCost,
                    'is_free' => $isFree,
                    'estimated_delivery' => $rate->estimated_delivery,
                    'is_default' => (bool) $rate->is_default,
                ];
            });
        }

        $isFree = $subtotal >= 300.00;
        $cost = $isFree ? 0.00 : 25.00;

        return collect([
            [
                'id' => null,
                'zone' => 'standard',
                'name' => 'Standard Shipping',
                'code' => 'standard_shipping',
                'base_cost' => 25.00,
                'effective_cost' => $cost,
                'is_free' => $isFree,
                'estimated_delivery' => '5-10 Business Days',
                'is_default' => true,
            ],
        ]);
    }

    /**
     * Securely calculate shipping charge and totals in USD.
     */
    public function calculateShipping(
        float $subtotal,
        ?string $country = null,
        ?int $shippingRateId = null
    ): array {
        $countryCode = strtoupper(trim((string) $country));
        $rates = $this->getAvailableRates($countryCode ?: null, $subtotal);

        $selectedRate = $shippingRateId
            ? $rates->firstWhere('id', $shippingRateId)
            : null;

        if (! $selectedRate) {
            $selectedRate = $rates->firstWhere('is_default', true) ?? $rates->first();
        }

        $shippingAmount = (float) ($selectedRate['effective_cost'] ?? 0.00);
        $shippingMethod = $selectedRate['name'] ?? 'Standard Shipping';
        $estimatedDelivery = $selectedRate['estimated_delivery'] ?? '5-10 Business Days';
        $isFree = (bool) ($selectedRate['is_free'] ?? false);

        return [
            'zone' => $selectedRate['zone'] ?? 'standard',
            'zone_label' => 'Standard',
            'shipping_rate_id' => $selectedRate['id'] ?? null,
            'shipping_method' => $shippingMethod,
            'shipping_amount' => $shippingAmount,
            'estimated_delivery' => $estimatedDelivery,
            'is_free' => $isFree,
            'available_rates' => $rates,
            'subtotal' => $subtotal,
            'total' => round($subtotal + $shippingAmount, 2),
        ];
    }
}
