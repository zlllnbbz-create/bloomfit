// ==========================================================================
// 悦己塑形工作台 · BloomFit Studio — Offline-First PWA Service Worker (v7)
// Clean Minimalist Calendar + Zero-Clutter 3-Box Logger + Bottom Submit
// ==========================================================================

'use strict';

const CACHE_NAME = 'bloomfit-ios-pwa-v7';

const PRECACHE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/apple-touch-icon.png',
  './icons/apple-touch-icon-167.png',
  './icons/apple-touch-icon-152.png',
  './icons/apple-touch-icon-120.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-1024.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          PRECACHE_ASSETS.map((assetUrl) =>
            fetch(new Request(assetUrl, { cache: 'reload' })).then((res) => {
              if (!res || !res.ok) {
                throw new Error(`Failed to precache ${assetUrl}: ${res ? res.status : 'no response'}`);
              }
              return cache.put(assetUrl, res);
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((staleKey) => caches.delete(staleKey))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      caches.match('./index.html').then((cachedShell) => {
        if (cachedShell) {
          fetch(new Request(req.url, { cache: 'no-cache' }))
            .then((netRes) => {
              if (netRes && netRes.ok) {
                caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', netRes));
              }
            })
            .catch(() => {});
          return cachedShell;
        }
        return fetch(req).catch(() => caches.match('./'));
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req)
        .then((netRes) => {
          if (netRes && netRes.ok) {
            const copy = netRes.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return netRes;
        })
        .catch(() => caches.match('./index.html'));
    })
  );
});
