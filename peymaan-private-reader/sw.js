'use strict';

const release = {"version":"e02e9901ae9fe2a9","public":["offline.html","manifest.webmanifest","assets/entry.css","assets/entry.js","assets/fonts.css","assets/fonts/yekan-400.woff","assets/fonts/yekan-600.woff","assets/fonts/yekan-700.woff","assets/fonts/yekan-800.woff","assets/fonts/yekan-900.woff","assets/fonts/yekan-950.woff","icons/favicon-48.png","icons/apple-touch-icon.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png"],"private":["","app/reader.css","app/reader.js","app/library.js","app/pwa.css","app/pwa.js","app/covers/toyota.webp","app/covers/ba.webp","app/covers/shift.webp","app/covers/thinking.webp","app/covers/web.webp","app/covers/hopper.webp","app/covers/woz.webp","app/covers/torvalds.webp","app/covers/dreams.webp","app/covers/weaving.webp","app/covers/nvidiaway.webp","app/covers/netstory.webp","app/covers/waldrop.webp","app/books/toyota.json","app/books/ba.json","app/books/shift.json","app/books/thinking.json","app/books/web.json","app/books/hopper.json","app/books/woz.json","app/books/torvalds.json","app/books/dreams.json","app/books/weaving.json","app/books/nvidiaway.json","app/books/netstory.json","app/books/waldrop.json"],"books":["app/books/toyota.json","app/books/ba.json","app/books/shift.json","app/books/thinking.json","app/books/web.json","app/books/hopper.json","app/books/woz.json","app/books/torvalds.json","app/books/dreams.json","app/books/weaving.json","app/books/nvidiaway.json","app/books/netstory.json","app/books/waldrop.json"]};
const scope = new URL(self.registration.scope);
const urlFor = (path) => new URL(path, scope).href;
const prefix = `peymaan-reader:${scope.pathname}:`;
const publicCache = `${prefix}public:${release.version}`;
const privatePrefix = `${prefix}library:`;
const privateCache = `${privatePrefix}${release.version}`;
const controlCache = `${prefix}state`;
const expiryKey = urlFor('.offline-library');
const pendingKey = urlFor('.pending-sign-out');
const publicPaths = new Set(release.public);
const privatePaths = new Set(release.private);
const bookPaths = new Set(release.books);
let epoch = 0;
let preparing;
let flushing;
const listeners = new Set();

function fromScope(url) {
  return url.origin === scope.origin && url.pathname.startsWith(scope.pathname);
}

function network(input, options = {}, timeout = 0) {
  if (!timeout) return fetch(input, { ...options, cache: 'no-store' });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  return fetch(input, { ...options, cache: 'no-store', signal: controller.signal }).finally(() => clearTimeout(timer));
}

function download(path, timeout = 30000) {
  return network(urlFor(path), { credentials: 'same-origin', redirect: 'error' }, timeout);
}

function statusResponse(status) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } });
}

function expiryOf(response) {
  return response?.headers.get('X-Reader-Private') === '1' ? Number(response.headers.get('X-Reader-Expires')) : 0;
}

async function offlineState(cache) {
  const marker = await cache.match(expiryKey);
  const expires = marker ? Number(await marker.text()) : 0;
  return expires > Date.now() ? expires : 0;
}

async function rememberExpiry(cache, expires) {
  await cache.put(expiryKey, new Response(String(expires), { headers: { 'Content-Type': 'text/plain' } }));
}

async function findOffline(preferCurrent = false) {
  const state = await caches.open(controlCache);
  if (await state.match(pendingKey)) return null;
  const names = (await caches.keys()).filter((name) => name.startsWith(privatePrefix));
  const candidates = [privateCache, ...names.reverse().filter((name) => name !== privateCache)];
  for (const name of candidates) {
    if (preferCurrent && name !== privateCache) continue;
    if (!names.includes(name)) continue;
    const cache = await caches.open(name);
    const expires = await offlineState(cache);
    if (expires) return { cache, expires, name };
  }
  return null;
}

async function forgetLibrary(notify = false) {
  epoch += 1;
  const names = (await caches.keys()).filter((name) => name.startsWith(privatePrefix));
  await Promise.all(names.map((name) => caches.delete(name)));
  if (notify || names.length) {
    const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of windows) if (fromScope(new URL(client.url))) client.postMessage({ type: 'reader-signed-out' });
  }
}

async function flushSignOut() {
  if (flushing) return flushing;
  flushing = (async () => {
    const control = await caches.open(controlCache);
    if (!await control.match(pendingKey)) return true;
    try {
      const response = await network(urlFor('logout'), { method: 'POST', credentials: 'same-origin' }, 3500);
      if (!response.ok) return false;
      await control.delete(pendingKey);
      return true;
    } catch { return false; }
  })();
  try { return await flushing; }
  finally { flushing = null; }
}

async function signOut() {
  const control = await caches.open(controlCache);
  await control.put(pendingKey, new Response('1'));
  await forgetLibrary(true);
  await flushSignOut();
  return statusResponse(204);
}

async function offlinePage() {
  const cache = await caches.open(publicCache);
  return (await cache.match(urlFor('offline.html'))) || statusResponse(503);
}

async function privateFile(request, path) {
  if (!await flushSignOut().catch(() => true)) return path === '' ? offlinePage() : statusResponse(401);
  const saved = await findOffline().catch(() => null);
  const fallback = () => saved?.cache.match(urlFor(path)).catch(() => null);
  if (self.navigator.onLine === false) {
    const stored = await fallback();
    if (stored) return stored;
  }
  let response;
  try {
    response = await network(request, {}, saved ? 2800 : 0);
  } catch {
    return (await fallback()) || (path === '' ? offlinePage() : statusResponse(503));
  }
  const expires = expiryOf(response);
  if (expires > Date.now()) {
    if (saved && expires > saved.expires && saved.name === privateCache) await rememberExpiry(saved.cache, expires).catch(() => {});
    return response;
  }
  if (response.status === 401 || response.status === 403 || (path === '' && response.ok)) {
    await forgetLibrary().catch(() => {});
    return response;
  }
  return response.status < 500 ? response : (await fallback()) || response;
}

function report(progress) {
  for (const port of listeners) port.postMessage(progress);
}

async function saveLibrary() {
  if (!await flushSignOut()) return { type: 'locked' };
  const generation = epoch;
  const session = await download('session');
  const expires = expiryOf(session);
  if (session.status === 401 || session.status === 403) {
    await forgetLibrary();
    return { type: 'locked' };
  }
  if (!session.ok || expires <= Date.now()) throw new Error('Session verification failed.');
  if (generation !== epoch) return { type: 'locked' };
  const cache = await caches.open(privateCache);
  let completed = 0;
  let remaining = 0;
  const ensurePresent = async () => {
    for (;;) {
      const index = remaining++;
      const path = release.private[index];
      if (path === undefined || generation !== epoch) return;
      if (!await cache.match(urlFor(path))) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 30000);
        try {
          const response = await network(urlFor(path), { credentials: 'same-origin', redirect: 'error', signal: controller.signal });
          if (!response.ok || expiryOf(response) <= Date.now()) {
            throw new Error(`Offline resource rejected (${path || 'index'}, HTTP ${response.status}, ${response.url}, ${response.headers.get('Content-Type') || 'no content type'}).`);
          }
          if (generation !== epoch) return;
          await cache.put(urlFor(path), response);
        } finally { clearTimeout(timer); }
      }
      if (bookPaths.has(path)) {
        completed += 1;
        report({ type: 'progress', completed, total: bookPaths.size });
      }
    }
  };
  report({ type: 'progress', completed, total: bookPaths.size });
  await Promise.all([ensurePresent(), ensurePresent(), ensurePresent()]);
  if (generation !== epoch) return { type: 'locked' };
  await rememberExpiry(cache, expires);
  const old = (await caches.keys()).filter((name) => name.startsWith(privatePrefix) && name !== privateCache);
  await Promise.all(old.map((name) => caches.delete(name)));
  return { type: 'ready', total: bookPaths.size };
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(publicCache);
    await cache.addAll(release.public.map((path) => new Request(urlFor(path), { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((name) => name.startsWith(`${prefix}public:`) && name !== publicCache);
    await Promise.all(old.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (!fromScope(url)) return;
  const path = url.pathname.slice(scope.pathname.length);
  if (event.request.method === 'POST' && path === 'logout') {
    event.respondWith(signOut());
  } else if (event.request.method === 'POST' && path === 'login') {
    event.respondWith((async () => await flushSignOut() ? network(event.request) : offlinePage())());
  } else if (event.request.method === 'GET') {
    if (privatePaths.has(path)) event.respondWith(privateFile(event.request, path));
    else if (publicPaths.has(path)) event.respondWith((async () => {
      const cache = await caches.open(publicCache);
      return (await cache.match(urlFor(path))) || network(event.request);
    })());
  }
});

self.addEventListener('message', (event) => {
  const port = event.ports[0];
  if (!port || !event.source?.url) return;
  const url = new URL(event.source.url);
  if (!fromScope(url) || url.pathname !== scope.pathname) return;
  if (event.data?.type === 'reader-offline-status') {
    event.waitUntil((async () => {
      const saved = await findOffline();
      port.postMessage({ type: saved ? 'ready' : 'missing', total: bookPaths.size, current: saved?.name === privateCache });
    })().catch(() => port.postMessage({ type: 'unavailable' })));
  } else if (event.data?.type === 'reader-offline-prepare') {
    listeners.add(port);
    if (!preparing) {
      preparing = saveLibrary().catch((error) => ({ type: 'unavailable', reason: error.message })).finally(() => { preparing = null; });
    }
    event.waitUntil(preparing.then((result) => port.postMessage(result)).finally(() => listeners.delete(port)));
  }
});
