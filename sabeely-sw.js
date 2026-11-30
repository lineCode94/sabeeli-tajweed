const CACHE = 'sabeely-guide-v5';
const BASE = new URL('./', self.location.href);
const HOME = new URL('./sabeely.html', BASE).href;
const FILES = ['./', './index.html', './sabeely.html', './sabeely.webmanifest', './app/icons/sabeeli.svg', './app/icons/icon-192.png', './app/icons/icon-512.png', './app/icons/icon-maskable-512.png', './app/icons/apple-touch-icon.png'].map(path => new URL(path, BASE).href);

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(FILES.map(url => new Request(url, {cache:'reload'})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith('sabeely-guide-') && key !== CACHE) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (event.request.mode === 'navigate') {
      try {
        const response = await fetch(event.request);
        if (response.ok) await cache.put(event.request, response.clone());
        return response;
      } catch (error) {
        const saved = await cache.match(event.request, {ignoreSearch:true}) || await cache.match(HOME);
        if (saved) return saved;
        throw error;
      }
    }
    const saved = await cache.match(event.request);
    if (saved) return saved;
    return fetch(event.request);
  })());
});
