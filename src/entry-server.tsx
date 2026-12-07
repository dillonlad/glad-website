/* eslint-disable react-refresh/only-export-components -- server-only entry, never hot-reloaded */
// Server entry for the prerender step only (scripts/prerender.mjs); the browser uses main.tsx.
import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router-dom/server'
import App from './App'

export { headTags, pageMeta, prerenderRoutes, SITE_URL } from './lib/seo'

export function render(url: string) {
  return renderToString(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  )
}
