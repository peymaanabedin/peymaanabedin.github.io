'use strict';

const files = {"id":"24a545d4d0f1ce9630","vault":"998b4d88e26b43531680","catalog":"vault/1da61bc8dca019d1.json","volumes":["vault/50162a54ef40b4cb.json","vault/51bfb86b844da6b1.json","vault/97de517a75d23a65.json","vault/fad7d1bede87cb1a.json","vault/95f1e0f620dae9e5.json","vault/9e0c3e792d18f899.json","vault/7cdaa16a41b8e619.json","vault/53901c14fcfd92f9.json","vault/22b8a58191d7c8fe.json","vault/b20e76fcb4ee12d1.json","vault/3752c5f1dfe040f8.json","vault/ce3bb4faccce57dc.json","vault/c2ff85fae05c024e.json","vault/d1b8b3cc5b8d1fe3.json","vault/da96fbd843e69554.json","vault/6a6b64473f648eba.json","vault/2178ac4e56dc14c8.json","vault/c4a239150e1af6e3.json","vault/af12ad31541f4c65.json","vault/ee811afd52e68e51.json","vault/990310788027c940.json","vault/aad4fb155f4ad675.json","vault/f82b913f032692e8.json","vault/56087e3da7956fef.json","vault/10fc6d9a4abfb6cc.json","vault/128e6f30b6450422.json","vault/bc6c4030e74c2683.json","vault/deb844581ae3a97a.json","vault/d0f669d39e249d04.json","vault/73dc5781a9702796.json","vault/56cf1c94cb8e5b22.json","vault/66336007f70c35fb.json","vault/18bf46de37b483e4.json","vault/865910856d9e8186.json","vault/8be6546551a26460.json","vault/dda8f1bc92b30508.json","vault/ae1bff88c3477e07.json","vault/e4af698ed56b52e9.json","vault/1cdf5de0ab4f6ac7.json","vault/d2e70512657632bc.json","vault/162b70684634de5c.json","vault/d5aed82a6ad9adc3.json"],"shell":["manifest.webmanifest","assets/fonts.css","app/reader.css","app/pwa.css","assets/fonts/yekan-400.woff","assets/fonts/yekan-600.woff","assets/fonts/yekan-700.woff","assets/fonts/yekan-800.woff","assets/fonts/yekan-900.woff","assets/fonts/yekan-950.woff","icons/apple-touch-icon.png","icons/favicon-48.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","index.html","login.html","app/reader.js","app/pwa.js","app/fflate.js","assets/vault-config.js","assets/unlock.js","assets/entry.css"]};
const root = new URL(self.registration.scope);
const label = `peymaan-pages:${root.pathname}`;
const shellCache = `${label}:shell:${files.id}`;
const vaultCache = `${label}:vault:${files.vault}`;
const marker = new URL('.offline-ready', root).href;
const shellPaths = new Set(files.shell);
const vaultPaths = new Set([files.catalog, ...files.volumes]);
const urlFor = (path) => new URL(path, root).href;
let generation = 0;
let preparing;
let selectedVault;
const listeners = new Set();

function savedVault() {
  if (!selectedVault) {
    selectedVault = (async () => {
      const candidates = (await caches.keys()).filter((name) => name.startsWith(`${label}:vault:`));
      if (candidates.includes(vaultCache)) return vaultCache;
      const paths = [...vaultPaths].map(urlFor);
      for (const name of candidates) {
        const store = await caches.open(name);
        const keys = new Set((await store.keys()).map((request) => request.url));
        if (keys.has(marker) && paths.every((path) => keys.has(path))) return name;
      }
      return vaultCache;
    })();
  }
  return selectedVault;
}

async function offlineReady() {
  const name = await savedVault();
  if (!(await caches.has(name))) return false;
  const store = await caches.open(name);
  const keys = new Set((await store.keys()).map((request) => request.url));
  return keys.has(marker) && [...vaultPaths].every((path) => keys.has(urlFor(path)));
}

async function fromShell(request, path) {
  const cache = await caches.open(shellCache);
  return (await cache.match(urlFor(path))) || fetch(request);
}

async function fromVault(request, path) {
  const name = await savedVault();
  if (await caches.has(name)) {
    const cached = await (await caches.open(name)).match(urlFor(path));
    if (cached) return cached;
  }
  return fetch(request);
}

async function copyVaultFile(cache, path, current) {
  const url = urlFor(path);
  if (await cache.match(url)) return;
  const aborter = new AbortController();
  const timer = setTimeout(() => aborter.abort(), 150000);
  try {
    const result = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: aborter.signal });
    if (!result.ok || !result.headers.get('Content-Type')?.toLowerCase().includes('json')) throw new Error('Encrypted file is unavailable.');
    if (current === generation) await cache.put(url, result);
  } finally { clearTimeout(timer); }
}

async function storeVault() {
  const current = generation;
  const cache = await caches.open(await savedVault());
  let completed = 0;
  let next = 0;
  const paths = [files.catalog, ...files.volumes];
  function report() {
    for (const port of listeners) port.postMessage({ type: 'progress', completed, total: files.volumes.length });
  }
  async function copyFiles() {
    for (;;) {
      const path = paths[next++];
      if (!path || current !== generation) return;
      await copyVaultFile(cache,path,current);
      if (path !== files.catalog) { completed += 1; report(); }
    }
  }
  report();
  await Promise.all([copyFiles(), copyFiles(), copyFiles()]);
  if (current !== generation) return { type: 'unavailable' };
  await cache.put(marker, new Response('1'));
  return { type: 'ready', total: files.volumes.length };
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(shellCache);
    await cache.addAll(files.shell.map((path) => new Request(urlFor(path), { cache: 'reload' })));
    const vault = await savedVault();
    if (await caches.has(vault)) {
      const offline = await caches.open(vault);
      if (await offline.match(marker)) {
        // The new catalog opens the previously downloaded books immediately.
        // Remaining books are saved on demand once the updated app opens online.
        await copyVaultFile(offline,files.catalog,generation);
      }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const kept = await savedVault();
    const old = (await caches.keys()).filter((name) => (name.startsWith(`${label}:shell:`) || name.startsWith(`${label}:vault:`)) &&
      name !== shellCache && name !== kept);
    await Promise.all(old.map((name) => caches.delete(name)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) return;
  const route = url.pathname.slice(root.pathname.length);
  const path = !route ? 'index.html' : route === 'login' ? 'login.html' : route;
  if (shellPaths.has(path)) event.respondWith(fromShell(event.request, path));
  else if (vaultPaths.has(path)) event.respondWith(fromVault(event.request, path));
});

self.addEventListener('message', (event) => {
  const port = event.ports[0];
  if (!port || !event.source?.url) return;
  const client = new URL(event.source.url);
  if (client.origin !== root.origin || ![root.pathname, `${root.pathname}index.html`].includes(client.pathname)) return;
  const type = event.data?.type;
  if (type === 'reader-offline-status') {
    event.waitUntil(offlineReady().then((ready) => port.postMessage({ type: ready ? 'ready' : 'missing', total: files.volumes.length, current: ready }),
      () => port.postMessage({type: 'unavailable'})));
  } else if (type === 'reader-offline-prepare') {
    listeners.add(port);
    if (!preparing) preparing = storeVault().catch(() => ({ type: 'unavailable' })).finally(() => { preparing = null; });
    event.waitUntil(preparing.then((response) => port.postMessage(response)).finally(() => listeners.delete(port)));
  } else if (type === 'reader-offline-forget') {
    generation += 1;
    event.waitUntil((async () => {
      const names = (await caches.keys()).filter((name) => name.startsWith(`${label}:vault:`));
      await Promise.all(names.map((name) => caches.delete(name)));
      selectedVault = null;
      port.postMessage({ type: 'forgotten' });
    })());
  }
});
