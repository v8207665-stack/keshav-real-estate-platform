import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { App } from '../src/app/App.tsx'
import {
  buildRobotsTxt,
  buildSitemapEntries,
  buildSitemapXml,
  canonicalUrl,
  getPrerenderAdminPaths,
  getPrerenderPublicPaths,
  getRouteSeo,
  HAS_PUBLISHED_PROPERTIES,
  SITE_ORIGIN,
} from '../src/config/seo'
import { demoProjects } from '../src/data/demoProjects'
import { publishedProjects } from '../src/data/publishedProjects'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDir = path.resolve(__dirname, '..', 'dist')

function renderAt(routePath: string) {
  window.history.pushState({}, '', routePath)
  return render(<App />)
}

describe('SEO configuration and metadata', () => {
  const publicPaths = getPrerenderPublicPaths()

  it('uses https://keshavprojects-realestate.pages.dev as canonical origin with normalized slashes', () => {
    expect(SITE_ORIGIN).toBe('https://keshavprojects-realestate.pages.dev')
    expect(canonicalUrl('/')).toBe('https://keshavprojects-realestate.pages.dev/')
    expect(canonicalUrl('/projects/')).toBe('https://keshavprojects-realestate.pages.dev/projects')
    expect(canonicalUrl('/projects/bharath-future-city?ref=test')).toBe(
      'https://keshavprojects-realestate.pages.dev/projects/bharath-future-city',
    )
  })

  it('assigns unique titles, unique descriptions, and valid canonicals to every public route', () => {
    const titles = new Set<string>()
    const descriptions = new Set<string>()

    for (const routePath of publicPaths) {
      const seo = getRouteSeo(routePath)
      expect(seo.title.length, `title for ${routePath}`).toBeGreaterThan(15)
      expect(seo.description.length, `description for ${routePath}`).toBeGreaterThan(50)
      expect(seo.canonical).toBe(canonicalUrl(routePath))
      expect(seo.ogImage).toMatch(/^https?:\/\//)
      expect(seo.ogImageAlt?.length ?? 0).toBeGreaterThan(5)
      expect(titles.has(seo.title), `duplicate title: ${seo.title}`).toBe(false)
      expect(descriptions.has(seo.description), `duplicate description: ${seo.description}`).toBe(false)
      titles.add(seo.title)
      descriptions.add(seo.description)
    }
  })

  it('keeps primary public meta descriptions concise for search snippets (<= 160 chars)', () => {
    for (const routePath of ['/', '/projects', '/projects/bharath-future-city']) {
      expect(getRouteSeo(routePath).description.length, `description length for ${routePath}`).toBeLessThanOrEqual(160)
    }
  })

  it('marks admin routes, unknown projects, and 404 pages as noindex, nofollow and omits admin images', () => {
    for (const routePath of ['/admin/login', '/admin/dashboard', '/admin/projects']) {
      const seo = getRouteSeo(routePath)
      expect(seo.robots, `robots for ${routePath}`).toBe('noindex, nofollow')
      expect(seo.ogImage, `ogImage omitted for ${routePath}`).toBeUndefined()
      expect(seo.ogImageAlt, `ogImageAlt omitted for ${routePath}`).toBeUndefined()
    }
    for (const routePath of ['/projects/unknown-slug', '/no-such-page']) {
      expect(getRouteSeo(routePath).robots, `robots for ${routePath}`).toBe('noindex, nofollow')
    }
    if (!HAS_PUBLISHED_PROPERTIES) {
      expect(getRouteSeo('/properties').robots).toBe('noindex, follow')
    }
  })

  it('builds a clean sitemap excluding admin, demo projects, and ineligible routes', () => {
    const entries = buildSitemapEntries()
    const locs = entries.map(entry => entry.loc)
    const xml = buildSitemapXml()

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
    expect(xml).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')
    expect(locs).toContain('https://keshavprojects-realestate.pages.dev/')
    expect(locs).toContain('https://keshavprojects-realestate.pages.dev/projects')
    expect(locs).toContain('https://keshavprojects-realestate.pages.dev/projects/bharath-future-city')
    expect(locs).toContain('https://keshavprojects-realestate.pages.dev/about')
    expect(locs).toContain('https://keshavprojects-realestate.pages.dev/gallery')
    expect(locs).toContain('https://keshavprojects-realestate.pages.dev/contact')

    if (!HAS_PUBLISHED_PROPERTIES) {
      expect(locs).not.toContain('https://keshavprojects-realestate.pages.dev/properties')
    }

    for (const loc of locs) {
      expect(loc.startsWith('https://keshavprojects-realestate.pages.dev/')).toBe(true)
      expect(loc).not.toContain('/admin')
      expect(loc).not.toContain('demo-')
    }

    for (const demo of demoProjects) {
      expect(xml).not.toContain(demo.slug)
    }
  })

  it('produces a valid robots.txt referencing the sitemap without blocking noindex headers', () => {
    const robots = buildRobotsTxt()
    expect(robots).toContain('User-agent: *')
    expect(robots).toContain('Allow: /')
    expect(robots).not.toContain('Disallow: /admin/')
    expect(robots).toContain('Sitemap: https://keshavprojects-realestate.pages.dev/sitemap.xml')
  })

  it('emits truthful JSON-LD referencing the 512x512 PNG logo with no fake data', () => {
    const forbiddenKeys = ['aggregateRating', 'review', 'priceRange', 'openingHours', 'openingHoursSpecification', 'geo', 'offers', 'streetAddress']

    const homeSchemas = getRouteSeo('/').jsonLd
    const orgSchema = homeSchemas.find(schema => schema['@type'] === 'Organization') as { logo?: { '@type': string; url: string; width: number; height: number } } | undefined
    expect(orgSchema?.logo).toEqual({
      '@type': 'ImageObject',
      url: 'https://keshavprojects-realestate.pages.dev/logo.png',
      width: 512,
      height: 512,
    })

    for (const routePath of publicPaths) {
      const seo = getRouteSeo(routePath)
      for (const schema of seo.jsonLd) {
        const serialized = JSON.stringify(schema)
        expect(() => JSON.parse(serialized)).not.toThrow()
        for (const key of forbiddenKeys) {
          expect(serialized, `unexpected "${key}" in ${routePath} schema`).not.toContain(`"${key}"`)
        }
        expect(serialized).not.toMatch(/DTCP Approved|TS RERA Registered/i)
      }
    }
  })
})

describe('Rendered SEO head, route transitions, images, gallery and internal links', () => {
  it('syncs canonical, Open Graph, Twitter, robots and JSON-LD tags on the project page', () => {
    renderAt('/projects/bharath-future-city')

    expect(document.title).toBe('Bharath Future City | Keshav Projects')
    expect(document.querySelector('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://keshavprojects-realestate.pages.dev/projects/bharath-future-city',
    )
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'index, follow')
    expect(document.querySelector('meta[property="og:url"]')).toHaveAttribute(
      'content',
      'https://keshavprojects-realestate.pages.dev/projects/bharath-future-city',
    )
    expect(document.querySelector('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')

    const scripts = Array.from(document.querySelectorAll('script[type="application/ld+json"]'))
    expect(scripts.length).toBeGreaterThanOrEqual(2)
    const types = scripts.map(node => JSON.parse(node.textContent ?? '{}')['@type'])
    expect(types).toContain('BreadcrumbList')
    expect(types).toContain('RealEstateListing')
    expect(types).toContain('FAQPage')

    expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /request site visit/i })).toHaveAttribute(
      'href',
      '/contact?project=bharath-future-city',
    )
  })

  it('cleans up stale JSON-LD and OG/Twitter image tags across route transitions', async () => {
    const user = userEvent.setup()
    const { unmount } = renderAt('/projects/bharath-future-city')

    const projectTypes = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
      node => JSON.parse(node.textContent ?? '{}')['@type'],
    )
    expect(projectTypes).toContain('RealEstateListing')
    expect(projectTypes).toContain('FAQPage')

    await user.click(screen.getByRole('link', { name: /keshav projects home/i }))
    const homeTypes = Array.from(document.querySelectorAll('script[type="application/ld+json"]')).map(
      node => JSON.parse(node.textContent ?? '{}')['@type'],
    )
    expect(homeTypes).toContain('Organization')
    expect(homeTypes).toContain('WebSite')
    expect(homeTypes).not.toContain('RealEstateListing')
    expect(homeTypes).not.toContain('FAQPage')

    unmount()
    renderAt('/admin/dashboard')
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
    expect(document.querySelector('meta[property="og:image"]')).toBeNull()
    expect(document.querySelector('meta[name="twitter:image"]')).toBeNull()
    expect(document.querySelector('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary')
    expect(document.querySelectorAll('script[type="application/ld+json"]')).toHaveLength(0)
  })

  it('opens and closes the gallery lightbox with Escape', async () => {
    const user = userEvent.setup()
    renderAt('/gallery')

    const photoButtons = document.querySelectorAll('button.premium-gallery-item')
    expect(photoButtons.length).toBeGreaterThan(0)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await user.click(photoButtons[0])
    expect(screen.getByRole('dialog', { name: /project photo preview/i })).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('sets meaningful alt text and explicit width/height on public project images', () => {
    renderAt('/projects/bharath-future-city')
    const images = Array.from(document.querySelectorAll('main img'))
    expect(images.length).toBeGreaterThanOrEqual(publishedProjects[0].images.length)
    for (const img of images) {
      expect(img.getAttribute('alt')?.trim().length ?? 0).toBeGreaterThan(8)
      expect(Number(img.getAttribute('width'))).toBeGreaterThan(0)
      expect(Number(img.getAttribute('height'))).toBeGreaterThan(0)
    }
  })

  it('links directly to Bharath Future City from the homepage and footer', () => {
    renderAt('/')
    const projectLinks = Array.from(document.querySelectorAll('a[href="/projects/bharath-future-city"]'))
    expect(projectLinks.length).toBeGreaterThanOrEqual(3)
  })

  it('preselects the project in the contact enquiry form after hydration from the query string', async () => {
    renderAt('/contact?project=bharath-future-city')
    const projectSelect = await screen.findByLabelText(/project \(optional\)/i)
    expect((projectSelect as HTMLSelectElement).value).toBe('bharath-future-city')
  })

  it('sets noindex, nofollow on unknown project routes', () => {
    renderAt('/projects/does-not-exist')
    expect(document.querySelector('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow')
  })
})

const hasDist = fs.existsSync(path.join(distDir, 'sitemap.xml'))

describe.skipIf(!hasDist)('Production dist prerender output', () => {
  it('contains prerendered HTML content, canonicals, concise descriptions and valid JSON-LD for core public routes', () => {
    const fileMap: Record<string, string> = {
      '/': 'index.html',
      '/projects': 'projects.html',
      '/projects/bharath-future-city': 'projects/bharath-future-city.html',
      '/about': 'about.html',
      '/gallery': 'gallery.html',
      '/contact': 'contact.html',
      '/privacy-policy': 'privacy-policy.html',
      '/terms': 'terms.html',
    }

    for (const [routePath, relFile] of Object.entries(fileMap)) {
      const html = fs.readFileSync(path.join(distDir, relFile), 'utf8')
      const seo = getRouteSeo(routePath)
      expect(html, `${relFile} SSR outlet`).not.toContain('<!-- SSR_OUTLET -->')
      expect(html, `${relFile} head marker`).not.toContain('<!-- SEO_HEAD_INJECTION -->')
      expect(html, `${relFile} h1`).toMatch(/<h1[\s>]/i)
      expect(html, `${relFile} canonical`).toContain(`href="${seo.canonical}"`)
      const escapedTitle = seo.title.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      expect(html, `${relFile} title`).toContain(`<title>${escapedTitle}</title>`)
      expect(html, `${relFile} json-ld`).toContain('application/ld+json')
      const jsonLdMatches = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)]
      expect(jsonLdMatches.length, `${relFile} json-ld scripts`).toBeGreaterThanOrEqual(1)
      for (const match of jsonLdMatches) {
        expect(() => JSON.parse(match[1]), `${relFile} valid json-ld`).not.toThrow()
      }
    }
  })

  it('outputs noindex admin shells without og:image, twitter:image or JSON-LD', () => {
    const adminFallback = fs.readFileSync(path.join(distDir, 'admin-app.html'), 'utf8')
    expect(adminFallback).toContain('content="noindex, nofollow"')
    expect(adminFallback).not.toContain('property="og:image"')
    expect(adminFallback).not.toContain('name="twitter:image"')
    expect(adminFallback).not.toContain('rel="canonical"')
    expect(adminFallback).not.toContain('application/ld+json')

    for (const adminPath of getPrerenderAdminPaths()) {
      const relFile = `${adminPath.replace(/^\/+/, '')}.html`
      const html = fs.readFileSync(path.join(distDir, relFile), 'utf8')
      expect(html, `${relFile} noindex`).toContain('content="noindex, nofollow"')
      expect(html, `${relFile} no og:image`).not.toContain('property="og:image"')
      expect(html, `${relFile} no twitter:image`).not.toContain('name="twitter:image"')
      expect(html, `${relFile} no json-ld`).not.toContain('application/ld+json')
    }
  })

  it('includes 404.html, 512x512 logo.png, sitemap.xml, robots.txt and loop-safe Cloudflare config', () => {
    const notFoundHtml = fs.readFileSync(path.join(distDir, '404.html'), 'utf8')
    expect(notFoundHtml).toContain('content="noindex, nofollow"')

    const logoBuffer = fs.readFileSync(path.join(distDir, 'logo.png'))
    expect(logoBuffer.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a')
    expect(logoBuffer.readUInt32BE(16)).toBe(512)
    expect(logoBuffer.readUInt32BE(20)).toBe(512)

    const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8')
    expect(sitemapXml).toContain('https://keshavprojects-realestate.pages.dev/projects/bharath-future-city')
    expect(sitemapXml).not.toContain('/admin')

    const robotsTxt = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8')
    expect(robotsTxt).toContain('Sitemap: https://keshavprojects-realestate.pages.dev/sitemap.xml')
    expect(robotsTxt).not.toContain('Disallow: /admin/')

    const headers = fs.readFileSync(path.join(distDir, '_headers'), 'utf8').replace(/\r\n/g, '\n')
    expect(headers).toContain('/admin/*')
    expect(headers).toContain('/admin-app\n')
    expect(headers).toContain('/admin-app.html')
    expect(headers).toContain('X-Robots-Tag: noindex, nofollow')
    expect(headers).toContain('Cache-Control: no-store')

    const redirects = fs.readFileSync(path.join(distDir, '_redirects'), 'utf8')
    expect(redirects).toContain('/admin/*  /admin-app  200')
    expect(redirects).not.toContain('/admin/*  /admin-app.html')
    expect(redirects).not.toContain('/admin/*  /admin/index.html')
  })
})
