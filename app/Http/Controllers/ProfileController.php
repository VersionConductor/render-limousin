<?php

namespace App\Http\Controllers;

use App\Enums\City;
use App\Http\Requests\ProfileUpdateRequest;
use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Redirect;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

class ProfileController extends Controller
{
    /**
     * Display the user's profile form.
     */
    public function edit(Request $request)
    {
        $user = $request->user()->loadMissing('profile');
        // return response()->json($user);

        return Inertia::render('Profile/Edit', [
            'cities' => City::options(),
            'mustVerifyEmail' => $request->user() instanceof MustVerifyEmail,
            'status' => session('status'),
            'profileData' => [
                'first_name'    => $user->first_name,
                'last_name'     => $user->last_name,
                'email'         => $user->email,
                // Convert database path (avatars/xyz.jpg) to a fully qualified URL link
                'avatar'        => $user->profile?->avatar ? Storage::url($user->profile->avatar) : null,
                'bio'           => $user->profile?->bio ?? '',
                'phone_number'  => $user->profile?->phone_number ?? '',
                'date_of_birth' => $user->profile?->date_of_birth?->format('Y-m-d') ?? '',
                'city'          => $user->profile?->city instanceof City ? $user->profile->city->value : ($user->profile?->city ?? ''),
                'website'       => $user->profile?->website ?? '',
            ],
            'currentUrl' => $request->url(),
        ]);
    }

    /**
     * Update the user's profile information.
     */
    public function update(ProfileUpdateRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        // Prepare core user updates
        $userData = [
            'first_name' => $validated['first_name'],
            'last_name'  => $validated['last_name'],
            'email'      => $validated['email'],
        ];

        $emailChanged = $user->email !== $validated['email'];

        // Check if email is changing BEFORE updating the model
        if ($emailChanged) {
            $user->email_verified_at = null;
        }

        $profileData = [
            'city'          => $validated['city'] ?? null,
            'phone_number'  => $validated['phone_number'] ?? null,
            'date_of_birth' => $validated['date_of_birth'] ?? null,
            'bio'           => $validated['bio'] ?? null,
            'website'       => $validated['website'] ?? null,
        ];

        // Handle File Upload if an avatar is present
        if ($request->hasFile('avatar')) {
            if ($user->profile?->avatar) {
                Storage::disk('public')->delete($user->profile->avatar);
            }
            $profileData['avatar'] = $request->file('avatar')->store('images/avatars', 'public');
        }

        // 1. Save core data updates to Users Table (Executes out here so it ALWAYS updates)
        $user->update($userData);

        // 2. Save data updates to separate User Profile Table
        $user->profile()->updateOrCreate([], $profileData);

        if ($emailChanged) {
            try {
                $user->sendEmailVerificationNotification();

                return redirect()->route('dashboard.profile.edit')
                    ->with('status', 'verification-link-sent')
                    ->with('info', 'Your email was updated. Please check your inbox to verify your new email address.');
            } catch (TransportExceptionInterface $e) {
                Log::error('Failed to send verification email after profile email change: ' . $e->getMessage(), [
                    'user_id' => $user->id,
                    'email' => $user->email,
                ]);

                return redirect()->route('dashboard.profile.edit')
                    ->with('error', 'Profile updated, but we could not send the verification email. Please check mail settings or try resending.');
            }
        }

        return redirect()->route('dashboard.profile.edit')->with('status', 'profile-updated');
    }


    /**
     * Delete the user's account.
     */
    public function destroy(Request $request): RedirectResponse
    {
        $request->validate([
            'password' => ['required', 'current_password'],
        ]);

        $user = $request->user();

        Auth::guard('web')->logout();

        $user->delete();

        if (! Auth::guard('admin')->check()) {
            $request->session()->invalidate();
        }
        $request->session()->regenerateToken();

        return Redirect::to('/');
    }
}
