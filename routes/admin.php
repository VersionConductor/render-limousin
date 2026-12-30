<?php

use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Admin Routes
|--------------------------------------------------------------------------
|
| Dedicated route file for administration functionality.
| The actual Filament Admin Panel is hosted on a secure non-standard path
| (default: /portal/admin) to prevent unauthorized discovery.
|
*/

// Decoy route: Anyone attempting to probe or brute-force /admin or /portal gets a 404 Not Found
Route::any('/admin', function () {
    abort(404);
})->name('admin.blocked');

Route::any('/admin/{any}', function () {
    abort(404);
})->where('any', '.*');

Route::any('/portal', function () {
    abort(404);
});

Route::any('/portal/{any}', function () {
    abort(404);
})->where('any', '.*');

// Secure convenience redirect for authorized administrators
Route::get('/admin-gateway', function () {
    $adminPath = env('FILAMENT_PATH', 'secure/portal/management/admin');
    return redirect('/' . ltrim($adminPath, '/'));
})->name('admin.gateway');
