<?php

namespace App\Services\Payments;

use App\Enums\Currency;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Events\OrderPaid;
use App\Models\Order;
use App\Models\Transaction;
use App\Services\CurrencyService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

/** Shared bookkeeping for the redirect gateways. */
class PaymentRecorder
{
    public function __construct(private readonly CurrencyService $currencies) {}

    public function pending(Order $order, string $method): Transaction
    {
        $bdt = Currency::BDT;
        $reference = strtoupper(substr($method, 0, 3)) . '-' . Str::upper(Str::random(16));

        return Transaction::create([
            'order_id' => $order->id,
            'user_id' => $order->user_id,
            'trx_id' => $reference,
            'gateway_transaction_id' => $reference,
            'payment_method' => $method,
            'type' => TransactionType::PAYIN->value,
            'currency' => $bdt,
            'exchange_rate' => $this->currencies->rate($bdt),
            'amount' => $this->currencies->convertFromUsd((float) $order->total_amount, $bdt),
            'base_amount' => (float) $order->total_amount,
            'status' => TransactionStatus::PENDING->value,
        ]);
    }

    /** Safe to call twice (browser callback and IPN). */
    public function paid(Transaction $transaction, string $gatewayTrxId, array $response): void
    {
        DB::transaction(function () use ($transaction, $gatewayTrxId, $response) {
            $order = Order::lockForUpdate()->findOrFail($transaction->order_id);
            $transaction->refresh();

            if ($transaction->status === TransactionStatus::COMPLETED
                || $transaction->status === TransactionStatus::COMPLETED->value) {
                return;
            }

            $transaction->update([
                'gateway_trx_id' => $gatewayTrxId,
                'paid_amount' => $transaction->amount,
                'net_amount' => $transaction->amount,
                'status' => TransactionStatus::COMPLETED->value,
                'gateway_response' => $response,
                'paid_at' => now(),
            ]);

            // Money arrived after the order was cancelled: keep it cancelled and refund by hand.
            if ($order->status === OrderStatus::CANCELLED) {
                $order->update(['payment_status' => PaymentStatus::PAID->value]);
                Log::critical('Payment received for cancelled order', ['order_id' => $order->id, 'transaction_id' => $transaction->id]);

                return;
            }

            // Two attempts both succeeded: one of them has to be refunded by hand.
            if ($order->payment_status === PaymentStatus::PAID) {
                Log::critical('Order paid twice', ['order_id' => $order->id, 'transaction_id' => $transaction->id]);

                return;
            }

            $order->update([
                'payment_method' => $transaction->payment_method,
                'payment_status' => PaymentStatus::PAID->value,
                'status' => OrderStatus::PROCESSING->value,
                'paid_at' => now(),
            ]);

            OrderPaid::dispatch($order);
        });
    }

    public function failed(Transaction $transaction): void
    {
        DB::transaction(function () use ($transaction) {
            $order = Order::lockForUpdate()->findOrFail($transaction->order_id);

            $updated = Transaction::whereKey($transaction->id)
                ->where('status', TransactionStatus::PENDING->value)
                ->update(['status' => TransactionStatus::FAILED->value]);

            if ($updated && $order->payment_status !== PaymentStatus::PAID) {
                $order->update(['payment_status' => PaymentStatus::FAILED->value]);
            }
        });
    }
}
