<?php

namespace App\Http\Controllers;

use App\Enums\AddressType;
use App\Enums\City;
use App\Enums\Division;
use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
use App\Enums\ShippingZone;
use App\Http\Requests\PlaceOrderRequest;
use App\Models\Address;
use App\Models\Cart;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductDetail;
use App\Services\CurrencyService;
use App\Services\OrderService;
use App\Services\Payments\PaymentGatewayManager;
use App\Services\ShippingService;
use App\Services\StripeService;
use App\Services\TaxService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class CheckoutController extends Controller
{
    public function __construct(
        private readonly ShippingService $shippingService,
        private readonly TaxService $taxService,
        private readonly CurrencyService $currencyService,
        private readonly StripeService $stripeService,
        private readonly OrderService $orderService,
        private readonly PaymentGatewayManager $gateways,
    ) {
    }

    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();
        $isBuyNow = $request->boolean('buy_now') && ($request->filled('product_variant_id') || $request->filled('product_id'));

        if ($isBuyNow) {
            $variant = $this->resolveBuyNowVariant(
                $request->integer('product_variant_id') ?: null,
                $request->integer('product_id') ?: null,
                $request->input('color'),
                $request->input('size'),
            );

            $product = $variant->product;
            $qty = max(1, (int) $request->input('qty', 1));

            if ($variant->manage_stock && $qty > (int) $variant->stock_quantity) {
                return redirect()->back()->with(
                    'error',
                    "Sorry, '{$product->name}' only has {$variant->stock_quantity} items in stock. Please adjust your quantity."
                );
            }

            $subtotal = (float) $variant->price * $qty;
            $items = [
                [
                    'id' => 'buy_now_' . $variant->id,
                    'product_id' => $product->id,
                    'product_variant_id' => $variant->id,
                    'product' => $product,
                    'variant' => $variant,
                    'quantity' => $qty,
                    'price' => (float) $variant->price,
                    'color' => $variant->color?->name,
                    'size' => $variant->size?->name,
                ],
            ];
            $buyNowVariantId = $variant->id;
            $buyNowProductId = $product->id;
        } else {
            $sessionId = $request->header('X-Session-Id') ?: $request->session()->getId();
            Cart::mergeGuestCart($user, $sessionId);

            $cart = Cart::with([
                'cartItems.variant.product.category:id,name,slug',
                'cartItems.variant.color:id,name,hex_code',
                'cartItems.variant.size:id,name',
            ])
                ->where('user_id', $user->id)
                ->first();

            if (! $cart || $cart->cartItems->isEmpty()) {
                return redirect()->route('lument.shop')->with('warning', 'Your shopping cart is empty.');
            }

            foreach ($cart->cartItems as $item) {
                $variant = $item->variant;
                $stock = (int) ($variant?->stock_quantity ?? 0);
                if ($variant?->manage_stock && $item->quantity > $stock) {
                    return redirect()->route('lument.shop')->with(
                        'error',
                        "Sorry, '{$variant?->product?->name}' only has {$stock} items in stock. Please adjust your quantity."
                    );
                }
            }

            $subtotal = (float) $cart->cartItems->sum(fn ($i) => (float) ($i->variant?->price ?? 0) * $i->quantity);
            $items = $cart->cartItems->map(fn ($i) => [
                'id' => $i->id,
                'product_id' => $i->variant?->product_id,
                'product_variant_id' => $i->product_variant_id,
                'product' => $i->variant?->product,
                'variant' => $i->variant,
                'quantity' => (int) $i->quantity,
                'price' => (float) ($i->variant?->price ?? 0),
                'color' => $i->variant?->color?->name,
                'size' => $i->variant?->size?->name,
            ]);
            $buyNowVariantId = null;
            $buyNowProductId = null;
        }

        $addresses = $user->addresses()
            ->orderByDesc('is_default')
            ->latest('id')
            ->get();

        $defaultAddress = $addresses->firstWhere('is_default', true) ?? $addresses->first();
        $defaultCountry = $defaultAddress?->country_code
            ? strtoupper($defaultAddress->country_code)
            : null;

        $shippingCalc = $this->shippingService->calculateShipping(
            (float) $subtotal,
            $defaultCountry
        );



        $shipping = (float) $shippingCalc['shipping_amount'];
        $taxCalc = $this->taxService->calculate($subtotal, $shipping, $defaultCountry, null);
        $taxAmount = (float) $taxCalc['tax_amount'];
        $total = round($subtotal + $shipping + $taxAmount, 2);


        $defaultCurrency = $this->currencyService->normalize(config('services.stripe.currency', config('shop.currency', 'USD')));

        return Inertia::render('CheckoutPage', [
            'cart' => [
                'items' => $items,
                'subtotal' => $subtotal,
                'shipping' => $shipping,
                'tax' => $taxAmount,
                'tax_rate' => $taxCalc['tax_rate'],
                'tax_label' => $taxCalc['label'],
                'total' => $total,
                'is_buy_now' => $isBuyNow,
                'buy_now_product_id' => $buyNowProductId,
                'buy_now_variant_id' => $buyNowVariantId,
                'buy_now_qty' => $isBuyNow ? ($qty ?? 1) : null,
                'buy_now_color' => $isBuyNow ? $request->input('color') : null,
                'buy_now_size' => $isBuyNow ? $request->input('size') : null,
            ],
            'shipping' => [
                'amount' => $shipping,
                'method' => $shippingCalc['shipping_method'],
                'shipping_rate_id' => $shippingCalc['shipping_rate_id'],
                'estimated_delivery' => $shippingCalc['estimated_delivery'],
                'is_free' => $shippingCalc['is_free'],
                'available_rates' => $shippingCalc['available_rates'],
            ],
            'tax' => $taxCalc,
            'addresses' => $addresses,
            'defaultAddressId' => $defaultAddress?->id,
            // 'divisions' => Division::options(),
            // 'cities' => array_map(fn (City $c) => [
            //     'value' => $c->value,
            //     'label' => $c->label(),
            //     'division' => $c->division()->value,
            // ], City::cases()),
            // 'shipping_zones' => ShippingZone::options(),
            'stripeKey' => $this->stripeService->publishableKey(),
            'usdBdtRate' => (float) config('payment.usd_bdt_rate'),
            'currency' => $defaultCurrency,
            'currencies' => $this->currencyService->options(),
            'user' => [
                'name' => $user->full_name,
                'email' => $user->email,
            ],
            'paymentOptions' => array_values(array_filter(
                PaymentOption::options(),
                fn (array $option) => in_array($option['value'], $this->gateways->enabled(), true)
            )),
            'enabledPaymentMethods' => $this->gateways->enabled(),
        ]);
    }

    public function placeOrder(PlaceOrderRequest $request): JsonResponse|RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();
        $currencyEnum = $this->currencyService->resolveForPaymentMethod(
            $validated['currency'] ?? null,
            $validated['payment_method'] ?? null
        );
        $currency = $currencyEnum->value;
        $exchangeRate = $this->currencyService->rate($currencyEnum);
        $paymentMethod = PaymentOption::from($validated['payment_method']);
        $gateway = $this->gateways->gateway($paymentMethod->value);

        // Check before the order is created and the cart is cleared.
        if (! $gateway->isEnabled()) {
            throw ValidationException::withMessages([
                'payment_method' => ['This payment method is not available.'],
            ]);
        }

        [$order] = DB::transaction(function () use ($user, $validated, $currency, $exchangeRate, $paymentMethod) {
            $isBuyNow = ! empty($validated['buy_now']) && (! empty($validated['product_variant_id']) || ! empty($validated['product_id']));
            $address = $this->resolveAddress($user, $validated);

            $country = $address->country_code
                ? strtoupper(trim($address->country_code))
                : strtoupper(trim((string) ($validated['country'] ?? '')));

            // Same country limits as the checkout page (utils/paymentMeta.js).
            if (! in_array($paymentMethod->value, $this->gateways->availableFor($country), true)) {
                throw ValidationException::withMessages([
                    'payment_method' => ['This payment method is not available for this country.'],
                ]);
            }

            $customerName = ! empty($validated['customer_name'])
                ? $validated['customer_name']
                : ($user->full_name ?: 'Valued Customer');

            $lineItems = [];
            $cart = null;

            if ($isBuyNow) {
                $variant = $this->resolveBuyNowVariant(
                    isset($validated['product_variant_id']) ? (int) $validated['product_variant_id'] : null,
                    isset($validated['product_id']) ? (int) $validated['product_id'] : null,
                    $validated['color'] ?? null,
                    $validated['size'] ?? null,
                    lock: true,
                );
                $qty = max(1, (int) ($validated['qty'] ?? 1));

                if ($variant->manage_stock && $qty > (int) $variant->stock_quantity) {
                    throw ValidationException::withMessages([
                        'stock' => ["Not enough stock available for '{$variant->product->name}'. Available: {$variant->stock_quantity}."],
                    ]);
                }

                $lineItems[] = ['variant' => $variant, 'quantity' => $qty];
            } else {
                $cart = Cart::with(['cartItems.variant.product', 'cartItems.variant.color', 'cartItems.variant.size'])
                    ->where('user_id', $user->id)
                    ->lockForUpdate()
                    ->first();

                if (! $cart || $cart->cartItems->isEmpty()) {
                    throw ValidationException::withMessages([
                        'cart' => ['Your cart is empty. Please add items before placing an order.'],
                    ]);
                }

                foreach ($cart->cartItems as $item) {
                    $variant = $item->variant;
                    if (! $variant || ! $variant->is_active || ! $variant->product || ! $variant->product->is_active) {
                        throw ValidationException::withMessages([
                            'stock' => ['One or more items in your cart are no longer available.'],
                        ]);
                    }

                    if ($variant->manage_stock && $item->quantity > (int) $variant->stock_quantity) {
                        throw ValidationException::withMessages([
                            'stock' => ["Not enough stock available for '{$variant->product->name}'. Available: {$variant->stock_quantity}."],
                        ]);
                    }

                    $lineItems[] = ['variant' => $variant, 'quantity' => (int) $item->quantity];
                }
            }

            $subtotal = 0.00;
            foreach ($lineItems as $entry) {
                $subtotal += (float) $entry['variant']->price * $entry['quantity'];
            }

            $shippingCalc = $this->shippingService->calculateShipping(
                (float) $subtotal,
                $country ?: null,
                isset($validated['shipping_rate_id']) ? (int) $validated['shipping_rate_id'] : null
            );

            $shipping = (float) $shippingCalc['shipping_amount'];
            $taxRate = 0.0;
            $taxCalc = $this->taxService->calculate($subtotal, $shipping, $country, $address->state_province);
            $taxAmount = (float) $taxCalc['tax_amount'];
            $total = round($subtotal + $shipping + $taxAmount, 2);

            $order = Order::create([
                'user_id' => $user->id,
                'customer_name' => $customerName,
                'customer_email' => $user->email,
                'customer_phone' => $address->phone,
                'shipping_recipient_name' => $address->recipient_name ?: $customerName,
                'shipping_address_line' => $address->address_line,
                'shipping_address_line_2' => $address->address_line_2,
                'shipping_city' => $address->city,
                'shipping_state_province' => $address->state_province,
                'shipping_zip_code' => $address->zip_code,
                'shipping_country_code' => $country,
                'shipping_phone' => $address->phone,
                'billing_same_as_shipping' => true,
                'shipping_rate_id' => $shippingCalc['shipping_rate_id'] ?? null,
                'shipping_method' => $shippingCalc['shipping_method'] ?? 'Standard Shipping',
                'currency' => $currency,
                'exchange_rate' => $exchangeRate,
                'base_total' => $total,
                'prices_include_tax' => false,
                'subtotal_amount' => $subtotal,
                'discount_amount' => 0.00,
                'tax_amount' => $taxAmount,
                'shipping_amount' => $shipping,
                'total_amount' => $total,
                'payment_method' => $paymentMethod->value,
                'payment_status' => PaymentStatus::PENDING->value,
                'status' => OrderStatus::PENDING->value,
                'customer_note' => $validated['customer_note'] ?? null,
            ]);

            foreach ($lineItems as $entry) {
                /** @var ProductDetail $variant */
                $variant = $entry['variant'];
                $qty = (int) $entry['quantity'];
                $unitPrice = (float) $variant->price;
                $lineSubtotal = round($unitPrice * $qty, 2);

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $variant->product_id,
                    'product_variant_id' => $variant->id,
                    'product_name' => $variant->product->name,
                    'sku' => $variant->sku,
                    'color' => $variant->color?->name,
                    'size' => $variant->size?->name,
                    'quantity' => $qty,
                    'unit_price' => $unitPrice,
                    'discount_amount' => 0.00,
                    'tax_rate' => $taxRate,
                    'tax_amount' => 0.00,
                    'total_amount' => $lineSubtotal,
                ]);

                $this->orderService->deductStockForOrder(
                    $order,
                    $variant->id, // <-- Stored on OrderItem as 'product_variant_id'
                    $qty,
                    $variant->product->name,
                    $user
                );

            }

            $this->orderService->recordInitialHistory($order, $user);

            if ($cart) {
                $cart->cartItems()->delete();
            }

            return [$order];
        });

        try {
            $payment = $gateway->start($order);
        } catch (\Throwable $e) {
            Log::error('Payment start failed: ' . $e->getMessage(), ['order_id' => $order->id]);

            return response()->json([
                'success' => false,
                'payment_method' => $paymentMethod->value,
                'message' => 'We could not start the payment. Please try again in a moment.',
                'order_uuid' => $order->uuid,
            ], 502);
        }

        return response()->json([
            'success' => true,
            'payment_method' => $paymentMethod->value,
            'redirect_url' => '/orders/confirmation/' . $order->uuid,
            'order_uuid' => $order->uuid,
            'order_number' => $order->order_number,
            'order_id' => $order->id,
            'currency' => $currency,
            'total' => (float) $order->total_amount,
            ...$payment,
        ]);
    }


    public function calculateShippingCost(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'country' => ['nullable', 'string', 'size:2'],
            'city' => ['nullable', 'string', 'max:100'],
            'state_province' => ['nullable', 'string', 'max:100'],
            'address_id' => ['nullable', 'integer'],
            'shipping_rate_id' => ['nullable', 'integer'],
            'buy_now' => ['nullable', 'boolean'],
            'product_id' => ['nullable', 'integer'],
            'product_variant_id' => ['nullable', 'integer'],
            'qty' => ['nullable', 'integer', 'min:1'],
            'color' => ['nullable', 'string', 'max:100'],
            'size' => ['nullable', 'string', 'max:100'],
        ]);

        $user = $request->user();

        if (! empty($validated['buy_now']) && (! empty($validated['product_variant_id']) || ! empty($validated['product_id']))) {
            $variant = $this->resolveBuyNowVariant(
                isset($validated['product_variant_id']) ? (int) $validated['product_variant_id'] : null,
                isset($validated['product_id']) ? (int) $validated['product_id'] : null,
                $validated['color'] ?? null,
                $validated['size'] ?? null,
            );
            $qty = max(1, (int) ($validated['qty'] ?? 1));
            $subtotal = (float) $variant->price * $qty;
        } else {
            $cart = $user
                ? Cart::with(['cartItems.variant'])->where('user_id', $user->id)->first()
                : null;
            $subtotal = $cart
                ? (float) $cart->cartItems->sum(fn ($i) => (float) ($i->variant?->price ?? 0) * $i->quantity)
                : 0.00;
        }

        $rawCountry = $validated['country'] ?? config('shop.default_country', '');
        $country = trim((string) $rawCountry) !== '' ? strtoupper(trim((string) $rawCountry)) : null;
        $state = $validated['state_province'] ?? null;

        if (! empty($validated['address_id']) && $user) {
            $address = Address::where('id', $validated['address_id'])
                ->where('user_id', $user->id)
                ->first();

            if ($address) {
                $country = $address->country_code ? strtoupper(trim($address->country_code)) : null;
                $state = $address->state_province;
            }
        }

        $shippingData = $this->shippingService->calculateShipping(
            (float) $subtotal,
            $country,
            $validated['shipping_rate_id'] ?? null
        );

        $shippingAmount = (float) $shippingData['shipping_amount'];
        $taxData = $this->taxService->calculate($subtotal, $shippingAmount, $country, $state);
        $taxAmount = (float) $taxData['tax_amount'];

        return response()->json([
            'success' => true,
            'country' => $country,
            'subtotal' => $subtotal,
            'shipping_amount' => $shippingAmount,
            'shipping_method' => $shippingData['shipping_method'],
            'shipping_rate_id' => $shippingData['shipping_rate_id'],
            'estimated_delivery' => $shippingData['estimated_delivery'],
            'is_free' => $shippingData['is_free'],
            'available_rates' => $shippingData['available_rates'],
            'tax_rate' => $taxData['tax_rate'],
            'tax_percentage' => $taxData['tax_percentage'],
            'tax_amount' => $taxAmount,
            'tax_label' => $taxData['label'],
            'total' => round($subtotal + $shippingAmount + $taxAmount, 2),
        ]);
    }


    private function resolveBuyNowVariant(?int $variantId, ?int $productId, ?string $color, ?string $size, bool $lock = false): ProductDetail
    {
        if (! $variantId && ! $productId) {
            throw ValidationException::withMessages([
                'product_variant_id' => ['Please select a valid product or variant.'],
            ]);
        }

        $query = ProductDetail::with(['product.category:id,name,slug', 'color:id,name,hex_code', 'size:id,name']);

        if ($variantId) {
            $query->whereKey($variantId)
                ->when($productId, fn ($q) => $q->where('product_id', $productId));
        } else {
            $query->where('product_id', $productId)->where('is_active', true);

            if ($color) {
                $query->whereHas('color', fn ($q) => $q->where('name', $color));
            }
            if ($size) {
                $query->whereHas('size', fn ($q) => $q->where('name', $size));
            }
        }

        if ($lock) {
            $query->lockForUpdate();
        }

        $variant = $query->firstOrFail();

        if (! $variant->is_active || ! $variant->product || ! $variant->product->is_active) {
            throw ValidationException::withMessages([
                'product_variant_id' => ['Selected product variant is unavailable.'],
            ]);
        }

        return $variant;
    }


    private function resolveAddress($user, array $validated): Address
    {
        if (! empty($validated['address_id'])) {
            return Address::where('id', $validated['address_id'])
                ->where('user_id', $user->id)
                ->firstOrFail();
        }

        if (! empty($validated['new_address'])) {
            $newAddr = $validated['new_address'];
            $countryCode = strtoupper($newAddr['country'] ?? config('shop.default_country', 'BD'));
            $isDefault = ! empty($newAddr['is_default']) || $user->addresses()->count() === 0;

            if ($isDefault) {
                $user->addresses()->update(['is_default' => false]);
            }

            return $user->addresses()->create([
                'address_type' => AddressType::SHIPPING->value,
                'recipient_name' => $newAddr['recipient_name'] ?? $user->full_name,
                'country_code' => $countryCode,
                'address_line' => $newAddr['address_line'],
                'address_line_2' => $newAddr['address_line_2'] ?? null,
                'city' => $newAddr['city'],
                'state_province' => $newAddr['state_province'],
                'zip_code' => $newAddr['zip_code'] ?? null,
                'phone' => phone($newAddr['phone'], $countryCode)->formatE164(),
                'is_default' => $isDefault,
            ]);
        }

        throw ValidationException::withMessages([
            'address' => ['Please select an existing shipping address or provide a new one.'],
        ]);
    }
}
