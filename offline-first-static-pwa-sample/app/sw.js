// Give every release a unique version, including changes to shared CSS.
const VERSION = 'v2';
const scope = self.registration.scope;
const prefix = 'static-pwa:' + scope + '|';
const CACHE = prefix + VERSION;
const absolute = path => new URL(path, scope).href;

const FILES = [
  'index.html', 'report.html', 'offline.html',
  'app.css', 'app.js', 'offline.js', '../css/site.css',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'
].map(absolute);

self.addEventListener('install', event => {
  // A failed download rejects the whole batch. Keep the active release intact.
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(FILES.map(url => new Request(url, { cache: 'reload', redirect: 'error' })))
  ));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== CACHE) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Only listed static files are independent of query parameters.
  url.search = '';
  url.hash = '';
  const key = url.href === scope ? absolute('index.html') : url.href;
  const page = request.mode === 'navigate' && url.href.startsWith(scope);
  if (!FILES.includes(key) && !page) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const saved = await cache.match(key);
    if (saved) return saved;
    try {
      return await fetch(request);
    } catch (error) {
      if (!page) throw error;
      return (await cache.match(absolute('offline.html'))) || Response.error();
    }
  })());
});
