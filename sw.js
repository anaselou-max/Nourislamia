// sw.js — Ouvre l'app sans connexion : ce qui a déjà été ouvert, le Coran une fois feuilleté, et les prêches enregistrés.
// En ligne, rien ne change : le réseau répond toujours en premier. La copie ne sert que s'il manque ou tarde trop.
// Inscrit par index.html (Nour.horsLigne). Aucune réponse de /api/ n'est copiée, ni aucun enregistrement sonore.
const CACHE = 'nour-imam-1', ATTENTE = 5000, SANS = /\/(api|assets\/arabe\/voix)\//;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
const marque = r => r.headers.get('etag') || r.headers.get('last-modified') || '';
// La même adresse peut porter une empreinte différente après une mise à jour : l'ancienne copie est remplacée
async function ranger(c, u, r) {
  if (!r.ok || r.type !== 'basic') return;
  const deja = await c.match(u); if (deja && marque(r) && marque(deja) === marque(r)) return;
  await c.delete(u, { ignoreSearch: true }); await c.put(u, r);
}
self.addEventListener('message', e => {
  const l = e.data && e.data.garder; if (!Array.isArray(l)) return;
  e.waitUntil(caches.open(CACHE).then(async c => {
    const reste = l.filter(u => new URL(u).origin === location.origin && !SANS.test(new URL(u).pathname)); let manque = 0;
    // Quelques fichiers à la fois ; une adresse avec empreinte (?v=) déjà copiée n'est pas redemandée
    await Promise.all([1, 2, 3, 4].map(async () => { for (let u; (u = reste.shift());) try { if (/[?&]v=/.test(u) && await c.match(u)) continue; const r = await fetch(u, { cache: 'no-cache' }); if (!r.ok) manque++; await ranger(c, u, r); } catch (x) { manque++; } }));
    if (e.source) e.source.postMessage({ horsConnexion: !manque });
  }));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || SANS.test(u.pathname) || e.request.headers.has('range')) return;
  const page = e.request.mode === 'navigate', accueil = new URL('./', self.registration.scope).href, cle = page ? accueil : e.request.url;
  if (page && u.pathname !== new URL(accueil).pathname && !/\/index\.html$/.test(u.pathname)) return;
  e.respondWith((async () => {
    const copie = () => caches.open(CACHE).then(c => c.match(cle, { ignoreSearch: true }));
    const reseau = fetch(e.request); let delai;
    e.waitUntil(reseau.then(r => { const d = r.clone(); return caches.open(CACHE).then(c => ranger(c, cle, d)); }).catch(() => {}));
    const tard = new Promise(ok => { delai = setTimeout(() => copie().then(r => r && ok(r)), ATTENTE); });
    try { return await Promise.race([reseau, tard]); }
    catch (x) { const r = await copie(); if (r) return r; throw x; }
    finally { clearTimeout(delai); }
  })());
});
