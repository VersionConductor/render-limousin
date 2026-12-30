<?php

namespace App\Services\Payments;

use App\Models\Order;
use App\Models\Transaction;
use Illuminate\Support\Facades\Http;
use RuntimeException;

class SslCommerzGateway implements PaymentGateway
{
    public function __construct(
        private readonly PaymentRecorder $recorder,
        private readonly string $method = 'sslcommerz', // or 'nagad'
    ) {}

    public function isEnabled(): bool
    {
        return config("payment.{$this->method}.enabled")
            && config('payment.usd_bdt_rate') > 0
            && filled(config('payment.sslcommerz.store_id'))
            && filled(config('payment.sslcommerz.store_password'));
    }

    public function start(Order $order): array
    {
        $transaction = $this->recorder->pending($order, $this->method);

        $response = Http::asForm()->timeout(30)->post(
            config('payment.sslcommerz.base_url') . '/gwprocess/v4/api.php',
            array_filter([
                'store_id' => config('payment.sslcommerz.store_id'),
                'store_passwd' => config('payment.sslcommerz.store_password'),
                'total_amount' => $transaction->amount,
                'currency' => 'BDT',
                'tran_id' => $transaction->trx_id,
                'success_url' => route('payment.sslcommerz.success'),
                'fail_url' => route('payment.sslcommerz.fail'),
                'cancel_url' => route('payment.sslcommerz.fail'),
                'ipn_url' => route('payment.sslcommerz.ipn'),
                'multi_card_name' => $this->method === 'nagad' ? 'nagad' : null,
                'cus_name' => $order->customer_name,
                'cus_email' => $order->customer_email,
                'cus_phone' => $order->customer_phone,
                'cus_add1' => $order->shipping_address_line,
                'cus_city' => $order->shipping_city,
                'cus_postcode' => $order->shipping_zip_code ?: '0000',
                'cus_country' => $order->shipping_country_code,
                'shipping_method' => 'NO',
                'product_name' => "Order {$order->order_number}",
                'product_category' => 'general',
                'product_profile' => 'general',
            ])
        )->throw()->json();

        if (($response['status'] ?? null) !== 'SUCCESS') {
            throw new RuntimeException($response['failedreason'] ?? 'SSLCommerz session failed.');
        }

        return ['payment_url' => $response['GatewayPageURL']];
    }

    /** Never trust the posted data: ask SSLCommerz to validate it. */
    public function confirm(Transaction $transaction, string $valId): bool
    {
        if ($transaction->isCompleted()) {
            return true;
        }

        if (trim($valId) === '') {
            return false;
        }

        $result = Http::timeout(30)->get(
            config('payment.sslcommerz.base_url') . '/validator/api/validationserverAPI.php',
            [
                'val_id' => $valId,
                'store_id' => config('payment.sslcommerz.store_id'),
                'store_passwd' => config('payment.sslcommerz.store_password'),
                'format' => 'json',
            ]
        )->throw()->json();

        $valid = in_array($result['status'] ?? null, ['VALID', 'VALIDATED'], true)
            && ($result['tran_id'] ?? null) === $transaction->trx_id
            && ($result['currency_type'] ?? null) === 'BDT'
            && abs((float) ($result['currency_amount'] ?? 0) - (float) $transaction->amount) < 0.01
            && (int) ($result['risk_level'] ?? 0) === 0;

        if ($valid) {
            $this->recorder->paid($transaction, $result['bank_tran_id'] ?? $valId, $result);
        }

        return $valid;
    }
}
