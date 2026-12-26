// Service worker: guarda la app para que se abra sin conexión.
// Las cápsulas no pasan por aquí: la app las guarda ya abiertas en IndexedDB.
const VERSION = "8630d669ba26"
const ARCHIVOS = ["assets/atkinson-hyperlegible-mono-latin-ext-wght-normal-CXgNM06D.woff2","assets/atkinson-hyperlegible-mono-latin-wght-normal-CoA7y8X5.woff2","assets/atkinson-hyperlegible-next-latin-ext-wght-normal-C6vrW8VD.woff2","assets/atkinson-hyperlegible-next-latin-wght-normal-BcXVPD7q.woff2","assets/index-BDcJZhsq.js","assets/index-ByCj9Th0.css","icono-180.png","icono-192.png","icono-512.png","index.html","manifest.webmanifest"]
const CACHE = `test-daw-${VERSION}`

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((f) => new Request(f === 'index.html' ? './' : f, { cache: 'reload' })))),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('test-daw-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (e) => {
  if (e.data === 'activar') self.skipWaiting()
})

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url)
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/capsulas/')) return
  const destino = e.request.mode === 'navigate' ? './' : e.request
  e.respondWith(
    caches.open(CACHE).then(async (c) => (await c.match(destino, { ignoreSearch: true })) ?? fetch(e.request)),
  )
})
