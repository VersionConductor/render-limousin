<?php

use App\Enums\UserRole;
use App\Filament\Resources\Addresses\AddressResource;
use App\Filament\Resources\Categories\CategoryResource;
use App\Filament\Resources\InventoryMovements\InventoryMovementResource;
use App\Filament\Resources\Options\OptionResource;
use App\Filament\Resources\Orders\OrderResource;
use App\Filament\Resources\Products\ProductResource;
use App\Filament\Resources\ShippingRates\ShippingRateResource;
use App\Filament\Resources\TaxRates\TaxRateResource;
use App\Filament\Resources\Transactions\TransactionResource;
use App\Filament\Resources\Users\UserResource;
use App\Models\Admin;
use App\Models\User;
use Filament\Facades\Filament;

test('filament registers only resources backed by existing tables', function () {
    $resources = Filament::getPanel('admin')->getResources();

    expect($resources)->toContain(
        ProductResource::class,
        CategoryResource::class,
        OptionResource::class,
        InventoryMovementResource::class,
        OrderResource::class,
        TransactionResource::class,
        ShippingRateResource::class,
        TaxRateResource::class,
        UserResource::class,
        AddressResource::class,
    );

    $basenames = array_map('class_basename', $resources);
    expect($basenames)->not->toContain('ColorResource', 'SizeResource');
});

test('admin can load every registered filament resource list page', function () {
    $user = User::factory()->create();
    $user->assignRole(UserRole::ADMIN);
    $admin = Admin::findOrFail($user->id);

    $this->actingAs($admin, 'admin');

    $resources = [
        ProductResource::class,
        CategoryResource::class,
        OptionResource::class,
        InventoryMovementResource::class,
        OrderResource::class,
        TransactionResource::class,
        ShippingRateResource::class,
        TaxRateResource::class,
        UserResource::class,
        AddressResource::class,
    ];

    foreach ($resources as $resource) {
        $url = $resource::getUrl('index');
        $this->get($url)->assertOk();
    }
});
