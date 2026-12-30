<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Cart extends Model
{
    protected $fillable = [
        'user_id',
        'session_id',
        'last_activity_at',
    ];

    protected function casts(): array
    {
        return [
            'last_activity_at' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function cartItems(): HasMany
    {
        return $this->hasMany(CartItem::class);
    }

    /**
     * Merge guest cart into user cart upon login or registration.
     */
    public static function mergeGuestCart(User $user, ?string $sessionId): ?self
    {
        if (! $sessionId) {
            return self::firstOrCreate(['user_id' => $user->id]);
        }

        $guestCart = self::where('session_id', $sessionId)->with('cartItems')->first();
        $userCart = self::firstOrCreate(['user_id' => $user->id]);

        if (! $guestCart || $guestCart->id === $userCart->id) {
            return $userCart;
        }

        foreach ($guestCart->cartItems as $guestItem) {
            $userItem = $userCart->cartItems()
                ->where('product_variant_id', $guestItem->product_variant_id)
                ->first();

            if ($userItem) {
                $userItem->increment('quantity', $guestItem->quantity);
                $guestItem->delete();
            } else {
                $guestItem->update(['cart_id' => $userCart->id]);
            }
        }

        $userCart->update(['last_activity_at' => now()]);
        $guestCart->delete();

        return $userCart;
    }
}
