import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import { defineConfig, loadEnv, type Plugin } from 'vite'

// Strict Content-Security-Policy, injected only into the production build
// (Vite's dev server needs inline scripts for hot reload).
const cspFor = (syncUrl?: string) => [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "media-src 'self' blob:",
  `connect-src 'self'${syncUrl ? ' ' + new URL(syncUrl).origin : ''}`,
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ')

const csp = (CSP: string): Plugin => ({
  name: 'inject-csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace(
      '<meta charset="UTF-8" />',
      `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${CSP}" />\n    <meta name="referrer" content="no-referrer" />`,
    ),
})

// Offline support: a service worker that precaches the whole built app (every file
// in this build plus public/), so after one visit the site opens with no connection.
// The file list is baked in, so each deploy ships a new sw.js and phones pick it up.
const offline = (): Plugin => ({
  name: 'offline-sw',
  apply: 'build',
  generateBundle(_, bundle) {
    const fixed = readdirSync('public')
    const files = ['./', ...Object.keys(bundle).filter((f) => !f.endsWith('.map')), ...fixed]
    const worker = readFileSync('src/sw.js', 'utf8')
    // public/ files keep their names when they change, so what's in them counts too
    const hash = createHash('sha256').update(files.join('|') + worker)
    for (const f of fixed) hash.update(readFileSync(`public/${f}`))
    const version = hash.digest('hex').slice(0, 12)
    const src = worker
      .replace('__VERSION__', version)
      .replace('__FILES__', JSON.stringify([...new Set(files)]))
    this.emitFile({ type: 'asset', fileName: 'sw.js', source: src })
  },
})

// base './' makes the build work at any GitHub Pages path (user.github.io/<repo>/).
// VITE_SYNC_URL / VITE_SYNC_KEY (Supabase project URL + publishable/anon key) turn on cloud sync.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    base: './',
    plugins: [react(), csp(cspFor(env.VITE_SYNC_URL)), offline()],
    build: {
      chunkSizeWarningLimit: 900,
      rolldownOptions: {
        // The questions and word lists are most of the app but rarely change, so they get their own file.
        output: { codeSplitting: { groups: [{ name: 'study-data', test: /[\\/]src[\\/]data[\\/](questions|words)[\\/]/ }] } },
      },
    },
  }
})
