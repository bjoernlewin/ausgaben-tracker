// Startet sofort aus dem Gerätespeicher und holt neue Fassungen im Hintergrund.
const CACHE='ausgaben-tracker-v4';
const FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
// nur eigene alte Fassungen löschen, andere Apps auf derselben Adresse nicht anfassen
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('ausgaben-tracker-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  const key=e.request.mode==='navigate'?'./':e.request;
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(key);
    const net=fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
