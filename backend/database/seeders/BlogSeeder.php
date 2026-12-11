<?php

namespace Database\Seeders;

use App\Models\Post;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Seeder;

/**
 * Starter "Growing Guides" so the blog doesn't launch empty.
 *
 *   php artisan db:seed --class=BlogSeeder
 *
 * Only creates guides whose slug doesn't exist yet: guides edited (or
 * unpublished) in the admin panel are never overwritten, so it is safe to run
 * again after adding new guides here. Deleted guides do come back on a re-run.
 *
 * Each new guide is linked to the shop's products whose names contain one of
 * its `products` keywords, for the "Shop this guide" section.
 */
class BlogSeeder extends Seeder
{
    public function run(): void
    {
        $authorId = User::where('role', 'admin')->orderBy('id')->value('id');
        $guides = $this->guides();
        $created = 0;

        foreach ($guides as $index => $guide) {
            $post = Post::firstOrCreate(
                ['slug' => $guide['slug']],
                [
                    'title' => $guide['title'],
                    'excerpt' => $guide['excerpt'],
                    'body' => trim($guide['body']),
                    'tags' => $guide['tags'],
                    'user_id' => $authorId,
                    // Stagger publish dates so the list has a natural order
                    'published_at' => now()->subDays(($index + 1) * 6)->setTime(9, 0),
                ]
            );

            if (! $post->wasRecentlyCreated) {
                continue;
            }

            $created++;

            $productIds = Product::query()
                ->where(function ($q) use ($guide) {
                    foreach ($guide['products'] as $keyword) {
                        $q->orWhere('name', 'like', "%{$keyword}%");
                    }
                })
                ->limit(6)
                ->pluck('id');

            $post->products()->sync($productIds);
        }

        $this->command?->info("Guides: {$created} created, ".(count($guides) - $created).' already existed.');
    }

    private function guides(): array
    {
        return [
            [
                'slug' => 'how-to-grow-basil-at-home',
                'title' => 'How to Grow Basil at Home: A Beginner\'s Guide',
                'excerpt' => 'Basil is one of the easiest and most rewarding herbs to grow. Here\'s how to go from seed to a bushy, fragrant plant you can harvest all summer.',
                'tags' => ['herbs', 'beginner', 'indoor'],
                'products' => ['Basil'],
                'body' => <<<'MD'
Basil loves warmth and sunshine, and it grows fast. Within a few weeks of sowing you can be picking fresh leaves for salads, pasta and pesto.

## What you'll need

- Basil seeds
- A pot at least 15 cm (6 in) deep with drainage holes, or a sunny garden bed
- Light, well-draining potting mix
- A bright windowsill or a spot with **6–8 hours of sun** a day

## Sowing the seeds

1. Fill your pot with moist potting mix and press it down lightly.
2. Scatter a few seeds on the surface and cover them with about **0.5 cm (¼ in)** of soil.
3. Keep the soil warm, ideally **20–25 °C**, and evenly moist, not soggy.
4. Seedlings usually appear in **5–10 days**.

> **Tip:** Basil hates cold. Only move plants outdoors once night temperatures stay above about 10 °C.

## Caring for your plant

- **Water at the base** in the morning, when the top centimetre of soil feels dry. Wet leaves overnight invite disease.
- **Thin seedlings** so the strongest plants stand about 20–30 cm apart in the ground, or keep 2–3 per pot.
- **Feed lightly** every few weeks with a diluted organic fertiliser. Too much makes leaves less aromatic.

## Pinch for a bushier plant

When your plant is about 15 cm tall with three sets of leaves, pinch off the top just above a pair of leaves. Two new stems will grow from that point. Keep doing this and your basil becomes a full, bushy plant instead of one tall stalk.

Pinch off **flower buds** as soon as you see them: once basil flowers, the leaves turn bitter and production slows down.

## Harvesting

Pick leaves from the top down, always cutting just above a leaf pair. Regular harvesting actually keeps the plant productive. Never take more than a third of the plant at once.

Happy growing! 🌿
MD,
            ],
            [
                'slug' => 'growing-sunflowers-from-seed',
                'title' => 'Growing Sunflowers from Seed',
                'excerpt' => 'Few plants are as cheerful (or as easy) as sunflowers. Learn when to sow, how to keep them standing tall, and how to save the seeds.',
                'tags' => ['flowers', 'summer', 'beginner'],
                'products' => ['Sunflower', 'Sun Flower'],
                'body' => <<<'MD'
Sunflowers grow quickly, feed pollinators and birds, and are a perfect first project for children and new gardeners alike.

## When to sow

Sunflowers don't like being transplanted, so **sow them directly where they will grow** after your last frost, once the soil has warmed to at least **10 °C**.

## Choosing the spot

- **Full sun:** at least 6–8 hours a day. The flower heads follow the sun while they're young.
- **Shelter from strong wind:** tall varieties can snap or topple.
- **Loose, well-drained soil:** their long taproots need room to grow.

## Sowing

1. Push seeds about **2.5 cm (1 in)** deep.
2. Space them **15 cm** apart for small varieties and **45–60 cm** for giants.
3. Water well and keep the soil moist until seedlings emerge, usually in **7–10 days**.

> **Tip:** Birds and slugs love young seedlings. A simple mesh cover for the first two weeks makes a big difference.

## Care while they grow

- Water deeply once or twice a week rather than a little every day. This encourages deep roots.
- Tie tall varieties loosely to a stake once they pass about 1 m.
- Very little feeding is needed. Too much nitrogen gives leaves instead of flowers.

## Saving the seeds

The seeds are ready when the **back of the flower head turns yellow-brown** and the petals have dried and fallen. Cut the head with about 30 cm of stem, hang it upside down somewhere dry and airy, then rub the seeds out by hand.

Keep some to sow next year, share some with friends, and leave a few heads standing for the birds. 🌻
MD,
            ],
            [
                'slug' => 'lavender-from-seed-to-harvest',
                'title' => 'Lavender: From Seed to Fragrant Harvest',
                'excerpt' => 'Lavender takes a little patience to start from seed, but rewards you for years with scent, colour and bees. Here\'s the secret to good germination.',
                'tags' => ['herbs', 'flowers', 'perennials'],
                'products' => ['Lavender'],
                'body' => <<<'MD'
Lavender is a long-lived, drought-tolerant perennial. Once established it asks for very little, but its seeds need a bit of help to get started.

## The secret: cold stratification

Lavender seeds germinate much better after a period of cold, just like they would over winter in nature.

1. Mix the seeds with a little damp sand or place them on a damp paper towel.
2. Seal them in a bag or container and keep them in the **fridge for 3–4 weeks**.

## Sowing

1. Fill a seed tray with a light, gritty seed mix.
2. **Sow on the surface** and press the seeds in gently. Lavender needs light to germinate, so don't bury it.
3. Keep the tray at around **18–21 °C** and the surface just moist. A spray bottle works well.
4. Be patient: germination can take **2–4 weeks**, sometimes longer.

## Growing on

- Move seedlings into individual pots once they have a few true leaves.
- Plant out in spring into **full sun** and **very well-drained** soil. Lavender prefers poor, slightly alkaline, even sandy soil to rich, wet ground.
- **Water sparingly** once established. Soggy roots are lavender's biggest enemy.

> **Tip:** In heavy clay soil, grow lavender in a raised bed or a large pot with extra grit mixed in.

## Harvesting and pruning

For the strongest fragrance, harvest stems when **about half of the flower buds have opened**. Hang small bunches upside down in a dark, dry place to dry.

After flowering, trim the plant back by about a third to keep it compact. Avoid cutting into the bare, woody base, which rarely regrows.

Use your dried lavender in sachets, soaps and teas, or simply enjoy the bees it brings to your garden. 💜
MD,
            ],
            [
                'slug' => 'herbs-you-can-grow-on-a-windowsill',
                'title' => '4 Herbs You Can Grow on a Windowsill',
                'excerpt' => 'No garden? No problem. These herbs are happy in pots on a sunny windowsill and keep your kitchen stocked year-round.',
                'tags' => ['herbs', 'indoor', 'beginner'],
                'products' => ['Mint', 'Basil', 'Aloe'],
                'body' => <<<'MD'
A sunny windowsill is all you need to grow fresh herbs at home. Here are four that thrive indoors, with the one thing each needs most.

## 1. Basil: warmth

Basil loves heat and light. Give it your sunniest window, keep it away from cold drafts, and pinch the tips regularly for a bushy plant. See our [full basil guide](/blog/how-to-grow-basil-at-home).

## 2. Mint: its own pot

Mint is vigorous and will take over any shared container. Give it a pot of its own, keep the soil moist, and harvest often. It tolerates a bit less sun than most herbs. Mint seeds are tiny: sow them on the surface and press them in lightly.

## 3. Parsley: patience

Parsley is slow to germinate (up to 3–4 weeks). Soaking the seeds in warm water overnight before sowing helps. Once it gets going, it keeps producing for months.

## 4. Aloe vera: neglect

Technically a succulent rather than a culinary herb, aloe is perfect for beginners. Use a gritty cactus mix, water only when the soil is completely dry, and it will thrive on a bright sill for years.

## Windowsill basics

- **Drainage is everything:** always use pots with holes and empty the saucer after watering.
- **Rotate pots** every few days so plants grow evenly instead of leaning toward the glass.
- **Harvest little and often:** regular picking keeps herbs compact and productive.

Start with one or two and you'll soon wonder how you cooked without them. 🌱
MD,
            ],
            [
                'slug' => 'natural-skincare-with-rose-water-and-silk-cocoons',
                'title' => 'A Simple Natural Skincare Routine with Rose Water and Silk Cocoons',
                'excerpt' => 'Three traditional ingredients, five minutes a day: how to use flower water, handmade soap and silk cocoons for a gentle, plastic-free routine.',
                'tags' => ['natural care', 'beginner'],
                'products' => ['Rose Water', 'Olive Oil Soap', 'Silk Cocoon'],
                'body' => <<<'MD'
Long before bottles of serums and scrubs, people cared for their skin with a few simple, natural ingredients. Here is an easy routine built on three of them.

## 1. Cleanse: a gentle handmade soap

Choose a mild, cold-process soap such as an **olive oil soap**. Lather it between your hands, massage your face for about 30 seconds and rinse with lukewarm water. Hot water dries the skin.

> **Tip:** Keep your soap on a draining dish between uses. A dry bar lasts much longer.

## 2. Exfoliate: silk cocoons, once or twice a week

1. Soak a silk cocoon in warm water for a minute until it softens.
2. Slip it over your fingertip.
3. Massage your face in small, gentle circles for 2–3 minutes, avoiding the eye area.
4. Rinse your face, then let the cocoon dry. Each one can be used several times.

The fine silk fibres lift away dead skin without the harshness of a grainy scrub.

## 3. Tone: pure flower water

Spritz **rose water** or **orange blossom water** onto your face, or apply it with a reusable cotton pad. It refreshes the skin and makes a lovely first layer before your moisturiser.

Keep flower water in the fridge in summer for an extra-cooling mist.

## A note on sensitive skin

Natural doesn't always mean suitable for everyone. Try any new product on a small patch of skin on your inner arm first, and stop if you notice redness or irritation.

Simple, plastic-free and kind to the planet. 🌸
MD,
            ],
        ];
    }
}
