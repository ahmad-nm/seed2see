<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\NewsletterSubscriber;
use App\Models\Post;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\AdminUserSeeder;
use Database\Seeders\BlogSeeder;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class SeederTest extends TestCase
{
    use RefreshDatabase;

    public function test_full_seed_puts_every_product_in_its_proper_category(): void
    {
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(4, Category::count());
        $this->assertSame(21, Product::count());

        $categoryOf = fn (string $slug) => Product::where('slug', $slug)->first()->category->slug;
        $this->assertSame('seeds', $categoryOf('basil-herb-seeds'));
        $this->assertSame('seeds', $categoryOf('carrot-seed-pack'));
        $this->assertSame('flowers-water', $categoryOf('pure-rose-water'));
        $this->assertSame('soaps', $categoryOf('olive-oil-soap'));
        $this->assertSame('silk-cocoons', $categoryOf('silk-cocoon-facial-kit'));

        $this->assertSame(5, Post::published()->count());
        // Model events ran: reading time was calculated
        $this->assertTrue(Post::where('reading_minutes', '>', 0)->count() === 5);
        $this->assertTrue(Post::where('slug', 'how-to-grow-basil-at-home')->first()->products()->exists());

        $this->assertSame(3, NewsletterSubscriber::whereNull('unsubscribed_at')->count());
    }

    public function test_seeding_twice_creates_no_duplicates_and_keeps_admin_edits(): void
    {
        $this->seed(DatabaseSeeder::class);

        Product::where('slug', 'basil-herb-seeds')->update(['price' => 9.99]);
        Post::where('slug', 'how-to-grow-basil-at-home')->update(['title' => 'Edited by admin', 'published_at' => null]);

        $this->seed(DatabaseSeeder::class);

        $this->assertSame(4, Category::count());
        $this->assertSame(21, Product::count());
        $this->assertSame(5, Post::count());
        $this->assertEquals(9.99, Product::where('slug', 'basil-herb-seeds')->value('price'));
        $this->assertSame('Edited by admin', Post::where('slug', 'how-to-grow-basil-at-home')->value('title'));
        $this->assertNull(Post::where('slug', 'how-to-grow-basil-at-home')->value('published_at'));
    }

    public function test_production_seed_skips_demo_catalogue_and_people(): void
    {
        $this->app['env'] = 'production';

        // Same command as on the server; --force skips the production prompt
        $this->artisan('db:seed', ['--force' => true])->assertSuccessful();

        $this->assertSame(4, Category::count());
        $this->assertSame(0, Product::count());
        $this->assertSame(0, User::count());
        $this->assertSame(5, Post::count());
    }

    public function test_admin_is_created_from_environment_and_never_overwritten(): void
    {
        putenv('ADMIN_EMAIL=Owner@Seed2See.test');
        putenv('ADMIN_PASSWORD=a-long-test-only-passphrase');

        try {
            $this->seed(AdminUserSeeder::class);

            $admin = User::where('email', 'owner@seed2see.test')->first();
            $this->assertSame('admin', $admin->role);
            $this->assertTrue(Hash::check('a-long-test-only-passphrase', $admin->password));

            putenv('ADMIN_PASSWORD=something-else-entirely');
            $this->seed(AdminUserSeeder::class);
            $this->assertTrue(Hash::check('a-long-test-only-passphrase', $admin->fresh()->password));

            $this->seed(BlogSeeder::class);
            $this->assertSame($admin->id, Post::first()->user_id);
        } finally {
            putenv('ADMIN_EMAIL');
            putenv('ADMIN_PASSWORD');
        }
    }

    public function test_admin_seeder_does_nothing_without_environment(): void
    {
        putenv('ADMIN_EMAIL');

        $this->seed(AdminUserSeeder::class);

        $this->assertSame(0, User::count());
    }
}
