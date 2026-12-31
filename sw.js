const cachePrefix = 'lantern-garden:' + self.registration.scope
const cacheName = cachePrefix + '379395cf79d3d0c0'
const home = new URL(self.registration.scope)
const shell = new URL('index.html', home).href
const installAssets = [
  'manifest.webmanifest', 'pwa/icon-192.png', 'pwa/icon-512.png',
  'pwa/icon-maskable-512.png', 'pwa/apple-touch-icon.png',
].map(path => new URL(path, home).href)

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll([shell, ...installAssets].map(url => new Request(url, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names
      .filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

async function navigate(request) {
  try {
    const response = await fetch(request, { cache: 'no-cache' })
    if (response.ok) return response
    if (response.status < 500) return response
  } catch {
    // The current release's self-contained game also supports local play.
  }
  return (await caches.match(shell, { cacheName })) || Response.error()
}

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== home.origin) return
  if (request.mode === 'navigate' && (url.pathname === home.pathname || url.pathname === new URL(shell).pathname)) {
    event.respondWith(navigate(request))
  } else if (installAssets.includes(url.href)) {
    event.respondWith(caches.match(request, { cacheName }).then(hit => hit || fetch(request)))
  }
})
