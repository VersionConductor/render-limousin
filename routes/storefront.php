<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\PageController;
use App\Http\Controllers\shop\ShopDetailController;
use App\Http\Controllers\shop\ShopIndexController;
use App\Http\Controllers\shop\ShopRangeController;
use App\Http\Controllers\shop\ShopSearchController;
use Illuminate\Support\Facades\Route;

Route::get('/', HomeController::class)->name('lument.index');
Route::get('/shopall', ShopIndexController::class)->name('lument.shop');
Route::get('/shopall/search', ShopSearchController::class)->name('lument.search');
Route::post('/shopall/pricetrange', ShopRangeController::class)->name('lument.pricetrange');
Route::get('/products/{slug}', ShopDetailController::class)->name('lument.product.show');

// Info & Legal Pages
Route::get('/about', fn () => app(PageController::class)->show('about'))->name('pages.about');
Route::get('/contact', fn () => app(PageController::class)->show('contact'))->name('pages.contact');
Route::get('/privacy', fn () => app(PageController::class)->show('privacy'))->name('pages.privacy');
Route::get('/terms', fn () => app(PageController::class)->show('terms'))->name('pages.terms');
