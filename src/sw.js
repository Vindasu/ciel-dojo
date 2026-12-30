/* Keeps a copy of the app so it works offline. The build fills in the version and file list (see vite.config.ts). */
const VERSION = '__VERSION__'
const FILES = __FILES__
const APP = 'ciel-app-' + VERSION
const FONTS = 'ciel-fonts'

/** Files in assets/ get a new name when they change, so if we have one it's good. Ask the server about the rest. */
async function save(cache, file) {
  const named = file.startsWith('assets/')
  const have = named && (await caches.match(file, { ignoreVary: true }))
  if (have) return cache.put(file, have)
  return cache.add(new Request(file, { cache: named ? 'default' : 'no-cache' }))
}

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(APP)
      .then((c) => Promise.all(FILES.map((f) => save(c, f))))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('ciel-app-') && k !== APP).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

/** Ask the server for the page first, so updates show up. If it's slow or we're offline, use our copy. */
async function page(req) {
  const cache = await caches.open(APP)
  try {
    const res = await Promise.race([fetch(req, { cache: 'no-cache' }), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 4000))])
    if (res.ok) cache.put('./', res.clone())
    return res
  } catch {
    return (await cache.match('./', { ignoreVary: true })) || (await cache.match('index.html', { ignoreVary: true })) || Response.error()
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)

  // Google Fonts: use what we have, and get a fresh one in the background
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(FONTS).then(async (c) => {
        const hit = await c.match(req, { ignoreVary: true })
        const net = fetch(req)
          .then((res) => {
            if (res.ok || res.type === 'opaque') c.put(req, res.clone())
            return res
          })
          .catch(() => hit)
        return hit || net
      }),
    )
    return
  }

  if (url.origin !== self.location.origin) return // sync and such go straight to the network
  if (req.mode === 'navigate') {
    e.respondWith(page(req))
    return
  }
  // our copy first, since the names change when the files do
  e.respondWith(caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(req)))
})
