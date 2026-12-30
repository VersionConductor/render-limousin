<?php

namespace App\Providers;

use App\Models\Order;
use App\Policies\OrderPolicy;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Facades\Vite;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Vite::prefetch(concurrency: 3);
        Gate::policy(Order::class, OrderPolicy::class);

        // Customize the email verification message
        VerifyEmail::toMailUsing(function (object $notifiable, string $url) {
            return (new MailMessage)
            ->subject('Welcome! Please Verify Your Email Address')
            ->greeting('Hello ' . ($notifiable->name ?: 'there') . '!')
            ->line('Thank you for signing up. Please click the button below to verify your email.')
            ->action('Verify Email Address', $url)
            ->line('If you did not create an account, no further action is required.');
        });

        if ($this->app->environment('production')) {
            URL::forceScheme('https');
        } else {
            URL::forceScheme('http');
        }

        if ($siteName = \App\Models\Setting::getValue(\App\Services\LogoService::SITE_NAME_KEY)) {
            config(['app.name' => $siteName]);
        }

    }
}
