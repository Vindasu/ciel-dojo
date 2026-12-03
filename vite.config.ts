import react from '@vitejs/plugin-react'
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

// base './' makes the build work at any GitHub Pages path (user.github.io/<repo>/).
// VITE_SYNC_URL / VITE_SYNC_KEY (Supabase project URL + publishable/anon key) turn on cloud sync.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  return {
    base: './',
    plugins: [react(), csp(cspFor(env.VITE_SYNC_URL))],
  }
})
