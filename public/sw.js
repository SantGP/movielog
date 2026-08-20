// sw.js — Service worker for MovieLog.
// Caches the app shell so it works offline. Search needs internet,
// but the app and your saved lists load without a connection.

const CACHE_NAME = 'movielog-v1';

// The core files that make up the app ("app shell")
const APP_SHELL = [
  '/',
  '/index.html',
  '/style.css',
  '/app.js',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

// INSTALL: cache the app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

// ACTIVATE: clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

// FETCH: serve from cache first, fall back to network.
// API calls (/api/) always go to the network (they need fresh data).
self.addEventListener('fetch', (event) => {
  const { request } = event;

  // Don't cache API search calls — they need the network
  if (request.url.includes('/api/')) {
    event.respondWith(
      fetch(request).catch(() =>
        new Response(JSON.stringify({ Response: 'False', Error: 'Offline' }), {
          headers: { 'Content-Type': 'application/json' },
        })
      )
    );
    return;
  }

  // For everything else: cache first, then network
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request))
  );
});