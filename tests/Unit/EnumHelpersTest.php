<?php

use App\Enums\AddressType;
use App\Enums\InventoryMovementType;
use App\Enums\OptionType;
use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
use App\Enums\StockStatus;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use App\Enums\UserRole;

test('enums expose label, color, and options helpers', function () {
    expect(AddressType::SHIPPING->label())->toBe('Shipping');
    expect(AddressType::options())->toHaveKeys(['shipping', 'billing']);

    expect(OptionType::COLOR->label())->toBe('Color');
    expect(OptionType::options())->toHaveKeys(['color', 'size']);

    expect(TransactionType::PAYIN->label())->toBe('Pay-in');
    expect(TransactionType::options())->toHaveKeys(['payin', 'payout', 'refund']);

    expect(TransactionStatus::COMPLETED->color())->toBe('success');
    expect(TransactionStatus::options())->toHaveKeys(['pending', 'completed', 'failed', 'cancelled']);

    expect(InventoryMovementType::SALE->label())->toBe('Sale');
    expect(InventoryMovementType::options())->toHaveKeys(['purchase', 'sale', 'adjustment', 'return', 'cancellation']);

    expect(OrderStatus::PENDING->badgeColor())->toBe('warning');
    expect(OrderStatus::PENDING->next())->toBe(OrderStatus::CONFIRMED);
    expect(OrderStatus::DELIVERED->next())->toBeNull();
    expect(OrderStatus::options())->toHaveKeys(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']);

    expect(PaymentStatus::PAID->badgeColor())->toBe('success');
    expect(PaymentStatus::options())->toHaveKeys(['pending', 'paid', 'failed', 'cancelled', 'refunded']);

    expect(PaymentOption::activeValues())->toBe(['cod', 'stripe', 'sslcommerz', 'bkash', 'nagad']);
    expect(StockStatus::INSTOCK->badgeColor())->toBe('success');
    expect(UserRole::ADMIN->badgeColor())->toBe('danger');
});
