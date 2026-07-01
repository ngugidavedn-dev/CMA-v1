const CACHE="cma-members-v1";
const ASSETS=["/","/index.html","/manifest.json"];
const TIMEOUT_MS=4000;
self.addEventListener("install",e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS).catch(()=>{})));
  self.skipWaiting();
});
self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));
  self.clients.claim();
});
function timeout(ms){return new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),ms));}
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  e.respondWith(
    Promise.race([fetch(e.request),timeout(TIMEOUT_MS)])
      .then(r=>{
        if(r&&r.status===200){var rc=r.clone();caches.open(CACHE).then(c=>c.put(e.request,rc));}
        return r;
      })
      .catch(()=>caches.match(e.request).then(cached=>{
        if(cached)return cached;
        return fetch(e.request).catch(()=>caches.match("/index.html"));
      }))
  );
});
