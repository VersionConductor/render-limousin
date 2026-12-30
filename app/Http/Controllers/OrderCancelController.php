<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
use App\Enums\TransactionStatus;
use App\Models\Order;
use App\Services\OrderService;
use App\Services\StripeService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/** Customer cancels an unpaid order that has not shipped. */
class OrderCancelController extends Controller
{
    public function __invoke(Request $request, Order $order, OrderService $orders, StripeService $stripe): RedirectResponse
    {
        Gate::authorize('view', $order);

        $this->stopStripePayments($order, $stripe);

        $cancelled = DB::transaction(function () use ($request, $order, $orders) {
            $locked = Order::lockForUpdate()->findOrFail($order->id);

            if (! $locked->status->canCancel()
                || in_array($locked->payment_status, [PaymentStatus::PAID, PaymentStatus::REFUNDED], true)) {
                return false;
            }

            // Restores stock through OrderService.
            $orders->transitionStatus($locked, OrderStatus::CANCELLED, 'Cancelled by customer.', $request->user());

            $locked->refresh()->update(['payment_status' => PaymentStatus::CANCELLED->value]);
            $locked->transactions()
                ->where('status', TransactionStatus::PENDING->value)
                ->update(['status' => TransactionStatus::CANCELLED->value]);

            return true;
        });

        return $cancelled
            ? back()->with('success', 'Order cancelled.')
            : back()->withErrors(['order' => 'This order can no longer be cancelled.']);
    }

    /** Close open Stripe intents. If one already succeeded, record the payment instead. */
    private function stopStripePayments(Order $order, StripeService $stripe): void
    {
        if (! $stripe->isConfigured()) {
            return;
        }

        $intentIds = $order->transactions()
            ->where('payment_method', PaymentOption::STRIPE->value)
            ->where('status', '!=', TransactionStatus::COMPLETED->value)
            ->pluck('gateway_transaction_id')
            ->filter();

        foreach ($intentIds as $id) {
            try {
                $stripe->cancelPaymentIntent($id);
            } catch (\Stripe\Exception\ApiErrorException $e) {
                try {
                    $stripe->syncPaymentIntent($id);
                } catch (\Stripe\Exception\ApiErrorException $e) {
                    report($e);
                }
            }
        }
    }
}
