/* Jiuziqi AI 2.0 service worker. Cache names are versioned with the app shell. */
const CACHE_PREFIX = 'jiuziqi-v2-';
const CACHE_VERSION = '2.0.0-alpha.0';
const SHELL_CACHE = CACHE_PREFIX + 'shell-' + CACHE_VERSION;
const RUNTIME_CACHE = CACHE_PREFIX + 'runtime-' + CACHE_VERSION;
const SCOPE_ROOT = new globalThis.URL('./', globalThis.registration.scope).toString();
const SHELL_ASSETS = [
  SCOPE_ROOT,
  new globalThis.URL('manifest.webmanifest', SCOPE_ROOT).toString(),
  new globalThis.URL('icons/icon-192.svg', SCOPE_ROOT).toString(),
  new globalThis.URL('icons/icon-512.svg', SCOPE_ROOT).toString(),
];

globalThis.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await globalThis.caches.open(SHELL_CACHE);
    await cache.addAll(SHELL_ASSETS);
    await globalThis.skipWaiting();
  })());
});

globalThis.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await globalThis.caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(CACHE_PREFIX) && name !== SHELL_CACHE && name !== RUNTIME_CACHE)
      .map((name) => globalThis.caches.delete(name)));
    await globalThis.clients.claim();
  })());
});

globalThis.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    void globalThis.skipWaiting();
  }
});

globalThis.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new globalThis.URL(request.url);
  if (url.origin !== globalThis.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      try {
        const response = await globalThis.fetch(request);
        if (response.ok) {
          const cache = await globalThis.caches.open(RUNTIME_CACHE);
          await cache.put(request, response.clone());
        }
        return response;
      } catch {
        const cache = await globalThis.caches.open(SHELL_CACHE);
        return (await cache.match(request)) || (await cache.match(SCOPE_ROOT)) ||
          new globalThis.Response('Offline: application shell is not cached yet.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
      }
    })());
    return;
  }

  if (url.pathname.includes('/assets/')) {
    event.respondWith((async () => {
      const cache = await globalThis.caches.open(RUNTIME_CACHE);
      const cached = await cache.match(request);
      if (cached) return cached;
      const response = await globalThis.fetch(request);
      if (response.ok) await cache.put(request, response.clone());
      return response;
    })());
  }
});
