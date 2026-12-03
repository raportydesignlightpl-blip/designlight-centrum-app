const W='dl-centrum-3107f9da58b2',P=["./", "index.html", "narzedzia.js", "manifest.webmanifest", "apple-touch-icon.png", "ikona.png", "ikona-192.png", "ikona-512.png"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(W).then(c=>c.addAll(P)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('dl-centrum-')&&x!==W).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname)||u.pathname.includes('/ewidencja/'))return;
 // najpierw sieć; gdy jej brak albo odpowiada dłużej niż 4 s (słaby zasięg) – kopia z pamięci telefonu
 const z=()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'));
 e.respondWith(new Promise(ok=>{let jest=false;const daj=r=>{if(!jest&&r){jest=true;ok(r)}};
  const t=setTimeout(()=>z().then(daj),4000);
  fetch(e.request).then(r=>{clearTimeout(t);if(r.ok&&!r.redirected){const k=r.clone();caches.open(W).then(c=>c.put(e.request,k));daj(r)}
   /* przekierowanie albo błąd (np. strona logowania sieci firmowej) – nie wpuszczamy go do okna, tylko kopia z pamięci */
   else if(r.type==='opaqueredirect'||r.redirected||e.request.mode==='navigate')z().then(c=>daj(c||r));else daj(r)})
   .catch(()=>{clearTimeout(t);z().then(r=>daj(r||Response.error()))})}))});
