// Keeps a copy of the app so that it works offline. The build fills in VERSION
// and FILES (see plugin.ts). Saved characters are in localStorage, which a
// service worker cannot touch.
/* global self, caches, fetch, Request, setTimeout, URL */

const VERSION = '__VERSION__'
const FILES = ['__FILES__']

// Other projects on the same github.io address share these caches.
const PREFIX = 'wellspring-'
const CACHE = PREFIX + VERSION
const PATIENCE_MS = 3000

self.addEventListener('install', (event) => {
  const files = FILES.map((file) => new Request(file, { cache: 'reload' }))
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(files))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((names) =>
        Promise.all(
          names
            .filter((name) => name.startsWith(PREFIX) && name !== CACHE)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  if (new URL(request.url).origin !== self.location.origin) return
  if (request.mode === 'navigate') event.respondWith(openPage(request))
  else event.respondWith(copyOrNetwork(request))
})

/** The newest page when there is a good connection, or else the copy. */
async function openPage(request) {
  const copy = await caches.match('./', { cacheName: CACHE })
  if (!copy) return fetch(request)
  const newest = fetch(request.url, { cache: 'no-cache' }).then(
    (response) => (response.ok ? response : copy),
    () => copy,
  )
  const tooSlow = new Promise((resolve) => {
    setTimeout(resolve, PATIENCE_MS, copy)
  })
  return Promise.race([newest, tooSlow])
}

async function copyOrNetwork(request) {
  const copy = await caches.match(request, { cacheName: CACHE })
  return copy ?? fetch(request)
}
