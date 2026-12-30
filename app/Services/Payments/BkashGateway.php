<?php

namespace App\Services\Payments;

use App\Models\Order;
use App\Models\Transaction;
use Illuminate\Http\Client\PendingRequest;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class BkashGateway implements PaymentGateway
{
    public function __construct(private readonly PaymentRecorder $recorder) {}

    public function isEnabled(): bool
    {
        return config('payment.bkash.enabled')
            && config('payment.usd_bdt_rate') > 0
            && filled(config('payment.bkash.app_key'))
            && filled(config('payment.bkash.app_secret'))
            && filled(config('payment.bkash.username'))
            && filled(config('payment.bkash.password'));
    }

    public function start(Order $order): array
    {
        $transaction = $this->recorder->pending($order, 'bkash');

        $response = $this->api()->post('/create', [
            'mode' => '0011',
            'payerReference' => $order->customer_phone,
            'callbackURL' => route('payment.bkash.callback'),
            'amount' => number_format((float) $transaction->amount, 2, '.', ''),
            'currency' => 'BDT',
            'intent' => 'sale',
            'merchantInvoiceNumber' => $transaction->trx_id,
        ])->throw()->json();

        if (empty($response['bkashURL'])) {
            throw new RuntimeException($response['statusMessage'] ?? 'bKash payment failed to start.');
        }

        $transaction->update(['gateway_transaction_id' => $response['paymentID']]);

        return ['payment_url' => $response['bkashURL']];
    }

    public function confirm(Transaction $transaction): bool
    {
        $id = ['paymentID' => $transaction->gateway_transaction_id];
        $result = $this->api()->post('/execute', $id)->json();

        // Execute can time out or be called twice, so check the status.
        if (($result['transactionStatus'] ?? null) !== 'Completed') {
            $result = $this->api()->post('/payment/status', $id)->throw()->json();
        }

        $valid = ($result['transactionStatus'] ?? null) === 'Completed'
            && abs((float) ($result['amount'] ?? 0) - (float) $transaction->amount) < 0.01;

        if ($valid) {
            $this->recorder->paid($transaction, $result['trxID'], $result);
        }

        return $valid;
    }

    private function api(): PendingRequest
    {
        $base = config('payment.bkash.base_url');

        $token = Cache::remember('bkash.token', now()->addMinutes(50), function () use ($base) {
            $token = Http::withHeaders([
                'username' => config('payment.bkash.username'),
                'password' => config('payment.bkash.password'),
            ])->acceptJson()->post("{$base}/token/grant", [
                'app_key' => config('payment.bkash.app_key'),
                'app_secret' => config('payment.bkash.app_secret'),
            ])->throw()->json('id_token');

            return $token ?: throw new RuntimeException('bKash token request failed.');
        });

        return Http::baseUrl($base)->timeout(30)->acceptJson()->withHeaders([
            'Authorization' => $token,
            'X-APP-Key' => config('payment.bkash.app_key'),
        ]);
    }
}
