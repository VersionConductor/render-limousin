<?php

namespace App\Http\Controllers;

use App\Enums\AddressType;
use App\Http\Requests\StoreAddressRequest;
use App\Models\Address;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AddressController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $addresses = $request->user()
            ->addresses()
            ->orderByDesc('is_default')
            ->latest('id')
            ->get();

        return response()->json([
            'addresses' => $addresses,
        ]);
    }

    public function store(StoreAddressRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();
        $isFirstAddress = $user->addresses()->count() === 0;
        $isDefault = ! empty($validated['is_default']) || $isFirstAddress;

        if ($isDefault) {
            $user->addresses()->update(['is_default' => false]);
        }

        $countryCode = strtoupper($validated['country_code'] ?? $validated['country'] ?? config('shop.default_country', 'BD'));

        $address = $user->addresses()->create([
            'address_type' => $validated['address_type'] ?? AddressType::SHIPPING->value,
            'recipient_name' => $validated['recipient_name'] ?? $user->full_name,
            'country_code' => $countryCode,
            'address_line' => $validated['address_line'],
            'address_line_2' => $validated['address_line_2'] ?? null,
            'city' => $validated['city'],
            'state_province' => $validated['state_province'],
            'zip_code' => $validated['zip_code'] ?? null,
            'phone' => $validated['phone'],
            'is_default' => $isDefault,
        ]);

        $addresses = $user->addresses()->orderByDesc('is_default')->latest('id')->get();

        return response()->json([
            'message' => 'Address saved successfully.',
            'address' => $address,
            'addresses' => $addresses,
        ], 201);
    }

    public function update(StoreAddressRequest $request, Address $address): JsonResponse
    {
        if ($address->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized access to this address.');
        }

        $validated = $request->validated();
        $user = $request->user();

        if (! empty($validated['is_default'])) {
            $user->addresses()->where('id', '!=', $address->id)->update(['is_default' => false]);
        }

        $countryCode = strtoupper($validated['country_code'] ?? $validated['country'] ?? $address->country_code ?? 'BD');

        $address->update([
            'address_type' => $validated['address_type'] ?? $address->address_type,
            'recipient_name' => $validated['recipient_name'] ?? $address->recipient_name,
            'country_code' => $countryCode,
            'address_line' => $validated['address_line'],
            'address_line_2' => $validated['address_line_2'] ?? $address->address_line_2,
            'city' => $validated['city'],
            'state_province' => $validated['state_province'],
            'zip_code' => $validated['zip_code'] ?? null,
            'phone' => $validated['phone'],
            'is_default' => $validated['is_default'] ?? $address->is_default,
        ]);

        $addresses = $user->addresses()->orderByDesc('is_default')->latest('id')->get();

        return response()->json([
            'message' => 'Address updated successfully.',
            'address' => $address,
            'addresses' => $addresses,
        ]);
    }

    public function destroy(Request $request, Address $address): JsonResponse
    {
        if ($address->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized access to this address.');
        }

        $user = $request->user();
        $wasDefault = $address->is_default;

        $address->delete();

        if ($wasDefault) {
            $newDefault = $user->addresses()->latest('id')->first();
            if ($newDefault) {
                $newDefault->update(['is_default' => true]);
            }
        }

        $addresses = $user->addresses()->orderByDesc('is_default')->latest('id')->get();

        return response()->json([
            'message' => 'Address deleted successfully.',
            'addresses' => $addresses,
        ]);
    }

    public function setDefault(Request $request, Address $address): JsonResponse
    {
        if ($address->user_id !== $request->user()->id) {
            abort(403, 'Unauthorized access to this address.');
        }

        $user = $request->user();
        $user->addresses()->where('id', '!=', $address->id)->update(['is_default' => false]);
        $address->update(['is_default' => true]);

        $addresses = $user->addresses()->orderByDesc('is_default')->latest('id')->get();

        return response()->json([
            'message' => 'Default address updated.',
            'address' => $address,
            'addresses' => $addresses,
        ]);
    }
}
