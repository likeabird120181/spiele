/* Eigener Geltungsbereich, damit der Speicher des Spieleportals unberührt bleibt. */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
