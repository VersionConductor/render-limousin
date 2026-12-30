<?php

namespace App\Policies;

use App\Models\Admin;
use App\Models\Order;
use App\Models\User;
use Illuminate\Contracts\Auth\Authenticatable;

class OrderPolicy
{
    public function view(Authenticatable $actor, Order $order): bool
    {
        if ($actor instanceof Admin) {
            return true;
        }

        if ($actor instanceof User) {
            return (int) $order->user_id === (int) $actor->id;
        }

        return false;
    }

    public function cancel(Authenticatable $actor, Order $order): bool
    {
        if (!$this->view($actor, $order)) {
            return false;
        }

        return $order->status->canCancel();
    }
}
