const CACHE = 'sabeeli-v3';
const BASE = new URL('./', self.location.href);
const HOME = new URL('./', BASE).href;
const FILES = [
  './', './index.html', './pwa.js', './manifest.webmanifest', './sabeeli-offline.html',
  './fonts/fonts.css', './fonts/cairo-400.ttf', './fonts/cairo-600.ttf',
  './fonts/cairo-700.ttf', './fonts/amiri-400.ttf', './fonts/amiri-700.ttf',
  './icons/sabeeli.svg', './icons/icon-192.png', './icons/icon-512.png',
  './icons/icon-maskable-512.png', './icons/apple-touch-icon.png'
].map(path => new URL(path, BASE).href);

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
      if (key.startsWith('sabeeli-') && key !== CACHE) await caches.delete(key);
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
