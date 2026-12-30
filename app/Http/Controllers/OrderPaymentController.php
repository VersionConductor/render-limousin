<?php

namespace App\Http\Controllers;

use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Services\Payments\PaymentGatewayManager;
use App\Services\StripeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rule;

/** Lets a customer pay for an unpaid order again. */
class OrderPaymentController extends Controller
{
    public function __invoke(Request $request, Order $order, PaymentGatewayManager $gateways, StripeService $stripe): JsonResponse
    {
        Gate::authorize('view', $order);

        $method = $request->validate([
            'payment_method' => ['required', Rule::in($gateways->availableFor($order->shipping_country_code))],
        ])['payment_method'];

        try {
            // A Stripe payment may have succeeded without us hearing about it yet.
            $intentId = $order->transactions()
                ->where('payment_method', PaymentOption::STRIPE->value)
                ->latest('id')
                ->value('gateway_transaction_id');

            if ($intentId && $order->payment_method === PaymentOption::STRIPE && $stripe->isConfigured()) {
                $order = $stripe->syncPaymentIntent($intentId) ?? $order;
            }

            abort_if(
                in_array($order->payment_status, [PaymentStatus::PAID, PaymentStatus::REFUNDED], true)
                    || $order->status === OrderStatus::CANCELLED,
                409,
                'This order can no longer be paid. Please refresh the page.'
            );

            $order->update([
                'payment_method' => $method,
                'payment_status' => PaymentStatus::PENDING->value,
            ]);

            return response()->json($gateways->gateway($method)->start($order));
        } catch (\Symfony\Component\HttpKernel\Exception\HttpException $e) {
            throw $e;
        } catch (\Throwable $e) {
            Log::error('Payment retry failed: ' . $e->getMessage(), ['order_id' => $order->id]);

            return response()->json(['message' => 'We could not start the payment. Please try again.'], 502);
        }
    }
}
