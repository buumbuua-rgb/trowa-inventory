// This template is filled by build-iphone.mjs. It is not registered in Vite dev mode.
const VERSION = "f8255073c43a767c6f98";
const PRECACHE = ["apple-touch-icon.png","assets/index-CCMbtXeW.js","assets/index-ObiUZ7y3.css","icon-192.png","icon-512.png","icon-maskable-512.png","index.html","manifest.webmanifest"];
const PREFIX = 'trowa-inventory-pwa:' + self.registration.scope + ':';
const CACHE = PREFIX + VERSION;
const indexUrl = new URL('index.html', self.registration.scope).href;
const assetUrls = new Set(PRECACHE.map(path => new URL(path, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll([...assetUrls].map(url => new Request(url, {cache: 'reload'})));
    // A new version waits until older app windows are closed.
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      return (await cache.match(indexUrl)) || fetch(request);
    })());
    return;
  }
  // Only versioned app files are cached, never inventory data, user files or remote resources.
  url.search = '';
  url.hash = '';
  if (!assetUrls.has(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    return (await cache.match(url.href)) || fetch(request);
  })());
});
