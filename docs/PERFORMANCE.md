# Seed2See: performance changes, deployment & Cloudflare setup

## What changed

| Area | Before | After |
|---|---|---|
| Uploaded product/category images | Original upload (up to 2 MB) served everywhere | WebP copies at 400 / 800 / 1600 px generated on upload; browser picks the smallest one that looks sharp |
| Category images (live) | ~600 KB PNG each, 3–5 s | 20–47 KB WebP |
| Product card images (live) | 41–487 KB | 18–34 KB (normal screens), 44–123 KB (retina) |
| Bundled backgrounds/hero/logo | 2.7 MB of JPG/PNG | WebP, first hero slide 71 KB (25 KB on phones) |
| Image loading | Everything at once, no placeholders | Lazy loading, soft placeholder while loading, leaf placeholder when a product has no photo |
| Navigation | Every navbar click reloaded the whole site | Instant client-side navigation (`<Link>`) |
| JavaScript on first visit | 443 KB (admin panel included) | ~349 KB; admin/auth/checkout/about/contact load on demand |
| Fonts | Render-blocking `@import` inside CSS | `<link>` with preconnect in `index.html` |
| Caching | 7 days on images, unknown on assets | 1 year (`immutable`) on images and hashed assets, `no-cache` on `index.html` |
| CORS preflight | Repeated before every API call | Cached by the browser for 2 hours |

Also fixed: dead footer links, broken images for products without a photo, dead `via.placeholder.com` fallback,
Checkout crash when the cart empties, product cards crashing when their category was deleted, uneven card heights,
"frontend" tab title (now per-page titles), Vite's default favicon, case-sensitive import paths that would break a
Linux build, and a log line written on every product request.

---

## 1. Deploying this change

### Backend (api.seed2see.com)

Upload these files (new or changed):

```
app/Services/ImageService.php                      (new)
app/Models/Product.php
app/Models/Category.php
app/Http/Controllers/Api/ProductController.php
app/Http/Controllers/Api/CategoryController.php
bootstrap/app.php
config/cors.php
routes/console.php
public/.htaccess                                   (see warning below)
```

No new Composer packages: `vendor/` does not need re-uploading. No database migration.

> **`public/.htaccess` warning.** Production currently answers every origin with
> `Access-Control-Allow-Origin: https://seed2see.com`, which suggests a CORS header is set on the server
> (custom `.htaccess` or a different `config/cors.php`). **Before replacing the server's `.htaccess`, open it.**
> If it contains `Access-Control-Allow-Origin`, do not overwrite the file. Instead, append only the block that
> starts with `# Uploaded images get random, never-reused filenames`. Two CORS headers at once would break the site.

`config/cors.php` now reads allowed origins from `.env`. It defaults to
`https://seed2see.com,https://www.seed2see.com,http://localhost:5173`, so nothing needs setting. To change it, add:

```
CORS_ALLOWED_ORIGINS=https://seed2see.com,https://www.seed2see.com
```

Then, in **cPanel → Terminal** (or SSH), from the Laravel folder:

```bash
php -v                                   # must be 8.3+; on CloudLinux use e.g. /opt/alt/php83/usr/bin/php
php artisan config:clear
php artisan images:optimize              # builds WebP copies for every existing image (safe to re-run)
```

`images:optimize` prints `Processed N images, wrote M WebP variants.` If it says GD/WebP is missing, enable the
`gd` extension in **cPanel → Select PHP Version → Extensions**.

*No Terminal access?* Add a one-off job in **cPanel → Cron Jobs** with
`cd /home/USER/PATH-TO-LARAVEL && php artisan images:optimize`, let it run once, then delete it.

New uploads from the admin panel get their WebP copies automatically.

### Frontend (seed2see.com)

```bash
cd frontend
npm run build
```

Upload the **contents** of `frontend/dist/` to the site root. It now includes a `.htaccess` file. It's hidden, so turn on
"Show Hidden Files" in the cPanel File Manager. The file:

- makes `/products`, `/about`, etc. work on refresh (SPA fallback)
- caches `/assets/*` for a year (file names change on every build, so that's safe)
- keeps `index.html` uncached so visitors get new deployments immediately

If the server already has a `.htaccess` in the site root, compare the two before overwriting.

---

## 2. Cloudflare setup (free plan)

Cloudflare caches images and static files on servers close to each visitor and serves them over HTTP/2/3.
The origin currently takes 0.7–1.8 s to start answering each request. Cached files skip that entirely.

### 2.1 Add the site

1. Create an account at <https://dash.cloudflare.com/sign-up> and click **Add a domain** → `seed2see.com` → **Free** plan.
2. Cloudflare imports the existing DNS records. **Check them against cPanel → Zone Editor before continuing**:
   - `seed2see.com`, `www`, `api` → `66.29.141.242`: **Proxied** (orange cloud)
   - Mail-related records (`MX`, `mail`, `webmail`, `cpanel`, `webdisk`, `autodiscover`, `ftp`): **DNS only**
     (grey cloud), otherwise email and cPanel logins break
   - Keep all `TXT` records (SPF, DKIM, DMARC, verification) exactly as they are

### 2.2 SSL: do this before switching nameservers

Cloudflare must be able to reach the origin over valid HTTPS ("Full (strict)").

1. Cloudflare → **SSL/TLS → Origin Server → Create Certificate**
   - Hostnames: `seed2see.com`, `*.seed2see.com`
   - Validity: 15 years → **Create**
   - Keep the page open: it shows the certificate and the private key once.
2. cPanel → **SSL/TLS → Manage SSL sites**. For each of `seed2see.com`, `www.seed2see.com`, `api.seed2see.com`:
   paste the certificate and private key → **Install Certificate**.
3. cPanel → **SSL/TLS Status**: exclude these domains from AutoSSL so it doesn't replace the Origin Certificate.
4. Cloudflare → **SSL/TLS → Overview** → mode **Full (strict)**.
   *Never use "Flexible": it causes redirect loops with Laravel and LiteSpeed's HTTPS redirect.*
5. Cloudflare → **SSL/TLS → Edge Certificates**: **Always Use HTTPS** = On, **Minimum TLS** = 1.2,
   **Automatic HTTPS Rewrites** = On.

(The Origin Certificate is only trusted by Cloudflare. That's fine, because all traffic goes through Cloudflare once proxied.)

### 2.3 Switch nameservers

1. Namecheap → **Domain List → seed2see.com → Manage → Nameservers** → **Custom DNS**.
2. Enter the two nameservers Cloudflare shows (e.g. `xxx.ns.cloudflare.com`) → save.
3. Wait for Cloudflare's "Your domain is now active" email (minutes to a few hours).

### 2.4 Speed settings

- **Speed → Optimization**: turn on **Early Hints**.
- **Network**: **HTTP/3 (with QUIC)** = On, **0-RTT** = On.
- Leave **Rocket Loader** off (it can break React apps).
- **Caching → Configuration**: **Browser Cache TTL** = *Respect Existing Headers*.

### 2.5 Cache rules (Caching → Cache Rules → Create rule)

Create these three rules, in this order:

| # | Name | When incoming requests match (Custom filter expression) | Then |
|---|---|---|---|
| 1 | Bypass API | `(http.host eq "api.seed2see.com" and (starts_with(http.request.uri.path, "/api/") or starts_with(http.request.uri.path, "/sanctum/")))` | **Bypass cache** |
| 2 | Cache uploaded images | `(http.host eq "api.seed2see.com" and starts_with(http.request.uri.path, "/storage/"))` | **Eligible for cache**; Edge TTL: *Use cache-control header if present*, fallback 1 month; Browser TTL: *Respect origin* |
| 3 | Cache frontend assets | `(http.host in {"seed2see.com" "www.seed2see.com"} and starts_with(http.request.uri.path, "/assets/"))` | **Eligible for cache**; Edge TTL: 1 year; Browser TTL: *Respect origin* |

HTML pages and API responses are never cached, so logins, carts and new deployments work normally.

### 2.6 After activation: check it works

```bash
curl -sI https://api.seed2see.com/storage/products/<some-image>-w400.webp | grep -iE "cf-cache-status|cache-control|server"
```

Run it twice. The second response should show `cf-cache-status: HIT` and `server: cloudflare`.

The backend already trusts Cloudflare's IP ranges (`bootstrap/app.php`), so login/contact rate limits see real
visitor IPs. If Cloudflare ever publishes new ranges (<https://www.cloudflare.com/ips/>), update that list.

### 2.7 When do I need to purge the cache?

Almost never. Uploaded images and built assets get new file names whenever they change.
If you replace a file that keeps the same name, use **Caching → Configuration → Purge Cache → Custom Purge** with its URL.

---

## Developing locally

- Frontend against a local API: create `frontend/.env` with `VITE_API_URL=http://localhost:8000` (see `.env.example`).
- Backend tests (includes the image pipeline): `cd backend && php artisan test`.
