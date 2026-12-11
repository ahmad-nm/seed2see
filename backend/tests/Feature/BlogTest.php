<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\NewsletterSubscriber;
use App\Models\Post;
use App\Models\Product;
use App\Models\User;
use Database\Seeders\BlogSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class BlogTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        $user = User::factory()->create(['role' => 'admin']);
        Sanctum::actingAs($user);

        return $user;
    }

    private function product(string $name = 'Basil Herb Seeds'): Product
    {
        $category = Category::firstOrCreate(['slug' => 'seeds'], ['name' => 'Seeds']);

        return Product::create([
            'name' => $name,
            'slug' => str($name)->slug(),
            'price' => 2.99,
            'stock' => 10,
            'category_id' => $category->id,
        ]);
    }

    public function test_public_list_only_shows_published_posts(): void
    {
        Post::create(['title' => 'Live', 'slug' => 'live', 'body' => 'Hello', 'published_at' => now()->subDay()]);
        Post::create(['title' => 'Draft', 'slug' => 'draft', 'body' => 'Hello']);
        Post::create(['title' => 'Scheduled', 'slug' => 'scheduled', 'body' => 'Hello', 'published_at' => now()->addDay()]);

        $this->getJson('/api/posts')
            ->assertOk()
            ->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.slug', 'live')
            ->assertJsonMissingPath('data.0.body');

        $this->getJson('/api/posts/slug/draft')->assertNotFound();
        $this->getJson('/api/posts/slug/scheduled')->assertNotFound();
    }

    public function test_post_page_renders_safe_markdown_with_products_and_related(): void
    {
        $basil = $this->product();

        $post = Post::create([
            'title' => 'Grow basil',
            'slug' => 'grow-basil',
            'body' => "## Sowing\n\n**Warm** soil.\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1))",
            'tags' => ['herbs'],
            'published_at' => now()->subDay(),
        ]);
        $post->products()->attach($basil);

        Post::create(['title' => 'Other herbs', 'slug' => 'other', 'body' => 'x', 'tags' => ['herbs'], 'published_at' => now()->subDays(2)]);

        $response = $this->getJson('/api/posts/slug/grow-basil')->assertOk();

        $html = $response->json('body_html');
        $this->assertStringContainsString('<h2>Sowing</h2>', $html);
        $this->assertStringContainsString('<strong>Warm</strong>', $html);
        $this->assertStringNotContainsString('<script', $html);
        $this->assertStringNotContainsString('javascript:', $html);

        $response->assertJsonPath('products.0.name', 'Basil Herb Seeds')
            ->assertJsonPath('related.0.slug', 'other');
    }

    public function test_filter_by_tag_and_list_tags(): void
    {
        Post::create(['title' => 'A', 'slug' => 'a', 'body' => 'x', 'tags' => ['herbs', 'indoor'], 'published_at' => now()->subDay()]);
        Post::create(['title' => 'B', 'slug' => 'b', 'body' => 'x', 'tags' => ['flowers'], 'published_at' => now()->subDay()]);

        $this->getJson('/api/posts?tag=herbs')->assertJsonPath('total', 1)->assertJsonPath('data.0.slug', 'a');
        $this->getJson('/api/posts?tag=herb')->assertJsonPath('total', 0);

        $tags = collect($this->getJson('/api/posts/tags')->assertOk()->json())->pluck('count', 'tag');
        $this->assertEquals(['flowers' => 1, 'herbs' => 1, 'indoor' => 1], $tags->sortKeys()->all());
    }

    public function test_admin_endpoints_require_an_admin(): void
    {
        $this->getJson('/api/admin/posts')->assertUnauthorized();

        Sanctum::actingAs(User::factory()->create(['role' => 'user']));
        $this->getJson('/api/admin/posts')->assertForbidden();
        $this->postJson('/api/admin/posts', ['title' => 'x', 'body' => 'y', 'status' => 'draft'])->assertForbidden();
    }

    public function test_admin_can_create_update_and_delete_a_post(): void
    {
        Storage::fake('public');
        $admin = $this->admin();
        $basil = $this->product();
        $mint = $this->product('Mint Seed Kit');

        // Create (multipart, as the admin form sends it)
        $response = $this->post('/api/admin/posts', [
            'title' => 'Growing Basil Indoors',
            'body' => str_repeat('word ', 450),
            'excerpt' => 'Short summary',
            'tags' => 'Herbs, indoor, herbs',
            'status' => 'published',
            'product_ids' => "{$basil->id},{$mint->id}",
            'image' => UploadedFile::fake()->image('cover.jpg', 1200, 800),
        ], ['Accept' => 'application/json'])->assertCreated();

        $post = Post::firstOrFail();
        $this->assertSame('growing-basil-indoors', $post->slug);
        $this->assertSame(['herbs', 'indoor'], $post->tags);
        $this->assertSame(3, $post->reading_minutes);
        $this->assertSame('published', $post->status);
        $this->assertSame($admin->id, $post->user_id);
        $this->assertCount(2, $post->products);
        Storage::disk('public')->assertExists($post->image);
        $this->assertNotEmpty($response->json('post.image_variants'));

        // Update via POST + _method=PUT (what the frontend sends with files): back to draft, one product, no cover
        $oldImage = $post->image;

        $this->post("/api/admin/posts/{$post->id}", [
            '_method' => 'PUT',
            'title' => 'Growing Basil on a Windowsill',
            'status' => 'draft',
            'product_ids' => (string) $mint->id,
            'remove_image' => 1,
        ], ['Accept' => 'application/json'])->assertOk();

        $post->refresh();
        $this->assertSame('growing-basil-on-a-windowsill', $post->slug);
        $this->assertSame('draft', $post->status);
        $this->assertSame([$mint->id], $post->products->pluck('id')->all());
        $this->assertNull($post->image);
        Storage::disk('public')->assertMissing($oldImage);

        // Empty product list clears the relation
        $this->putJson("/api/admin/posts/{$post->id}", ['product_ids' => ''])->assertOk();
        $this->assertCount(0, $post->fresh()->products);

        $this->getJson('/api/admin/posts')->assertOk()->assertJsonPath('data.0.status', 'draft');

        $this->deleteJson("/api/admin/posts/{$post->id}")->assertOk();
        $this->assertDatabaseCount('posts', 0);
        $this->assertDatabaseCount('post_product', 0);
    }

    public function test_slugs_are_unique_and_validated(): void
    {
        $this->admin();

        $this->postJson('/api/admin/posts', ['title' => 'Same', 'body' => 'x', 'status' => 'draft'])->assertCreated();
        $this->postJson('/api/admin/posts', ['title' => 'Same', 'body' => 'x', 'status' => 'draft'])->assertCreated();

        $this->assertSame(['same', 'same-2'], Post::orderBy('id')->pluck('slug')->all());

        $this->postJson('/api/admin/posts', ['title' => 'X', 'body' => 'x', 'status' => 'draft', 'slug' => 'same'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('slug');

        $this->postJson('/api/admin/posts', ['title' => '', 'body' => '', 'status' => 'nope'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['title', 'body', 'status']);
    }

    public function test_scheduled_post_and_preview(): void
    {
        $this->admin();

        $this->postJson('/api/admin/posts', [
            'title' => 'Next week',
            'body' => 'x',
            'status' => 'published',
            'published_at' => now()->addWeek()->toIso8601String(),
        ])->assertCreated()->assertJsonPath('post.status', 'scheduled');

        $this->postJson('/api/admin/posts/preview', ['body' => '# Hi <b>there</b>'])
            ->assertOk()
            ->assertJsonPath('html', "<h1>Hi there</h1>\n");
    }

    public function test_blog_seeder_creates_guides_linked_to_products_and_is_repeatable(): void
    {
        $this->product('Basil Herb Seeds');
        $this->product('Lavender Seed Pack');

        $this->seed(BlogSeeder::class);
        $this->seed(BlogSeeder::class);

        $this->assertSame(5, Post::published()->count());
        $this->assertSame(['Basil Herb Seeds'], Post::where('slug', 'how-to-grow-basil-at-home')->first()->products->pluck('name')->all());
    }

    public function test_newsletter_subscribe_is_idempotent_and_unsubscribe_works(): void
    {
        $this->postJson('/api/newsletter', ['email' => 'Grower@Example.com '])->assertOk();
        $this->postJson('/api/newsletter', ['email' => 'grower@example.com'])->assertOk();
        $this->postJson('/api/newsletter', ['email' => 'not-an-email'])->assertUnprocessable();

        $this->assertDatabaseCount('newsletter_subscribers', 1);
        $subscriber = NewsletterSubscriber::first();
        $this->assertSame('grower@example.com', $subscriber->email);

        $this->get("/api/newsletter/unsubscribe/{$subscriber->token}")->assertRedirect();
        $this->assertNotNull($subscriber->fresh()->unsubscribed_at);

        // Subscribing again re-activates
        $this->postJson('/api/newsletter', ['email' => 'grower@example.com'])->assertOk();
        $this->assertNull($subscriber->fresh()->unsubscribed_at);
    }

    public function test_admin_can_list_and_export_subscribers(): void
    {
        NewsletterSubscriber::create(['email' => 'a@example.com', 'token' => 't1']);
        NewsletterSubscriber::create(['email' => 'b@example.com', 'token' => 't2', 'unsubscribed_at' => now()]);

        $this->getJson('/api/admin/subscribers')->assertUnauthorized();

        $this->admin();

        $this->getJson('/api/admin/subscribers')
            ->assertOk()
            ->assertJsonPath('total', 2)
            ->assertJsonPath('active_total', 1)
            ->assertJsonMissingPath('data.0.token');

        $csv = $this->get('/api/admin/subscribers/export')->assertOk()->streamedContent();
        $this->assertStringContainsString('a@example.com', $csv);
        $this->assertStringNotContainsString('b@example.com', $csv);
    }

    public function test_sitemap_lists_public_pages(): void
    {
        config(['app.frontend_url' => 'https://seed2see.com']);
        $this->product();
        Post::create(['title' => 'Live', 'slug' => 'live-post', 'body' => 'x', 'published_at' => now()->subDay()]);
        Post::create(['title' => 'Draft', 'slug' => 'draft-post', 'body' => 'x']);

        $xml = $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8')->getContent();

        $this->assertStringContainsString('<loc>https://seed2see.com/products/basil-herb-seeds</loc>', $xml);
        $this->assertStringContainsString('<loc>https://seed2see.com/blog/live-post</loc>', $xml);
        $this->assertStringContainsString('<loc>https://seed2see.com/products/category/seeds</loc>', $xml);
        $this->assertStringNotContainsString('draft-post', $xml);
    }
}
