# Google Search Console Setup Guide — Keshav Projects

**Target property URL:** `https://keshavprojects-realestate.pages.dev/`
**Console URL:** https://search.google.com/search-console/

> No pages are claimed as indexed until confirmed directly inside Google Search Console.

---

## Step 1: Add the URL-Prefix Property

1. Sign in to [Google Search Console](https://search.google.com/search-console/) with the Google account that should own the site analytics.
2. Open the property selector (top-left) and click **Add property**.
3. Choose **URL prefix** (not Domain, since DNS changes are not used for `pages.dev`).
4. Enter the exact URL:
   ```text
   https://keshavprojects-realestate.pages.dev/
   ```
5. Click **Continue**.

---

## Step 2: Complete Google Verification

Choose **one** supported method:

- **Option A — HTML file upload (recommended for static Cloudflare Pages):**
  1. Download the `googleXXXXXXXXXXXXXXXX.html` file provided by Google.
  2. Place it inside `public/` in this repository (so Vite copies it to `dist/` at the site root).
  3. Run `npm run build` and deploy through your normal approved process.
  4. Verify `https://keshavprojects-realestate.pages.dev/googleXXXXXXXXXXXXXXXX.html` loads with HTTP 200.
  5. Click **Verify** in Search Console.
- **Option B — HTML `<meta>` tag:**
  1. Copy the `<meta name="google-site-verification" content="...">` tag Google provides.
  2. Add it to `<head>` in `index.html`.
  3. Rebuild and deploy through your normal approved process.
  4. Click **Verify** in Search Console.

Keep the verification file or meta tag permanently in place so ownership remains verified.

---

## Step 3: Submit the XML Sitemap

1. In the left sidebar, open **Sitemaps**.
2. Under **Add a new sitemap**, enter:
   ```text
   sitemap.xml
   ```
3. Click **Submit**.
4. Confirm status updates to **Success** and verify discovered URLs match only published public pages (no `/admin/*`, no demo pages).

Expected sitemap URL:
- `https://keshavprojects-realestate.pages.dev/sitemap.xml`

Expected `robots.txt` URL:
- `https://keshavprojects-realestate.pages.dev/robots.txt`

---

## Step 4: Inspect Key Pages & Request Indexing

Use **URL Inspection** at the top of Search Console for each key URL:

1. `https://keshavprojects-realestate.pages.dev/`
2. `https://keshavprojects-realestate.pages.dev/projects/bharath-future-city`
3. `https://keshavprojects-realestate.pages.dev/projects`
4. `https://keshavprojects-realestate.pages.dev/about`
5. `https://keshavprojects-realestate.pages.dev/gallery`
6. `https://keshavprojects-realestate.pages.dev/contact`

For each URL:
- Click **Test Live URL** to verify Googlebot receives rendered HTML content, correct `<title>`, canonical URL, and structured data.
- Confirm `/admin/dashboard` is blocked/excluded (do **not** request indexing for `/admin/*`).
- Click **Request Indexing** once live test passes (for newly deployed or majorly updated pages).

---

## Step 5: Monitor Indexing, Crawl & Page Experience

Check weekly during the first 30 days, then bi-weekly:

- **Indexing → Pages:** Confirm core public pages are indexed and watch for any unexpected 404, Soft 404, duplicate canonical, or blocked-by-robots warnings.
- **Enhancements / Shopping / Breadcrumbs:** Verify `BreadcrumbList` parses cleanly with no errors.
- **Experience → Core Web Vitals & HTTPS:** Review mobile/desktop field metrics once enough traffic accumulates.
- **Performance → Search results:** Filter by **Queries**, **Pages**, **Country (India)**, and **Device (Mobile/Desktop)** to track impressions, clicks, CTR, and average position.

---

## Search Term Tracking Template

Copy this table into Google Sheets or Notion and update monthly from **Search Console → Performance** (India, Web search, 28-day window):

| Date | Query Theme | Exact Query | Target URL | Impressions | Clicks | CTR (%) | Avg Position | Notes / Next Action |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| YYYY-MM-DD | Brand | keshav projects | `/` | — | — | — | — | Baseline |
| YYYY-MM-DD | Brand | keshav projects hyderabad | `/` | — | — | — | — | Baseline |
| YYYY-MM-DD | Brand | keshav projects future city | `/` | — | — | — | — | Baseline |
| YYYY-MM-DD | Brand | keshav projects kadthal | `/` | — | — | — | — | Baseline |
| YYYY-MM-DD | Project | bharath future city | `/projects/bharath-future-city` | — | — | — | — | Baseline |
| YYYY-MM-DD | Project | bharath future city kadthal | `/projects/bharath-future-city` | — | — | — | — | Baseline |
| YYYY-MM-DD | Project | bharath future city hyderabad | `/projects/bharath-future-city` | — | — | — | — | Baseline |
| YYYY-MM-DD | Location | future city plots | `/projects/bharath-future-city` | — | — | — | — | Baseline |
| YYYY-MM-DD | Location | future city plots hyderabad | `/projects/bharath-future-city` | — | — | — | — | Baseline |
| YYYY-MM-DD | Location | residential plots in kadthal | `/projects/bharath-future-city` | — | — | — | — | Baseline |
| YYYY-MM-DD | Location | open plots near maisigandi | `/projects/bharath-future-city` | — | — | — | — | Baseline |
| YYYY-MM-DD | Location | plots near hyderabad future city | `/projects/bharath-future-city` | — | — | — | — | Baseline |
| YYYY-MM-DD | Location | residential land near kadthal | `/projects/bharath-future-city` | — | — | — | — | Baseline |
