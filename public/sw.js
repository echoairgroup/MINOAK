const CACHE_NAME = 'minoak-shell-v3';
const PRECACHE = [
  '', 'offline.html', 'manifest.webmanifest', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'tools/',
  'tools/image-compressor/', 'tools/image-cropper/',
  'tools/pdf-merger/', 'tools/pdf-splitter/', 'tools/pdf-watermark/', 'tools/invoice-builder/',
  'tools/qr-generator/', 'tools/qr-templates/',
  'tools/color-palette/', 'tools/contrast-checker/', 'tools/favicon-generator/', 'tools/css-gradient-builder/', 'tools/color-converter/',
  'tools/text-counter/', 'tools/text-diff/', 'tools/lorem-generator/', 'tools/markdown-studio/',
  'tools/json-formatter/', 'tools/csv-json-converter/', 'tools/xml-formatter/', 'tools/text-encoder/', 'tools/uuid-generator/',
  'tools/calculator/', 'tools/unit-converter/', 'tools/date-calculator/', 'tools/focus-timer/',
  'tools/password-generator/', 'tools/hash-generator/', 'tools/file-inspector/',
  'tools/meta-preview/', 'tools/slug-generator/',
  'guides/', 'guides/image-formats/', 'guides/pdf-privacy/', 'guides/page-metadata/', 'guides/qr-codes/', 'guides/offline-tools/', 'guides/everyday-toolbox/', 'guides/security-privacy/'
];

async function cachePageAndAssets(cache, pageUrl, response) {
  if (!response.ok || response.type !== 'basic') return;
  await cache.put(pageUrl, response.clone());
  if (!response.headers.get('content-type')?.includes('text/html')) return;
  const html = await response.clone().text();
  const matches = html.matchAll(/(?:href|src)=["']([^"']+\.(?:css|js|mjs|woff2?|ttf|svg|png|jpe?g|webp|webmanifest)(?:\?[^"']*)?)["']/giu);
  const assets = new Set();
  for (const match of matches) {
    try {
      const url = new URL(match[1], pageUrl);
      if (url.origin === self.location.origin) assets.add(url.href);
    } catch { /* Ignore malformed asset references in generated HTML. */ }
  }
  await Promise.allSettled([...assets].map(async (assetUrl) => {
    const url = new URL(assetUrl);
    const assetResponse = await fetch(url);
    if (assetResponse.ok && assetResponse.type === 'basic') await cache.put(url, assetResponse);
  }));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const base = self.registration.scope;
    await Promise.allSettled(PRECACHE.map(async (path) => {
      const url = new URL(path, base);
      const response = await fetch(url, { cache: 'reload' });
      await cachePageAndAssets(cache, url, response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith('minoak-') && name !== CACHE_NAME).map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.includes('/api/')) return;
  if (request.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const response = await fetch(request);
        if (response.ok) await cachePageAndAssets(cache, request.url, response.clone());
        return response;
      } catch {
        const cached = await caches.match(request);
        if (cached) return cached;
        const offline = await caches.match(new URL('offline.html', self.registration.scope));
        return offline || new Response('You are offline. Reconnect to load this page.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }
    })());
    return;
  }
  event.respondWith((async () => {
    const cached = await caches.match(request);
    if (cached) return cached;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === 'basic' && /\.(?:css|js|mjs|woff2?|ttf|svg|png|jpe?g|webp|webmanifest)$/iu.test(url.pathname)) {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(request, response.clone());
      }
      return response;
    } catch {
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});
