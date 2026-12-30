// developed by peymaan abedinpour peymaanabedinpour.ir
// Copyright (c) 2026 Peymaan Abedinpour. All rights reserved. Proprietary PYMN code.
const scopeKey='pymn6@'+self.registration.scope+'@';
const id=scopeKey+'bcc03a4caeacc11f',files=["LICENSES.txt","app.css","app.js","app.webmanifest","arena.css","assets/YekanBakhFaNum-Bold.ttf","assets/YekanBakhFaNum-ExtraBold.ttf","assets/YekanBakhFaNum-Regular.ttf","assets/castle.wav","assets/check.wav","assets/chess.js","assets/eco.js","assets/end.wav","assets/gm-js.js","assets/gm-packed.js","assets/masters.png","assets/move.wav","assets/pymn-js.js","assets/pymn-packed.js","assets/pymn-wordmark.svg","assets/rook-180.png","assets/rook-192.png","assets/rook-512.png","assets/rook.png","assets/start.wav","assets/take.wav","engine.js","index.html","library.css","library.js","masters.html","palettes.css","review-core.js","storage.js","strength.html","studio.css","studio.js","verification/styles-games.pgn"];
const hashes={"pymn": "26242b98ef1e", "gm": "97c39bc03da3"};
const url=path=>new URL(path,self.registration.scope).href;
if(typeof DecompressionStream!=='function')for(const k of Object.keys(hashes)){
 files[files.indexOf('assets/'+k+'-packed.js')]='assets/'+k+'-fast.js'
}
const manifest=files.map(url);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const store=await caches.open(id);
 const pending=new Set(manifest);
 for(const [k,h] of Object.entries(hashes)){
   const path=url('assets/'+k+'-packed.js');
   if(!pending.has(path))continue;
   const validated=await caches.match(path,{cacheName:scopeKey+'start-'+h});
   if(validated){await store.put(path,validated);pending.delete(path)}
 }
 // Defer compatibility runtimes until the board and primary engines are ready.
 for(const extra of [false,true]){
   const subset=[...pending].filter(v=>v.endsWith('-js.js')===extra);
   await store.addAll(subset.map(v=>new Request(v,{cache:'reload'})))
 }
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
