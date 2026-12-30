<?php

namespace App\Models;

use App\Enums\AddressType;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Address extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'user_id',
        'address_type',
        'recipient_name',
        'address_line',
        'address_line_2',
        'city',
        'state_province',
        'zip_code',
        'country_code',
        'phone',
        'is_default',
    ];

    protected $attributes = [
        'address_type' => AddressType::SHIPPING->value,
        'country_code' => 'BD',
        'is_default' => false,
    ];

    protected $appends = ['country'];

    protected function casts(): array
    {
        return [
            'address_type' => AddressType::class,
            'is_default' => 'boolean',
        ];
    }

    /**
     * Convenience alias for legacy UI reading `country`.
     */
    protected function country(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->country_code,
            set: fn (?string $value) => ['country_code' => strtoupper($value ?: 'BD')],
        );
    }

    protected function phone(): Attribute
    {
        return Attribute::make(
            set: function (?string $value, array $attributes) {
                if (! $value) {
                    return null;
                }

                $country = $attributes['country_code'] ?? 'BD';

                return phone($value, $country)->formatE164();
            }
        );
    }


    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
