// Writes a real HTML file for every route after `vite build`, so search engines and link
// previews (Facebook, WhatsApp, iMessage) see each page's content, title, description and
// structured data without running JavaScript. The browser app then takes over as normal.
//
// Output (served by the rules in amplify-rules.json):
//   /                 -> dist/index.html
//   /services         -> dist/services.html
//   /services/<slug>  -> dist/services/<slug>.html
//   /blog             -> dist/blog.html
//   /blog/<slug>      -> dist/blog/<slug>.html
//   /check-in/<shop>  -> dist/check-in/<shop>.html (not in the sitemap)
//   /basket           -> dist/basket.html (not in the sitemap)
//   /checkout         -> dist/checkout.html, a loading shell (not in the sitemap)
//   /shop             -> dist/shop.html (not in the sitemap)
//   /sign-in, /create-account, /forgot-password, /your-name -> dist/<name>.html (not in the sitemap)
//   /shop/product/<slug> -> dist/shop/product.html, one shell for every product (not in the sitemap)
//   anything else     -> dist/404.html (not-found page, noindex)
// plus dist/sitemap.xml.

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const ssrDir = join(root, 'dist-ssr')

const { render, pageMeta, headTags, prerenderRoutes, SITE_URL } = await import(
  pathToFileURL(join(ssrDir, 'entry-server.js')).href
)

const template = readFileSync(join(dist, 'index.html'), 'utf8')
for (const marker of ['<!--seo-head-->', '<div id="root"></div>', '<title>'])
  if (!template.includes(marker)) throw new Error(`dist/index.html is missing ${marker}`)

const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function page(url, metaPath = url) {
  const meta = pageMeta(metaPath)
  return template
    .replace(/<title>[^<]*<\/title>/, `<title>${escText(meta.title)}</title>`)
    .replace('<!--seo-head-->', headTags(meta))
    .replace('<div id="root"></div>', `<div id="root">${render(url)}</div>`)
}

const fileFor = (path) => (path === '/' ? 'index.html' : `${path.slice(1)}.html`)

const routes = prerenderRoutes()
for (const { path, file: name } of routes) {
  const file = join(dist, name ?? fileFor(path))
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, page(path))
}
writeFileSync(join(dist, '404.html'), page('/404'))

const listed = routes.filter((r) => r.sitemap !== false)
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed
  .map(
    ({ path, lastmod }) =>
      `  <url><loc>${SITE_URL}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`,
  )
  .join('\n')}
</urlset>
`
writeFileSync(join(dist, 'sitemap.xml'), sitemap)
rmSync(ssrDir, { recursive: true, force: true })

console.log(`Prerendered ${routes.length} pages + 404.html, sitemap.xml (${listed.length} URLs)`)
