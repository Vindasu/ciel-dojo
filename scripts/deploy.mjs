// Checks, builds and publishes the site to https://ciel-dojo.vindasu.com (settings in wrangler.jsonc).
// `npm run deploy -- --build` stops before publishing. To publish, run `npx wrangler@4 login` once first.
import { execSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'

// These end up in the public site anyway, so they aren't secrets.
Object.assign(process.env, {
  VITE_SYNC_URL: 'https://api.vindasu.com/ciel-dojo',
  VITE_SYNC_KEY: 'public',
})
const run = (command) => execSync(command, { stdio: 'inherit' })

run('npm run lint')
run('npm run build')
// Not in public/, because the offline copy saves everything in there and this file can't be downloaded.
// no-transform stops Cloudflare from adding its analytics script to the page.
writeFileSync('dist/_headers', `/*
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: no-referrer
  Strict-Transport-Security: max-age=31536000
/
  Cache-Control: public, max-age=0, must-revalidate, no-transform
/assets/*
  Cache-Control: public, max-age=31536000, immutable
`)
if (!process.argv.includes('--build')) run('npx --yes wrangler@4 deploy')
