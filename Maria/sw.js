"use strict";

importScripts("./offline-assets.js");

const cacheName = "maria-" + self.MARIA_CACHE_VERSION;
const shell = self.MARIA_SHELL;
let saving = false;

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName)
    .then(cache => cache.addAll(shell.map(path => new Request(new URL(path, self.registration.scope), {cache: "reload"}))))
    .then(() => self.skipWaiting()));
});

self.addEventListener("activate", event => {
  event.waitUntil(
    self.clients.claim().then(() => caches.keys())
      .then(keys => Promise.all(keys.filter(key => key.startsWith("maria-") && key !== cacheName).map(key => caches.delete(key))))
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (url.pathname.endsWith("/sw.js") || url.pathname.endsWith("/offline-assets.js")) return;
  // Resolve a new deployment through its versioned entry page. Never mix revisions in one document.
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(cacheName);
      const local = await cache.match("./index.html");
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 2000);
      try {
        const fresh = await fetch(request, {cache:"no-cache", signal:controller.signal});
        if (fresh.ok && fresh.headers.get("content-type")?.includes("text/html")) return fresh;
        return local || fresh;
      } catch {
        return local || Response.error();
      } finally { clearTimeout(id); }
    })());
    return;
  }
  event.respondWith(caches.open(cacheName).then(async cache => {
    const stored = await cache.match(request);
    if (stored) return stored;
    try {
      const response = await fetch(request);
      if (response.ok && response.type === "basic") await cache.put(request, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      return Response.error();
    }
  }));
});

self.addEventListener("message", event => {
  if (event.data?.type !== "cache-library" || !event.ports[0]) return;
  const port = event.ports[0];
  if (saving) {
    port.postMessage({ type: "done", failed: 1 });
    return;
  }
  const assets = Array.from(new Set(event.data.assets ?? []));
  const urls = assets.filter(path => /^media\/(?:(?:dorie|rose|maria)\/)?[a-z\d][a-z\d._-]*\.webp$/i.test(path));
  event.waitUntil((async () => {
    let loaded = 0;
    let failed = assets.length - urls.length;
    saving = true;
    try {
      const cache = await caches.open(cacheName);
      for (let i = 0; i < urls.length; i += 12) {
        await Promise.all(urls.slice(i, i + 12).map(async url => {
          try {
            if (!(await cache.match(url))) await cache.add(url);
            loaded++;
          } catch {
            failed++;
          }
        }));
        if (i % 36 === 0 || i + 12 >= urls.length) port.postMessage({ type: "progress", loaded });
      }
    } catch {
      failed++;
    } finally {
      saving = false;
      port.postMessage({ type: "done", failed });
      port.close();
    }
  })());
});
