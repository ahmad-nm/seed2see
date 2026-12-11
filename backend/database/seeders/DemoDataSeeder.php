<?php

namespace Database\Seeders;

use App\Models\ContactMessage;
use App\Models\NewsletterSubscriber;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Sample customers, contact messages and newsletter subscribers so the admin
 * panel has something to show. Local / staging only (never in production).
 * All addresses use the reserved .test domain; the accounts get random
 * passwords and can't be logged into.
 */
class DemoDataSeeder extends Seeder
{
    public function run(): void
    {
        $customers = [
            ['Maya Haddad', 'maya@example.test'],
            ['Omar Khalil', 'omar@example.test'],
            ['Lina Saab', 'lina@example.test'],
        ];

        foreach ($customers as $i => [$name, $email]) {
            if (User::where('email', $email)->exists()) {
                continue;
            }

            User::forceCreate([
                'email' => $email,
                'name' => $name,
                'password' => Hash::make(Str::random(40)),
                'role' => 'user',
                // One unverified account to show that state in the admin panel
                'email_verified_at' => $i === 2 ? null : now()->subDays(20 - $i * 5),
            ]);
        }

        $messages = [
            ['Maya Haddad', 'maya@example.test', 'Do you ship outside the city?', 'Hi! I would love to order the silk cocoon kit as a gift. Do you deliver to other regions, and how long does it take?', false],
            ['Omar Khalil', 'omar@example.test', 'Basil seeds not germinating', 'I sowed the basil seeds 10 days ago on my balcony and nothing has come up yet. Is it too cold? Any tips?', false],
            ['Lina Saab', 'lina@example.test', 'School planting project', 'Our school would like to plant sunflowers with 40 students this spring. Do you offer bulk prices or workshops?', true],
        ];

        foreach ($messages as $i => [$name, $email, $subject, $message, $read]) {
            $msg = ContactMessage::firstOrCreate(
                ['email' => $email, 'subject' => $subject],
                ['name' => $name, 'message' => $message, 'is_read' => $read]
            );

            if ($msg->wasRecentlyCreated) {
                $msg->forceFill(['created_at' => now()->subDays(3 - $i)->subHours($i * 4)])->save();
            }
        }

        foreach (['reader1@example.test', 'reader2@example.test', 'gardener@example.test', 'former@example.test'] as $i => $email) {
            NewsletterSubscriber::firstOrCreate(['email' => $email], [
                'token' => Str::random(64),
                'unsubscribed_at' => $email === 'former@example.test' ? now()->subDays(2) : null,
            ]);
        }

        $this->command?->info('Demo data: customers, contact messages and newsletter subscribers ready.');
    }
}
