const BUILD_ID = '__BUILD_ID__'
const CACHE_NAME = '0err-' + BUILD_ID
const BASE = '/'
const SHELL_URL = BASE + 'index.html'

const PRECACHE = [
  BASE,
  SHELL_URL,
  BASE + 'manifest.json',
  BASE + 'favicon.svg',
  BASE + 'icon-192-v1.png',
  BASE + 'icon-512-v1.png',
  BASE + 'apple-touch-icon-v1.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  )
})

async function precacheShell(cache) {
  const response = await fetch(SHELL_URL, { cache: 'reload' })
  const html = await response.text()
  await cache.put(SHELL_URL, new Response(html, { headers: response.headers }))
  const urls = []
  const pattern = /(?:src|href)="([^"]+)"/g
  let match = pattern.exec(html)
  while (match) {
    if (match[1].startsWith(BASE + 'assets/')) urls.push(match[1])
    match = pattern.exec(html)
  }
  if (urls.length) await cache.addAll(urls)
}

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    try {
      await precacheShell(await caches.open(CACHE_NAME))
    } catch {
      // Сети нет — файлы осядут при первом запросе.
    }
    await self.clients.claim()
    const clients = await self.clients.matchAll({ type: 'window' })
    for (const client of clients) {
      client.postMessage({ type: 'SW_ACTIVATED', buildId: BUILD_ID })
    }
  })())
})

self.addEventListener('message', (event) => {
  if (!event.data || event.data.type !== 'VERSION') return
  const reply = { type: 'VERSION', buildId: BUILD_ID }
  if (event.ports && event.ports[0]) event.ports[0].postMessage(reply)
  else if (event.source) event.source.postMessage(reply)
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname === '/sw.js') return
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        const cache = await caches.open(CACHE_NAME)
        await cache.put(SHELL_URL, response.clone())
        return response
      } catch {
        return (await caches.match(SHELL_URL)) || Response.error()
      }
    })())
    return
  }

  event.respondWith((async () => {
    const hit = await caches.match(request)
    if (hit) return hit
    const response = await fetch(request)
    if (response && response.ok) {
      const cache = await caches.open(CACHE_NAME)
      await cache.put(request, response.clone())
    }
    return response
  })())
})
