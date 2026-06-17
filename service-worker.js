// Inventory Logger — service worker
// Caches the app shell so the UI loads instantly and the manifest's
// installability criteria are met. Deliberately does NOT cache calls
// to the Apps Script backend — uploads should always hit the network.

const CACHE_NAME = 'inventory-logger-v1';
const SHELL_ASSETS = [
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);

  // Never cache requests to the Apps Script backend (uploads, API calls).
  if (url.hostname.includes('script.google.com')) {
    return;
  }

  // Cache-first for the app shell, falling back to network.
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
