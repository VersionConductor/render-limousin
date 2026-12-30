<?php

namespace Database\Factories;

use App\Enums\AddressType;
use App\Models\Address;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Address>
 */
class AddressFactory extends Factory
{
    protected $model = Address::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'address_type' => AddressType::SHIPPING->value,
            'recipient_name' => fake()->name(),
            'address_line' => fake()->streetAddress(),
            'address_line_2' => null,
            'city' => 'Dhaka',
            'state_province' => 'Dhaka',
            'zip_code' => '1205',
            'country_code' => 'BD',
            'phone' => '017' . fake()->numerify('########'),
            'is_default' => false,
        ];
    }
}
