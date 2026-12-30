<?php

namespace App\Services;

use App\Enums\InventoryMovementType;
use App\Enums\OrderStatus;
use App\Models\InventoryMovement;
use App\Models\Order;
use App\Models\OrderStatusHistory;
use App\Models\ProductDetail;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class OrderService
{
    /**
     * Atomically lock a product variant (product_details), verify stock, decrement, and log an InventoryMovement.
     */
    public function deductStockForOrder(
        Order $order,
        int $productVariantId,
        int $quantity,
        string $productName,
        ?Authenticatable $actor = null
    ): void {
        $variant = ProductDetail::whereKey($productVariantId)
            ->lockForUpdate()
            ->first();

        if (! $variant) {
            throw ValidationException::withMessages([
                'stock' => ["Variant not found for '{$productName}'."],
            ]);
        }

        if (! $variant->manage_stock) {
            return;
        }

        $before = (int) $variant->stock_quantity;

        if ($quantity > $before) {
            throw ValidationException::withMessages([
                'stock' => ["Not enough stock available for '{$productName}'. Available: {$before}."],
            ]);
        }

        $after = $before - $quantity;
        $variant->update(['stock_quantity' => $after]);

        InventoryMovement::create([
            'product_variant_id' => $variant->id,
            'user_id' => $actor?->getAuthIdentifier(),
            'type' => InventoryMovementType::SALE->value,
            'quantity_change' => -$quantity,
            'quantity_after' => $after,
            'reference_type' => Order::class,
            'reference_id' => $order->id,
            'note' => "Order {$order->order_number} placed",
            'created_at' => now(),
        ]);
    }

    /**
     * Record a status transition in order_status_histories and restore stock if cancelled.
     */
    public function transitionStatus(
        Order $order,
        OrderStatus $newStatus,
        ?string $note = null,
        ?Authenticatable $actor = null
    ): Order {
        return DB::transaction(function () use ($order, $newStatus, $note, $actor) {
            $lockedOrder = Order::with('orderItems')->lockForUpdate()->findOrFail($order->id);
            $oldStatus = $lockedOrder->status instanceof OrderStatus
                ? $lockedOrder->status
                : OrderStatus::from((string) $lockedOrder->status);

            if ($oldStatus === $newStatus) {
                return $lockedOrder;
            }

            $updates = ['status' => $newStatus->value];

            if ($newStatus === OrderStatus::SHIPPED && ! $lockedOrder->shipped_at) {
                $updates['shipped_at'] = now();
            } elseif ($newStatus === OrderStatus::DELIVERED && ! $lockedOrder->delivered_at) {
                $updates['delivered_at'] = now();
            } elseif ($newStatus === OrderStatus::CANCELLED && ! $lockedOrder->cancelled_at) {
                $updates['cancelled_at'] = now();
            }

            $lockedOrder->update($updates);

            OrderStatusHistory::create([
                'order_id' => $lockedOrder->id,
                'from_status' => $oldStatus->value,
                'to_status' => $newStatus->value,
                'note' => $note ?: "Status changed from {$oldStatus->label()} to {$newStatus->label()}",
                'changed_by_type' => $actor ? get_class($actor) : null,
                'changed_by_id' => $actor?->getAuthIdentifier(),
                'created_at' => now(),
            ]);

            if ($newStatus === OrderStatus::CANCELLED && $oldStatus !== OrderStatus::CANCELLED) {
                $this->restoreStockForOrder($lockedOrder, $actor);
            }

            return $lockedOrder->fresh(['statusHistories']);
        });
    }

    /**
     * Restore stock for every line item in a cancelled order and log movements.
     */
    public function restoreStockForOrder(Order $order, ?Authenticatable $actor = null): void
    {
        foreach ($order->orderItems as $item) {
            if (! $item->product_variant_id) {
                continue;
            }

            $variant = ProductDetail::whereKey($item->product_variant_id)
                ->lockForUpdate()
                ->first();

            if (! $variant || ! $variant->manage_stock) {
                continue;
            }

            $before = (int) $variant->stock_quantity;
            $after = $before + (int) $item->quantity;
            $variant->update(['stock_quantity' => $after]);

            InventoryMovement::create([
                'product_variant_id' => $variant->id,
                'user_id' => $actor?->getAuthIdentifier(),
                'type' => InventoryMovementType::CANCELLATION->value,
                'quantity_change' => (int) $item->quantity,
                'quantity_after' => $after,
                'reference_type' => Order::class,
                'reference_id' => $order->id,
                'note' => "Order {$order->order_number} cancelled — stock restored",
                'created_at' => now(),
            ]);
        }
    }

    /**
     * Create the initial status history entry right after an order is created.
     */
    public function recordInitialHistory(Order $order, ?Authenticatable $actor = null): void
    {
        OrderStatusHistory::create([
            'order_id' => $order->id,
            'from_status' => null,
            'to_status' => OrderStatus::PENDING->value,
            'note' => 'Order placed successfully.',
            'changed_by_type' => $actor ? get_class($actor) : null,
            'changed_by_id' => $actor?->getAuthIdentifier(),
            'created_at' => now(),
        ]);
    }
}
