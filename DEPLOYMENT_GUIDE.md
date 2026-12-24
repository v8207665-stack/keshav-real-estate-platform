# Keshav Projects — Cloudflare Pages Frontend Preview

This guide prepares the current React + TypeScript + Vite application for a **frontend preview deployment**. It does not configure Supabase or make the application production-ready. No Cloudflare deployment or Git push has been performed.

## Current readiness snapshot

- Local branch: `cloudflare-preview` (merged preview branch with `origin/main` history).
- Target GitHub repository: `https://github.com/v8207665-stack/keshav-real-estate-platform`.
- Existing local `origin` must be reviewed and changed to the target repository only after Git history reconciliation approval.
- Do not push over `main` directly or force-push.
- Build output: `dist/` (client bundle + SSR-prerendered HTML + `sitemap.xml` + `robots.txt` + `404.html` + `admin-app.html` + `logo.png`).
- Current checks: `npm run lint`, `npm run typecheck`, `npm run build` (21 prerendered files), and `npm run test` (**44 tests** across `tests/App.test.tsx` and `tests/seo.test.tsx`).
- The current call target is `tel:9912999060`; the WhatsApp target is `https://wa.me/919912999060` (with a URL-encoded message).
- Supabase is not configured. The site currently uses frontend/local project data and preview-only admin UI.
- **Security note:** Admin authentication is still pending. `noindex, nofollow` and `X-Robots-Tag` only discourage search engine indexing; they do **not** protect or authorize access to `/admin/*`. Do not store or expose real customer or business data in admin routes until server-side authentication (e.g., Supabase Auth + RLS or Cloudflare Access) is active.

## Cloudflare Pages settings

After the Git workflow is reviewed and approved (see [Safe Git workflow](#safe-git-workflow)), sign in to Cloudflare, open **Workers & Pages → Create application → Pages → Connect to Git**, authorize the GitHub account that owns the repository, and select `v8207665-stack/keshav-real-estate-platform`. Configure the Pages project with:

| Setting | Value |
| --- | --- |
| Framework preset | Vite |
| Production branch | `main` |
| Root directory | Repository root (`/`; leave the field blank if the dashboard represents root as blank) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | Add build environment variable `NODE_VERSION` = `24` |

No Workers adapter or server-side runtime is needed for the current static Vite build.

Cloudflare Pages has a free plan suitable for static previews, subject to Cloudflare's current usage limits and terms. Confirm the limits in your account before relying on it for ongoing production traffic.

### Static Prerendering, Routing & 404 Handling

`npm run build` compiles the client bundle, builds `src/entry-server.tsx` for SSR, and runs `scripts/prerender.mjs` to emit **21 files** in `dist/` (then removes `dist-ssr/`):

- **Prerendered public pages (flat `.html`):** `index.html`, `projects.html`, `projects/bharath-future-city.html`, `properties.html` (`noindex, follow`), `about.html`, `gallery.html`, `contact.html`, `privacy-policy.html`, and `terms.html`.
- **Real HTTP 404 fallback:** `dist/404.html` (`noindex, nofollow`) prevents unknown public URLs from returning soft-404 HTTP 200 responses.
- **Scoped admin rewrite (no catch-all `/*` rule):** `public/_redirects` maps only `/admin/*  /admin-app  200` (pointing outside `/admin/*` to avoid self-matching redirect loops). Cloudflare Pages receives the request internally and does not change the browser URL. Static admin routes (`admin/login.html`, `admin/dashboard.html`, etc.) are also emitted as empty `noindex, nofollow` shells with no `og:image` or `twitter:image`.
- **Headers & `robots.txt`:** `public/_headers` sends `X-Robots-Tag: noindex, nofollow` and `Cache-Control: no-store` for `/admin/*`, `/admin-app`, and `/admin-app.html`, immutable caching for `/assets/*`, and baseline security headers. `public/robots.txt` omits `Disallow: /admin/` so search crawlers can actually read the `noindex` and `X-Robots-Tag` directives rather than showing *"Indexed, though blocked by robots.txt"*. **Important:** `noindex` is not security or access control — real server-side authentication is still pending.
- **Trailing-slash check:** Because public routes are flat `.html` files alongside `dist/404.html`, test both `/projects` and `/projects/` on Cloudflare Pages after an approved deploy. Add explicit 301 normalization rules if trailing-slash requests return 404.

`/admin` is not a protected production feature; see the limitations below.

### Responsive verification

Browser-emulated sampled viewports from 320 px through 1440 px found no horizontal overflow on the home, projects, project detail, properties, about, gallery, contact, and admin workspace routes. The core public pages were additionally checked at 1920 px. The public mobile menu opens and its links remain usable; the admin mobile navigation also opens, and the contact form stays within the viewport. This is browser emulation, not a substitute for checking on the actual target phones and laptops before launch.

## Environment variables

For the frontend-only preview, Supabase is optional. Leave the Supabase variables unset so the app clearly runs without a connected backend. The app reads these variables:

| Variable | Needed for preview? | Purpose |
| --- | --- | --- |
| `VITE_BUSINESS_PHONE` | No | Optional public phone override; defaults to `9912999060`. |
| `VITE_WHATSAPP_NUMBER` | No | Optional public WhatsApp override in international digits; defaults to `919912999060`. |
| `VITE_SUPABASE_URL` | No | Supabase project URL. Leave unset until a backend is configured. |
| `VITE_SUPABASE_ANON_KEY` | No | Supabase publishable/anon key. Leave unset until a backend is configured and RLS has been reviewed. |

These are Vite `VITE_` variables and are embedded in browser-delivered assets; **they are not suitable for private secrets**. A Supabase anon key is only appropriate for frontend use when database policies are correctly configured. Never create or expose a service-role key in the frontend, Cloudflare Pages variables prefixed with `VITE_`, `.env.example`, or Git.

`VITE_SITE_URL` and `VITE_GOOGLE_ANALYTICS_ID` were removed from `.env.example` because the current app does not read them. The updated `.env.example` uses placeholders for optional Supabase values and identifies contact values as public configuration. Real `.env` files are ignored by `.gitignore`.

If you later override the contact values in Pages, set them under **Settings → Variables and Secrets → Build variables** for the relevant environment, then trigger a new build. For this preview, no environment variables are required.

## Supabase and preview-only functionality

Supabase is **not configured** in this repository's current local environment. The frontend client is `null` unless both Supabase variables are supplied. Do not represent the backend as live.

The preview currently has these limitations:

- **Project data:** public project pages read from local frontend data, not a live Supabase query. The code also contains clearly labelled demo records. Confirm all listing facts and image rights before using the site as a real listing source.
- **Authentication:** sign-in is intentionally unavailable and the preview login explicitly says it does not accept or verify credentials. Admin routes are still not guarded and can be opened directly. Do not put private information in the app or expose these routes as a real owner portal.
- **Project management:** admin project forms and dashboard values are preview UI/local placeholders; they do not persist project edits to a database.
- **Image uploads:** the media page is a placeholder. Uploading and managing files are not implemented.
- **Enquiries:** submissions are not persisted without Supabase. The UI explicitly reports that online enquiry is not configured. Do not use the preview to collect actual customer details.
- **Storage security:** the migration creates the two bucket records but does not define `storage.objects` policies. Uploads and private-document access must not be enabled until appropriate policies are implemented and tested.
- **Database policies:** the migration enables RLS and includes initial policies, but it is not a complete production security review. In particular, review all public reads, public enquiry inserts, admin/profile provisioning, and rate-limiting/abuse controls before connecting a live project.

Before a real backend launch, provision Supabase Auth deliberately, implement a server-verified route/session guard, complete and test RLS and Storage policies, connect CRUD and upload flows, add spam prevention for public enquiries, and verify privacy/retention requirements. Never rely on the current client-only login state as access control.

## Safe Git workflow

No push was performed. At inspection, `main` and `origin/main` had unrelated root histories; local project files were untracked. The following preserves the existing local `main`, creates a separate preview branch, and avoids force-push. Review every staged file before committing; ignored `.env` files should not appear.

Run from the repository root in PowerShell (or an equivalent Git shell):

```powershell
git status --short --branch
git fetch origin
git branch backup/local-main-before-pages main
git switch -c cloudflare-preview
git add -A
git status --short
git diff --cached --check
git diff --cached --name-status
git diff --cached
```

Inspect the complete staged diff and confirm no `.env`, credentials, generated files, or private customer data are included. If anything is unexpected, unstage the specific path with `git restore --staged <path>` and review again. Then commit the reviewed preview work:

```powershell
git commit -m "Prepare Keshav Projects frontend for Cloudflare Pages"
git fetch origin
git merge --no-ff --no-commit --allow-unrelated-histories origin/main
```

The merge may report a conflict, likely in `README.md`. If so, inspect `git status` and `git diff --name-only --diff-filter=U`, resolve each file manually while preserving the desired content, then stage only resolved files and finish the merge:

```powershell
git add README.md
git diff --cached --check
git commit -m "Merge GitHub main into Cloudflare preview branch"
```

If Git reports no conflicts, review the staged merge and complete it with the same final `git commit` command. Then verify before sharing the branch:

```powershell
npm run lint
npm run typecheck
npm run test
npm run build
git status --short --branch
git log --graph --oneline --decorate -8
```

After you have reviewed the result, publish the **preview branch** (not by force-pushing over `main`) and open a GitHub pull request targeting `main`:

```powershell
git push -u origin cloudflare-preview
```

The push above is only a command for you to run after review; it has not been run here. Merge the reviewed pull request through GitHub, then Cloudflare Pages can use `main` as its production branch. If you see conflicts or unexpected staged files, stop and resolve them before any push.

## Deployment and smoke-test checklist

1. Confirm the GitHub pull request is merged to `main` and the Pages production branch is `main`.
2. In Cloudflare Pages, confirm Vite preset, repository-root directory, `npm run build`, `dist`, and `NODE_VERSION=24`.
3. Keep Supabase environment variables unset for this preview. Confirm the Pages build completes and the output contains `index.html` plus `assets/`.
4. Open `/`, `/projects`, `/about`, `/gallery`, and `/contact` directly in a fresh tab; refresh each nested path and confirm it returns the app rather than a 404.
5. Check the phone link target is `tel:9912999060` and the WhatsApp link opens `wa.me/919912999060`.
6. Confirm the enquiry form reports that online submission is not configured. Do not submit real customer information.
7. Treat `/admin/login`, `/admin/dashboard`, `/admin/projects`, and `/admin/media` as unprotected preview UI only. Do not store or enter confidential data.
8. Cloudflare Pages provides HTTPS for its assigned `pages.dev` hostname. For a custom domain, add it in Pages, follow the DNS instructions, wait for the certificate to activate, then verify both HTTPS and the intended canonical hostname before sharing.

## Rollback and common failures

- **Bad Pages deployment:** use the Pages deployment history to roll back to the last known-good deployment. For a code fix, make a reviewed corrective commit/PR; do not force-push.
- **Nested route returns 404:** confirm `dist/projects.html` and `dist/projects/bharath-future-city.html` exist in the build output, and verify whether trailing-slash variants (`/projects/`) need explicit 301 rules on Cloudflare Pages. For dynamic admin routes (e.g., `/admin/projects/:id/edit`), confirm `dist/admin-app.html` and `public/_redirects` (`/admin/*  /admin-app  200`) are deployed.
- **Build cannot find scripts/dependencies:** verify the root directory, committed `package.json` and `package-lock.json`, run `npm ci` locally, then rerun the checks and build.
- **Unsupported Node/runtime errors:** confirm Pages uses Node 24 through `NODE_VERSION=24` and trigger a fresh build after changing the setting.
- **Contact link is wrong:** check the public build variables `VITE_BUSINESS_PHONE` and `VITE_WHATSAPP_NUMBER`; Vite values are baked in at build time, so update them and rebuild.
- **Enquiries, login, CRUD, or uploads do not work:** this is expected while Supabase and those backend features are not configured. Do not attempt to fix it by exposing a service-role key.
- **Git merge conflict:** stop before pushing, inspect the unmerged paths, resolve them manually, rerun checks, and commit the merge. Preserve `backup/local-main-before-pages` until the GitHub pull request is safely merged.

## Verification record

Checks run against the local project: lint passed; TypeScript typecheck passed; all 23 Vitest tests passed; production build passed and generated `dist/`; the four requested nested URLs returned HTTP 200 and retained their rendered page after a browser refresh. A source scan found no common service-role/private-key patterns, and no real `.env` file or tracked environment/build output was present. These checks do **not** constitute a live Cloudflare deployment or a completed Supabase security audit.
