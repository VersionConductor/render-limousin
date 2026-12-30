<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCartItemRequest;
use App\Models\Cart;
use App\Models\Product;
use App\Models\ProductDetail;
use App\Models\ShippingRate;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CartController extends Controller
{
    private function resolveCart(Request $request, bool $create = false): ?Cart
    {
        $user = $request->user();

        if ($user) {
            return $create
                ? Cart::firstOrCreate(['user_id' => $user->id], ['last_activity_at' => now()])
                : Cart::where('user_id', $user->id)->first();
        }

        $sessionId = $request->header('X-Session-Id') ?: $request->session()->getId();

        return $create
            ? Cart::firstOrCreate(['session_id' => $sessionId], ['last_activity_at' => now()])
            : Cart::where('session_id', $sessionId)->first();
    }

    private function cartResponse(?Cart $cart, string $message = '', int $status = 200): JsonResponse
    {
        if ($cart) {
            $cart->load([
                'cartItems.variant.product.category:id,name,slug',
                'cartItems.variant.color:id,name,hex_code',
                'cartItems.variant.size:id,name',
            ]);
            $cart->loadCount('cartItems');

            $items = $cart->cartItems->map(function ($item) {
                $variant = $item->variant;
                $product = $variant?->product;

                return [
                    'id' => $item->id,
                    'cart_id' => $item->cart_id,
                    'product_id' => $product?->id,
                    'product_variant_id' => $item->product_variant_id,
                    'quantity' => (int) $item->quantity,
                    'price' => (float) ($variant?->price ?? 0),
                    'color' => $variant?->color?->name,
                    'size' => $variant?->size?->name,
                    'sku' => $variant?->sku,
                    'stock' => (int) ($variant?->stock_quantity ?? 0),
                    'product' => $product,
                    'variant' => $variant,
                ];
            });

            $quantity = (int) $cart->cartItems->sum('quantity');
            $count = (int) $cart->cart_items_count;
            $shipping = ShippingRate::current()->first();
            $cartPayload = $cart->toArray();
            $cartPayload['shipping_fee'] = (float) ($shipping?->cost ?? 0);
            $cartPayload['shipingFee'] = (float) ($shipping?->cost ?? 0);
        } else {
            $items = collect();
            $cartPayload = ['shipping_fee' => 0.0, 'shipingFee' => 0.0];
            $quantity = 0;
            $count = 0;
        }

        $payload = [
            'cart' => $cartPayload,
            'items' => $items,
            'cartQuantity' => $quantity,
            'cart_items_count' => $count,
        ];

        if ($message !== '') {
            $payload['message'] = $message;
        }

        return response()->json($payload, $status);
    }

    public function index(Request $request): JsonResponse
    {
        return $this->cartResponse($this->resolveCart($request, false));
    }

    public function store(StoreCartItemRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $cart = DB::transaction(function () use ($request, $validated) {
            if (! empty($validated['product_variant_id'])) {
                $variant = ProductDetail::with(['product', 'color', 'size'])
                    ->whereKey($validated['product_variant_id'])
                    ->lockForUpdate()
                    ->firstOrFail();
            } else {
                $product = Product::whereKey($validated['product_id'])->firstOrFail();

                if (! $product->is_active) {
                    throw ValidationException::withMessages([
                        'product_id' => ['This product is unavailable.'],
                    ]);
                }

                $variantQuery = ProductDetail::with(['product', 'color', 'size'])
                    ->where('product_id', $product->id)
                    ->where('is_active', true);

                if (! empty($validated['color'])) {
                    $variantQuery->whereHas('color', fn ($q) => $q->where('name', $validated['color']));
                }

                if (! empty($validated['size'])) {
                    $variantQuery->whereHas('size', fn ($q) => $q->where('name', $validated['size']));
                }

                $variant = $variantQuery->lockForUpdate()->first();

                if (! $variant) {
                    throw ValidationException::withMessages([
                        'product_variant_id' => ['Selected product variant is unavailable.'],
                    ]);
                }
            }

            if (! $variant->is_active || ! $variant->product || ! $variant->product->is_active) {
                throw ValidationException::withMessages([
                    'product_variant_id' => ['This product variant is unavailable.'],
                ]);
            }

            $cart = $this->resolveCart($request, true);
            $item = $cart->cartItems()
                ->where('product_variant_id', $variant->id)
                ->lockForUpdate()
                ->first();

            $newQuantity = ($item?->quantity ?? 0) + (int) $validated['quantity'];

            if ($variant->manage_stock && $newQuantity > (int) $variant->stock_quantity) {
                throw ValidationException::withMessages([
                    'quantity' => ["Only {$variant->stock_quantity} items are available in stock."],
                ]);
            }

            if ($item) {
                $item->update(['quantity' => $newQuantity]);
            } else {
                $cart->cartItems()->create([
                    'product_variant_id' => $variant->id,
                    'quantity' => (int) $validated['quantity'],
                ]);
            }

            $cart->update(['last_activity_at' => now()]);

            return $cart;
        });

        return $this->cartResponse($cart, 'Product added to cart successfully.', 201);
    }

    public function update(Request $request, string $item): JsonResponse
    {
        $validated = $request->validate([
            'quantity' => ['required', 'integer', 'min:1', 'max:99'],
        ]);

        $cart = $this->resolveCart($request, false);

        if (! $cart) {
            return $this->cartResponse(null, 'Cart not found.', 404);
        }

        $cartItem = $cart->cartItems()->with('variant.product')->whereKey($item)->firstOrFail();
        $variant = $cartItem->variant;

        if (! $variant || ! $variant->is_active || ! $variant->product || ! $variant->product->is_active) {
            throw ValidationException::withMessages([
                'product_variant_id' => ['This product variant is unavailable.'],
            ]);
        }

        if ($variant->manage_stock && (int) $validated['quantity'] > (int) $variant->stock_quantity) {
            throw ValidationException::withMessages([
                'quantity' => ["Only {$variant->stock_quantity} items are available in stock."],
            ]);
        }

        $cartItem->update(['quantity' => (int) $validated['quantity']]);
        $cart->update(['last_activity_at' => now()]);

        return $this->cartResponse($cart, 'Cart updated successfully.');
    }

    public function destroy(Request $request, string $item): JsonResponse
    {
        $cart = $this->resolveCart($request, false);

        if (! $cart) {
            return $this->cartResponse(null, 'Cart not found.', 404);
        }

        $cart->cartItems()->whereKey($item)->firstOrFail()->delete();
        $cart->update(['last_activity_at' => now()]);

        return $this->cartResponse($cart, 'Cart item removed successfully.');
    }

    public function clear(Request $request): JsonResponse
    {
        $cart = $this->resolveCart($request, false);

        if ($cart) {
            $cart->cartItems()->delete();
            $cart->update(['last_activity_at' => now()]);
        }

        return $this->cartResponse($cart, 'Cart cleared successfully.');
    }
}
