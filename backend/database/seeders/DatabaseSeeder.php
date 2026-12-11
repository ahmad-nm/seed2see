<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

/**
 *   php artisan db:seed            # everything that suits the current APP_ENV
 *   php artisan migrate:fresh --seed   # local only: rebuild from scratch
 *
 * Every seeder only creates what is missing, so running it again is safe and
 * never overwrites changes made in the admin panel.
 *
 * Production gets the essentials only (categories, admin account, starter
 * guides); the demo catalogue and sample customers/messages are skipped.
 */
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Note: no WithoutModelEvents here. Post relies on its "saving" event
        // to calculate reading time.
        $this->call([
            CategorySeeder::class,
            AdminUserSeeder::class,
        ]);

        if (! app()->environment('production')) {
            $this->call([
                ProductSeeder::class,
                DemoDataSeeder::class,
            ]);
        }

        $this->call(BlogSeeder::class);
    }
}
