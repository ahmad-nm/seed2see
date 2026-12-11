<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

/**
 * The shop's four product categories.
 *
 * Only creates categories that don't exist yet (matched by slug), so it never
 * overwrites names, descriptions or images edited in the admin panel.
 */
class CategorySeeder extends Seeder
{
    public const CATEGORIES = [
        'seeds' => [
            'name' => 'Seeds',
            'description' => 'Open-pollinated flower, herb, fruit and vegetable seeds, packed in small batches for home gardens and balconies.',
        ],
        'flowers-water' => [
            'name' => 'Flowers Water',
            'description' => 'Pure distilled flower waters for skin, hair and cooking. Nothing added, nothing taken away.',
        ],
        'soaps' => [
            'name' => 'Soaps',
            'description' => 'Handmade, cold-process soaps with olive oil and botanicals. Gentle on skin, kind to the planet.',
        ],
        'silk-cocoons' => [
            'name' => 'Silk Cocoons',
            'description' => 'Natural silk cocoons for gentle facial exfoliation, crafts and traditional skincare.',
        ],
    ];

    public function run(): void
    {
        $created = 0;

        foreach (self::CATEGORIES as $slug => $data) {
            $category = Category::firstOrCreate(['slug' => $slug], $data);
            $created += $category->wasRecentlyCreated ? 1 : 0;
        }

        $this->command?->info("Categories: {$created} created, ".(count(self::CATEGORIES) - $created).' already existed.');
    }
}
