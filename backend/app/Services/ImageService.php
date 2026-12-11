<?php

namespace App\Services;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use Throwable;

/**
 * Stores uploaded images and generates resized WebP variants next to them.
 *
 *   products/abc.jpg  ->  products/abc-w400.webp, products/abc-w800.webp, products/abc-w1600.webp
 *
 * The original upload is always kept untouched, so if WebP generation fails
 * (e.g. GD missing on the server) the site still works with the original file.
 * Uses PHP's bundled GD extension only: no extra Composer packages to deploy.
 */
class ImageService
{
    /** Target widths for responsive variants. */
    public const WIDTHS = [400, 800, 1600];

    public const QUALITY = 80;

    private const DISK = 'public';

    private const RASTER_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

    /**
     * Store an upload in $directory and build its WebP variants. Returns the stored path.
     */
    public static function store(UploadedFile $file, string $directory): string
    {
        $path = $file->store($directory, self::DISK);

        static::generateVariants($path);

        return $path;
    }

    /**
     * Delete an image together with all of its variants.
     */
    public static function delete(?string $path): void
    {
        if (!$path) {
            return;
        }

        $disk = Storage::disk(self::DISK);

        $disk->delete(array_merge([$path], array_values(static::variantPaths($path))));
    }

    /**
     * Create the WebP variants for an already-stored image.
     * Returns how many files were written (0 when skipped or unsupported).
     */
    public static function generateVariants(string $path, bool $force = false): int
    {
        $extension = strtolower(pathinfo($path, PATHINFO_EXTENSION));

        if (!in_array($extension, self::RASTER_EXTENSIONS, true) || !function_exists('imagewebp')) {
            return 0;
        }

        $disk = Storage::disk(self::DISK);

        if (!$disk->exists($path)) {
            return 0;
        }

        try {
            $absolute = $disk->path($path);
            $info = @getimagesize($absolute);

            if (!$info) {
                return 0;
            }

            [$width, $height, $type] = $info;

            static::ensureMemoryFor($width, $height);

            $source = match ($type) {
                IMAGETYPE_JPEG => @imagecreatefromjpeg($absolute),
                IMAGETYPE_PNG => @imagecreatefrompng($absolute),
                IMAGETYPE_WEBP => @imagecreatefromwebp($absolute),
                IMAGETYPE_GIF => @imagecreatefromgif($absolute),
                default => false,
            };

            if (!$source) {
                return 0;
            }

            if ($type === IMAGETYPE_JPEG) {
                $source = static::applyExifOrientation($source, $absolute);
                $width = imagesx($source);
                $height = imagesy($source);
            }

            imagepalettetotruecolor($source);

            $written = 0;

            foreach (static::targetWidths($width) as $targetWidth) {
                $variant = static::variantPath($path, $targetWidth);

                if (!$force && $disk->exists($variant)) {
                    continue;
                }

                $targetHeight = max(1, (int) round($height * $targetWidth / $width));

                $canvas = imagecreatetruecolor($targetWidth, $targetHeight);
                imagealphablending($canvas, false);
                imagesavealpha($canvas, true);
                imagefill($canvas, 0, 0, imagecolorallocatealpha($canvas, 0, 0, 0, 127));
                imagecopyresampled($canvas, $source, 0, 0, 0, 0, $targetWidth, $targetHeight, $width, $height);

                if (imagewebp($canvas, $disk->path($variant), self::QUALITY)) {
                    $written++;
                }

                unset($canvas);
            }

            unset($source);

            return $written;
        } catch (Throwable $e) {
            Log::warning('Image variant generation failed', ['path' => $path, 'error' => $e->getMessage()]);

            return 0;
        }
    }

    /**
     * Existing variants of an image as [width => path], smallest first.
     */
    public static function variantPaths(string $path): array
    {
        $disk = Storage::disk(self::DISK);
        $pattern = $disk->path(static::basePath($path)) . '-w*.webp';

        $variants = [];

        foreach (glob($pattern) ?: [] as $file) {
            if (preg_match('/-w(\d+)\.webp$/', $file, $match)) {
                $variants[(int) $match[1]] = static::basePath($path) . '-w' . $match[1] . '.webp';
            }
        }

        ksort($variants);

        return $variants;
    }

    /**
     * Existing variants as a list of ['width' => int, 'url' => string] for API responses.
     */
    public static function variants(?string $path): array
    {
        if (!$path) {
            return [];
        }

        $list = [];

        foreach (static::variantPaths($path) as $width => $variantPath) {
            $list[] = ['width' => $width, 'url' => url('storage/' . $variantPath)];
        }

        return $list;
    }

    /**
     * Widths to generate for an image of $width pixels: the standard widths below it,
     * plus the original width itself when it is smaller than the largest target (never upscale).
     */
    public static function targetWidths(int $width): array
    {
        $widths = array_values(array_filter(self::WIDTHS, fn (int $w) => $w < $width));

        $largest = max(self::WIDTHS);
        $widths[] = min($width, $largest);

        return array_values(array_unique($widths));
    }

    public static function variantPath(string $path, int $width): string
    {
        return static::basePath($path) . '-w' . $width . '.webp';
    }

    private static function basePath(string $path): string
    {
        $info = pathinfo($path);
        $directory = ($info['dirname'] ?? '.') === '.' ? '' : $info['dirname'] . '/';

        return $directory . $info['filename'];
    }

    /**
     * Phone photos are often stored sideways with an EXIF rotation flag; bake it in.
     */
    private static function applyExifOrientation(\GdImage $image, string $absolute): \GdImage
    {
        if (!function_exists('exif_read_data')) {
            return $image;
        }

        $exif = @exif_read_data($absolute);
        $orientation = $exif['Orientation'] ?? 1;

        $rotated = match ((int) $orientation) {
            3 => imagerotate($image, 180, 0),
            6 => imagerotate($image, -90, 0),
            8 => imagerotate($image, 90, 0),
            default => $image,
        };

        return $rotated ?: $image;
    }

    /**
     * Decoding a large photo needs ~5 bytes per pixel; raise the limit if the host allows it.
     */
    private static function ensureMemoryFor(int $width, int $height): void
    {
        $needed = (int) ($width * $height * 5 * 1.5) + 64 * 1024 * 1024;
        $current = static::toBytes((string) ini_get('memory_limit'));

        if ($current !== -1 && $current < $needed) {
            @ini_set('memory_limit', (string) $needed);
        }
    }

    private static function toBytes(string $value): int
    {
        $value = trim($value);

        if ($value === '' || $value === '-1') {
            return -1;
        }

        $number = (int) $value;

        return match (strtolower(substr($value, -1))) {
            'g' => $number * 1024 ** 3,
            'm' => $number * 1024 ** 2,
            'k' => $number * 1024,
            default => $number,
        };
    }
}
