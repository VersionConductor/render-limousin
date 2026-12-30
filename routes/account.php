<?php

use App\Http\Controllers\AddressController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\WishlistController;
use Illuminate\Support\Facades\Route;

// Authenticated Routes (Profile accessible while unverified so users can update email or resend verification)
Route::middleware('auth:web')->prefix('dashboard')->name('dashboard.')->group(function () {
    Route::controller(ProfileController::class)->group(function () {
        Route::get('/profile', 'edit')->name('profile.edit');
        Route::patch('/profile', 'update')->name('profile.update');
        Route::delete('/profile', 'destroy')->name('profile.destroy');
    });
});

// Verified Customer Account Routes
Route::middleware(['auth:web', 'verified'])->group(function () {
    Route::prefix('dashboard')->name('dashboard.')->group(function () {
        Route::get('/', [DashboardController::class, 'index'])->name('index');
        Route::get('/orders', [DashboardController::class, 'orders'])->name('orders');
        Route::get('/addresses', [DashboardController::class, 'address'])->name('address');
        Route::get('/wishlist', [DashboardController::class, 'wishlist'])->name('wishlist');
    });

    Route::prefix('addresses')->name('addresses.')->group(function () {
        Route::get('/', [AddressController::class, 'index'])->name('index');
        Route::post('/', [AddressController::class, 'store'])->name('store');
        Route::patch('/{address}', [AddressController::class, 'update'])->name('update');
        Route::delete('/{address}', [AddressController::class, 'destroy'])->name('destroy');
        Route::post('/{address}/default', [AddressController::class, 'setDefault'])->name('default');
    });

    Route::prefix('wishlist')->name('wishlist.')->group(function () {
        Route::get('/', [WishlistController::class, 'index'])->name('index');
        Route::post('/items', [WishlistController::class, 'store'])->name('store');
        Route::delete('/items/{product}', [WishlistController::class, 'destroy'])->name('destroy');
    });
});
