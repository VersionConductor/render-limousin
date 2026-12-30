<?php

namespace App\Services;

use App\Models\TaxRate;

class TaxService
{
    /**
     * Resolve the tax rate (decimal fraction, e.g. 0.15 for 15%) from the tax_rates table.
     * Returns 0.0 if no active tax rate is configured for the destination.
     */
    public function getRate(?string $country = null, ?string $region = null): float
    {
        if (! config('tax.enabled', true)) {
            return 0.0;
        }

        $countryCode = strtoupper(trim((string) ($country ?? '')));

        if ($countryCode === '') {
            return 0.0;
        }

        if ($this->isInternational($countryCode) && ! config('tax.international_enabled', false)) {
            return 0.0;
        }

        $regionClean = trim((string) ($region ?? ''));

        $taxRecord = $this->findMatchingRate($countryCode, $regionClean !== '' ? $regionClean : null);

        return $taxRecord ? ((float) $taxRecord->rate) / 100 : 0.0;
    }

    /**
     * Calculate tax breakdown for a checkout subtotal and shipping amount.
     * International/export orders are zero-rated unless `tax.international_enabled` is true.
     */
    public function calculate(
        float $subtotal,
        float $shippingAmount = 0.0,
        ?string $country = null,
        ?string $region = null
    ): array {
        $countryCode = strtoupper(trim((string) ($country ?? ''))) ?: null;
        $regionClean = trim((string) ($region ?? '')) ?: null;
        $isInternational = $countryCode !== null && $this->isInternational($countryCode);

        $taxRecord = (config('tax.enabled', true) && (! $isInternational || config('tax.international_enabled', false)))
            ? $this->findMatchingRate($countryCode, $regionClean)
            : null;

        $rate = $taxRecord ? ((float) $taxRecord->rate) / 100 : 0.0;
        $taxableAmount = max(0.0, $subtotal);
        if (config('tax.apply_to_shipping', false)) {
            $taxableAmount += max(0.0, $shippingAmount);
        }

        $taxAmount = round($taxableAmount * $rate, 2);
        $percentage = round($rate * 100, 2);
        $taxName = $taxRecord?->name ?: ($isInternational ? 'Export (Zero-Rated)' : 'Tax');

        return [
            'enabled' => $taxRecord !== null && $rate > 0,
            'country' => $countryCode,
            'region' => $regionClean,
            'is_international' => $isInternational,
            'tax_rate' => $rate,
            'tax_percentage' => $percentage,
            'taxable_amount' => round($taxableAmount, 2),
            'tax_amount' => $taxAmount,
            'label' => "{$taxName} ({$percentage}%)",
        ];
    }

    protected function isInternational(string $countryCode): bool
    {
        $homeCountry = strtoupper(trim((string) config('shop.default_country', 'BD')));

        return $homeCountry !== '' && $countryCode !== $homeCountry;
    }

    protected function findMatchingRate(?string $countryCode, ?string $regionClean): ?TaxRate
    {
        if (! $countryCode) {
            return null;
        }

        if ($regionClean) {
            $regionMatch = TaxRate::query()
                ->where('is_active', true)
                ->where('country_code', $countryCode)
                ->whereRaw('LOWER(state_province) = ?', [mb_strtolower($regionClean)])
                ->first();

            if ($regionMatch) {
                return $regionMatch;
            }
        }

        return TaxRate::query()
            ->where('is_active', true)
            ->where('country_code', $countryCode)
            ->where(function ($query) {
                $query->whereNull('state_province')
                    ->orWhere('state_province', '');
            })
            ->first();
    }
}
