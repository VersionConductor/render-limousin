<?php

namespace App\Http\Controllers;

use App\Enums\City;
use App\Enums\Division;
use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Services\Payments\PaymentGatewayManager;
use App\Services\StripeService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(Request $request): Response
    {
        $user = $request->user();
        $ordersQuery = $user->orders();

        $stats = [
            'total_orders' => (clone $ordersQuery)->count(),
            'pending_orders' => (clone $ordersQuery)->whereIn('status', [
                OrderStatus::PENDING->value,
                OrderStatus::CONFIRMED->value,
                OrderStatus::PROCESSING->value,
            ])->count(),
            'delivered_orders' => (clone $ordersQuery)->where('status', OrderStatus::DELIVERED->value)->count(),
            'total_spent' => (float) (clone $ordersQuery)
                ->where('payment_status', PaymentStatus::PAID->value)
                ->where('status', '!=', OrderStatus::CANCELLED->value)
                ->sum('total_amount'),
        ];

        $orders = (clone $ordersQuery)
            ->with(['orderItems.product', 'orderItems.variant'])
            ->latest('id')
            ->limit(5)
            ->get();

        $addresses = $user->addresses()
            ->orderByDesc('is_default')
            ->latest('id')
            ->get();

        return Inertia::render('Dashboard', [
            'orders' => $orders,
            'addresses' => $addresses,
            'stats' => $stats,
            'currentUrl' => $request->url(),
        ]);
    }

public function orders(Request $request, PaymentGatewayManager $gatewayManager, StripeService $stripe): Response
{
    $orders = $request->user()
        ->orders()
        ->with(['orderItems.product', 'orderItems.variant'])
        ->latest('id')
        ->get()
        ->each(function ($order) use ($gatewayManager) {
            $order->available_payment_methods = $gatewayManager->availableFor($order->shipping_country_code);
        });

    return Inertia::render('Dashboard/OrdersSection', [
        'orders' => $orders,
        'currentUrl' => $request->url(),
        'stripeKey' => $stripe->publishableKey(),
        'usdBdtRate' => (float) config('payment.usd_bdt_rate'),
    ]);
}



    public function address(Request $request): Response
    {
        $user = $request->user();

        $addresses = $user->addresses()
            ->orderByDesc('is_default')
            ->latest('id')
            ->get();

        return Inertia::render('Dashboard/AddressesSection', [
            'addresses' => $addresses,
            'divisions' => Division::options(),
            'cities' => array_map(fn (City $c) => [
                'value' => $c->value,
                'label' => $c->label(),
                'division' => $c->division()->value,
            ], City::cases()),
            'currentUrl' => $request->url(),
        ]);
    }

    public function wishlist(Request $request): Response
    {
        return Inertia::render('Dashboard/WishlistSection', [
            'currentUrl' => $request->url(),
        ]);
    }
}
