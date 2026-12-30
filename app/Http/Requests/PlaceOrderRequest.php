<?php

namespace App\Http\Requests;

use App\Enums\PaymentOption;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Propaganistas\LaravelPhone\Rules\Phone;

class PlaceOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    public function rules(): array
    {
        return [
            'payment_method' => ['required', 'string', Rule::in(PaymentOption::activeValues())],
            'currency' => ['nullable', 'string', 'size:3'],
            'shipping_rate_id' => ['nullable', 'integer', 'exists:shipping_rates,id'],
            'address_id' => ['nullable', 'integer', 'exists:addresses,id'],
            'new_address' => ['nullable', 'array'],
            'new_address.recipient_name' => ['nullable', 'string', 'max:255'],
            'new_address.country' => ['required_with:new_address', 'string', 'size:2'],
            'new_address.address_line' => ['required_with:new_address', 'string', 'max:255'],
            'new_address.address_line_2' => ['nullable', 'string', 'max:255'],
            'new_address.city' => ['required_with:new_address', 'string', 'max:100'],
            'new_address.state_province' => ['required_with:new_address', 'string', 'max:100'],
            'new_address.zip_code' => ['nullable', 'string', 'max:20'],
            'new_address.phone' => [
                'required_with:new_address',
                'nullable',
                'string',
                (new Phone)->countryField('new_address.country'),
            ],
            'new_address.is_default' => ['nullable', 'boolean'],
            'customer_name' => ['nullable', 'string', 'max:255'],
            'customer_note' => ['nullable', 'string', 'max:1000'],
            'buy_now' => ['nullable', 'boolean'],
            'product_id' => ['nullable', 'integer', 'exists:products,id'],
            'product_variant_id' => ['nullable', 'integer', 'exists:product_details,id'],
            'qty' => ['nullable', 'integer', 'min:1', 'max:99'],
            'color' => ['nullable', 'string', 'max:100'],
            'size' => ['nullable', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'new_address.phone.required_with' => 'Phone number is required for the new shipping address.',
            'new_address.phone.phone' => 'Please enter a valid phone number for the selected country.',
        ];
    }
}
