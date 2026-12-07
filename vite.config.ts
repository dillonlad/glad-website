import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Makes `npm run preview` serve the prerendered pages the way the Amplify rules do
 * (see amplify-rules.json): /services/flu-vaccination -> dist/services/flu-vaccination.html,
 * unknown paths -> dist/404.html.
 */
function prerenderedPreview(): Plugin {
  return {
    name: 'prerendered-preview',
    configurePreviewServer(server) {
      const dist = join(server.config.root, server.config.build.outDir)
      server.middlewares.use((req, _res, next) => {
        const path = (req.url ?? '/').split(/[?#]/)[0].replace(/\/+$/, '')
        if (path.includes('.')) return next()
        const file = path === '' ? 'index.html' : `${path.slice(1)}.html`
        req.url = existsSync(join(dist, file)) ? `/${file}` : '/404.html'
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), prerenderedPreview()],
})
