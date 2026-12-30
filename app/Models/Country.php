<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;

class Country extends Model
{
    protected $fillable = ['code', 'name', 'currency_code', 'exchange_rate', 'payment_methods', 'is_active'];
    protected $casts = ['payment_methods' => 'array', 'is_active' => 'boolean', 'exchange_rate' => 'float'];
}
