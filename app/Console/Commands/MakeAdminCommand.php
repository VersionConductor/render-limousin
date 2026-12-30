<?php

namespace App\Console\Commands;

use App\Enums\UserRole;
use App\Models\Role;
use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;

class MakeAdminCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'make:admin {email? : The email of the admin user}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Create a new administrator user or promote an existing user to admin';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        // 1. Ensure admin role exists
        $adminRole = Role::firstOrCreate(['name' => UserRole::ADMIN->value], [
            'display_name' => UserRole::ADMIN->displayName(),
            'description' => UserRole::ADMIN->description(),
        ]);

        $email = $this->argument('email') ?? $this->ask('Enter admin email address:');

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Invalid email address format.');
            return self::FAILURE;
        }

        $user = User::where('email', $email)->first();

        if ($user) {
            $user->roles()->syncWithoutDetaching([$adminRole->id]);
            $this->info("User [{$user->email}] successfully promoted to Administrator.");
        } else {
            $firstName = $this->ask('Enter first name:', 'Admin');
            $lastName = $this->ask('Enter last name:', 'User');
            $password = $this->secret('Enter password (leave blank to use "password"):') ?: 'password';

            $user = User::create([
                'first_name' => $firstName,
                'last_name' => $lastName,
                'email' => $email,
                'password' => Hash::make($password),
                'email_verified_at' => now(),
            ]);

            $user->roles()->syncWithoutDetaching([$adminRole->id]);
            $this->info("New Administrator [{$user->email}] created successfully with password [{$password}].");
        }

        $portalPath = env('FILAMENT_PATH', 'portal/admin');
        $this->line("Admin Panel URL: <comment>/" . ltrim($portalPath, '/') . "/login</comment>");

        return self::SUCCESS;
    }
}
