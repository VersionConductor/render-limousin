<?php

use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\OrderCancelController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\OrderPaymentController;
use Illuminate\Support\Facades\Route;

// Public Cart (guest & authenticated)
Route::prefix('cart')->name('cart.')->group(function () {
    Route::get('/items', [CartController::class, 'index'])->name('items.index');
    Route::post('/items', [CartController::class, 'store'])->name('items.store');
    Route::patch('/items/{item}', [CartController::class, 'update'])->name('items.update');
    Route::delete('/items/clear', [CartController::class, 'clear'])->name('items.clear');
    Route::delete('/items/{item}', [CartController::class, 'destroy'])->name('items.destroy');
});

// Verified Customer Checkout & Orders
Route::middleware(['auth:web', 'verified'])->group(function () {
    Route::prefix('checkout')->group(function () {
        Route::get('/', [CheckoutController::class, 'index'])->name('checkout');
        Route::post('/calculate-shipping', [CheckoutController::class, 'calculateShippingCost'])->name('checkout.calculate_shipping');
        Route::post('/place-order', [CheckoutController::class, 'placeOrder'])->name('checkout.place_order');
    });

    // Route::prefix('orders')->name('orders.')->group(function () {
    //     Route::get('/confirmation/{order:uuid}', [OrderController::class, 'confirmation'])->name('confirmation');
    //     Route::get('/{order:uuid}', [OrderController::class, 'show'])->name('show');
    // });

    Route::prefix('orders')->name('orders.')->group(function () {
        Route::get('/confirmation/{order:uuid}', [OrderController::class, 'confirmation'])->name('confirmation');
        Route::post('/{order:uuid}/pay', OrderPaymentController::class)->middleware('throttle:6,1')->name('pay');
        Route::post('/{order:uuid}/cancel', OrderCancelController::class)->name('cancel');
        Route::get('/{order:uuid}/invoice', [OrderController::class, 'invoice'])->name('invoice');
        Route::get('/{order:uuid}', [OrderController::class, 'show'])->name('show');
    });

});
