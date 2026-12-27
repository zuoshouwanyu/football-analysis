const scope = self.registration.scope;
const cachePrefix = `qiutan:${encodeURIComponent(scope)}:`;
const cacheName = `${cachePrefix}v3`;
const assets = [
  'index.html', 'styles.css', 'app.js', 'manifest.webmanifest', 'icon.svg',
  'teams.js', 'model.js', 'data.js', 'snapshot.js'
].map((file) => new URL(file, scope).href);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll(assets.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // GitHub Pages 同一账号下的多个项目共享缓存空间。
    const names = await caches.keys();
    await Promise.all(names.filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function loadAsset(request, key) {
  const response = await fetch(request, { cache: 'no-cache' }).catch(() => null);
  if (!response || response.status >= 500) {
    const cached = await caches.match(key, { cacheName });
    return cached || response || Response.error();
  }
  if (response.ok && !response.redirected) {
    try {
      const cache = await caches.open(cacheName);
      await cache.put(key, response.clone());
    } catch {
      // 存储空间不足时仍可使用在线版本。
    }
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  // 项目首页和带查询参数的分享链接都使用同一份离线首页。
  const key = url.href === scope ? new URL('index.html', scope).href : url.href;
  if (assets.includes(key)) event.respondWith(loadAsset(request, key));
});
