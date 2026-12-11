<?php

namespace App\Models\Concerns;

use App\Services\ImageService;

/**
 * Adds `image_url` (original upload) and `image_variants` (resized WebP copies)
 * to a model that stores its image path in an `image` column.
 * Remember to list both in the model's $appends.
 */
trait HasResponsiveImage
{
    public function getImageUrlAttribute(): ?string
    {
        if (!$this->image) {
            return null;
        }

        return url('storage/' . $this->image);
    }

    /**
     * Resized WebP copies of the image, smallest first: [['width' => 400, 'url' => ...], ...]
     */
    public function getImageVariantsAttribute(): array
    {
        return ImageService::variants($this->image);
    }
}
