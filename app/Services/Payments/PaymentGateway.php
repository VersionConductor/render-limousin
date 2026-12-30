<?php

namespace App\Services\Payments;

use App\Models\Order;

interface PaymentGateway
{
    public function isEnabled(): bool;

    /** Start a payment and return extra fields for the checkout JSON response. */
    public function start(Order $order): array;
}
