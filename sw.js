const CACHE='riri-v4.20-20261229-completion-date-1';
const HOME='./index.html';
const extras=['./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.add(new Request(HOME,{cache:'reload'}));
 await Promise.all(extras.map(path=>cache.add(new Request(path,{cache:'reload'})).catch(()=>{})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('riri-v')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate'){
  e.respondWith(fetch(req,{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('network');return r}).catch(()=>caches.open(CACHE).then(c=>c.match(HOME))));
  return;
 }
 e.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(r=>r||fetch(req)));
});
