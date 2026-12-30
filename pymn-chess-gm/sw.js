/* PYMN 7.1 | Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. No use or copying without prior written authorization. See LICENSES.txt. */
// developed by peymaan abedinpour peymaanabedinpour.ir
const scopeKey='pymn71@'+self.registration.scope+'@';
const id=scopeKey+'9d71000a77747431',files=["LICENSES.txt","app.css","app.js","app.webmanifest","assets/YekanBakhFaNum-Bold.ttf","assets/YekanBakhFaNum-ExtraBold.ttf","assets/YekanBakhFaNum-Regular.ttf","assets/castle.wav","assets/check.wav","assets/chess.js","assets/end.wav","assets/masters.png","assets/move.wav","assets/pymn-fast.js","assets/pymn-js.js","assets/pymn-wordmark.svg","assets/rook-180.png","assets/rook-192.png","assets/rook-512.png","assets/rook.png","assets/start.wav","assets/take.wav","engine.js","index.html","masters.css","masters.html","palettes.css","review-core.js","storage.js","studio.css","studio.js"];
const manifest=files.map(v=>new URL(v,self.registration.scope).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(id);
 await store.addAll(manifest.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const old of await caches.keys())if(old.startsWith(scopeKey)&&old!==id)await caches.delete(old);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const u=new URL(event.request.url);u.search='';u.hash='';
 let key=u.href===self.registration.scope?new URL('index.html',self.registration.scope).href:u.href;
 if(!manifest.includes(key))return;
 event.respondWith((async()=>{
   const hit=await (await caches.open(id)).match(key);
   if(!hit)return fetch(event.request);
   const range=event.request.headers.get('range');
   if(!range||!key.endsWith('.wav'))return hit;
   const m=/^bytes=([0-9]+)-([0-9]*)$/i.exec(range);
   if(!m)return hit;
   const buf=await hit.arrayBuffer(),n=buf.byteLength,first=+m[1],last=m[2]?Math.min(+m[2],n-1):n-1;
   if(first>=n||last<first)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
   return new Response(buf.slice(first,last+1),{status:206,headers:{'Content-Type':'audio/wav','Content-Length':String(last-first+1),'Content-Range':'bytes '+first+'-'+last+'/'+n,'Accept-Ranges':'bytes'}})
 })());
});
