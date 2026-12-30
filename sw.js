/* Neue Fassung aus dem Netz, sonst die zuletzt gespeicherte: So läuft der Leitstand auch offline. */
const C='leitstand',D=['./','manifest.webmanifest','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(D)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C),k=r.mode==='navigate'?'./':r;const w=new AbortController(),t=setTimeout(()=>w.abort(),8000);try{const a=await fetch(r,{cache:'no-cache',signal:w.signal});clearTimeout(t);if(a.ok)e.waitUntil(c.put(k,a.clone()));return a}catch(x){const a=await c.match(k);if(a)return a;throw x}})())});
