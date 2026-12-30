/**
 * Single source of truth for PHP enum mirrors on the frontend.
 * Keep values synchronized with:
 *   - app/Enums/OrderStatus.php
 *   - app/Enums/PaymentStatus.php
 *   - app/Enums/PaymentOption.php
 */

export const OrderStatus = Object.freeze({
    PENDING: 'pending',
    CONFIRMED: 'confirmed',
    PROCESSING: 'processing',
    SHIPPED: 'shipped',
    DELIVERED: 'delivered',
    CANCELLED: 'cancelled',
});

export const ORDER_STATUS_LABELS = Object.freeze({
    [OrderStatus.PENDING]: 'Placed',
    [OrderStatus.CONFIRMED]: 'Confirmed',
    [OrderStatus.PROCESSING]: 'Processing',
    [OrderStatus.SHIPPED]: 'Shipped',
    [OrderStatus.DELIVERED]: 'Delivered',
    [OrderStatus.CANCELLED]: 'Cancelled',
});

export const PaymentStatus = Object.freeze({
    PENDING: 'pending',
    PAID: 'paid',
    FAILED: 'failed',
    CANCELLED: 'cancelled',
    REFUNDED: 'refunded',
});

export const PaymentOption = Object.freeze({
    COD: 'cod',
    STRIPE: 'stripe',
    BKASH: 'bkash',
    NAGAD: 'nagad',
    ROCKET: 'rocket',
});

export const PAYMENT_OPTION_LABELS = Object.freeze({
    [PaymentOption.COD]: 'Cash on Delivery',
    [PaymentOption.STRIPE]: 'Card & Wallets (Stripe)',
    [PaymentOption.BKASH]: 'bKash (Legacy)',
    [PaymentOption.NAGAD]: 'Nagad (Legacy)',
    [PaymentOption.ROCKET]: 'Rocket (Legacy)',
});

/**
 * Safely extract a raw string value from a PHP backed enum serialized as
 * either a plain string ("pending") or an object ({ value: "pending" }).
 */
export function getEnumValue(raw, fallback = '') {
    if (typeof raw === 'string') return raw.toLowerCase();
    if (raw && typeof raw === 'object' && typeof raw.value === 'string') {
        return raw.value.toLowerCase();
    }
    return fallback;
}

export function getOrderStatusLabel(raw) {
    const key = getEnumValue(raw);
    return ORDER_STATUS_LABELS[key] ?? (key || 'Unknown');
}

export function getPaymentOptionLabel(raw) {
    const key = getEnumValue(raw);
    return PAYMENT_OPTION_LABELS[key] ?? (key ? key.toUpperCase() : 'N/A');
}
