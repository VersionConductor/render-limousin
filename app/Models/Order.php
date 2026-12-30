<?php

namespace App\Models;

use App\Enums\Currency;
use App\Enums\OrderStatus;
use App\Enums\PaymentOption;
use App\Enums\PaymentStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\MorphMany;
use Illuminate\Support\Str;
use Override;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'uuid',
        'order_number',
        'user_id',
        'customer_name',
        'customer_email',
        'customer_phone',
        'shipping_recipient_name',
        'shipping_address_line',
        'shipping_address_line_2',
        'shipping_city',
        'shipping_state_province',
        'shipping_zip_code',
        'shipping_country_code',
        'shipping_phone',
        'billing_same_as_shipping',
        'billing_recipient_name',
        'billing_address_line',
        'billing_address_line_2',
        'billing_city',
        'billing_state_province',
        'billing_zip_code',
        'billing_country_code',
        'billing_phone',
        'shipping_rate_id',
        'shipping_method',
        'courier',
        'tracking_number',
        'currency',
        'exchange_rate',
        'base_total',
        'prices_include_tax',
        'coupon_code',
        'subtotal_amount',
        'discount_amount',
        'tax_amount',
        'shipping_amount',
        'total_amount',
        'payment_method',
        'payment_status',
        'status',
        'customer_note',
        'admin_note',
        'paid_at',
        'shipped_at',
        'delivered_at',
        'cancelled_at',
    ];

    protected function casts(): array
    {
        return [
            'billing_same_as_shipping' => 'boolean',
            'prices_include_tax' => 'boolean',
            'subtotal_amount' => 'decimal:2',
            'discount_amount' => 'decimal:2',
            'tax_amount' => 'decimal:2',
            'shipping_amount' => 'decimal:2',
            'total_amount' => 'decimal:2',
            'paid_at' => 'datetime',
            'shipped_at' => 'datetime',
            'delivered_at' => 'datetime',
            'cancelled_at' => 'datetime',
            'payment_method' => PaymentOption::class,
            'payment_status' => PaymentStatus::class,
            'status' => OrderStatus::class,
            'currency' => Currency::class,
            'base_total' => 'decimal:2',
            'exchange_rate' => 'decimal:6'
        ];
    }

    public function getRouteKeyName(): string
    {
        return 'uuid';
    }

    #[Override]
    protected static function booted(): void
    {
        static::creating(function (Order $order) {
            if (empty($order->uuid)) {
                $order->uuid = (string) Str::uuid();
            }

            if (empty($order->order_number)) {
                do {
                    $candidate = 'ORD-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6));
                } while (static::where('order_number', $candidate)->exists());
                $order->order_number = $candidate;
            }
        });
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function shippingRate(): BelongsTo
    {
        return $this->belongsTo(ShippingRate::class, 'shipping_rate_id');
    }

    public function orderItems(): HasMany
    {
        return $this->hasMany(OrderItem::class);
    }

    public function transactions(): HasMany
    {
        return $this->hasMany(Transaction::class);
    }

    public function latestTransaction(): HasOne
    {
        return $this->hasOne(Transaction::class)->latestOfMany();
    }

    public function completedTransaction(): HasOne
    {
        return $this->hasOne(Transaction::class)->where('status', 'completed');
    }

    public function statusHistories(): HasMany
    {
        return $this->hasMany(OrderStatusHistory::class)->orderBy('created_at')->orderBy('id');
    }

    public function inventoryMovements(): MorphMany
    {
        return $this->morphMany(InventoryMovement::class, 'reference')->orderByDesc('created_at');
    }
}
