# Keshav Projects — SEO Audit, Content Strategy & 90-Day Plan

**Website:** `https://keshavprojects-realestate.pages.dev/`
**Business:** Keshav Projects (Hyderabad, Telangana, India)  
**Published project:** Bharath Future City — Kadthal – Maisigandi, Hyderabad  
**Contact:** `9912999060` · `https://wa.me/919912999060`

> Note: This document strictly separates verified facts, implemented technical improvements, content gaps requiring owner confirmation, and future recommendations. No rankings, traffic, or approvals are guaranteed or fabricated.

---

## 1. Initial Repository SEO Audit (Before Changes)

### What already existed
- Clean React 19 + TypeScript + Vite architecture with descriptive project URL slug (`/projects/bharath-future-city`).
- Basic `index.html` `<title>` and `<meta name="description">`.
- `public/robots.txt` allowing `/` and disallowing `/admin/`.
- Client-side `useProjectMetadata` hook on `ProjectDetailPage` setting `document.title` and `og:*` tags (only on that route).
- `ProjectTrustBadges` component gating DTCP / RERA / bank-loan claims behind verified fields.
- Clean click-to-call (`tel:9912999060`) and WhatsApp (`wa.me/919912999060`) links.
- Single public shell (`PublicLayout`) isolated from admin routes (`AdminLayout`).

### Missing SEO features
- No static prerendering / SSR output (`dist/index.html` was an empty `<div id="root"></div>` shell).
- No `sitemap.xml` and no `Sitemap:` directive in `robots.txt`.
- No `<link rel="canonical">` tags on any route.
- No route-specific titles, descriptions, Open Graph, or Twitter cards on `/`, `/projects`, `/properties`, `/about`, `/gallery`, `/contact`, `/privacy-policy`, `/terms`, `/admin/*`, or `404`.
- No `noindex` meta or `X-Robots-Tag` headers protecting `/admin/*`, `404`, or empty `/properties`.
- No JSON-LD structured data (`Organization`, `WebSite`, `BreadcrumbList`, `RealEstateListing`, `FAQPage`).
- No `dist/404.html` (risking soft-404 HTTP 200 responses on nonexistent URLs).
- No visible breadcrumbs component (except inside project detail hero).
- Default purple Vite starter `public/favicon.svg` instead of a branded `KP` icon.
- `PropertyImage` lacked explicit HTML `width` / `height` attributes and didn't reset fallback/error state when `src` changed.

### Critical technical problems found
1. **Empty SPA HTML on every route:** Crawlers that don't execute JS (or delay JS rendering) saw only an empty `<div id="root"></div>` with the same generic title/description for every URL.
2. **`og:url` used `window.location.href`:** Could emit non-canonical URLs (query strings, localhost, trailing slashes).
3. **Missing `.lightbox` CSS:** Gallery photo lightbox modal had no fixed overlay/backdrop styling.
4. **Missing `dist/404.html` & admin `X-Robots-Tag`:** Unknown paths returned HTTP 200 with homepage HTML; `/admin/*` relied only on `robots.txt` (`Disallow` alone does not prevent indexing if externally linked).
### Implemented (Review Fixes Applied)
- Static SSR prerendering via `src/entry-server.tsx` and `scripts/prerender.mjs` (callback replacers prevent `$`-sequence corruption), generating **21 files** in `dist/`.
- Flat public `.html` output (`index.html`, `projects.html`, `projects/bharath-future-city.html`, `properties.html`, `about.html`, `gallery.html`, `contact.html`, `privacy-policy.html`, `terms.html`), plus genuine `dist/404.html` (`noindex, nofollow`).
- Loop-safe scoped admin rewrite in `public/_redirects`: `/admin/*  /admin-app.html  200` (target outside `/admin/*`), plus `public/_headers` setting `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store` on `/admin/*` and `/admin-app.html`.
- `og:image` and `twitter:image` (and their `alt` tags) are stripped from all `noindex` admin HTML shells and removed on client-side navigation into `/admin/*`.
- `public/robots.txt` omits `Disallow: /admin/` so Googlebot can actually crawl and observe the `noindex, nofollow` / `X-Robots-Tag` directives rather than reporting *"Indexed, though blocked by robots.txt"*. **Security reminder:** `noindex` controls search indexing only and does **not** protect or authorize access to admin routes; server-side authentication (Supabase Auth + RLS or Cloudflare Access) is still pending, and no real customer or business data should be exposed there.
- Dedicated `512×512` PNG logo (`public/logo.png`) referenced in `Organization.logo` JSON-LD as an `ImageObject`.
- Concise meta descriptions (`<= 160` characters) on `/`, `/projects`, and `/projects/bharath-future-city`.
- Hydration-safe `?project=<slug>` query-parameter sync inside `EnquiryForm` (`useEffect`).

### Remaining Technical Notes
- **Trailing-slash check on Cloudflare Pages:** Because public routes are flat `.html` files alongside `dist/404.html`, test both `/projects` and `/projects/` after an approved preview deployment and add 301 normalization rules if trailing slashes return 404.
- **External image dependency:** All project images currently load from `https://keshavprojects.com/wp-content/uploads/2026/06/*.jpg` (not local WebP/AVIF assets), and `PropertyImage` fallback points to that same host.
- **Admin CSS missing:** `.admin-shell`, `.admin-sidebar`, `.studio-layout`, `.metric-grid`, and `.admin-table` classes are not defined in the current CSS files (documented as a separate UI gap; public `.lightbox` overlay CSS was fixed).

---

## 2. Content Gaps Requiring Business-Owner Confirmation

Do **not** publish any of the items below until verified with documentary evidence by the business owner:

| Category | Missing Information Needed | Target Page |
| --- | --- | --- |
| Business identity | Legal entity name, office street address (if public), working hours, official email, official social profiles | `About`, `Contact`, `Organization` / `LocalBusiness` schema |
| Project specs | Verified plot sizes (e.g., sq. yds.), total project area, number of plots, facing options, stage (`UPCOMING`/`ONGOING`/`COMPLETED`), ownership (`OWN`/`BROKERAGE`) | `Bharath Future City` page |
| Pricing & terms | Current price per sq. yd. or range, payment schedule, registration fees disclaimer | `Bharath Future City` page |
| Approvals & legal | DTCP / HMDA / layout approval status & number, TS RERA registration status & number, verification dates | `ProjectTrustBadges` & detail page |
| Bank loans | Confirmed lender names & written confirmation date (if applicable) | `ProjectTrustBadges` & detail page |
| Location & connectivity | Verified exact Google Maps pin/coordinates, actual road distances & directions from major landmarks (measured, not estimated) | `Bharath Future City` & future location guide |
| Amenities & infrastructure | Confirmed existing amenities (roads, drainage, electricity, compound wall, water) with dated site photos | `Bharath Future City` |
| Media & provenance | Owner-supplied high-res original photos (WebP/AVIF hosted locally or on CDN) with captions confirming date and subject | `Gallery`, `Home`, `Bharath Future City` |
| Individual properties | Verified individual plot/property listings (required before flipping `HAS_PUBLISHED_PROPERTIES = true`) | `/properties` |

---

## 3. Structured Data Eligibility Notes

Implemented (valid JSON-LD matching visible on-page content, zero fabricated properties):
- **`Organization`** (Home, About, Contact): `name`, `url`, `logo` (`ImageObject` pointing to `512×512` `https://keshavprojects-realestate.pages.dev/logo.png`), `telephone`, `areaServed` (Hyderabad, Telangana, India), `contactPoint`.
- **`WebSite`** (Home): `name`, `url`, `inLanguage: "en-IN"`, `publisher`.
- **`BreadcrumbList`** (all inner public routes): matches visible `<nav aria-label="Breadcrumb">`.
- **`RealEstateListing`** (`/projects/bharath-future-city`): `name`, `description`, `url`, `image`, `contentLocation`, `provider`. **Note:** Schema.org defines `RealEstateListing`, though Google Search does not currently display a dedicated visual rich result for this type.
- **`FAQPage`** (`/projects/bharath-future-city`): mirrors the 4 visible buyer-verification FAQs. **Note:** Google restricted FAQ rich results primarily to government/health websites; markup remains valid and useful for semantic clarity.

Intentionally **omitted** (unsupported or missing verified facts):
- **`LocalBusiness` / `RealEstateAgent` rich result fields:** Requires verified `streetAddress`, `postalCode`, `geo`, and `openingHoursSpecification`. Upgrade from `Organization` only after the owner confirms an eligible public office address.
- **`Offer` / `price` / `availability`:** Omitted until verified pricing and plot availability are published.
- **`AggregateRating` / `Review`:** Never fabricate ratings or self-serving review markup.

---

## 4. Location & Informational Content Strategy (No Doorway Pages)

Only publish a page when it adds **distinct, verified value** for real buyers. Do **not** create dozens of repetitive area pages or mass-generated AI articles.

| Priority | Suggested Page / Guide Title | Search Intent | Primary Keyword Theme | Supporting Topics | Required Facts / Evidence | Internal Links |
| --- | --- | --- | --- | --- | --- | --- |
| P1 | **Buying Open Plots in Kadthal: Practical Due-Diligence Checklist** | Informational / Commercial research | Residential plots in Kadthal | DTCP/HMDA checks, TS RERA verification, link documents, encumbrance certificate, physical survey | Owner review + Telangana official portal links (no legal advice claims) | → `/projects/bharath-future-city`, `/contact` |
| P2 | **Understanding the Kadthal – Maisigandi Area: Buyer Guide** | Local research | Open plots near Maisigandi | Actual road access, surroundings, water/electricity checks, visiting tips | Verified site notes, real dated photos, confirmed distances | → `/projects/bharath-future-city`, `/gallery`, `/contact` |
| P3 | **Future City Region (South Hyderabad): What Plot Buyers Should Verify** | Informational | Future City plots Hyderabad / Plots near Hyderabad Future City | Official vs private naming clarity, checking master-plan updates directly from official sources, avoiding speculative claims | Verified official public announcements with dates & explicit non-affiliation note | → `/projects/bharath-future-city`, `/about` |
| P4 | **Keshav Projects Site-Visit Guide: What to Check on the Ground** | Commercial / Pre-visit | Keshav Projects Kadthal | Boundary stones, approach roads, drainage, plot facing, questions to ask | Real site-visit checklist + verified meeting directions | → `/contact?project=bharath-future-city`, `/gallery` |

### Editorial Approval Workflow
1. **Draft:** Writer prepares article using only verified public sources and owner-supplied facts (no fabricated prices, distances, or government affiliations).
2. **Fact & Legal Check:** Owner confirms every factual claim, image provenance, and project mention.
3. **SEO Check:** Confirm unique title, meta description, canonical URL, H1/H2 hierarchy, natural keyword usage, internal links, and image alt text.
4. **Publish:** Add route to the app, `src/config/seo.ts` (`getRouteSeo`, `getPrerenderPublicPaths`, `buildSitemapEntries`), run `npm run build` + `npm run test`, and request indexing in Search Console.

---

## 5. Image SEO & Hosting Recommendations

- **Current status:** All 8 gallery images currently load from `https://keshavprojects.com/wp-content/uploads/2026/06/1.jpg` through `8.jpg`. Provenance is clearly labelled as published gallery photographs.
- **Recommended next upgrade (requires owner asset files):**
  1. Download original high-resolution photos owned by Keshav Projects.
  2. Rename files descriptively (e.g., `bharath-future-city-kadthal-entry-road.webp`, `bharath-future-city-maisigandi-open-plots.webp`).
  3. Generate responsive WebP/AVIF sizes (e.g., `640w`, `1200w`, `1600w`) stored in `public/images/projects/bharath-future-city/` (or Cloudflare R2 / Supabase Storage).
  4. Use `<picture>` / `srcset` + `sizes` to improve LCP and remove reliance on the external WordPress host.
- **Note on Core Web Vitals:** Real field CWV (LCP, INP, CLS) must be measured after deployment using PageSpeed Insights, Lighthouse, or Chrome DevTools. Do not assume scores before running a real measurement.

---

## 6. Prioritized 90-Day SEO Action Plan

### Days 1–30: Technical Foundation & Search Console
- [ ] Review and merge the SEO changes on a reviewed branch (do not force-push).
- [ ] After approved deployment to `https://keshavprojects-realestate.pages.dev/`, verify every prerendered route, `sitemap.xml`, `robots.txt`, `404.html`, and `X-Robots-Tag` on `/admin/*`.
- [ ] Set up Google Search Console property (`https://keshavprojects-realestate.pages.dev/`), submit `sitemap.xml`, and inspect/request indexing for `/`, `/projects`, `/projects/bharath-future-city`, `/about`, `/gallery`, `/contact`.
- [ ] Run Google Rich Results Test + Schema.org Validator on live `/` and `/projects/bharath-future-city`.
- [ ] Run Lighthouse / PageSpeed Insights on mobile and desktop for `/` and `/projects/bharath-future-city`; record baseline LCP, CLS, TBT/INP.
- [ ] Set up Google Business Profile (if eligible) using `GOOGLE_BUSINESS_PROFILE_GUIDE.md`.

### Days 31–60: Verified Data & Performance Optimization
- [ ] Gather owner-verified facts for `Bharath Future City` (plot sizes, pricing/range, stage, ownership type, DTCP/RERA status, bank loan confirmation, real map coordinates).
- [ ] Host original project photos locally as optimized WebP/AVIF with descriptive filenames and `srcset` (eliminating WordPress hotlink dependency).
- [ ] Add verified individual property listings and flip `HAS_PUBLISHED_PROPERTIES = true` only when populated.
- [ ] Connect Supabase backend & RLS/Storage policies so the online enquiry form saves leads reliably (and keep honest messaging until live).
- [ ] Review first 30 days of Search Console queries, impressions, CTR, and crawl reports.

### Days 61–90: Authority, Local Trust & Content Growth
- [ ] Publish owner-approved P1 (`Due-Diligence Checklist`) and P2 (`Kadthal – Maisigandi Buyer Guide`) informational pages with unique value and internal links.
- [ ] Gather genuine reviews from real customers on Google Business Profile (never incentivize or fabricate reviews).
- [ ] Consider a custom branded domain (e.g., `keshavprojects.com` or `.in`) later **only if approved by the owner**, with full 301 redirect mapping and Search Console Change of Address.
- [ ] Review Search Console positions for brand, project, and Kadthal/Maisigandi themes; refine titles/descriptions where impressions are high but CTR is low.
