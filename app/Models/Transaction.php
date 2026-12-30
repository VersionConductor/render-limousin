<?php

namespace App\Models;

use App\Enums\Currency;
use App\Enums\PaymentOption;
use App\Enums\TransactionStatus;
use App\Enums\TransactionType;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Transaction extends Model
{
    protected $fillable = [
        'order_id',
        'user_id',
        'trx_id',
        'gateway_transaction_id',
        'gateway_trx_id',
        'payment_method',
        'type',
        'currency',
        'exchange_rate',
        'amount',
        'base_amount',
        'paid_amount',
        'fee',
        'net_amount',
        'status',
        'gateway_response',
        'paid_at',
    ];

    protected function casts(): array
    {
        return [
            'payment_method' => PaymentOption::class,
            'type' => TransactionType::class,
            'status' => TransactionStatus::class,
            'amount' => 'decimal:2',
            'paid_amount' => 'decimal:2',
            'fee' => 'decimal:2',
            'net_amount' => 'decimal:2',
            'gateway_response' => 'array',
            'paid_at' => 'datetime',
            'currency' => Currency::class,
            'exchange_rate' => 'decimal:6',
            'base_amount' => 'decimal:2'
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isCompleted(): bool
    {
        return $this->status === TransactionStatus::COMPLETED;
    }

    public function isPending(): bool
    {
        return $this->status === TransactionStatus::PENDING;
    }

    public function scopeCompleted(Builder $query): Builder
    {
        return $query->where('status', TransactionStatus::COMPLETED->value);
    }

    public function scopePending(Builder $query): Builder
    {
        return $query->where('status', TransactionStatus::PENDING->value);
    }
}
