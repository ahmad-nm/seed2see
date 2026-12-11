<?php

namespace App\Models;

use App\Models\Concerns\HasResponsiveImage;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class Post extends Model
{
    use HasResponsiveImage;

    protected $fillable = [
        'title',
        'slug',
        'excerpt',
        'body',
        'image',
        'tags',
        'reading_minutes',
        'published_at',
        'user_id',
    ];

    protected $casts = [
        'tags' => 'array',
        'published_at' => 'datetime',
    ];

    protected $appends = ['image_url', 'image_variants', 'status'];

    /** Columns for list views: everything except the (potentially long) body. */
    public const LIST_COLUMNS = [
        'id', 'title', 'slug', 'excerpt', 'image', 'tags', 'reading_minutes', 'published_at', 'user_id', 'created_at', 'updated_at',
    ];

    protected static function booted(): void
    {
        static::saving(function (Post $post) {
            if ($post->isDirty('body')) {
                $post->reading_minutes = static::estimateReadingMinutes($post->body);
            }
        });
    }

    public function products()
    {
        return $this->belongsToMany(Product::class);
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'user_id')->select(['id', 'name']);
    }

    /** Posts visitors can see: published now or in the past. */
    public function scopePublished(Builder $query): Builder
    {
        return $query->whereNotNull('published_at')->where('published_at', '<=', now());
    }

    public function scopeWithTag(Builder $query, string $tag): Builder
    {
        // Tags are stored as a JSON array in a text column: match the quoted value.
        $escaped = addcslashes(json_encode(Str::lower($tag)), '%_\\');

        return $query->where('tags', 'like', '%' . $escaped . '%');
    }

    public function getStatusAttribute(): string
    {
        if (!$this->published_at) {
            return 'draft';
        }

        return $this->published_at->isFuture() ? 'scheduled' : 'published';
    }

    /** Markdown body rendered to safe HTML (raw HTML in the source is stripped). */
    public function renderBody(): string
    {
        return Str::markdown($this->body ?? '', [
            'html_input' => 'strip',
            'allow_unsafe_links' => false,
        ]);
    }

    public static function estimateReadingMinutes(?string $markdown): int
    {
        $words = str_word_count(strip_tags(Str::markdown($markdown ?? '')));

        return max(1, (int) ceil($words / 200));
    }

    /** "Herbs, beginner ,Herbs" -> ["herbs", "beginner"] */
    public static function normalizeTags(?string $tags): array
    {
        return collect(explode(',', (string) $tags))
            ->map(fn ($tag) => Str::lower(trim($tag)))
            ->filter()
            ->unique()
            ->take(10)
            ->values()
            ->all();
    }
}
