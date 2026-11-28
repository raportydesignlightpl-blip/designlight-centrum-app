const W='dl-centrum-28e1eabda8b0',P=["./", "index.html", "narzedzia.js", "manifest.webmanifest", "apple-touch-icon.png", "ikona.png", "ikona-192.png", "ikona-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(W).then(c=>c.addAll(P)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dl-centrum-')&&x!==W).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname)||u.pathname.includes('/ewidencja/'))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(W).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))))});
