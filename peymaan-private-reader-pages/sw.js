'use strict';

const files = {"id":"a7cf187e3521c493bb","vault":"998b4d88e26b43531680","catalog":"vault/d46a54c735d14bad.json","volumes":["vault/ec942603fb4d575b.json","vault/0cceec3427f2de5c.json","vault/eef9209df639c6dc.json","vault/449e426642272d16.json","vault/57728d2c6d84c7a5.json","vault/b78ba6f30c2830c8.json","vault/85274e8e8189cf45.json","vault/d058b6291c609f7c.json","vault/1ae951ae8cab36af.json","vault/b8c9f961222db764.json","vault/9a0c8e8357bfd1be.json","vault/3e60ce7d20eaa3e3.json","vault/83d7cc851b308d75.json","vault/a66bba66822e604e.json","vault/04eff877037ecfce.json","vault/9bea03924467f44e.json","vault/117ce4933cb579d8.json","vault/825f8a0ae334340a.json","vault/6ebd1d58015655f2.json","vault/e36c9315ee9a0f7f.json","vault/6963643ddf9bb9cd.json","vault/a43c1ece6aa89aab.json","vault/530c0209f9f6579d.json","vault/86722f94ec349c29.json","vault/2be6c598d8e44dcd.json","vault/b84adc325c81b0d9.json","vault/6454d6b1485b739f.json","vault/47cd61c3cf6c80a2.json","vault/2537caec11e16653.json","vault/be5bd0fa7153c102.json","vault/3228109bad841103.json","vault/5a71f842ec15c7cb.json","vault/4dc7c4e0a3a7f446.json","vault/e780d3a10b444a20.json","vault/ddb1c8341c1609b2.json","vault/3ed424156da74d6b.json","vault/d32112af25c963bc.json","vault/5ac6a4f818266ce5.json","vault/68c43e880e60f4d6.json","vault/47a82fb64e11ac8e.json"],"shell":["manifest.webmanifest","assets/fonts.css","app/reader.css","app/pwa.css","assets/fonts/yekan-400.woff","assets/fonts/yekan-600.woff","assets/fonts/yekan-700.woff","assets/fonts/yekan-800.woff","assets/fonts/yekan-900.woff","assets/fonts/yekan-950.woff","icons/apple-touch-icon.png","icons/favicon-48.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","index.html","login.html","app/reader.js","app/pwa.js","app/fflate.js","assets/vault-config.js","assets/unlock.js","assets/entry.css"]};
const root = new URL(self.registration.scope);
const label = `peymaan-pages:${root.pathname}`;
const shellCache = `${label}:shell:${files.id}`;
const vaultCache = `${label}:vault:${files.vault}`;
const marker = new URL('.offline-ready', root).href;
const shellPaths = new Set(files.shell);
const vaultPaths = new Set([files.catalog, ...files.volumes]);
const urlFor = (path) => new URL(path, root).href;
const vaultURLs = new Set([marker, ...[...vaultPaths].map(urlFor)]);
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
  const keys = await pruneVault(await caches.open(name));
  return keys.has(marker) && [...vaultPaths].every((path) => keys.has(urlFor(path)));
}

async function pruneVault(cache) {
  const kept = new Set();
  const removed = new Set();
  for (const { url } of await cache.keys()) {
    (vaultURLs.has(url) ? kept : removed).add(url);
  }
  await Promise.all([...removed].map(url => cache.delete(url, { ignoreVary: true })));
  return kept;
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
  if (current !== generation || await cache.match(url)) return;
  const aborter = new AbortController();
  const timer = setTimeout(() => aborter.abort(), 150000);
  try {
    // Large responses may fail during transfer or when Cache Storage consumes the stream.
    // Keep the first pass streaming and retry that file with a complete response body.
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        if (current !== generation) return;
        const response = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: aborter.signal });
        const type = response.headers.get('Content-Type');
        if (!response.ok || !type?.toLowerCase().includes('json')) {
          await response.body?.cancel();
          throw new Error(`Encrypted file is unavailable (${response.status}).`);
        }
        const stored = attempt === 0 ? response : new Response(await response.blob(), {
          headers: { 'Content-Type': type },
        });
        if (current === generation) await cache.put(url, stored);
        return;
      } catch (error) {
        if (current !== generation) return;
        if (attempt === 2 || aborter.signal.aborted) throw error;
        await new Promise(resolve => setTimeout(resolve, 250 * (attempt + 1)));
      }
    }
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
  const workers = await Promise.allSettled([copyFiles(), copyFiles(), copyFiles()]);
  if (current !== generation) return { type: 'unavailable' };
  const failed = workers.find(worker => worker.status === 'rejected');
  if (failed) throw failed.reason;
  await pruneVault(cache);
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
    if (await caches.has(kept)) await pruneVault(await caches.open(kept));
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
  else if (path.startsWith('vault/')) event.respondWith(new Response(null, { status: 404 }));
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
    if (!preparing) {
      preparing = storeVault().catch(error => ({ type: 'unavailable', reason: error.message }))
        .finally(() => { preparing = null; });
    }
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
