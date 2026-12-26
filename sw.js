// sw.js — Permet d'ouvrir l'app et les prêches enregistrés sans connexion (Espace Imam).
// En ligne, rien ne change : le réseau répond toujours en premier. La copie ne sert que s'il manque ou tarde trop.
// Inscrit seulement après l'enregistrement d'un prêche (imam-garde.js). Aucune réponse de /api/ n'est copiée.
const CACHE = 'nour-imam-1', ATTENTE = 5000;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('message', e => {
  const l = e.data && e.data.garder; if (!Array.isArray(l)) return;
  e.waitUntil(caches.open(CACHE).then(async c => {
    // La même adresse peut porter une empreinte différente après une mise à jour : l'ancienne copie est remplacée
    await Promise.all(l.filter(u => new URL(u).origin === location.origin && !new URL(u).pathname.startsWith('/api/')).map(async u => { try { const r = await fetch(u, { cache: 'no-cache' }); if (r.ok && r.type === 'basic') { await c.delete(u, { ignoreSearch: true }); await c.put(u, r); } } catch (x) {} }));
    if (e.source) e.source.postMessage({ horsConnexion: true });
  }));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || e.request.headers.has('range')) return;
  e.respondWith((async () => {
    const copie = () => caches.open(CACHE).then(c => c.match(e.request.mode === 'navigate' ? new URL('./', self.registration.scope).href : e.request, { ignoreSearch: true }));
    const reseau = fetch(e.request); let delai;
    const tard = new Promise(ok => { delai = setTimeout(() => copie().then(r => r && ok(r)), ATTENTE); });
    try { return await Promise.race([reseau, tard]); }
    catch (x) { const r = await copie(); if (r) return r; throw x; }
    finally { clearTimeout(delai); reseau.catch(() => {}); }
  })());
});
