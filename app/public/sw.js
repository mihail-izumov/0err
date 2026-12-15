const BUILD_ID = '__BUILD_ID__'
const CACHE_NAME = '0err-' + BUILD_ID

function scopeBase() {
  const path = new URL(self.registration.scope).pathname
  return path.endsWith('/') ? path : path + '/'
}

function precacheUrls(base) {
  return [
    base,
    base + 'index.html',
    base + 'manifest.json',
    base + 'favicon.svg',
    base + 'favicon-dark.svg',
    base + 'icon-192-v1.png',
    base + 'icon-512-v1.png',
    base + 'apple-touch-icon-v1.png',
  ]
}

self.addEventListener('install', (event) => {
  const base = scopeBase()
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(precacheUrls(base)))
      .then(() => self.skipWaiting()),
  )
})

async function precacheShell(cache, base) {
  const shellUrl = base + 'index.html'
  const response = await fetch(shellUrl, { cache: 'reload' })
  const html = await response.text()
  await cache.put(shellUrl, new Response(html, { headers: response.headers }))
  const urls = []
  const pattern = /(?:src|href)="([^"]+)"/g
  let match = pattern.exec(html)
  while (match) {
    if (match[1].startsWith(base + 'assets/')) urls.push(match[1])
    match = pattern.exec(html)
  }
  if (urls.length) await cache.addAll(urls)
}

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    try {
      await precacheShell(await caches.open(CACHE_NAME), scopeBase())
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
  const base = scopeBase()
  const shellUrl = base + 'index.html'
  if (url.pathname === base + 'sw.js') return
  if (url.pathname === '/api' || url.pathname.startsWith('/api/')) return
  if (url.pathname === base + 'api' || url.pathname.startsWith(base + 'api/')) return
  if (request.headers.has('range')) return
  if (/\.(mp4|webm|mov|m4v)$/i.test(url.pathname)) return
  if (url.pathname.includes('/reels/')) return

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await fetch(request)
        if (response.ok) {
          const cache = await caches.open(CACHE_NAME)
          await cache.put(shellUrl, response.clone())
        }
        return response
      } catch {
        return (await caches.match(shellUrl)) || Response.error()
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
