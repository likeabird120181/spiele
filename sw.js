/* Neue Fassung aus dem Netz, sonst die zuletzt gespeicherte: So läuft der Leitstand auch offline. */
const C='leitstand',D=['./','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(D)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C),k=r.mode==='navigate'&&!new URL(r.url).pathname.includes('/geschichten/')?'./':r;try{const a=await fetch(r,{cache:'no-cache',signal:AbortSignal.timeout(8000)});if(a.ok)e.waitUntil(c.put(k,a.clone()));return a}catch(x){const a=await c.match(k);if(a)return a;throw x}})())});
