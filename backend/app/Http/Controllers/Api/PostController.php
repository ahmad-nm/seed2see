<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Post;
use App\Services\ImageService;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class PostController extends Controller
{
    // ===================== Public =====================

    /** GET /api/posts?search=&tag=&page=&per_page= : published posts, newest first */
    public function index(Request $request)
    {
        $query = Post::published()
            ->select(Post::LIST_COLUMNS)
            ->with('author')
            ->latest('published_at');

        if ($request->filled('search')) {
            $search = $request->string('search')->trim()->toString();

            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%");
            });
        }

        if ($request->filled('tag')) {
            $query->withTag($request->string('tag')->toString());
        }

        $perPage = min(max($request->integer('per_page', 9), 1), 30);

        return response()->json($query->paginate($perPage));
    }

    /** GET /api/posts/tags : tags used by published posts with their counts */
    public function tags()
    {
        $tags = Post::published()->pluck('tags')
            ->flatten()
            ->filter()
            ->countBy()
            ->sortDesc()
            ->map(fn ($count, $tag) => ['tag' => $tag, 'count' => $count])
            ->values();

        return response()->json($tags);
    }

    /** GET /api/posts/slug/{slug} : one published post with its products and related posts */
    public function showBySlug(string $slug)
    {
        $post = Post::published()
            ->with(['author', 'products.category'])
            ->where('slug', $slug)
            ->first();

        if (!$post) {
            return response()->json(['message' => 'Post not found'], 404);
        }

        return response()->json([
            ...$post->toArray(),
            'body_html' => $post->renderBody(),
            'related' => $this->relatedPosts($post),
        ]);
    }

    // ===================== Admin =====================

    /** GET /api/admin/posts : all posts including drafts and scheduled ones */
    public function adminIndex(Request $request)
    {
        $query = Post::select(Post::LIST_COLUMNS)
            ->with('author')
            ->withCount('products')
            ->orderByRaw('published_at IS NULL DESC')   // drafts first
            ->latest('published_at')
            ->latest('id');

        if ($request->filled('search')) {
            $search = $request->string('search')->trim()->toString();
            $query->where('title', 'like', "%{$search}%");
        }

        return response()->json($query->paginate(15));
    }

    /** GET /api/admin/posts/{id} */
    public function adminShow(int $id)
    {
        $post = Post::with('products:id,name')->find($id);

        if (!$post) {
            return response()->json(['message' => 'Post not found'], 404);
        }

        return response()->json($post);
    }

    /** POST /api/admin/posts/preview : render Markdown the same way the public page will */
    public function preview(Request $request)
    {
        $request->validate(['body' => 'nullable|string']);

        $post = new Post(['body' => (string) $request->input('body')]);

        return response()->json([
            'html' => $post->renderBody(),
            'reading_minutes' => Post::estimateReadingMinutes($post->body),
        ]);
    }

    /** POST /api/admin/posts */
    public function store(Request $request)
    {
        $data = $this->validatePost($request);

        $post = new Post($data['attributes']);
        $post->user_id = $request->user()?->id;

        if ($request->hasFile('image')) {
            $post->image = ImageService::store($request->file('image'), 'posts');
        }

        $post->save();
        $post->products()->sync($data['product_ids']);

        activity()
            ->performedOn($post)
            ->causedBy($request->user())
            ->withProperties(['title' => $post->title, 'status' => $post->status])
            ->log('Blog post created');

        return response()->json([
            'message' => 'Post created successfully',
            'post' => $post->fresh('products:id,name'),
        ], 201);
    }

    /** PUT /api/admin/posts/{id} (sent as POST + _method=PUT when it carries a file) */
    public function update(Request $request, int $id)
    {
        $post = Post::find($id);

        if (!$post) {
            return response()->json(['message' => 'Post not found'], 404);
        }

        $data = $this->validatePost($request, $post);

        $post->fill($data['attributes']);

        if ($request->boolean('remove_image') && $post->image) {
            ImageService::delete($post->image);
            $post->image = null;
        }

        if ($request->hasFile('image')) {
            ImageService::delete($post->image);
            $post->image = ImageService::store($request->file('image'), 'posts');
        }

        $post->save();

        if ($data['product_ids'] !== null) {
            $post->products()->sync($data['product_ids']);
        }

        activity()
            ->performedOn($post)
            ->causedBy($request->user())
            ->withProperties(['title' => $post->title, 'status' => $post->status])
            ->log('Blog post updated');

        return response()->json([
            'message' => 'Post updated successfully',
            'post' => $post->fresh('products:id,name'),
        ]);
    }

    /** DELETE /api/admin/posts/{id} */
    public function destroy(Request $request, int $id)
    {
        $post = Post::find($id);

        if (!$post) {
            return response()->json(['message' => 'Post not found'], 404);
        }

        ImageService::delete($post->image);
        $post->delete();

        activity()
            ->causedBy($request->user())
            ->withProperties(['title' => $post->title])
            ->log('Blog post deleted');

        return response()->json(['message' => 'Post deleted successfully']);
    }

    // ===================== Helpers =====================

    /**
     * Validates the admin form. Tags and product ids arrive as comma-separated strings
     * so that an empty list can be sent through multipart/form-data.
     *
     * @return array{attributes: array, product_ids: array|null}
     */
    private function validatePost(Request $request, ?Post $post = null): array
    {
        $creating = $post === null;

        $validated = $request->validate([
            'title' => [$creating ? 'required' : 'sometimes', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:255', 'alpha_dash', Rule::unique('posts', 'slug')->ignore($post?->id)],
            'excerpt' => ['nullable', 'string', 'max:500'],
            'body' => [$creating ? 'required' : 'sometimes', 'string'],
            'image' => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:4096'],
            'tags' => ['nullable', 'string', 'max:500'],
            'status' => [$creating ? 'required' : 'sometimes', Rule::in(['draft', 'published'])],
            'published_at' => ['nullable', 'date'],
            'product_ids' => ['nullable', 'string', 'regex:/^[0-9,\s]*$/'],
        ], [
            'title.required' => 'Title is required.',
            'body.required' => 'The post needs some content.',
            'slug.unique' => 'Another post already uses this slug.',
            'slug.alpha_dash' => 'The slug may only contain letters, numbers, dashes and underscores.',
            'image.image' => 'The cover must be an image.',
            'image.max' => 'The cover image must not exceed 4 MB.',
            'excerpt.max' => 'The excerpt must not exceed 500 characters.',
        ]);

        $attributes = collect($validated)->only(['title', 'excerpt', 'body'])->all();

        // Slug: explicit value, else derived from the title (on create, or when the title changes)
        if (!empty($validated['slug'])) {
            $attributes['slug'] = Str::slug($validated['slug']);
        } elseif ($creating || ($post && isset($validated['title']) && $validated['title'] !== $post->title)) {
            $attributes['slug'] = $this->uniqueSlug($validated['title'] ?? $post->title, $post?->id);
        }

        if ($request->has('tags')) {
            $attributes['tags'] = Post::normalizeTags($validated['tags'] ?? '');
        }

        if (isset($validated['status'])) {
            $attributes['published_at'] = $validated['status'] === 'draft'
                ? null
                : (!empty($validated['published_at'])
                    ? Carbon::parse($validated['published_at'])
                    : ($post?->published_at ?? now()));
        }

        $productIds = null;

        if ($request->has('product_ids')) {
            $productIds = collect(explode(',', (string) ($validated['product_ids'] ?? '')))
                ->map(fn ($id) => (int) trim($id))
                ->filter()
                ->unique()
                ->values();

            $productIds = \App\Models\Product::whereIn('id', $productIds)->pluck('id')->all();
        }

        return ['attributes' => $attributes, 'product_ids' => $productIds];
    }

    private function uniqueSlug(string $title, ?int $ignoreId = null): string
    {
        $base = Str::slug($title) ?: 'post';
        $slug = $base;
        $i = 2;

        while (Post::where('slug', $slug)->when($ignoreId, fn ($q) => $q->where('id', '!=', $ignoreId))->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }

        return $slug;
    }

    /** Up to 3 other published posts, preferring ones that share a tag. */
    private function relatedPosts(Post $post)
    {
        $base = fn () => Post::published()
            ->select(Post::LIST_COLUMNS)
            ->where('id', '!=', $post->id)
            ->latest('published_at');

        $related = collect();

        foreach ($post->tags ?? [] as $tag) {
            $related = $related->merge(
                $base()->withTag($tag)->whereNotIn('id', $related->pluck('id'))->take(3)->get()
            );

            if ($related->count() >= 3) {
                break;
            }
        }

        if ($related->count() < 3) {
            $related = $related->merge(
                $base()->whereNotIn('id', $related->pluck('id'))->take(3 - $related->count())->get()
            );
        }

        return $related->take(3)->values();
    }
}
