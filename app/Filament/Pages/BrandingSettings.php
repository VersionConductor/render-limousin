<?php

namespace App\Filament\Pages;

use App\Enums\AdminNavigation;
use App\Services\LogoService;
use BackedEnum;
use Filament\Actions\Action;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Filament\Schemas\Components\Section;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use UnitEnum;

class BrandingSettings extends Page implements HasForms
{
    use InteractsWithForms;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedPhoto;

    protected static string|UnitEnum|null $navigationGroup = AdminNavigation::SYSTEM->value;

    protected static ?int $navigationSort = 5;

    protected static ?string $navigationLabel = 'Branding & Logo';

    protected static ?string $title = 'Branding & Logo Settings';

    protected string $view = 'filament.pages.branding-settings';

    /** @var array<string, mixed>|null */
    public ?array $data = [];

    public static function canAccess(): bool
    {
        $user = auth(config('filament.auth.guard', 'admin'))->user();

        return $user !== null && method_exists($user, 'isAdmin') && $user->isAdmin();
    }

    public function mount(LogoService $logoService): void
    {
        $this->form->fill([
            'site_name'  => $logoService->getSiteName(),
            'logo_light' => $logoService->getPath(LogoService::LOGO_KEY),
            'logo_dark'  => $logoService->getPath(LogoService::LOGO_DARK_KEY),
            'favicon'    => $logoService->getPath(LogoService::FAVICON_KEY),
        ]);
    }

    public function form(Schema $schema): Schema
    {
        return $schema
            ->statePath('data')
            ->components([
                Section::make('Application Identity, Logos & Favicon')
                    ->description('Update your store name, logos, and browser favicon. Changes appear across the storefront, auth pages, and admin panel immediately.')
                    ->columns(2)
                    ->components([
                        TextInput::make('site_name')
                            ->label('Site / Store Name')
                            ->required()
                            ->maxLength(100)
                            ->columnSpanFull()
                            ->helperText('Displayed in page titles, emails, footer, and navbar fallback.'),

                        FileUpload::make('logo_light')
                            ->label('Primary Logo (Light Mode)')
                            ->disk(LogoService::DISK)
                            ->directory(LogoService::DIRECTORY)
                            ->visibility('public')
                            ->acceptedFileTypes([
                                'image/png',
                                'image/jpeg',
                                'image/webp',
                                'image/svg+xml',
                            ])
                            ->maxSize(2048)
                            ->imagePreviewHeight('120')
                            ->helperText('Max 2 MB. Used on light backgrounds.'),

                        FileUpload::make('logo_dark')
                            ->label('Dark Mode Logo (Optional)')
                            ->disk(LogoService::DISK)
                            ->directory(LogoService::DIRECTORY)
                            ->visibility('public')
                            ->acceptedFileTypes([
                                'image/png',
                                'image/jpeg',
                                'image/webp',
                                'image/svg+xml',
                            ])
                            ->maxSize(2048)
                            ->imagePreviewHeight('120')
                            ->helperText('Max 2 MB. Used when dark mode is enabled.'),

                        FileUpload::make('favicon')
                            ->label('Browser Favicon')
                            ->disk(LogoService::DISK)
                            ->directory(LogoService::DIRECTORY)
                            ->visibility('public')
                            ->acceptedFileTypes([
                                'image/png',
                                'image/x-icon',
                                'image/vnd.microsoft.icon',
                                'image/svg+xml',
                            ])
                            ->maxSize(512)
                            ->imagePreviewHeight('64')
                            ->helperText('Square PNG, ICO, or SVG (max 512 KB).'),
                    ]),
            ]);
    }

    public function save(LogoService $logoService): void
    {
        $state = $this->form->getState();

        $normalized = [
            'site_name' => $state['site_name'] ?? null,
        ];

        foreach (['logo_light', 'logo_dark', 'favicon'] as $field) {
            $val = $state[$field] ?? null;
            if (is_array($val)) {
                $val = reset($val) ?: null;
            }
            $normalized[$field] = $val ?: null;
        }

        $logoService->saveBranding($normalized);

        Notification::make()
            ->title('Branding settings updated successfully.')
            ->success()
            ->send();

        $this->mount($logoService);
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('restoreDefault')
                ->label('Restore Default Branding')
                ->color('gray')
                ->icon(Heroicon::OutlinedArrowPath)
                ->requiresConfirmation()
                ->visible(fn (LogoService $logoService) =>
                    \App\Models\Setting::getValue(LogoService::SITE_NAME_KEY) !== null ||
                    $logoService->getPath(LogoService::LOGO_KEY) !== null ||
                    $logoService->getPath(LogoService::LOGO_DARK_KEY) !== null ||
                    $logoService->getPath(LogoService::FAVICON_KEY) !== null
                )
                ->action(function (LogoService $logoService) {
                    $logoService->restoreDefault();
                    $this->mount($logoService);

                    Notification::make()
                        ->title('Default branding restored.')
                        ->success()
                        ->send();
                }),
        ];
    }

    public function getCurrentLogoUrlProperty(): ?string
    {
        return app(LogoService::class)->getUrl();
    }

    public function getCurrentBrandingProperty(): array
    {
        return app(LogoService::class)->all();
    }
}
