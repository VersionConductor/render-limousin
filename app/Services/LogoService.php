<?php

namespace App\Services;

use App\Models\Setting;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\ValidationException;

class LogoService
{
    public const SITE_NAME_KEY = 'site_name';

    public const LOGO_KEY = 'site_logo_path';

    public const LOGO_DARK_KEY = 'site_logo_dark_path';

    public const FAVICON_KEY = 'site_favicon_path';

    public const VERSION_KEY = 'site_logo_version';

    public const DISK = 'public';

    public const DIRECTORY = 'branding';

    public function getSiteName(): string
    {
        $name = Setting::getValue(self::SITE_NAME_KEY);

        return is_string($name) && trim($name) !== ''
            ? trim($name)
            : (string) config('app.name', 'Store');
    }

    public function getPath(string $key = self::LOGO_KEY): ?string
    {
        $path = Setting::getValue($key);

        return is_string($path) && $path !== '' ? $path : null;
    }

    public function getVersion(): string
    {
        return (string) Setting::getValue(self::VERSION_KEY, '1');
    }

    /**
     * Public URL with cache-busting query string so browser caches update immediately.
     */
    public function getUrl(string $key = self::LOGO_KEY): ?string
    {
        $path = $this->getPath($key);

        if (! $path || ! Storage::disk(self::DISK)->exists($path)) {
            return null;
        }

        return Storage::disk(self::DISK)->url($path) . '?v=' . urlencode($this->getVersion());
    }

    /**
     * All branding values formatted for Inertia & Filament.
     */
    public function all(): array
    {
        return [
            'site_name'  => $this->getSiteName(),
            'logo_light' => $this->getUrl(self::LOGO_KEY),
            'logo_dark'  => $this->getUrl(self::LOGO_DARK_KEY),
            'favicon'    => $this->getUrl(self::FAVICON_KEY),
        ];
    }

    /**
     * Save all branding fields from the Filament Settings form.
     */
    public function saveBranding(array $data): void
    {
        if (array_key_exists('site_name', $data)) {
            $name = trim((string) ($data['site_name'] ?? ''));
            if ($name !== '') {
                Setting::setValue(self::SITE_NAME_KEY, $name);
            } else {
                Setting::forgetValue(self::SITE_NAME_KEY);
            }
        }

        $fileMap = [
            'logo_light' => self::LOGO_KEY,
            'logo_dark'  => self::LOGO_DARK_KEY,
            'favicon'    => self::FAVICON_KEY,
        ];

        foreach ($fileMap as $field => $settingKey) {
            if (! array_key_exists($field, $data)) {
                continue;
            }

            $newPath = $data[$field];

            if (is_string($newPath) && $newPath !== '') {
                $this->replaceFile($settingKey, $newPath, $field);
            } else {
                $this->removeFile($settingKey);
            }
        }

        Setting::setValue(self::VERSION_KEY, (string) time());
    }

    /**
     * Persist a newly uploaded logo path and remove the previous file from disk.
     */
    public function update(string $newPath): void
    {
        $this->replaceFile(self::LOGO_KEY, $newPath, 'logo');
        Setting::setValue(self::VERSION_KEY, (string) time());
    }

    /**
     * Delete all uploaded branding files and revert to built-in defaults.
     */
    public function restoreDefault(): void
    {
        foreach ([self::LOGO_KEY, self::LOGO_DARK_KEY, self::FAVICON_KEY] as $key) {
            $this->removeFile($key);
        }

        Setting::forgetValue(self::SITE_NAME_KEY);
        Setting::setValue(self::VERSION_KEY, (string) time());
    }

    protected function replaceFile(string $settingKey, string $newPath, string $errorField): void
    {
        $disk = Storage::disk(self::DISK);

        if (str_ends_with(strtolower($newPath), '.svg') && $disk->exists($newPath)) {
            $contents = (string) $disk->get($newPath);
            if (! $this->isSvgSafe($contents)) {
                $disk->delete($newPath);
                throw ValidationException::withMessages([
                    "data.{$errorField}" => ['Uploaded SVG contains potentially unsafe markup and was rejected.'],
                ]);
            }
        }

        $previousPath = $this->getPath($settingKey);

        if ($previousPath && $previousPath !== $newPath && $disk->exists($previousPath)) {
            $disk->delete($previousPath);
        }

        Setting::setValue($settingKey, $newPath);
    }

    protected function removeFile(string $settingKey): void
    {
        $previousPath = $this->getPath($settingKey);

        if ($previousPath && Storage::disk(self::DISK)->exists($previousPath)) {
            Storage::disk(self::DISK)->delete($previousPath);
        }

        Setting::forgetValue($settingKey);
    }

    /**
     * Reject SVGs containing active scripts, inline event handlers, or dangerous URI schemes.
     */
    public function isSvgSafe(string $contents): bool
    {
        $patterns = [
            '/<script\b/i',
            '/<foreignObject\b/i',
            '/\bon[a-z]+\s*=/i',
            '/javascript\s*:/i',
            '/data\s*:\s*text\/html/i',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $contents) === 1) {
                return false;
            }
        }

        return true;
    }
}
