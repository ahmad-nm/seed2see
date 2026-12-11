# Seed2See: blog, newsletter & UI update (step 3)

Deploy **after** the image/performance update in `PERFORMANCE.md`, or together with it.

## What's new

**For visitors**
- **Growing Guides** (`/blog`): tag filters, search, a featured latest post, reading time, and generated covers for posts without a photo.
- **Guide pages** (`/blog/<slug>`): formatted content, "Shop this guide" product links, related guides and copy-link.
- **Newsletter signup** on the home page, blog and guide pages. Every subscriber gets a personal unsubscribe link.
- **Home page**:
  - "What to plant this month" calendar, which links to shop searches
  - "Fresh from the blog"
  - animated stats with icons
  - crossfading hero
  - sections that fade in on scroll
- **Shop**:
  - Filters, search, sort and page are kept in the URL, so they can be shared and the back button works.
  - Loading skeletons, a result count and "Clear filters".
  - Stock badges ("Only 3 left", "Out of stock") and an Eco badge.
  - Category chips and image zoom on hover.
  - Out-of-stock items can't be added to the cart, and you can't add more than the available stock.
  - "Added to cart" toasts.
- **Product pages**: breadcrumbs, stock status, "You may also like" and a mobile layout.
- **Navigation**:
  - "Guides" in the navbar, with highlighting for the current page.
  - A mobile hamburger menu.
  - "Growing Guides" in the footer.
  - A proper 404 page.
- **Login/Sign up**:
  - The switch animation is faster and smoother (0.45s, was 0.7s, and it only animates position now instead of every property).
  - Toggling no longer piles up browser history, so Back leaves the page.
  - After logging in you're returned to the page you came from.
  - Stacked layout on phones.
- **SEO**:
  - `sitemap.xml` (API) and `robots.txt`.
  - Per-page titles and descriptions.
  - A social share image (`og-image.jpg`).

**For admins**
- **Blog** (sidebar):
  - Write in Markdown, with toolbar buttons and a live preview.
  - Cover image, tags, custom URL slug.
  - Draft, publish now or schedule for a future date.
  - Link products for the "Shop this guide" section.
- **Newsletter** (sidebar): subscriber list, search, remove, and **Export CSV** to import into Mailchimp, Brevo etc. Each row includes that person's unsubscribe link.
- **Dashboard**: new cards for guides, subscribers and products that need restocking.
- **Fixed**: editing a product or category with a new image silently failed before. It works now.

## Deploying

### Backend (api.seed2see.com)

1. Upload the changed and new files: `app/`, `config/app.php`, `routes/`, `database/migrations/`, `database/seeders/BlogSeeder.php`, `database/seeders/DatabaseSeeder.php`.
2. In `.env`, check that `FRONTEND_URL=https://seed2see.com` is set. It's used for email-verification and unsubscribe redirects and for sitemap links.
3. Run:
   ```bash
   php artisan migrate --force      # creates posts, post_product, newsletter_subscribers
   php artisan db:seed --force      # see "Seeders" below: safe on the live database
   php artisan config:cache && php artisan route:cache
   ```
4. Check `https://api.seed2see.com/sitemap.xml` and `https://api.seed2see.com/api/posts`.

> If you're on Cloudflare, purge the cache for `/sitemap.xml` after publishing many posts. The sitemap is also cached server-side for 1 hour.

### Frontend (seed2see.com)

1. `npm run build` (with `VITE_API_URL=https://api.seed2see.com` as before).
2. Upload **everything** in `dist/`. That includes `robots.txt`, `og-image.jpg` and the new `assets/*` chunks.
3. Open `/blog`, a guide, `/products?search=basil`, and a made-up URL like `/nope` (it should show the 404 page).

## Seeders

Every seeder only **creates what's missing** (matched by slug or email). Re-running never duplicates anything and never overwrites edits made in the admin panel.

| Seeder | What it does | Runs in production? |
|---|---|---|
| `CategorySeeder` | The 4 categories (Seeds, Flowers Water, Soaps, Silk Cocoons) | Yes |
| `AdminUserSeeder` | First admin from `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `.env`. Skipped if they're not set. An existing user is only promoted; their password is never changed | Yes |
| `BlogSeeder` | 5 starter guides linked to matching products, authored by the admin | Yes |
| `ProductSeeder` | 21 demo products, each in its proper category (some low or out of stock on purpose) | No: local and staging only |
| `DemoDataSeeder` | 3 sample customers, 3 contact messages, 4 newsletter subscribers (all `@example.test`) | No: local and staging only |

To create the admin on the server: put `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12+ characters) in `.env`, run `php artisan db:seed --class=AdminUserSeeder --force`, then **delete `ADMIN_PASSWORD` from `.env`**.

Locally, `php artisan migrate:fresh --seed` rebuilds everything from scratch (**this wipes the local database**).

## After launch: content to fix in the admin

Code can't fix these:

- **Some product data is mixed up.** Examples: "Basil Herb Seeds" and "Carrot Seed Pack" are in *Silk Cocoons*. Several seed products are in *Flowers Water* or *Soaps*. "Mint Seed Kit" shows a beetroot photo, "Aloe Vera Seeds" shows soap, and "Basil Herb Seeds" shows silk cocoons.
- **"Basil Herb Seeds" image has a 123RF stock watermark.** Replace it, or license it.
- **8 of 14 products have no photo.** They show a neutral placeholder.
- **The starter guides have no cover photos.** They get a generated cover; upload real photos when you have them (1600×1000 works well).
- **"Sun Flower Seeds" description** contains placeholder text ("…with love and care and hahaha").
- **The planting calendar** (`frontend/src/constants/plantingCalendar.js`) is written for a warm, Mediterranean-type climate. Edit it to match your customers' region. Items with a `search` value link to the shop.

## Sending the newsletter

The site collects subscribers but doesn't send bulk email. Shared hosting isn't suited to that, and it would hurt your domain's email reputation. Instead:

1. Admin → Newsletter → **Export CSV**.
2. Import into an email service, e.g. Brevo (free up to 300 emails a day) or Mailchimp.
3. Put the `unsubscribe_url` field in the footer of every email. When someone clicks it, they're marked unsubscribed here too.
