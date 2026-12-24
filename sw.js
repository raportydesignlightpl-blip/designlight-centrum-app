/* DesignLight Centrum – uruchamianie z kopii zapisanej w urządzeniu (Centrum i Ewidencja).
   Okno NIGDY nie jest otwierane wprost z sieci: przekierowanie, nieaktualne ciasteczka czy strona blokady nie mają jak
   wywołać błędu „zbyt wiele przekierowań / usuń pliki cookie” (ERR_TOO_MANY_REDIRECTS). Nie zmieniać na „najpierw sieć”.
   Nowa wersja: inna treść sw.js → pobranie i sprawdzenie kompletu w tle → działa od następnego otwarcia. */
const W = 'dl-centrum-8e8c5284e717', P = ["index.html", "narzedzia.js", "manifest.webmanifest", "apple-touch-icon.png", "ikona.png", "ikona-192.png", "ikona-512.png", "ewidencja/index.html", "ewidencja/manifest.webmanifest", "ewidencja/apple-touch-icon.png", "ewidencja/ikona.png", "ewidencja/ikona-192.png", "ewidencja/ikona-512.png"];
const BAZA = new URL(self.registration.scope), adres = n => new URL(n, BAZA).href;
/* znak rozpoznawczy: cudza strona (np. blokada sieci) nie zostanie zapisana zamiast Centrum */
const ZNAK = {'index.html': '<title>DesignLight', 'ewidencja/index.html': '<title>Ewidencja towaru'};
/* bez ciasteczek, z pominięciem pamięci przeglądarki, bez podążania za przekierowaniami */
async function pobierz(n){
 const r = await fetch(adres(n), {cache: 'reload', credentials: 'omit', redirect: 'error'});
 if (!r.ok) throw new Error(n + ' ' + r.status);
 if (ZNAK[n] && !(await r.clone().text()).includes(ZNAK[n])) throw new Error(n + ' – to nie jest strona Centrum');
 return r;
}
self.addEventListener('install', e => e.waitUntil((async () => {
 const c = await caches.open(W);
 await Promise.all(P.map(async n => c.put(adres(n), await pobierz(n))));   /* brak choćby jednego pliku = zostaje poprzednia wersja */
 await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
 for (const k of await caches.keys()) if (k.startsWith('dl-centrum-') && k !== W) await caches.delete(k);
 await self.clients.claim();
})()));
const AWARIA = '<!DOCTYPE html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>DesignLight – łączenie</title>'
 + '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#58585A;color:#fff;font:18px sans-serif;text-align:center"><div><p>Chwilowy brak połączenia. Próbuję ponownie…</p>'
 + '<button onclick="location.reload()" style="padding:12px 24px;border:0;border-radius:8px;background:#FCEA0D;font:inherit">Spróbuj teraz</button></div><script>setTimeout(()=>location.reload(),10000)</scr' + 'ipt>';
async function podaj(n){
 const c = await caches.open(W), z = await c.match(adres(n));
 if (z) return z;
 const r = await pobierz(n); await c.put(adres(n), r.clone()); return r;   /* kopia zniknęła – odtwarzamy */
}
self.addEventListener('fetch', e => {
 const u = new URL(e.request.url);
 if (e.request.method !== 'GET' || u.origin !== BAZA.origin || !u.pathname.startsWith(BAZA.pathname)) return;
 const n = u.pathname.slice(BAZA.pathname.length);
 if (e.request.mode === 'navigate') {
  e.respondWith(podaj(/^ewidencja(\/|$)/.test(n) ? 'ewidencja/index.html' : 'index.html')
   .catch(() => new Response(AWARIA, {status: 503, headers: {'Content-Type': 'text/html; charset=utf-8'}})));
 } else if (P.includes(n)) e.respondWith(podaj(n).catch(() => Response.error()));
});
