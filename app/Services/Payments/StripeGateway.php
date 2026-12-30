<?php

namespace App\Services\Payments;

use App\Models\Order;
use App\Services\StripeService;

class StripeGateway implements PaymentGateway
{
    public function __construct(private readonly StripeService $stripe) {}

    public function isEnabled(): bool
    {
        return config('payment.stripe.enabled')
            && $this->stripe->isConfigured()
            && filled(config('services.stripe.webhook_secret'));
    }

    public function start(Order $order): array
    {
        $intent = $this->stripe->createPaymentIntent($order, $order->customer_email, [
            'name' => $order->shipping_recipient_name,
            'phone' => $order->shipping_phone,
            'address' => [
                'line1' => $order->shipping_address_line,
                'city' => $order->shipping_city,
                'state' => $order->shipping_state_province,
                'postal_code' => $order->shipping_zip_code,
                'country' => $order->shipping_country_code,
            ],
        ], $order->currency instanceof \BackedEnum ? $order->currency->value : $order->currency);

        return ['client_secret' => $intent->client_secret, 'payment_intent_id' => $intent->id];
    }
}
