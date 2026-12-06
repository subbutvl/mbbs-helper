/* MBBS AI Prompt Studio service worker.
 * The build step (scripts/precache-plugin.js) fills in PRECACHE with every
 * built file and CACHE_VERSION with a content hash. In `npm run dev` the
 * worker is not registered, so these placeholders are never used there.
 */
const CACHE_VERSION = '__CACHE_VERSION__';
const CACHE_NAME = `mbbs-prompt-studio-${CACHE_VERSION}`;
const PRECACHE = [] /* __PRECACHE_MANIFEST__ */;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('mbbs-prompt-studio-') && k !== CACHE_NAME)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return; // let AI tool links etc. pass through

  // Navigations: network first (fresh deploys), fall back to cached app shell offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put('./', copy));
          return res;
        })
        .catch(() =>
          caches.match('./', { ignoreVary: true }).then((r) => r || caches.match('./index.html', { ignoreVary: true })),
        ),
    );
    return;
  }

  // Static assets: cache first, then network (and cache what we fetch).
  event.respondWith(
    caches.match(request, { ignoreVary: true }).then(
      (cached) =>
        cached ||
        fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(request, copy));
          }
          return res;
        }),
    ),
  );
});
