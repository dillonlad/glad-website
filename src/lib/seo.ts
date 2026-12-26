// Page titles, descriptions, social tags and structured data for every route.
// Used twice: by the prerender step (scripts/prerender.mjs), which writes the tags into each
// page's HTML, and by <HeadManager> in the browser, which swaps them on client-side navigation.

import { postBySlug, posts, blogPath } from '../data/blog'
import { serviceBySlug, servicePath, services } from '../data/services'
import { branches, hoursExceptions, links, regulatory, type Branch } from '../data/site'

export const SITE_URL = 'https://gladpharmacy.co.uk'
export const SITE_NAME = 'Glad Pharmacy'
const SHARE_IMAGE = { url: `${SITE_URL}/og-image.png`, width: 1200, height: 630, alt: 'Glad Pharmacy, Lowdham and Calverton' }

const HOME_TITLE = 'Glad Pharmacy · Lowdham & Calverton'
const HOME_DESCRIPTION =
  'Glad Pharmacy in Lowdham and Calverton, Nottingham: free NHS Pharmacy First, repeat prescription collection and delivery, vaccinations and a health shop.'

type JsonLd = Record<string, unknown>

export interface PageMeta {
  title: string
  description: string
  /** Root-relative path, without a trailing slash (except "/"). */
  path: string
  type: 'website' | 'article'
  /** false for the not-found page. */
  index: boolean
  published?: string
  jsonLd: JsonLd[]
}

/** Trims to whole words, at most `max` characters, for meta descriptions. */
function clip(text: string, max = 158) {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '')}…`
}

const ORG_ID = `${SITE_URL}/#organization`
const branchId = (b: Branch) => `${SITE_URL}/#${b.id}`

const organization: JsonLd = {
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE_NAME,
  legalName: regulatory.company,
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.svg`,
  sameAs: [links.facebook],
  subOrganization: branches.map((b) => ({ '@id': branchId(b) })),
}

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const hhmm = (mins: number) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`

function pharmacy(b: Branch): JsonLd {
  return {
    '@type': 'Pharmacy',
    '@id': branchId(b),
    name: b.name,
    url: SITE_URL,
    image: SHARE_IMAGE.url,
    telephone: b.phoneHref.replace(/^tel:/, ''),
    address: {
      '@type': 'PostalAddress',
      streetAddress: b.street,
      addressLocality: b.town.split(',')[0].trim(),
      addressRegion: 'Nottinghamshire',
      postalCode: b.postcode,
      addressCountry: 'GB',
    },
    openingHoursSpecification: b.hours.flatMap((h, day) =>
      h ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: DAYS[day], opens: hhmm(h[0]), closes: hhmm(h[1]) }] : [],
    ),
    // Google's way of saying "closed all day" is opening and closing at midnight.
    specialOpeningHoursSpecification: hoursExceptions.flatMap((e) => {
      const h = e.hours[b.id]
      if (h === undefined) return []
      return [
        {
          '@type': 'OpeningHoursSpecification',
          validFrom: e.date,
          validThrough: e.date,
          opens: h ? hhmm(h[0]) : '00:00',
          closes: h ? hhmm(h[1]) : '00:00',
        },
      ]
    }),
    parentOrganization: { '@id': ORG_ID },
    identifier: { '@type': 'PropertyValue', propertyID: 'GPhC registration', value: b.gphc },
  }
}

function breadcrumbs(trail: { name: string; path: string }[]): JsonLd {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: `${SITE_URL}${c.path}` })),
  }
}

const withContext = (items: JsonLd[]) => items.map((i) => ({ '@context': 'https://schema.org', ...i }))

/** Metadata for any path the app can render. Unknown paths get the not-found page's metadata. */
export function pageMeta(pathname: string): PageMeta {
  const path = pathname.replace(/\/+$/, '') || '/'
  const page = (m: Omit<PageMeta, 'path' | 'type' | 'index' | 'jsonLd'> & Partial<PageMeta>): PageMeta => ({
    path,
    type: 'website',
    index: true,
    ...m,
    jsonLd: withContext(m.jsonLd ?? []),
  })

  if (path === '/')
    return page({
      title: HOME_TITLE,
      description: HOME_DESCRIPTION,
      jsonLd: [
        { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: SITE_NAME, publisher: { '@id': ORG_ID } },
        organization,
        ...branches.map(pharmacy),
      ],
    })

  if (path === '/services')
    return page({
      title: `NHS and private services · ${SITE_NAME}`,
      description: clip(
        `Free NHS Pharmacy First, blood pressure checks, flu and COVID-19 vaccinations, repeat prescription delivery and more at ${SITE_NAME} in Lowdham and Calverton.`,
      ),
      jsonLd: [breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Services', path: '/services' }])],
    })

  const svc = /^\/services\/([^/]+)$/.exec(path)
  const service = svc ? serviceBySlug(svc[1]) : undefined
  if (service)
    return page({
      title: `${service.name} · ${SITE_NAME}`,
      description: clip(service.lede),
      jsonLd: [
        breadcrumbs([
          { name: 'Home', path: '/' },
          { name: 'Services', path: '/services' },
          { name: service.name, path: servicePath(service.slug) },
        ]),
      ],
    })

  if (path === '/blog')
    return page({
      title: `Health advice · ${SITE_NAME}`,
      description:
        'Plain-English health advice from the pharmacists at Glad Pharmacy in Lowdham and Calverton, and when to come and see us.',
      jsonLd: [breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Health advice', path: '/blog' }])],
    })

  const blog = /^\/blog\/([^/]+)$/.exec(path)
  const post = blog ? postBySlug(blog[1]) : undefined
  if (post)
    return page({
      title: `${post.title} · ${SITE_NAME}`,
      description: clip(post.description),
      type: 'article',
      published: post.date,
      jsonLd: [
        {
          '@type': 'Article',
          headline: post.title,
          description: post.description,
          datePublished: post.date,
          dateModified: post.date,
          articleSection: post.tag,
          inLanguage: 'en-GB',
          image: SHARE_IMAGE.url,
          author: { '@type': 'Organization', name: post.author, url: SITE_URL },
          publisher: { '@id': ORG_ID },
          mainEntityOfPage: `${SITE_URL}${blogPath(post.slug)}`,
        },
        breadcrumbs([
          { name: 'Home', path: '/' },
          { name: 'Health advice', path: '/blog' },
          { name: post.title, path: blogPath(post.slug) },
        ]),
      ],
    })

  if (path === '/collect')
    return page({
      title: `Collect a prescription · ${SITE_NAME}`,
      description: clip(
        `Coming to collect a prescription from ${SITE_NAME} in Lowdham or Calverton? Tell the pharmacy when you’ll arrive, for yourself or someone else.`,
      ),
      jsonLd: [breadcrumbs([{ name: 'Home', path: '/' }, { name: 'Collect a prescription', path: '/collect' }])],
    })

  // Only for people scanning the QR code in the shop, so kept out of search results and the sitemap.
  const checkIn = branches.find((b) => path === `/check-in/${b.id}`)
  if (checkIn)
    return page({
      title: `Check in at ${checkIn.shortName} · ${SITE_NAME}`,
      description: `Here to collect a prescription at ${checkIn.name}? Tell the team you’ve arrived.`,
      index: false,
    })

  // The shop is kept out of search results and the sitemap until checkout is live.
  if (path === '/shop')
    return page({
      title: `Shop · ${SITE_NAME}`,
      description: clip(`Vitamins, medicines, skin care, baby care and more from ${SITE_NAME} in Lowdham and Calverton.`),
      index: false,
    })
  const account: Record<string, string> = { '/sign-in': 'Sign in', '/create-account': 'Create an account', '/forgot-password': 'Reset your password', '/your-name': 'Your name' }
  if (account[path]) return page({ title: `${account[path]} · ${SITE_NAME}`, description: HOME_DESCRIPTION, index: false })
  if (path === '/checkout') return page({ title: `Checkout · ${SITE_NAME}`, description: HOME_DESCRIPTION, index: false })
  if (path === '/basket') return page({ title: `Your basket · ${SITE_NAME}`, description: HOME_DESCRIPTION, index: false })
  if (/^\/shop\/product\/[^/]+$/.test(path))
    return page({ title: `Product · ${SITE_NAME}`, description: HOME_DESCRIPTION, index: false })

  return page({ title: `Page not found · ${SITE_NAME}`, description: HOME_DESCRIPTION, index: false })
}

/** Every path to prerender, with its sitemap date where there is one. `sitemap: false` keeps a page out of sitemap.xml;
 * `file` overrides the output file (the product shell serves every /shop/product/<slug>). */
export function prerenderRoutes(): { path: string; lastmod?: string; sitemap?: false; file?: string }[] {
  const newest = posts[0]?.date
  return [
    { path: '/' },
    { path: '/services' },
    ...services.map((s) => ({ path: servicePath(s.slug) })),
    { path: '/collect' },
    ...branches.map((b) => ({ path: `/check-in/${b.id}`, sitemap: false as const })),
    { path: '/blog', lastmod: newest },
    ...posts.map((p) => ({ path: blogPath(p.slug), lastmod: p.date })),
    { path: '/basket', sitemap: false },
    { path: '/checkout', sitemap: false },
    { path: '/shop', sitemap: false },
    { path: '/sign-in', sitemap: false },
    { path: '/create-account', sitemap: false },
    { path: '/forgot-password', sitemap: false },
    { path: '/your-name', sitemap: false },
    // Products load in the browser, so one loading-state page serves them all.
    { path: '/shop/product/_', sitemap: false, file: 'shop/product.html' },
  ]
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** The <head> tags for a page (all but <title>), each marked data-seo so the browser can replace them. */
export function headTags(m: PageMeta): string {
  const url = `${SITE_URL}${m.path === '/' ? '/' : m.path}`
  const meta = (attr: 'name' | 'property', key: string, content: string) =>
    `<meta ${attr}="${key}" content="${esc(content)}" data-seo>`
  const tags = [
    meta('name', 'description', m.description),
    m.index ? '' : meta('name', 'robots', 'noindex'),
    m.index ? `<link rel="canonical" href="${esc(url)}" data-seo>` : '',
    meta('property', 'og:site_name', SITE_NAME),
    meta('property', 'og:locale', 'en_GB'),
    meta('property', 'og:type', m.type),
    meta('property', 'og:title', m.title),
    meta('property', 'og:description', m.description),
    meta('property', 'og:url', url),
    meta('property', 'og:image', SHARE_IMAGE.url),
    meta('property', 'og:image:width', String(SHARE_IMAGE.width)),
    meta('property', 'og:image:height', String(SHARE_IMAGE.height)),
    meta('property', 'og:image:alt', SHARE_IMAGE.alt),
    m.published ? meta('property', 'article:published_time', m.published) : '',
    meta('name', 'twitter:card', 'summary_large_image'),
    ...m.jsonLd.map(
      (j) => `<script type="application/ld+json" data-seo>${JSON.stringify(j).replace(/</g, '\\u003c')}</script>`,
    ),
  ]
  return tags.filter(Boolean).join('\n    ')
}
