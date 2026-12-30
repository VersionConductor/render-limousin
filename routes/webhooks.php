<?php

use App\Http\Controllers\StripeWebhookController;
use Illuminate\Support\Facades\Route;

// Stripe Webhook (CSRF excluded in bootstrap/app.php via 'webhooks/*')
Route::post('/webhooks/stripe', StripeWebhookController::class)->name('webhooks.stripe');
