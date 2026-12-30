<?php

namespace App\Enums;

use Filament\Support\Icons\Heroicon;

/**
 * Centralized Filament sidebar navigation structure.
 */
enum AdminNavigation: string
{
    case ORDER_MANAGEMENT = 'Order Management';
    case SHOP_MANAGEMENT = 'Shop Management';
    case SYSTEM = 'System & Access';

    public function sort(string $resource): int
    {
        return match ($resource) {
            'orders' => 1,
            'transactions' => 2,
            'shipping_rates' => 3,
            'tax_rates' => 4,
            'products' => 1,
            'categories' => 2,
            'options' => 3,
            'inventory_movements' => 4,
            'users' => 1,
            'addresses' => 2,
            'countries' => 3,
            'payment_methods' => 4,
            'branding' => 5,
            default => 99,
        };
    }

    public static function iconFor(string $resource): Heroicon
    {
        return match ($resource) {
            'orders' => Heroicon::OutlinedClipboardDocumentList,
            'transactions' => Heroicon::OutlinedBanknotes,
            'shipping_rates' => Heroicon::OutlinedTruck,
            'tax_rates' => Heroicon::OutlinedReceiptPercent,
            'products' => Heroicon::OutlinedShoppingBag,
            'categories' => Heroicon::OutlinedTag,
            'options' => Heroicon::OutlinedSwatch,
            'inventory_movements' => Heroicon::OutlinedArchiveBoxArrowDown,
            'users' => Heroicon::OutlinedUsers,
            'addresses' => Heroicon::OutlinedMapPin,
            'countries' => Heroicon::OutlinedGlobeAlt,
            'payment_methods' => Heroicon::OutlinedCreditCard,
            'branding' => Heroicon::OutlinedPhoto,
            default => Heroicon::OutlinedSquares2x2,
        };
    }
}
