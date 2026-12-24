// Builds amplify-rules.json, the Amplify Hosting rewrites and redirects (they live in the app's
// settings, not in amplify.yml). Edit this file, then:
//   npm run amplify-rules
//   aws amplify update-app --app-id d2myt8n3tjaqb6 --region eu-west-2 --custom-rules file://amplify-rules.json
// Rules run top to bottom and the first match wins. Facts tested on this app (December 2026):
//   - a plain source like /about-us does not match /about-us/, so the 301s use regexes with /?$;
//   - regex sources work, but $1 captures are not substituted in targets;
//   - <*> placeholders are substituted;
//   - a 200 rewrite to a file that doesn't exist answers with a 301 to "<target>/", so the
//     trailing-slash rule below must come before the <*>.html rewrites (or it loops);
//   - a rewrite's target is not run through the rules again;
//   - "404" status rules had no effect, so unknown pages get 404.html with a 200 and a noindex tag.
// --stage-a leaves out the prerendered-page rules (for a deploy without the prerendered files).
import { writeFileSync } from 'node:fs'

const out = process.argv[2]
const stageA = process.argv.includes('--stage-a')

/** One 301 per target: a regex matching any of the old paths, with or without a trailing slash. */
const group = (paths, target) => ({
  source: `</^\\/(${paths.map((p) => p.replace(/^\//, '').replace(/[.]/g, '\\.').replace(/\//g, '\\/')).join('|')})\\/?$/>`,
  target,
  status: '301',
})
/** Everything under a prefix. */
const prefix = (prefixes, target) => ({
  source: `</^\\/(${prefixes.map((p) => p.replace(/^\//, '').replace(/\//g, '\\/')).join('|')})(\\/.*)?$/>`,
  target,
  status: '301',
})

const redirects = [
  // www -> bare domain (Amplify keeps the path)
  { source: 'https://www.gladpharmacy.co.uk', target: 'https://gladpharmacy.co.uk', status: '301' },
  // Old WordPress service pages -> new service pages
  group(['services/free-repeat-prescription-collection-delivery-service', 'order-you-repeat-prescription'], '/services/repeat-prescriptions'),
  group(['services/nhs-flu-vaccination-service'], '/services/flu-vaccination'),
  group(['services/nhs-minor-ailment-service'], '/services/minor-ailments'),
  group(['services/nhs-new-medicines-service'], '/services/new-medicine-service'),
  group(['nhs-covid-vaccination'], '/services/covid-19-vaccination'),
  group(['blood-pressure-check-2'], '/services/blood-pressure-check'),
  group(['travel-health'], '/services/travel-health'),
  {
    // /pharmacy-first, /services/pharmacy-first/ and the old per-condition pages
    source: '</^\\/(pharmacy-first\\/?|services\\/pharmacy-first\\/.*)$/>',
    target: '/services/pharmacy-first',
    status: '301',
  },
  // Old pages that had the same slug, indexed with a trailing slash
  {
    source: '</^\\/services\\/diabetes-screening\\/$/>',
    target: '/services/diabetes-screening',
    status: '301',
  },
  { source: '</^\\/services\\/$/>', target: '/services', status: '301' },
  group(['book-your-appointment', 'booking', 'wp-booking-calendar', 'wpbc-booking-received'], '/services'),
  // Contact and about
  group(['contact-us', 'ask-the-pharmacist'], '/#contact'),
  group(
    [
      'about-us', 'privacy-policy', 'faq-page', 'landing', 'limited-time-offer', 'pharmacy-home', 'medical-store-home',
      'drugstore-home', 'sample-page-2', 'review-page', 'elementor-9690', 'wishlist', 'user-dashboard', 'order-tracking',
      'single-category', 'product-list-slider', 'product-list-info-right',
    ],
    '/',
  ),
  // Old WordPress shop -> the new shop. /shop and /shop/product/<slug> are the new pages, so only
  // /shop/ (slash) and old paths under /shop other than product/<slug> redirect.
  prefix(['product', 'product-category', 'product-tag', 'store'], '/shop'),
  { source: '</^\\/shop-[a-z0-9-]+\\/?$/>', target: '/shop', status: '301' },
  { source: '</^\\/shop\\/(?!product\\/[^/]+$).*$/>', target: '/shop', status: '301' },
  // /checkout is the new checkout page; old WordPress pages under it (order-received/...) and the
  // old cart go to the basket.
  prefix(['cart'], '/basket'),
  { source: '</^\\/checkout\\/.+$/>', target: '/basket', status: '301' },
  prefix(['my-account'], '/'),
  // Old blog archives and posts
  prefix(['2021', '2022', '2023', '2024', '2025', 'category', 'tag', 'author', 'feed'], '/blog'),
  { source: '</^\\/blog-[a-z-]+\\/?$/>', target: '/blog', status: '301' },
  // Old sitemaps
  { source: '</^\\/(sitemap_index\\.xml|sitemap\\.rss|page-sitemap\\.xml|post-sitemap\\.xml|product-sitemap\\.xml)$/>', target: '/sitemap.xml', status: '301' },
].filter(Boolean)

// Prerendered pages: build writes dist/services.html, dist/services/<slug>.html, dist/blog.html, dist/blog/<slug>.html.
const prerendered = [
  { source: '</^\\/blog\\/?$/>', target: '/blog.html', status: '200' },
  // A trailing-slash or unknown URL under these folders gets the not-found page,
  // never a rewrite to a missing .html (Amplify would answer that with a 301 to a slash URL).
  { source: '</^\\/(services|blog)\\/.+\\/$/>', target: '/404.html', status: '200' },
  { source: '/services/<*>', target: '/services/<*>.html', status: '200' },
  { source: '/blog/<*>', target: '/blog/<*>.html', status: '200' },
]
// /services (no slash), after the redirects, which send /services/ here.
const servicesIndex = { source: '/services', target: '/services.html', status: '200' }
const home = { source: '/', target: '/index.html', status: '200' }
const basket = { source: '</^\\/basket\\/?$/>', target: '/basket.html', status: '200' }
const checkout = { source: '</^\\/checkout\\/?$/>', target: '/checkout.html', status: '200' }
const collect = { source: '</^\\/collect\\/?$/>', target: '/collect.html', status: '200' }
// Where the QR codes in the shops lead.
const checkIn = ['lowdham', 'calverton'].map((shop) => ({
  source: `</^\\/check-in\\/${shop}\\/?$/>`,
  target: `/check-in/${shop}.html`,
  status: '200',
}))

const spa = {
  source: '</^[^.]+$|\\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp|xml)$)([^.]+$)/>',
  target: stageA ? '/index.html' : '/404.html',
  status: '200',
}

// Shop pages load their products in the browser; one prerendered shell serves every product.
const shop = [
  { source: '/shop', target: '/shop.html', status: '200' },
  { source: '</^\\/shop\\/product\\/[^/]+$/>', target: '/shop/product.html', status: '200' },
]

// Account pages (prerendered shells; the forms run in the browser).
const account = ['sign-in', 'create-account', 'forgot-password', 'your-name'].map((name) => ({
  source: `</^\\/${name}\\/?$/>`,
  target: `/${name}.html`,
  status: '200',
}))

const rules = [...redirects, ...(stageA ? [] : [home, servicesIndex, basket, checkout, collect, ...checkIn, ...account, ...shop, ...prerendered]), spa]
writeFileSync(out, JSON.stringify(rules, null, 2) + '\n')
console.log(`${rules.length} rules -> ${out}`)
