<?php

namespace App\Services\Payments;

use App\Models\Order;

class CodGateway implements PaymentGateway
{
    public function isEnabled(): bool
    {
        return (bool) config('payment.cod.enabled');
    }

    public function start(Order $order): array
    {
        return []; // Stays pending until cash is collected.
    }
}
