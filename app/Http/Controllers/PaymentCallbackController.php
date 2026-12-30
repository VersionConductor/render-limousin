<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use App\Services\Payments\BkashGateway;
use App\Services\Payments\PaymentGatewayManager;
use App\Services\Payments\PaymentRecorder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;

class PaymentCallbackController extends Controller
{
    public function __construct(
        private readonly PaymentGatewayManager $gateways,
        private readonly PaymentRecorder $recorder,
    ) {}

    public function sslcommerzSuccess(Request $request): RedirectResponse
    {
        $transaction = $this->find('trx_id', (string) $request->input('tran_id'), ['sslcommerz', 'nagad']);
        $valId = trim((string) $request->input('val_id'));

        if ($valId !== '') {
            $method = $transaction->payment_method instanceof \BackedEnum
                ? $transaction->payment_method->value
                : $transaction->payment_method;

            $this->gateways->gateway($method)->confirm($transaction, $valId);
        }

        return $this->back($transaction);
    }

    public function sslcommerzIpn(Request $request): JsonResponse
    {
        $tranId = trim((string) $request->input('tran_id'));
        $valId = trim((string) $request->input('val_id'));

        if ($tranId === '') {
            return response()->json(['status' => 'ignored'], 400);
        }

        $transaction = $this->find('trx_id', $tranId, ['sslcommerz', 'nagad']);
        $status = strtoupper((string) $request->input('status'));

        if (in_array($status, ['FAILED', 'CANCELLED'], true)) {
            $this->recorder->failed($transaction);

            return response()->json(['status' => 'recorded']);
        }

        if ($valId === '') {
            return response()->json(['status' => 'invalid'], 400);
        }

        $method = $transaction->payment_method instanceof \BackedEnum
            ? $transaction->payment_method->value
            : $transaction->payment_method;

        $valid = $this->gateways->gateway($method)->confirm($transaction, $valId);

        return response()->json(['status' => $valid ? 'validated' : 'rejected'], $valid ? 200 : 422);
    }

    public function sslcommerzFail(Request $request): RedirectResponse
    {
        $transaction = $this->find('trx_id', (string) $request->input('tran_id'), ['sslcommerz', 'nagad']);
        $this->recorder->failed($transaction);

        return $this->back($transaction);
    }

    public function bkashCallback(Request $request, BkashGateway $bkash): RedirectResponse
    {
        $transaction = $this->find('gateway_transaction_id', (string) $request->query('paymentID'), ['bkash']);

        if ($request->query('status') === 'success') {
            $bkash->confirm($transaction);
        } else {
            $this->recorder->failed($transaction);
        }

        return $this->back($transaction);
    }

    private function find(string $column, string $value, array $methods): Transaction
    {
        return Transaction::where($column, $value)->whereIn('payment_method', $methods)->firstOrFail();
    }

    private function back(Transaction $transaction): RedirectResponse
    {
        // The confirmation page must show the real payment_status.
        return redirect('/orders/confirmation/' . $transaction->order->uuid, 303);
    }
}
