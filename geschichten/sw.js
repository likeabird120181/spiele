/* Neue Fassung aus dem Netz, sonst die gespeicherte. Die Modelle selbst legt web-llm im Browser ab. */
const C='geschichten',D=['./','worker.js','manifest.webmanifest','icon.png','vendor/web-llm.js','vendor/figtree.woff2','vendor/literata.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(D)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C),k=r.mode==='navigate'?'./':r;try{const a=await fetch(r,{cache:'no-cache',signal:AbortSignal.timeout(20000)});if(a.ok)e.waitUntil(c.put(k,a.clone()));return a}catch(x){const a=await c.match(k);if(a)return a;throw x}})())});
