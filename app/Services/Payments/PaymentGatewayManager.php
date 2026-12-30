<?php

namespace App\Services\Payments;

use App\Models\{Country, PaymentMethod};
use InvalidArgumentException;

class PaymentGatewayManager
{
    public function gateway(string $method): PaymentGateway
    {
        return match ($method) {
            'cod' => app(CodGateway::class),
            'stripe' => app(StripeGateway::class),
            'bkash' => app(BkashGateway::class),
            'sslcommerz', 'nagad' => app()->makeWith(SslCommerzGateway::class, ['method' => $method]),
            default => throw new InvalidArgumentException("Unknown payment method: {$method}"),
        };
    }

    public function __construct()
    {
        // The BDT rate is managed on the Countries page.
        if ($rate = Country::where('code', 'BD')->value('exchange_rate')) {
            config(['payment.usd_bdt_rate' => $rate]);
        }
    }

    /** Switched on, configured, and allowed for an active country. */
    public function availableFor(?string $country): array
    {
        $allowed = Country::where('code', $country)->where('is_active', true)->first()?->payment_methods ?? [];

        return array_values(array_filter(
            array_intersect($this->enabled(), $allowed),
            fn (string $method) => $country === 'BD' || ! in_array($method, ['bkash', 'nagad'], true)
        ));
    }

    public function enabled(): array
    {
        $on = PaymentMethod::where('is_enabled', true)->pluck('code')->all();

        return array_values(array_filter($on, fn (string $method) => $this->gateway($method)->isEnabled()));
    }
}
