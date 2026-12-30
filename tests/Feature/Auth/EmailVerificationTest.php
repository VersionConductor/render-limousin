<?php

use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Events\Verified;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Support\Facades\Event;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;

test('email verification screen can be rendered', function () {
    $user = User::factory()->unverified()->create();

    $response = $this->actingAs($user)->get('/verify-email');

    $response->assertStatus(200);
});

test('email can be verified', function () {
    $user = User::factory()->unverified()->create();

    Event::fake();

    $verificationUrl = URL::temporarySignedRoute(
        'verification.verify',
        now()->addMinutes(60),
        ['id' => $user->id, 'hash' => sha1($user->email)]
    );

    $response = $this->actingAs($user)->get($verificationUrl);

    Event::assertDispatched(Verified::class);
    expect($user->fresh()->hasVerifiedEmail())->toBeTrue();
    $response->assertRedirect(route('dashboard.index', absolute: false).'?verified=1');
});

test('email is not verified with invalid hash', function () {
    $user = User::factory()->unverified()->create();

    $verificationUrl = URL::temporarySignedRoute(
        'verification.verify',
        now()->addMinutes(60),
        ['id' => $user->id, 'hash' => sha1('wrong-email')]
    );

    $this->actingAs($user)->get($verificationUrl);

    expect($user->fresh()->hasVerifiedEmail())->toBeFalse();
});

test('registration dispatches registered event and redirects unverified user to notice', function () {
    Event::fake([Registered::class]);

    $response = $this->post('/register', [
        'first_name' => 'Jane',
        'last_name' => 'Doe',
        'email' => 'jane.verify@example.com',
        'password' => 'password123',
        'password_confirmation' => 'password123',
    ]);

    Event::assertDispatched(Registered::class);
    $this->assertAuthenticated();
    $response->assertRedirect(route('verification.notice', absolute: false));
});

test('unverified user is redirected to verification notice from protected routes and login', function () {
    $user = User::factory()->unverified()->create();

    $this->actingAs($user)->get('/dashboard')->assertRedirect(route('verification.notice'));
    $this->actingAs($user)->get('/checkout')->assertRedirect(route('verification.notice'));

    $this->post('/logout');

    $this->post('/login', [
        'email' => $user->email,
        'password' => 'password',
    ])->assertRedirect(route('verification.notice'));
});

test('unverified user can resend verification email', function () {
    Notification::fake();
    $user = User::factory()->unverified()->create();

    $response = $this->actingAs($user)
        ->from('/verify-email')
        ->post(route('verification.send'));

    Notification::assertSentTo($user, VerifyEmail::class);
    $response->assertRedirect('/verify-email')
        ->assertSessionHas('status', 'verification-link-sent');
});

test('unverified user can still access profile and logout', function () {
    $user = User::factory()->unverified()->create();

    $this->actingAs($user)->get(route('dashboard.profile.edit'))->assertOk();
    $this->actingAs($user)->post(route('logout'))->assertRedirect('/');
    $this->assertGuest();
});
