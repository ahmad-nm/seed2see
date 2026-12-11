<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Demo catalogue, each product in its proper category.
 *
 * Meant for local / staging databases (DatabaseSeeder skips it in production).
 * Only creates products whose slug doesn't exist yet, so real products are never
 * overwritten. Images are left empty; add them from the admin panel.
 *
 * A few products have low or zero stock on purpose so the "Only N left" and
 * "Out of stock" states can be seen.
 */
class ProductSeeder extends Seeder
{
    /** category slug => [name, description, price, stock, carbon score] */
    private const PRODUCTS = [
        'seeds' => [
            ['Organic Rose Seeds', 'Old-fashioned, fragrant garden roses grown from seed. Needs a few weeks of cold before sowing.', 5.99, 120, 2.1],
            ['Lavender Seed Pack', 'English lavender for borders, pots and pollinators. Sow on the surface. It needs light to germinate.', 4.50, 200, 1.8],
            ['Sunflower Seeds Premium', 'Tall, single-headed sunflowers that reach 2 m. Easy for beginners and children.', 3.99, 150, 2.5],
            ['Basil Herb Seeds', 'Sweet Genovese basil for pesto, salads and sauces. Loves a warm, sunny windowsill.', 2.99, 300, 1.2],
            ['Mint Seed Kit', 'Spearmint for teas and cooking, with growing instructions. Best kept in its own pot.', 3.20, 4, 1.0],
            ['Cherry Tomato Seeds', 'Sweet, prolific cherry tomatoes that do well in containers and small gardens.', 6.50, 140, 2.7],
            ['Cucumber Seeds', 'Crisp, fast-growing cucumbers. Give them a trellis and plenty of water.', 3.80, 160, 2.2],
            ['Carrot Seed Pack', 'Sweet orange carrots for loose, stone-free soil. Sow thinly from spring to autumn.', 2.50, 220, 1.4],
            ['Aloe Vera Seeds', 'Grow your own soothing aloe. Slow but rewarding. Use a gritty cactus mix.', 5.20, 0, 1.9],
            ['Spinach Seeds', 'Tender, nutrient-rich leaves for the cool months. Harvest leaf by leaf.', 2.80, 250, 1.1],
            ['Cactus Mix Seeds', 'An assortment of desert cacti for bright windowsills. A fun, long-term project.', 7.99, 80, 1.6],
            ['Wildflower Mix', 'A colourful meadow blend that feeds bees and butterflies. Scatter on bare soil.', 4.99, 170, 2.0],
            ['Strawberry Seeds', 'Alpine strawberries: small, intensely sweet fruit from early summer.', 6.20, 3, 2.4],
        ],
        'flowers-water' => [
            ['Pure Rose Water', 'Steam-distilled from Damask rose petals. Use as a facial toner or in desserts.', 7.50, 60, 1.5],
            ['Orange Blossom Water', 'Delicately scented distilled orange blossom for pastries, drinks and skincare.', 6.90, 45, 1.4],
            ['Lavender Floral Water', 'Calming lavender hydrosol for skin, linen and a restful night.', 7.20, 2, 1.3],
        ],
        'soaps' => [
            ['Olive Oil Soap', 'Traditional cold-process soap made with olive oil. Mild enough for the whole family.', 4.50, 90, 0.9],
            ['Lavender & Oat Soap', 'Handmade soap with lavender oil and fine oats for gentle exfoliation.', 5.20, 70, 1.0],
            ['Rose Clay Soap', 'Pink clay and rose geranium for a soft, creamy lather.', 5.50, 0, 1.1],
        ],
        'silk-cocoons' => [
            ['Natural Silk Cocoons (10 pcs)', 'Whole silk cocoons for exfoliating and brightening the skin. Soak in warm water and massage gently.', 8.90, 50, 0.8],
            ['Silk Cocoon Facial Kit', 'Ten silk cocoons, a cotton pouch and a step-by-step care card. A thoughtful gift.', 14.50, 25, 1.0],
        ],
    ];

    public function run(): void
    {
        $categories = Category::whereIn('slug', array_keys(self::PRODUCTS))->pluck('id', 'slug');

        if ($categories->isEmpty()) {
            $this->command?->warn('No categories found. Run CategorySeeder first.');
            return;
        }

        $created = 0;

        foreach (self::PRODUCTS as $categorySlug => $products) {
            if (! $categories->has($categorySlug)) {
                $this->command?->warn("Category '{$categorySlug}' missing; its products were skipped.");
                continue;
            }

            foreach ($products as [$name, $description, $price, $stock, $carbon]) {
                $product = Product::firstOrCreate(
                    ['slug' => Str::slug($name)],
                    [
                        'name' => $name,
                        'description' => $description,
                        'price' => $price,
                        'stock' => $stock,
                        'carbon_score' => $carbon,
                        'is_sustainable' => true,
                        'category_id' => $categories[$categorySlug],
                    ]
                );
                $created += $product->wasRecentlyCreated ? 1 : 0;
            }
        }

        $total = collect(self::PRODUCTS)->flatten(1)->count();
        $this->command?->info("Products: {$created} created, ".($total - $created).' already existed.');
    }
}
