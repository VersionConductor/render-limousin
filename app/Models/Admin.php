<?php

namespace App\Models;

use App\Enums\UserRole;
use Filament\Models\Contracts\FilamentUser;
use Filament\Models\Contracts\HasName;
use Filament\Panel;
use Illuminate\Database\Eloquent\Builder;

class Admin extends User implements FilamentUser, HasName
{
    /**
     * The table associated with the model.
     *
     * @var string
     */
    protected $table = 'users';

    /**
     * The "booted" method of the model.
     */
    protected static function booted(): void
    {
        // Enforce that only accounts with the admin role can be queried via the Admin model
        static::addGlobalScope('admin', function (Builder $builder) {
            $builder->whereHas('roles', function ($q) {
                $q->where('name', UserRole::ADMIN->value);
            });
        });

        // Automatically ensure new Admin instances are assigned the administrator role
        static::created(function (Admin $admin) {
            $admin->assignRole(UserRole::ADMIN);
        });
    }

    /**
     * Filament Panel access authorization.
     */
    public function canAccessPanel(Panel $panel): bool
    {
        return $this->isAdmin();
    }
}
