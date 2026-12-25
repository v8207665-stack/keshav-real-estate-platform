import { businessConfig } from './business'
import { publishedProjects } from '../data/publishedProjects'
import type { Project } from '../types'

export const SITE_ORIGIN = 'https://keshavprojects-realestate.pages.dev'
export const SITE_NAME = businessConfig.name
export const DEFAULT_LOCALE = 'en_IN'

/**
 * Flip to `true` only once real, owner-verified individual property listings
 * are published on `/properties`. While empty, `/properties` stays `noindex, follow`
 * and is excluded from `sitemap.xml` to avoid thin-content indexing.
 */
export const HAS_PUBLISHED_PROPERTIES = false

export const indexablePublishedProjects: Project[] = publishedProjects.filter(
  project => project.published && !project.demo,
)

export const DEFAULT_OG_IMAGE =
  indexablePublishedProjects[0]?.cover_image ??
  `${SITE_ORIGIN}/favicon.svg`

export const DEFAULT_OG_IMAGE_ALT = indexablePublishedProjects[0]
  ? `${indexablePublishedProjects[0].name} open plots in ${indexablePublishedProjects[0].location}`
  : `${SITE_NAME} — Hyderabad real estate`

export type BreadcrumbItem = {
  name: string
  path: string
}

export type RouteSeoMetadata = {
  pathname: string
  title: string
  description: string
  canonical?: string
  robots: 'index, follow' | 'noindex, follow' | 'noindex, nofollow'
  ogType: 'website' | 'article'
  ogImage?: string
  ogImageAlt?: string
  breadcrumbs?: BreadcrumbItem[]
  preloadImage?: string
  jsonLd: Record<string, unknown>[]
}

export function normalizePathname(pathname: string): string {
  const clean = pathname.split(/[?#]/)[0] || '/'
  if (clean === '/') return '/'
  const withLeadingSlash = clean.startsWith('/') ? clean : `/${clean}`
  return withLeadingSlash.replace(/\/+$/, '') || '/'
}

export function canonicalUrl(pathname: string): string {
  const normalized = normalizePathname(pathname)
  return normalized === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${normalized}`
}

export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_ORIGIN}/#organization`,
    name: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_ORIGIN}/logo.png`,
      width: 512,
      height: 512,
    },
    telephone: `+91-${businessConfig.phone.replace(/[^0-9]/g, '')}`,
    areaServed: {
      '@type': 'City',
      name: 'Hyderabad',
      containedInPlace: {
        '@type': 'State',
        name: 'Telangana',
        containedInPlace: {
          '@type': 'Country',
          name: 'India',
        },
      },
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: `+91-${businessConfig.phone.replace(/[^0-9]/g, '')}`,
      contactType: 'sales',
      areaServed: 'IN',
      availableLanguage: ['en'],
    },
  }
}

export function buildWebSiteJsonLd(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_ORIGIN}/#website`,
    name: SITE_NAME,
    url: `${SITE_ORIGIN}/`,
    inLanguage: 'en-IN',
    publisher: {
      '@id': `${SITE_ORIGIN}/#organization`,
    },
  }
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: canonicalUrl(item.path),
    })),
  }
}

export function buildProjectJsonLd(project: Project): Record<string, unknown> {
  const url = canonicalUrl(`/projects/${project.slug}`)
  return {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    '@id': `${url}#listing`,
    name: project.name,
    description: project.description,
    url,
    image: project.images.length ? project.images : [project.cover_image],
    contentLocation: {
      '@type': 'Place',
      name: project.location,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Hyderabad',
        addressRegion: 'Telangana',
        addressCountry: 'IN',
      },
    },
    provider: {
      '@id': `${SITE_ORIGIN}/#organization`,
    },
  }
}

export function buildFaqJsonLd(
  faqs: { question: string; answer: string }[],
): Record<string, unknown> | null {
  if (!faqs.length) return null
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(item => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  }
}

export function getProjectPageFaqs(project: Project): { question: string; answer: string }[] {
  const ownerFaqs = project.faqs.filter(item => item.question.trim() && item.answer.trim())
  const baselineFaqs = [
    {
      question: `Where is ${project.name} located?`,
      answer: `${project.name} is listed at ${project.location}. Contact Keshav Projects to confirm exact site directions before visiting.`,
    },
    {
      question: `How can I check current plot sizes, pricing and availability for ${project.name}?`,
      answer: `Current plot sizes, pricing and availability are not published on this website. Call ${businessConfig.phone} or message Keshav Projects on WhatsApp to request current details directly.`,
    },
    {
      question: `How do I verify approvals and legal documents for ${project.name}?`,
      answer: `Do not rely on website summaries alone. Ask the Keshav Projects team to share applicable project documents directly and verify them independently before making a purchase decision.`,
    },
    {
      question: `How can I arrange a site visit to ${project.name}?`,
      answer: `You can call ${businessConfig.phone}, send a WhatsApp enquiry with the project name, or use the contact page to request a preferred site-visit date.`,
    },
  ]
  return [...ownerFaqs, ...baselineFaqs]
}

export function getBreadcrumbsForPath(pathname: string): BreadcrumbItem[] | undefined {
  const normalized = normalizePathname(pathname)
  if (normalized === '/') return undefined
  if (normalized === '/projects') {
    return [
      { name: 'Home', path: '/' },
      { name: 'Projects', path: '/projects' },
    ]
  }
  if (normalized.startsWith('/projects/')) {
    const slug = normalized.slice('/projects/'.length)
    const project = indexablePublishedProjects.find(item => item.slug === slug)
    if (!project) {
      return [
        { name: 'Home', path: '/' },
        { name: 'Projects', path: '/projects' },
        { name: 'Unavailable', path: normalized },
      ]
    }
    return [
      { name: 'Home', path: '/' },
      { name: 'Projects', path: '/projects' },
      { name: project.name, path: `/projects/${project.slug}` },
    ]
  }
  const labels: Record<string, string> = {
    '/properties': 'Properties',
    '/about': 'About',
    '/gallery': 'Gallery',
    '/contact': 'Contact',
    '/privacy-policy': 'Privacy Policy',
    '/terms': 'Terms',
  }
  const label = labels[normalized]
  return label
    ? [
        { name: 'Home', path: '/' },
        { name: label, path: normalized },
      ]
    : undefined
}

export function getRouteSeo(pathname: string): RouteSeoMetadata {
  const normalized = normalizePathname(pathname)
  const heroImage = indexablePublishedProjects[0]?.cover_image ?? DEFAULT_OG_IMAGE

  if (normalized.startsWith('/admin')) {
    return {
      pathname: normalized,
      title: `Owner Workspace | ${SITE_NAME}`,
      description: 'Internal preview workspace for Keshav Projects. Authentication is not connected; not indexed for search engines.',
      canonical: canonicalUrl(normalized),
      robots: 'noindex, nofollow',
      ogType: 'website',
      jsonLd: [],
    }
  }

  if (normalized === '/') {
    return {
      pathname: normalized,
      title: 'Keshav Projects Hyderabad | Open Plots & Bharath Future City',
      description:
        'Keshav Projects Hyderabad: explore Bharath Future City open plots at Kadthal – Maisigandi. Call or WhatsApp for current details and site visits.',
      canonical: canonicalUrl('/'),
      robots: 'index, follow',
      ogType: 'website',
      ogImage: heroImage,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      preloadImage: heroImage,
      jsonLd: [buildOrganizationJsonLd(), buildWebSiteJsonLd()],
    }
  }

  if (normalized === '/projects') {
    const breadcrumbs = getBreadcrumbsForPath('/projects')!
    return {
      pathname: normalized,
      title: 'Open Plot Projects in Hyderabad | Keshav Projects',
      description:
        'Browse published Keshav Projects open-plot listings in Hyderabad, including Bharath Future City at Kadthal – Maisigandi. Contact us for details.',
      canonical: canonicalUrl('/projects'),
      robots: 'index, follow',
      ogType: 'website',
      ogImage: heroImage,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      breadcrumbs,
      jsonLd: [buildBreadcrumbJsonLd(breadcrumbs)],
    }
  }

  if (normalized.startsWith('/projects/')) {
    const slug = normalized.slice('/projects/'.length)
    const project = indexablePublishedProjects.find(item => item.slug === slug)
    if (!project) {
      return {
        pathname: normalized,
        title: `Project Unavailable | ${SITE_NAME}`,
        description: 'The requested project page could not be found or is not currently published.',
        canonical: canonicalUrl(normalized),
        robots: 'noindex, nofollow',
        ogType: 'website',
        ogImage: DEFAULT_OG_IMAGE,
        ogImageAlt: DEFAULT_OG_IMAGE_ALT,
        jsonLd: [],
      }
    }
    const breadcrumbs = getBreadcrumbsForPath(normalized)!
    const faqs = getProjectPageFaqs(project)
    const faqJsonLd = buildFaqJsonLd(faqs)
    const jsonLd: Record<string, unknown>[] = [
      buildBreadcrumbJsonLd(breadcrumbs),
      buildProjectJsonLd(project),
    ]
    if (faqJsonLd) jsonLd.push(faqJsonLd)

    return {
      pathname: normalized,
      title: `${project.name} | ${SITE_NAME}`,
      description: `${project.name} open plots by ${SITE_NAME} at ${project.location}. View site photos and contact us for details or visits.`,
      canonical: canonicalUrl(`/projects/${project.slug}`),
      robots: 'index, follow',
      ogType: 'article',
      ogImage: project.cover_image,
      ogImageAlt: `${project.name} open plots at ${project.location}`,
      breadcrumbs,
      preloadImage: project.cover_image,
      jsonLd,
    }
  }

  if (normalized === '/properties') {
    const breadcrumbs = getBreadcrumbsForPath('/properties')!
    return {
      pathname: normalized,
      title: 'Plots & Properties in Hyderabad | Keshav Projects',
      description:
        'Individual property listings in Hyderabad will be added here once verified by Keshav Projects. Explore our published Bharath Future City project or send an enquiry.',
      canonical: canonicalUrl('/properties'),
      robots: HAS_PUBLISHED_PROPERTIES ? 'index, follow' : 'noindex, follow',
      ogType: 'website',
      ogImage: heroImage,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      breadcrumbs,
      jsonLd: [buildBreadcrumbJsonLd(breadcrumbs)],
    }
  }

  if (normalized === '/about') {
    const breadcrumbs = getBreadcrumbsForPath('/about')!
    return {
      pathname: normalized,
      title: 'About Keshav Projects | Real Estate Guidance in Hyderabad',
      description:
        'Learn how Keshav Projects supports open-plot enquiries around Hyderabad, Kadthal and Maisigandi with transparent communication and direct verification.',
      canonical: canonicalUrl('/about'),
      robots: 'index, follow',
      ogType: 'website',
      ogImage: indexablePublishedProjects[0]?.images[4] ?? heroImage,
      ogImageAlt: 'Open-plot development landscape published by Keshav Projects',
      breadcrumbs,
      jsonLd: [buildOrganizationJsonLd(), buildBreadcrumbJsonLd(breadcrumbs)],
    }
  }

  if (normalized === '/gallery') {
    const breadcrumbs = getBreadcrumbsForPath('/gallery')!
    return {
      pathname: normalized,
      title: 'Bharath Future City Photo Gallery | Keshav Projects',
      description:
        'Browse published project photographs from the Keshav Projects gallery for Bharath Future City at Kadthal – Maisigandi, Hyderabad.',
      canonical: canonicalUrl('/gallery'),
      robots: 'index, follow',
      ogType: 'website',
      ogImage: heroImage,
      ogImageAlt: 'Bharath Future City project gallery cover photo',
      breadcrumbs,
      jsonLd: [buildBreadcrumbJsonLd(breadcrumbs)],
    }
  }

  if (normalized === '/contact') {
    const breadcrumbs = getBreadcrumbsForPath('/contact')!
    return {
      pathname: normalized,
      title: 'Contact Keshav Projects | Call or WhatsApp for Site Visits',
      description: `Contact Keshav Projects in Hyderabad on ${businessConfig.phone} or WhatsApp to ask about Bharath Future City at Kadthal – Maisigandi or request a site visit.`,
      canonical: canonicalUrl('/contact'),
      robots: 'index, follow',
      ogType: 'website',
      ogImage: indexablePublishedProjects[0]?.images[3] ?? heroImage,
      ogImageAlt: 'Contact Keshav Projects for Hyderabad open-plot enquiries',
      breadcrumbs,
      jsonLd: [buildOrganizationJsonLd(), buildBreadcrumbJsonLd(breadcrumbs)],
    }
  }

  if (normalized === '/privacy-policy') {
    const breadcrumbs = getBreadcrumbsForPath('/privacy-policy')!
    return {
      pathname: normalized,
      title: 'Privacy Policy | Keshav Projects',
      description:
        'Read how Keshav Projects handles customer contact details submitted for property and site-visit enquiries in Hyderabad.',
      canonical: canonicalUrl('/privacy-policy'),
      robots: 'index, follow',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      breadcrumbs,
      jsonLd: [buildBreadcrumbJsonLd(breadcrumbs)],
    }
  }

  if (normalized === '/terms') {
    const breadcrumbs = getBreadcrumbsForPath('/terms')!
    return {
      pathname: normalized,
      title: 'Terms & Disclaimers | Keshav Projects',
      description:
        'Important disclaimers for Keshav Projects website visitors. Verify plot details, pricing, approvals and legal documents directly before purchase.',
      canonical: canonicalUrl('/terms'),
      robots: 'index, follow',
      ogType: 'website',
      ogImage: DEFAULT_OG_IMAGE,
      ogImageAlt: DEFAULT_OG_IMAGE_ALT,
      breadcrumbs,
      jsonLd: [buildBreadcrumbJsonLd(breadcrumbs)],
    }
  }

  return {
    pathname: normalized,
    title: `404 — Page Not Found | ${SITE_NAME}`,
    description: 'The requested page could not be found on the Keshav Projects website.',
    canonical: canonicalUrl(normalized),
    robots: 'noindex, nofollow',
    ogType: 'website',
    ogImage: DEFAULT_OG_IMAGE,
    ogImageAlt: DEFAULT_OG_IMAGE_ALT,
    jsonLd: [],
  }
}

export type SitemapEntry = {
  loc: string
  changefreq: 'weekly' | 'monthly' | 'yearly'
  priority: string
}

export function buildSitemapEntries(): SitemapEntry[] {
  const staticPaths: { path: string; changefreq: SitemapEntry['changefreq']; priority: string }[] = [
    { path: '/', changefreq: 'weekly', priority: '1.0' },
    { path: '/projects', changefreq: 'weekly', priority: '0.9' },
    ...(HAS_PUBLISHED_PROPERTIES
      ? [{ path: '/properties', changefreq: 'weekly' as const, priority: '0.8' }]
      : []),
    { path: '/about', changefreq: 'monthly', priority: '0.7' },
    { path: '/gallery', changefreq: 'monthly', priority: '0.7' },
    { path: '/contact', changefreq: 'monthly', priority: '0.8' },
    { path: '/privacy-policy', changefreq: 'yearly', priority: '0.2' },
    { path: '/terms', changefreq: 'yearly', priority: '0.2' },
  ]

  const projectPaths = indexablePublishedProjects.map(project => ({
    path: `/projects/${project.slug}`,
    changefreq: 'weekly' as const,
    priority: '0.9',
  }))

  return [...staticPaths, ...projectPaths].map(entry => ({
    loc: canonicalUrl(entry.path),
    changefreq: entry.changefreq,
    priority: entry.priority,
  }))
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function buildSitemapXml(): string {
  const urls = buildSitemapEntries()
    .map(
      entry =>
        `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n    <changefreq>${entry.changefreq}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`,
    )
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export function buildRobotsTxt(): string {
  // Keep /admin/ crawlable so search engines can read noindex + X-Robots-Tag.
  // Note: noindex controls search indexing only and is NOT access control.
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`
}

export function getPrerenderPublicPaths(): string[] {
  return [
    '/',
    '/projects',
    '/properties',
    '/about',
    '/gallery',
    '/contact',
    '/privacy-policy',
    '/terms',
    ...indexablePublishedProjects.map(project => `/projects/${project.slug}`),
  ]
}

export function getPrerenderAdminPaths(): string[] {
  return [
    '/admin/login',
    '/admin/dashboard',
    '/admin/projects',
    '/admin/projects/new',
    '/admin/media',
    '/admin/marketing',
    '/admin/leads',
    '/admin/settings',
  ]
}
