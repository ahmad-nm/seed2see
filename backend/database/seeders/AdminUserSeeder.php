<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Creates the first admin account from environment variables, so no
 * credentials ever live in the code:
 *
 *   ADMIN_NAME="Seed2See Admin"
 *   ADMIN_EMAIL=you@example.com
 *   ADMIN_PASSWORD=a-long-unique-password
 *
 *   php artisan db:seed --class=AdminUserSeeder
 *
 * If the email already exists it is only promoted to admin; its password is
 * left untouched. Remove ADMIN_PASSWORD from .env afterwards.
 */
class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if (! $email) {
            $this->command?->warn('Admin: skipped (set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create one).');
            return;
        }

        $user = User::where('email', strtolower($email))->first();

        if ($user) {
            if ($user->role !== 'admin') {
                $user->forceFill(['role' => 'admin'])->save();
                $this->command?->info("Admin: promoted existing user {$user->email}.");
            } else {
                $this->command?->info("Admin: {$user->email} already exists.");
            }
            return;
        }

        if (! $password || strlen($password) < 12) {
            $this->command?->error('Admin: ADMIN_PASSWORD must be set and at least 12 characters.');
            return;
        }

        User::forceCreate([
            'name' => env('ADMIN_NAME', 'Seed2See Admin'),
            'email' => strtolower($email),
            'password' => Hash::make($password),
            'role' => 'admin',
            'email_verified_at' => now(),
        ]);

        $this->command?->info("Admin: created {$email}.");
    }
}
