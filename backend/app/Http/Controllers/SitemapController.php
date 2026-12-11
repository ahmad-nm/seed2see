<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Post;
use App\Models\Product;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Cache;

/**
 * GET /sitemap.xml : lists every public page of the frontend for search engines.
 * Referenced from https://seed2see.com/robots.txt.
 */
class SitemapController extends Controller
{
    public function __invoke()
    {
        $xml = Cache::remember('sitemap.xml', now()->addHour(), function () {
            $site = rtrim(config('app.frontend_url'), '/');
            $urls = [];

            $add = function (string $path, $lastmod = null, string $priority = '0.5') use (&$urls, $site) {
                $urls[] = [
                    'loc' => $site . $path,
                    'lastmod' => $lastmod?->toAtomString(),
                    'priority' => $priority,
                ];
            };

            $add('/', null, '1.0');
            $date = fn ($value) => $value ? Carbon::parse($value) : null;

            $add('/products', $date(Product::max('updated_at')), '0.9');
            $add('/blog', $date(Post::published()->max('published_at')), '0.8');
            $add('/about', null, '0.5');
            $add('/contact', null, '0.4');

            Category::whereNotNull('slug')->get(['slug', 'updated_at'])
                ->each(fn ($c) => $add('/products/category/' . $c->slug, $c->updated_at, '0.7'));

            Product::whereNotNull('slug')->get(['slug', 'updated_at'])
                ->each(fn ($p) => $add('/products/' . $p->slug, $p->updated_at, '0.6'));

            Post::published()->get(['slug', 'updated_at'])
                ->each(fn ($p) => $add('/blog/' . $p->slug, $p->updated_at, '0.7'));

            $lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];

            foreach ($urls as $url) {
                $lines[] = '  <url>';
                $lines[] = '    <loc>' . e($url['loc']) . '</loc>';
                if ($url['lastmod']) {
                    $lines[] = '    <lastmod>' . $url['lastmod'] . '</lastmod>';
                }
                $lines[] = '    <priority>' . $url['priority'] . '</priority>';
                $lines[] = '  </url>';
            }

            $lines[] = '</urlset>';

            return implode("\n", $lines);
        });

        return response($xml, 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }
}
