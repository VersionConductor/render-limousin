<?php

use App\Http\Controllers\PaymentCallbackController as Callback;
use Illuminate\Support\Facades\Route;

// Loaded without the "web" middleware: gateways POST here from another site.
Route::post('/payment/sslcommerz/success', [Callback::class, 'sslcommerzSuccess'])->name('payment.sslcommerz.success');
Route::post('/payment/sslcommerz/ipn', [Callback::class, 'sslcommerzIpn'])->name('payment.sslcommerz.ipn');
Route::post('/payment/sslcommerz/fail', [Callback::class, 'sslcommerzFail'])->name('payment.sslcommerz.fail');
Route::get('/payment/bkash/callback', [Callback::class, 'bkashCallback'])->name('payment.bkash.callback');
