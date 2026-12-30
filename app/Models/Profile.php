<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Profile extends Model
{
    protected $primaryKey = 'user_id';

    public $incrementing = false;

    protected $fillable = [
        'user_id',
        'avatar',
        'bio',
        'phone_number',
        'date_of_birth',
        'city',
        'country',
        'website',
    ];

    protected $attributes = [
        'country' => 'BD',
    ];

    protected function casts(): array
    {
        return [
            'date_of_birth' => 'immutable_date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
