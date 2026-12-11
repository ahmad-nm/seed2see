<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use App\Services\ImageService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ImageServiceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        if (!function_exists('imagewebp')) {
            $this->markTestSkipped('GD with WebP support is required.');
        }

        Storage::fake('public');
    }

    public function test_store_creates_webp_variants_without_upscaling(): void
    {
        $path = ImageService::store(UploadedFile::fake()->image('photo.jpg', 1200, 900), 'products');

        Storage::disk('public')->assertExists($path);

        $variants = ImageService::variantPaths($path);
        $this->assertSame([400, 800, 1200], array_keys($variants));

        foreach ($variants as $width => $variant) {
            Storage::disk('public')->assertExists($variant);

            [$w, $h, $type] = getimagesize(Storage::disk('public')->path($variant));
            $this->assertSame(IMAGETYPE_WEBP, $type);
            $this->assertSame($width, $w);
            $this->assertSame((int) round(900 * $width / 1200), $h);
        }
    }

    public function test_large_images_are_capped_at_the_largest_width(): void
    {
        $this->assertSame([400, 800, 1600], ImageService::targetWidths(3000));
        $this->assertSame([400, 440], ImageService::targetWidths(440));
        $this->assertSame([300], ImageService::targetWidths(300));
    }

    public function test_png_transparency_is_kept(): void
    {
        $path = ImageService::store(UploadedFile::fake()->image('logo.png', 500, 500), 'categories');

        $this->assertSame([400, 500], array_keys(ImageService::variantPaths($path)));
    }

    public function test_svg_is_stored_without_variants(): void
    {
        $file = UploadedFile::fake()->createWithContent('icon.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>');
        $path = ImageService::store($file, 'categories');

        Storage::disk('public')->assertExists($path);
        $this->assertSame([], ImageService::variantPaths($path));
    }

    public function test_delete_removes_original_and_variants(): void
    {
        $path = ImageService::store(UploadedFile::fake()->image('photo.jpg', 900, 600), 'products');
        $variants = ImageService::variantPaths($path);

        ImageService::delete($path);

        Storage::disk('public')->assertMissing($path);
        foreach ($variants as $variant) {
            Storage::disk('public')->assertMissing($variant);
        }
    }

    public function test_products_api_returns_image_variants(): void
    {
        $category = Category::create(['name' => 'Seeds', 'slug' => 'seeds']);
        $path = ImageService::store(UploadedFile::fake()->image('basil.jpg', 1000, 1000), 'products');

        Product::create([
            'name' => 'Basil',
            'slug' => 'basil',
            'price' => 2.99,
            'stock' => 10,
            'image' => $path,
            'category_id' => $category->id,
        ]);

        Product::create([
            'name' => 'No Image',
            'slug' => 'no-image',
            'price' => 1,
            'stock' => 1,
            'category_id' => $category->id,
        ]);

        $response = $this->getJson('/api/products?sort=alphabetical')->assertOk();

        $withImage = $response->json('data.0');
        $this->assertSame([400, 800, 1000], array_column($withImage['image_variants'], 'width'));
        $this->assertStringEndsWith('-w400.webp', $withImage['image_variants'][0]['url']);

        $this->assertSame([], $response->json('data.1.image_variants'));
        $this->assertNull($response->json('data.1.image_url'));
    }

    public function test_optimize_command_backfills_existing_images(): void
    {
        $category = Category::create(['name' => 'Soaps', 'slug' => 'soaps']);
        $path = UploadedFile::fake()->image('old.png', 600, 400)->store('categories', 'public');
        $category->update(['image' => $path]);

        $this->assertSame([], ImageService::variantPaths($path));

        $this->artisan('images:optimize')->assertSuccessful();

        $this->assertSame([400, 600], array_keys(ImageService::variantPaths($path)));
    }
}
