<?php

namespace App\Services;

use App\Enums\Currency;

class CurrencyService
{
    /**
     * Resolve the active Currency enum (USD-only).
     */
    public function resolve(Currency|string|null $currency = null): Currency
    {
        if ($currency instanceof Currency) {
            return $currency;
        }

        $code = strtoupper(trim((string) ($currency ?: config('services.stripe.currency', Currency::USD->value))));

        return Currency::tryFrom($code) ?? Currency::USD;
    }

    /**
     * Resolve the final checkout currency for any payment method (USD-only).
     */
    public function resolveForPaymentMethod(Currency|string|null $currency = null, ?string $paymentMethod = null): Currency
    {
        return Currency::USD;
    }

    public function normalize(Currency|string|null $currency = null): string
    {
        return $this->resolve($currency)->value;
    }

    public function rate(Currency|string|null $currency = null): float
    {
        return $this->resolve($currency)->defaultRate(); // 1.0
    }

    public function isZeroDecimal(Currency|string|null $currency = null): bool
    {
        return $this->resolve($currency)->isZeroDecimal(); // false
    }

    public function convertFromUsd(float $usdAmount, Currency|string|null $targetCurrency = null): float
    {
        $enum = $this->resolve($targetCurrency);
        $converted = $usdAmount * $this->rate($enum);

        return $enum->isZeroDecimal() ? round($converted, 0) : round($converted, 2);
    }

    /**
     * Convert an amount into smallest integer units (cents) for Stripe.
     */
    public function toMinorUnits(float $amount, Currency|string|null $currency = null): int
    {
        $enum = $this->resolve($currency);

        return $enum->isZeroDecimal()
            ? (int) round($amount)
            : (int) round($amount * 100);
    }

    /**
     * Calculate all Order currency and monetary columns from base USD amounts in one call.
     *
     * @return array{
     *     currency: Currency,
     *     exchange_rate: float,
     *     base_total: float,
     *     subtotal_amount: float,
     *     discount_amount: float,
     *     tax_amount: float,
     *     shipping_amount: float,
     *     total_amount: float,
     * }
     */
    public function calculateOrderTotals(
        float $usdSubtotal,
        float $usdDiscount,
        float $usdTax,
        float $usdShipping,
        Currency|string|null $requestedCurrency = null,
        ?string $paymentMethod = null
    ): array {
        $currency = $this->resolveForPaymentMethod($requestedCurrency, $paymentMethod);
        $rate = $this->rate($currency);

        $subtotal = $this->convertFromUsd($usdSubtotal, $currency);
        $discount = $this->convertFromUsd($usdDiscount, $currency);
        $tax = $this->convertFromUsd($usdTax, $currency);
        $shipping = $this->convertFromUsd($usdShipping, $currency);
        $total = round(max(0, $subtotal - $discount + $tax + $shipping), 2);

        return [
            'currency'        => $currency,
            'exchange_rate'   => $rate,
            'base_total'      => $total,
            'subtotal_amount' => $subtotal,
            'discount_amount' => $discount,
            'tax_amount'      => $tax,
            'shipping_amount' => $shipping,
            'total_amount'    => $total,
        ];
    }

    /**
     * Format supported currencies for Inertia frontend props.
     */
    public function options(): array
    {
        return array_map(fn (Currency $currency): array => [
            'code' => $currency->value,
            'label' => $currency->label(),
            'symbol' => $currency->symbol(),
            'rate' => $this->rate($currency),
            'zero_decimal' => $currency->isZeroDecimal(),
        ], [Currency::USD]); // Orders are priced in USD; BDT is only used by gateways.
    }
}
