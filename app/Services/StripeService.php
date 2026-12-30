<?php

namespace App\Services;

use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Events\OrderPaid;
use App\Models\Order;
use App\Models\Transaction;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Stripe\Event;
use Stripe\PaymentIntent;
use Stripe\StripeClient;
use Stripe\Webhook;

class StripeService
{
    private const ZERO_DECIMAL = ['bif', 'clp', 'djf', 'gnf', 'jpy', 'kmf', 'krw', 'mga', 'pyg', 'rwf', 'ugx', 'vnd', 'vuv', 'xaf', 'xof', 'xpf'];

    private ?StripeClient $client = null;

    public function __construct(
        private readonly CurrencyService $currencies
    ) {}

    private function client(): StripeClient
    {
        if ($this->client === null) {
            $this->client = new StripeClient((string) config('services.stripe.secret'));
        }

        return $this->client;
    }

    public function isConfigured(): bool
    {
        return filled(config('services.stripe.secret')) && filled(config('services.stripe.key'));
    }

    public function publishableKey(): ?string
    {
        return config('services.stripe.key');
    }

    public function currency(): string
    {
        return strtolower($this->currencies->normalize(config('services.stripe.currency', 'usd')));
    }

    public function toMinorUnits(float $amount, ?string $currency = null): int
    {
        $code = strtolower($this->currencies->normalize($currency ?? $this->currency()));

        return in_array($code, self::ZERO_DECIMAL, true) ? (int) round($amount) : (int) round($amount * 100);
    }

    public function fromMinorUnits(int $amount, ?string $currency = null): float
    {
        $code = strtolower($this->currencies->normalize($currency ?? $this->currency()));

        return in_array($code, self::ZERO_DECIMAL, true) ? (float) $amount : round($amount / 100, 2);
    }

    public function createPaymentIntent(
        Order $order,
        ?string $email = null,
        array $shipping = [],
        ?string $currency = null
    ): PaymentIntent {
        $currencyEnum = $this->currencies->resolveForPaymentMethod($currency ?? $order->currency, PaymentOption::STRIPE->value);
        $normalizedCurrency = strtolower($currencyEnum->value);
        $chargeAmount = $this->currencies->convertFromUsd((float) $order->total_amount, $currencyEnum);
        $minorAmount = $this->currencies->toMinorUnits($chargeAmount, $currencyEnum);

        if ($minorAmount < 50) {
            throw new \InvalidArgumentException('Order total must be at least $0.50 USD to process via Stripe.');
        }

        $params = [
            'amount' => $minorAmount,
            'currency' => $normalizedCurrency,
            'automatic_payment_methods' => ['enabled' => true],
            'receipt_email' => $email ?: null,
            'description' => "Order {$order->order_number} ({$order->uuid})",
            'metadata' => [
                'order_id' => (string) $order->id,
                'order_uuid' => (string) $order->uuid,
                'subtotal_usd' => (string) $order->subtotal_amount,
                'shipping_usd' => (string) $order->shipping_amount,
                'total_usd' => (string) $order->total_amount,
                'charge_currency' => $currencyEnum->value,
            ],
        ];


        if (! empty($shipping)) {
            if (isset($shipping['address']) && is_array($shipping['address'])) {
                $shipping['address'] = array_filter(
                    $shipping['address'],
                    fn ($value) => $value !== null && $value !== ''
                );
            }
            $params['shipping'] = array_filter($shipping, fn ($value) => $value !== null && $value !== '');
        }

        $intent = $this->client()->paymentIntents->create($params, [
            'idempotency_key' => "order-{$order->id}-{$normalizedCurrency}-{$minorAmount}",
        ]);

        Transaction::updateOrCreate(
            ['gateway_transaction_id' => $intent->id],
            [
                'order_id' => $order->id,
                'user_id' => $order->user_id,
                'trx_id' => 'STRIPE-' . strtoupper(Str::random(10)),
                'payment_method' => PaymentOption::STRIPE->value,
                'type' => TransactionType::PAYIN->value,
                'currency' => $currencyEnum,
                'exchange_rate' => $order->exchange_rate ?? 1.0,
                'amount' => $chargeAmount,
                'base_amount' => (float) ($order->base_total ?? $order->total_amount),
                'status' => TransactionStatus::PENDING->value,
                'gateway_response' => [
                    'payment_intent_id' => $intent->id,
                    'status' => $intent->status,
                ],
            ]
        );

        return $intent;
    }


    public function retrievePaymentIntent(string $id): PaymentIntent
    {
        return $this->client()->paymentIntents->retrieve($id);
    }

    public function cancelPaymentIntent(string $id): PaymentIntent
    {
        return $this->client()->paymentIntents->cancel($id);
    }

    public function refund(string $paymentIntentId, ?float $amount = null, ?string $currency = null)
    {
        return $this->client()->refunds->create(array_filter([
            'payment_intent' => $paymentIntentId,
            'amount' => $amount !== null ? $this->toMinorUnits($amount, $currency) : null,
        ], fn($v) => $v !== null));
    }

    public function constructWebhookEvent(string $payload, ?string $signature): Event
    {
        return Webhook::constructEvent($payload, (string) $signature, config('services.stripe.webhook_secret'));
    }

    public function handleWebhookEvent(Event $event): void
    {
        match ($event->type) {
            'payment_intent.succeeded',
            'payment_intent.payment_failed',
            'payment_intent.canceled' => $this->syncPaymentIntent($event->data->object, $event->id, $event->type),
            'charge.refunded' => $this->handleChargeRefunded($event->data->object, $event->id),
            default => null,
        };
    }

    public function syncPaymentIntent(
        PaymentIntent|string $paymentIntent,
        ?string $eventId = null,
        ?string $eventType = null
    ): ?Order {
        if (is_string($paymentIntent)) {
            $paymentIntent = $this->retrievePaymentIntent($paymentIntent);
        }

        $orderId = $paymentIntent->metadata->order_id ?? null;

        // Fallback: find order via existing transaction if metadata is missing
        if (! $orderId) {
            $orderId = Transaction::where('gateway_transaction_id', $paymentIntent->id)->value('order_id');
        }

        if (! $orderId) {
            return null;
        }

        return DB::transaction(function () use ($orderId, $paymentIntent, $eventId, $eventType) {
            $order = Order::with('orderItems')->lockForUpdate()->find($orderId);

            if (! $order) {
                return null;
            }

            if ($paymentIntent->status === 'succeeded' || $eventType === 'payment_intent.succeeded') {
                $this->markOrderPaid($order, $paymentIntent, $eventId);
            } elseif ($eventType === 'payment_intent.canceled' || $paymentIntent->status === 'canceled') {
                $this->markOrderFailedOrCancelled($order, $paymentIntent, PaymentStatus::CANCELLED, TransactionStatus::CANCELLED, $eventId, $eventType);
            } elseif ($eventType === 'payment_intent.payment_failed' || $paymentIntent->status === 'requires_payment_method') {
                $this->markOrderFailedOrCancelled($order, $paymentIntent, PaymentStatus::FAILED, TransactionStatus::FAILED, $eventId, $eventType);
            }

            return $order->fresh();
        });
    }

    protected function markOrderPaid(Order $order, object $paymentIntent, ?string $eventId = null): void
    {
        $currentPaymentStatus = $order->payment_status instanceof PaymentStatus
            ? $order->payment_status->value
            : $order->payment_status;

        if ($currentPaymentStatus === PaymentStatus::PAID->value) {
            return;
        }

        $currency = strtoupper($paymentIntent->currency ?? $order->currency);
        $received = (int) ($paymentIntent->amount_received ?: $paymentIntent->amount);
        $paidAmount = $this->fromMinorUnits($received, $currency);

        $transaction = Transaction::where('gateway_transaction_id', $paymentIntent->id)
            ->orWhere(function ($q) use ($order) {
                $q->where('order_id', $order->id)
                    ->where('payment_method', PaymentOption::STRIPE->value)
                    ->where('status', TransactionStatus::PENDING->value);
            })
            ->lockForUpdate()
            ->first();

        $gatewayPayload = array_filter([
            'event_id' => $eventId,
            'type' => 'payment_intent.succeeded',
            'id' => $paymentIntent->id,
            'status' => $paymentIntent->status ?? 'succeeded',
            'amount_received' => $received,
            'currency' => $currency,
        ], fn($v) => $v !== null);

        if ($transaction) {
            $transaction->update([
                'gateway_transaction_id' => $paymentIntent->id,
                'gateway_trx_id' => $paymentIntent->latest_charge ?? $transaction->gateway_trx_id,
                'paid_amount' => $paidAmount,
                'net_amount' => $paidAmount - (float) $transaction->fee,
                'status' => TransactionStatus::COMPLETED->value,
                'gateway_response' => $gatewayPayload,
                'paid_at' => now(),
            ]);
        } else {
            Transaction::create([
                'order_id' => $order->id,
                'user_id' => $order->user_id,
                'trx_id' => 'PAY-' . strtoupper(Str::random(10)),
                'gateway_transaction_id' => $paymentIntent->id,
                'gateway_trx_id' => $paymentIntent->latest_charge ?? null,
                'payment_method' => PaymentOption::STRIPE->value,
                'type' => TransactionType::PAYIN->value,
                'currency' => $currency,
                'amount' => $paidAmount,
                'paid_amount' => $paidAmount,
                'fee' => 0,
                'net_amount' => $paidAmount,
                'status' => TransactionStatus::COMPLETED->value,
                'gateway_response' => $gatewayPayload,
                'paid_at' => now(),
            ]);
        }

        $cancelled = $order->status === OrderStatus::CANCELLED;

        $order->update([
            'payment_method' => PaymentOption::STRIPE->value,
            'payment_status' => PaymentStatus::PAID->value,
            'status' => $cancelled ? OrderStatus::CANCELLED->value : OrderStatus::PROCESSING->value,
            'paid_at' => now(),
        ]);

        if ($cancelled) {
            \Illuminate\Support\Facades\Log::critical('Payment received for cancelled order', ['order_id' => $order->id]);

            return;
        }

        OrderPaid::dispatch($order);
    }

    protected function markOrderFailedOrCancelled(
        Order $order,
        object $paymentIntent,
        PaymentStatus $orderPaymentStatus,
        TransactionStatus $txStatus,
        ?string $eventId = null,
        ?string $eventType = null
    ): void {
        $currentPaymentStatus = $order->payment_status instanceof PaymentStatus
            ? $order->payment_status->value
            : $order->payment_status;

        if ($currentPaymentStatus === PaymentStatus::PAID->value) {
            return;
        }

        $order->update([
            'payment_status' => $orderPaymentStatus->value,
        ]);

        Transaction::where('gateway_transaction_id', $paymentIntent->id)
            ->where('status', '!=', TransactionStatus::COMPLETED->value)
            ->update([
                'status' => $txStatus->value,
                'gateway_response' => array_filter([
                    'event_id' => $eventId,
                    'type' => $eventType,
                    'status' => $paymentIntent->status ?? null,
                    'error' => $paymentIntent->last_payment_error->message ?? null,
                ], fn($v) => $v !== null),
            ]);
    }

    protected function handleChargeRefunded(object $charge, ?string $eventId = null): void
    {
        $paymentIntentId = $charge->payment_intent ?? null;

        if (! $paymentIntentId) {
            return;
        }

        DB::transaction(function () use ($paymentIntentId, $charge, $eventId) {
            $transaction = Transaction::with('order')
                ->where('gateway_transaction_id', $paymentIntentId)
                ->lockForUpdate()
                ->first();

            if (! $transaction) {
                return;
            }

            if ($transaction->order) {
                $transaction->order->update([
                    'payment_status' => PaymentStatus::REFUNDED->value,
                ]);
            }

            $currency = strtoupper($charge->currency ?? $transaction->currency);
            $refundedAmount = isset($charge->amount_refunded)
                ? $this->fromMinorUnits((int) $charge->amount_refunded, $currency)
                : null;

            $transaction->update([
                'status' => TransactionStatus::CANCELLED->value,
                'gateway_response' => array_filter([
                    'event_id' => $eventId,
                    'type' => 'charge.refunded',
                    'amount_refunded' => $refundedAmount,
                ], fn($v) => $v !== null),
            ]);
        });
    }

    protected function markTransactionFailed(object $paymentIntent): void
    {
        Transaction::where('gateway_transaction_id', $paymentIntent->id)
            ->where('status', TransactionStatus::PENDING->value)
            ->update([
                'status' => TransactionStatus::FAILED->value,
                'gateway_response' => [
                    'id' => $paymentIntent->id,
                    'status' => $paymentIntent->status,
                    'last_payment_error' => $paymentIntent->last_payment_error->message ?? null,
                ],
            ]);
    }

}
