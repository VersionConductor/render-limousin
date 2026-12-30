<x-filament-panels::page>
    <div class="space-y-6">
        @php($branding = $this->currentBranding)

        @if ($branding['logo_light'] || $branding['logo_dark'] || $branding['favicon'])
            <x-filament::section
                heading="Current Active Branding"
                description="Live preview of how your uploaded assets appear across light mode, dark mode, and browser tabs."
            >
                <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 1rem;">
                    @if ($branding['logo_light'])
                        <div style="border: 1px solid rgba(156, 163, 175, 0.3); border-radius: 0.75rem; padding: 1rem; background: #f9fafb;">
                            <p style="font-size: 0.75rem; font-weight: 600; color: #4b5563; margin-bottom: 0.75rem;">
                                Light Mode Logo
                            </p>
                            <div style="height: 80px; display: flex; align-items: center; justify-content: center; background: #ffffff; border: 1px dashed #d1d5db; border-radius: 0.5rem; padding: 0.75rem;">
                                <img
                                    src="{{ $branding['logo_light'] }}"
                                    alt="{{ $branding['site_name'] }} Light Logo"
                                    style="max-height: 48px; max-width: 180px; width: auto; height: auto; object-fit: contain;"
                                />
                            </div>
                        </div>
                    @endif

                    @if ($branding['logo_dark'])
                        <div style="border: 1px solid rgba(75, 85, 99, 0.5); border-radius: 0.75rem; padding: 1rem; background: #111827;">
                            <p style="font-size: 0.75rem; font-weight: 600; color: #d1d5db; margin-bottom: 0.75rem;">
                                Dark Mode Logo
                            </p>
                            <div style="height: 80px; display: flex; align-items: center; justify-content: center; background: #030712; border: 1px dashed #374151; border-radius: 0.5rem; padding: 0.75rem;">
                                <img
                                    src="{{ $branding['logo_dark'] }}"
                                    alt="{{ $branding['site_name'] }} Dark Logo"
                                    style="max-height: 48px; max-width: 180px; width: auto; height: auto; object-fit: contain;"
                                />
                            </div>
                        </div>
                    @endif

                    @if ($branding['favicon'])
                        <div style="border: 1px solid rgba(156, 163, 175, 0.3); border-radius: 0.75rem; padding: 1rem; background: #f9fafb;">
                            <p style="font-size: 0.75rem; font-weight: 600; color: #4b5563; margin-bottom: 0.75rem;">
                                Browser Favicon
                            </p>
                            <div style="height: 80px; display: flex; align-items: center; justify-content: center; background: #ffffff; border: 1px dashed #d1d5db; border-radius: 0.5rem; padding: 0.75rem;">
                                <img
                                    src="{{ $branding['favicon'] }}"
                                    alt="{{ $branding['site_name'] }} Favicon"
                                    style="width: 32px; height: 32px; object-fit: contain;"
                                />
                            </div>
                        </div>
                    @endif
                </div>
            </x-filament::section>
        @endif

        <form wire:submit="save" class="space-y-6">
            {{ $this->form }}

            <div>
                <x-filament::button type="submit" size="lg">
                    Save Branding
                </x-filament::button>
            </div>
        </form>
    </div>
</x-filament-panels::page>
