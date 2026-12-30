<?php

namespace App\Filament\Widgets;

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Filament\Widgets\StatsOverviewWidget;
use Filament\Widgets\StatsOverviewWidget\Stat;

class StatsOverview extends StatsOverviewWidget
{
    protected static ?int $sort = 1;

    protected function getStats(): array
    {
        $totalRevenue = (float) Order::where('payment_status', PaymentStatus::PAID->value)
            ->where('status', '!=', OrderStatus::CANCELLED->value)
            ->sum('total_amount');

        $totalOrders = Order::count();
        $openOrders = Order::whereIn('status', [
            OrderStatus::PENDING->value,
            OrderStatus::CONFIRMED->value,
            OrderStatus::PROCESSING->value,
        ])->count();

        $activeProducts = Product::active()->count();
        $totalProducts = Product::count();
        $totalCustomers = User::count();

        return [
            Stat::make('Total Revenue', '$' . number_format($totalRevenue, 2))
                ->description('Paid, non-cancelled orders')
                ->descriptionIcon('heroicon-m-banknotes')
                ->color('success'),

            Stat::make('Total Orders', (string) $totalOrders)
                ->description("{$openOrders} awaiting fulfillment")
                ->descriptionIcon('heroicon-m-shopping-bag')
                ->color($openOrders > 0 ? 'warning' : 'primary'),

            Stat::make('Active Products', (string) $activeProducts)
                ->description("{$totalProducts} total in catalog")
                ->descriptionIcon('heroicon-m-cube')
                ->color('info'),

            Stat::make('Registered Customers', (string) $totalCustomers)
                ->description('Total customer accounts')
                ->descriptionIcon('heroicon-m-users')
                ->color('primary'),
        ];
    }
}
