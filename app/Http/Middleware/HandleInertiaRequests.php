<?php

namespace App\Http\Middleware;

use App\Services\LogoService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $request->user('web'),
            ],
           'branding' => fn () => [
                ...app(LogoService::class)->all(),
                'app_name' => app(LogoService::class)->getSiteName(),
                'logo_url' => app(LogoService::class)->getUrl(),
            ],
            'storeCountries' => fn () => \App\Models\Country::where('is_active', true)->orderBy('name')
                ->get(['code', 'name', 'currency_code', 'exchange_rate', 'payment_methods']),
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'info' => fn () => $request->session()->get('info'),
            ],
        ];
    }
}
