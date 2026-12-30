<?php

namespace App\Http\Requests;

use App\Enums\City;
use App\Models\User;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ProfileUpdateRequest extends FormRequest
{
    /**
     * Prepare the data for validation.
     */
    protected function prepareForValidation(): void
    {
        if ($this->filled('name') && (! $this->filled('first_name') || ! $this->filled('last_name'))) {
            $parts = explode(' ', trim($this->name), 2);
            $this->merge([
                'first_name' => $parts[0] ?? '',
                'last_name' => $parts[1] ?? ($parts[0] ?? ''),
            ]);
        }
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'first_name' => ['required', 'string', 'max:255'],
            'last_name'  => ['required', 'string', 'max:255'],
            'email'      => [
                'required',
                'string',
                'lowercase',
                'email',
                'max:255',
                // Fixed safety lookup fallback check
                Rule::unique(User::class)->ignore($this->user()?->id), 
            ],
            
            'avatar'        => ['nullable', 'image', 'mimes:jpeg,png,jpg,gif,webp', 'max:2048'],
            // Strict Bangladeshi phone number formatting check
            'phone_number'         => [
                'nullable', 
                'string',
                'regex:/^(?:\+88|88)?(01[3-9]\d{8})$/'
            ],
            
            'city'          => ['nullable', Rule::enum(City::class)],
            'date_of_birth' => ['nullable', 'date', 'before:today'],
            'bio'           => ['nullable', 'string', 'max:300'],
            'website'       => ['nullable', 'string', 'max:255'],
        ];
    }

    /**
     * Custom error messages for specific rule violations
     */
    public function messages(): array
    {
        return [
            'phone_number.regex' => 'Please provide a valid Bangladeshi phone number (e.g., 017XXXXXXXX).',
        ];
    }
}
