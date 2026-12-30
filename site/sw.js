const CACHE_PREFIX = 'spec-ecell-public-';
const CACHE = CACHE_PREFIX + 'v1';
const publicFiles = ['offline.html', 'css/styles.css', 'icon-192.png', 'icon-512.png', 'manifest.webmanifest'];
const allowed = new Set(publicFiles.map(path => new URL(path, self.registration.scope).href));
const offline = new URL('offline.html', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...allowed])));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(CACHE_PREFIX) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () => (await caches.open(CACHE)).match(offline)));
  } else if (allowed.has(request.url)) {
    event.respondWith((async () => (await (await caches.open(CACHE)).match(request)) || fetch(request))());
  }
});
