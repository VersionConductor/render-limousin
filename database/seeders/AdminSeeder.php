<?php

namespace Database\Seeders;

use App\Enums\UserRole;
use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Ensure roles exist
        $adminRole = Role::firstOrCreate(['name' => UserRole::ADMIN->value], [
            'display_name' => UserRole::ADMIN->displayName(),
            'description' => UserRole::ADMIN->description(),
        ]);

        $userRole = Role::firstOrCreate(['name' => UserRole::USER->value], [
            'display_name' => UserRole::USER->displayName(),
            'description' => UserRole::USER->description(),
        ]);

        // 2. Ensure default administrator user exists
        $adminUser = User::firstOrCreate(['email' => 'admin@limousine.com'], [
            'first_name' => 'Super',
            'last_name' => 'Admin',
            'password' => Hash::make('admin@password'),
            'email_verified_at' => now(),
        ]);

        $adminUser->roles()->syncWithoutDetaching([$adminRole->id]);
    }
}
