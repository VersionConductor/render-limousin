<?php

namespace App\Providers\Filament;

use App\Enums\AdminNavigation;
use App\Filament\Widgets\LatestOrders;
use App\Filament\Widgets\StatsOverview;
use App\Services\LogoService;
use Filament\Http\Middleware\Authenticate;
use Filament\Http\Middleware\AuthenticateSession;
use Filament\Http\Middleware\DisableBladeIconComponents;
use Filament\Http\Middleware\DispatchServingFilamentEvent;
use Filament\Navigation\NavigationGroup;
use Filament\Pages\Dashboard;
use Filament\Panel;
use Filament\PanelProvider;
use Filament\Support\Colors\Color;
use Filament\View\PanelsRenderHook;
use Filament\Widgets\AccountWidget;
use Illuminate\Cookie\Middleware\AddQueuedCookiesToResponse;
use Illuminate\Cookie\Middleware\EncryptCookies;
use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken;
use Illuminate\Routing\Middleware\SubstituteBindings;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\HtmlString;
use Illuminate\View\Middleware\ShareErrorsFromSession;

class AdminPanelProvider extends PanelProvider
{
    public function panel(Panel $panel): Panel
    {
        return $panel
            ->default()
            ->id('admin')
            // Obfuscated secret multi-segment path to prevent easy discovery
            ->path(config('filament.path', 'secure/portal/management/admin'))
            ->authGuard(config('filament.auth.guard', 'admin'))
            ->authPasswordBroker(config('filament.auth.password_broker', 'admins'))
            ->login()
            ->passwordReset()
            ->brandName(fn () => app(LogoService::class)->getSiteName())
            ->brandLogo(function () {
                $logoService = app(LogoService::class);
                $url = $logoService->getUrl(LogoService::LOGO_KEY);
                if (! $url) {
                    return null;
                }

                return new HtmlString(
                    '<img src="' . e($url) . '" alt="' . e($logoService->getSiteName()) . '" style="max-height: 2rem; max-width: 160px; width: auto; height: auto; object-fit: contain;" />'
                );
            })
            ->darkModeBrandLogo(function () {
                $logoService = app(LogoService::class);
                $url = $logoService->getUrl(LogoService::LOGO_DARK_KEY) ?: $logoService->getUrl(LogoService::LOGO_KEY);
                if (! $url) {
                    return null;
                }

                return new HtmlString(
                    '<img src="' . e($url) . '" alt="' . e($logoService->getSiteName()) . '" style="max-height: 2rem; max-width: 160px; width: auto; height: auto; object-fit: contain;" />'
                );
            })
            ->favicon(fn () => app(LogoService::class)->getUrl(LogoService::FAVICON_KEY))
            ->brandLogoHeight('2rem')
            ->colors([
                'primary' => Color::Indigo,
                'gray' => Color::Slate,
            ])
            ->navigationGroups([
                NavigationGroup::make(AdminNavigation::ORDER_MANAGEMENT->value)
                    ->collapsible(),
                NavigationGroup::make(AdminNavigation::SHOP_MANAGEMENT->value)
                    ->collapsible(),
                NavigationGroup::make(AdminNavigation::SYSTEM->value)
                    ->collapsible(),
            ])
            ->font('Inter')
            ->renderHook(
                PanelsRenderHook::HEAD_END,
                fn (): HtmlString => new HtmlString(<<<'HTML'
                    <style>
                        /* Elevated sidebar shadow in Light Mode only */
                        html:not(.dark) .fi-sidebar {
                            background-color: #ffffff;
                            box-shadow: 4px 0 15px -4px rgba(15, 23, 42, 0.01),
                                        1px 0 3px 0 rgba(15, 23, 42, 0.04) !important;
                            z-index: 20;
                        }
                    </style>
                HTML)
            )
            ->discoverResources(in: app_path('Filament/Resources'), for: 'App\\Filament\\Resources')
            ->discoverPages(in: app_path('Filament/Pages'), for: 'App\\Filament\\Pages')
            ->pages([
                Dashboard::class,
            ])
            ->discoverWidgets(in: app_path('Filament/Widgets'), for: 'App\\Filament\\Widgets')
            ->widgets([
                StatsOverview::class,
                LatestOrders::class,
                AccountWidget::class,
            ])
            ->middleware([
                EncryptCookies::class,
                AddQueuedCookiesToResponse::class,
                StartSession::class,
                AuthenticateSession::class,
                ShareErrorsFromSession::class,
                VerifyCsrfToken::class,
                SubstituteBindings::class,
                DisableBladeIconComponents::class,
                DispatchServingFilamentEvent::class,
            ])
            ->authMiddleware([
                Authenticate::class,
            ]);
    }
}
