<?php

use Illuminate\Foundation\Inspiring;
use App\Models\Category;
use App\Models\Post;
use App\Models\Product;
use App\Services\ImageService;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

/*
 * Build WebP variants for every product, category and blog cover image that is already stored.
 * Safe to run repeatedly: existing variants are skipped unless --force is given.
 *
 *   php artisan images:optimize
 *   php artisan images:optimize --force
 */
Artisan::command('images:optimize {--force : Regenerate variants that already exist}', function () {
    if (!function_exists('imagewebp')) {
        $this->error('The GD extension with WebP support is not available on this PHP install.');

        return 1;
    }

    $paths = Product::whereNotNull('image')->pluck('image')
        ->merge(Category::whereNotNull('image')->pluck('image'))
        ->merge(Post::whereNotNull('image')->pluck('image'))
        ->unique()
        ->values();

    $written = 0;
    $bar = $this->output->createProgressBar($paths->count());

    foreach ($paths as $path) {
        $written += ImageService::generateVariants($path, (bool) $this->option('force'));
        $bar->advance();
    }

    $bar->finish();
    $this->newLine();
    $this->info("Processed {$paths->count()} images, wrote {$written} WebP variants.");

    return 0;
})->purpose('Generate responsive WebP variants for stored product, category and blog images');
