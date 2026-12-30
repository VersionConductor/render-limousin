<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\Transaction;
use App\Services\InvoiceService;
use App\Services\Payments\PaymentGatewayManager;
use App\Services\StripeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function confirmation(Request $request, Order $order, StripeService $stripe): Response
    {
        Gate::authorize('view', $order);

        // Sync only a Stripe payment that belongs to this order.
        $paymentIntentId = Transaction::where('order_id', $order->id)
            ->where('payment_method', PaymentOption::STRIPE->value)
            ->when($request->filled('payment_intent'), fn ($query) => $query->where(
                'gateway_transaction_id',
                $request->string('payment_intent')->toString()
            ))
            ->latest('id')
            ->value('gateway_transaction_id');

        if ($paymentIntentId && $order->payment_method === PaymentOption::STRIPE && $stripe->isConfigured()) {
            try {
                $order = $stripe->syncPaymentIntent($paymentIntentId) ?? $order;
            } catch (\Stripe\Exception\ApiErrorException $e) {
                report($e); // The webhook will still update the order.
            }
        }

        $order->load([
            'orderItems.product.category:id,name,slug',
            'orderItems.variant',
            'statusHistories',
            'user:id,first_name,last_name,email',
        ]);

        $order->makeHidden('admin_note');

        return Inertia::render('OrderConfirmationPage', [
            'order' => $order,
            'paymentMethods' => app(PaymentGatewayManager::class)->availableFor($order->shipping_country_code),
            'stripeKey' => $stripe->publishableKey(),
            'usdBdtRate' => (float) config('payment.usd_bdt_rate'),
        ]);
    }

    public function show(Request $request, Order $order): Response|JsonResponse
    {
        Gate::authorize('view', $order);

        $order->load([
            'orderItems.product.category:id,name,slug',
            'orderItems.variant',
            'statusHistories',
            'latestTransaction',
        ]);

        if ($request->wantsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['order' => $order]);
        }

        return Inertia::render('Orders/Show', [
            'order' => $order,
        ]);
    }

    public function invoice(Order $order, InvoiceService $invoiceService)
    {
        Gate::authorize('view', $order);

        return $invoiceService
            ->generateForOrder($order)
            ->download($invoiceService->filename($order));
    }

    public function cancel(Request $request, Order $order)
    {
        // 1. Ensure the logged-in user owns this order
        abort_if((int) $order->user_id !== (int) $request->user()->id, 403);

        // 2. Prevent cancelling paid orders
        $paymentStatus = $order->payment_status instanceof PaymentStatus
            ? $order->payment_status->value
            : $order->payment_status;

        if ($paymentStatus === PaymentStatus::PAID->value) {
            return back()->with('error', 'Paid orders cannot be cancelled online.');
        }

        // 3. Allow cancellation only before shipping/delivery
        $cancellableStatuses = [
            OrderStatus::PENDING->value,
            OrderStatus::PROCESSING->value,
        ];

        $currentStatus = $order->status instanceof OrderStatus
            ? $order->status->value
            : $order->status;

        if (! in_array($currentStatus, $cancellableStatuses, true)) {
            return back()->with('error', 'This order can no longer be cancelled.');
        }

        // 4. Cancel order & restore inventory safely in product_details
        DB::transaction(function () use ($order) {
            $order->load('orderItems.product.details');

            foreach ($order->orderItems as $item) {
                if ($item->product?->details) {
                    $item->product->details->increment('stock_quantity', $item->quantity);
                }
            }

            $order->update([
                'status' => OrderStatus::CANCELLED->value,
            ]);
        });

        return back()->with('success', "Order #{$order->uuid} has been cancelled.");
    }


    public function pay(Request $request, Order $order)
    {
        abort_if((int) $order->user_id !== (int) $request->user()->id, 403);

        $orderStatus = $order->status instanceof OrderStatus
            ? $order->status->value
            : $order->status;

        $paymentStatus = $order->payment_status instanceof PaymentStatus
            ? $order->payment_status->value
            : $order->payment_status;

        if ($orderStatus === OrderStatus::CANCELLED->value) {
            return back()->with('error', 'Cancelled orders cannot be paid.');
        }

        // Fixed: check $paymentStatus, not $orderStatus
        if ($paymentStatus === PaymentStatus::PAID->value) {
            return back()->with('error', 'This order has already been paid.');
        }

        // Redirect to your GET route that renders OrderConfirmationPage (e.g. orders.show)
        return redirect()->route('orders.show', $order->uuid);
    }

}
