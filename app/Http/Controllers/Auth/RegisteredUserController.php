<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class RegisteredUserController extends Controller
{
    /**
     * Display the registration view.
     */
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): RedirectResponse
    {
        $guestSessionId = $request->header('X-Session-Id') ?: $request->session()->getId();

        if ($request->filled('name') && (! $request->filled('first_name') || ! $request->filled('last_name'))) {
            $parts = explode(' ', trim($request->name), 2);
            $request->merge([
                'first_name' => $parts[0] ?? '',
                'last_name' => $parts[1] ?? ($parts[0] ?? ''),
            ]);
        }

        $request->validate([
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
            'email' => 'required|string|lowercase|email|max:255|unique:'.User::class,
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $user = User::create([
            'first_name' => $request->first_name,
            'last_name' => $request->last_name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
        ]);

        Auth::guard('web')->login($user);

        \App\Models\Cart::mergeGuestCart($user, $guestSessionId);

        $mailFailed = false;
        try {
            event(new Registered($user));
        } catch (TransportExceptionInterface $e) {
            $mailFailed = true;
            Log::error('Registration verification email failed to send: ' . $e->getMessage(), [
                'user_id' => $user->id,
                'email' => $user->email,
            ]);
        }

        if (! $user->hasVerifiedEmail()) {
            $redirect = redirect(route('verification.notice', absolute: false));

            return $mailFailed
                ? $redirect->with('error', 'Your account was created, but we could not send the verification email. Please check mail settings or try resending.')
                : $redirect->with('status', 'verification-link-sent');
        }

        return redirect(route('dashboard.index', absolute: false));
    }
}
