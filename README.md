# Keshav Projects – Real Estate Portfolio & Marketing Studio

React 19, TypeScript, Vite, Tailwind CSS, Supabase and Cloudflare Pages application for a Hyderabad real estate business.

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Demo projects are clearly labelled and must not be presented as real property listings. Supabase is not required to explore the demo UI.

## Environment

For a frontend-only preview, no environment variables are required. The app reads these optional values:

- `VITE_BUSINESS_PHONE` and `VITE_WHATSAPP_NUMBER` for public contact details.
- `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` only when connecting Supabase.

Never place a Supabase service-role key in frontend environment variables or source control.

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/migrations/202612200001_initial_schema.sql` in the SQL editor.
3. Optionally run `supabase/seed.sql` to add clearly marked demo projects.
4. Create the initial owner in Supabase Auth.
5. Insert the corresponding profile with `role = 'OWNER'`.
6. Create project-media and private-documents buckets from the migration.

The migration enables RLS for public, owner and admin data. Public project reads require published, non-demo records. Enquiries can only be inserted with consent and cannot be read by anonymous users.

## Storage

- The migration creates `project-media` and `private-documents` bucket records, but does not add `storage.objects` policies. Uploads and private document access are not implemented; configure and review Storage RLS policies before enabling them.
- The current admin screens are preview UI only and do not authenticate users or manage live records.

## Testing

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

The Vitest suite validates public rendering and demo-state messaging. Add Playwright credentials and run `npm run e2e` after installing Playwright.

## Cloudflare Pages

Build command:

```bash
npm run build
```

Output directory:

```text
dist
```

Cloudflare Pages serves `index.html` for unknown paths when no top-level `404.html` is present, which supports the current React Router SPA routes. No `_redirects` rule is needed for this app.

For a frontend preview, Supabase is optional and should remain unconfigured. If Supabase is connected later, add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Pages build environment variables, and add the deployed domain to Supabase authentication redirect URLs. Never add a service-role key to frontend variables.

## Deployment notes

Do not replace or switch the existing live website until the new application is tested and cutover is explicitly approved. Supabase and Cloudflare free-tier quotas, inactivity pauses and backup limitations should be reviewed before production launch.
