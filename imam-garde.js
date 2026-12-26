// imam-garde.js — La bibliothèque de l'imam : prêches gardés sur l'appareil, lecture sans connexion, sauvegarde facultative dans le compte.
const BASE = new URL('.', import.meta.url), NOM = 'nour_imam', CHOIX = 'nour_imam_nuage', QUI = 'nour_imam_qui';
let base = null; export let sansMemoire = false; const secours = new Map();
const attendre = r => new Promise((ok, non) => { r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const ouvrir = () => (base ||= new Promise((ok, non) => {
  const r = indexedDB.open(NOM, 1); r.onupgradeneeded = () => r.result.createObjectStore('preches', { keyPath: 'id' });
  r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); base = null; }; ok(r.result); }; r.onerror = () => non(r.error); r.onblocked = () => non(new Error('bloquée'));
}).catch(e => { base = null; throw e; }));
const magasin = async (mode, f) => { const b = await ouvrir(), t = b.transaction('preches', mode), r = await attendre(f(t.objectStore('preches'))); if (mode === 'readwrite') await new Promise((ok, non) => { t.oncomplete = ok; t.onerror = t.onabort = () => non(t.error); }); return r; };
// Chaque prêche porte le compte qui l'a écrit : après une déconnexion il reste sur l'appareil, invisible pour un autre compte, et revient avec le sien
const lireCle = k => { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }, moi = () => lireCle(QUI);
const mien = p => !p.qui || p.qui === moi();
export async function suis(id) {
  if (!id || id === moi()) return; if (moi()) choisirNuage(false); try { localStorage.setItem(QUI, id); } catch (e) { return; }
  for (const p of await tous(true)) if (!p.qui) await garder({ ...p, qui: id }, false);
}
// À la déconnexion : ce qui est sauvegardé en ligne quitte l'appareil ; le reste attend le retour du même compte. effacer : le compte lui-même est supprimé
export async function partir(effacer) {
  let parti = !!effacer; if (!parti && nuage()) { try { await Promise.race([synchroniser(), new Promise((ok, non) => setTimeout(non, 15000))]); parti = true; } catch (e) {} }
  if (parti) for (const p of await tous(true)) if (p.qui === moi()) await magasin('readwrite', s => s.delete(p.id)).catch(() => {});
}
// Un prêche supprimé laisse une trace vide, pour que la sauvegarde l'efface aussi sur les autres appareils
export async function tous(avecTraces = false) {
  let l; try { l = await magasin('readonly', s => s.getAll()); } catch (e) { sansMemoire = true; l = []; }
  l = [...l.filter(p => !secours.has(p.id)), ...secours.values()];                       // écriture refusée : la version en mémoire est la bonne
  return l.filter(p => mien(p) && (avecTraces || !p.efface)).sort((a, b) => b.t - a.t);
}
export async function garder(p, dater = true) {
  if (dater) { await reunir(p); p.t = Date.now(); } p.qui ||= moi(); const copie = JSON.parse(JSON.stringify(p));
  try { await magasin('readwrite', s => s.put(copie)); secours.delete(p.id); navigator.storage?.persist?.().catch(() => {}); } catch (e) { sansMemoire = true; secours.set(p.id, copie); }
  if (dater) suivre(p);
  if (dater) plusTard(); return p;
}
export const effacer = id => garder({ id, efface: true });
export const lire = async id => { const p = (await tous()).find(x => x.id === id); if (p) suivre(p); return p; };
// Le même prêche ouvert deux fois (autre onglet, autre appareil) : ce qui n'a pas été touché ici est repris de la version enregistrée entre-temps
const vus = new Map(), suivre = p => { if (!p.efface) vus.set(p.id, JSON.parse(JSON.stringify(p))); }, egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export function fondre(p, avant, autre) {
  for (const k of ['titre', 'rythme', 'date']) if (egal(p[k], avant[k])) p[k] = autre[k];
  for (const s of Object.keys(autre.corps)) if (egal(p.corps[s], avant.corps[s])) p.corps[s] = autre.corps[s];
  p.refs = { ...autre.refs, ...p.refs }; return p;
}
async function reunir(p) { const avant = vus.get(p.id); if (!avant || p.efface) return; const autre = (await tous()).find(x => x.id === p.id); if (autre && autre.t > avant.t) fondre(p, avant, autre); }

// ── LECTURE SANS CONNEXION ── le strict nécessaire est copié ; en ligne, le site répond toujours en premier (sw.js)
export async function horsConnexion(langues, chemins) {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return false;
  const ici = performance.getEntriesByType('resource').map(r => r.name).filter(u => u.startsWith(BASE.href) && !/\/(api|assets\/(livre|rites|arabe|coran\/[^U]))/.test(u));
  try {
    await navigator.serviceWorker.register(new URL('sw.js', BASE)); const sw = (await navigator.serviceWorker.ready).active;
    sw.postMessage({ garder: [...new Set([BASE.href, ...ici, ...chemins.map(c => new URL(c, BASE).href)])] }); return true;
  } catch (e) { return false; }
}

// ── SAUVEGARDE ── éteinte tant que l'imam ne l'a pas choisie ; la version la plus récente l'emporte
export const nuage = () => { try { return localStorage.getItem(CHOIX) === '1'; } catch (e) { return false; } };
export const choisirNuage = oui => { try { oui ? localStorage.setItem(CHOIX, '1') : localStorage.removeItem(CHOIX); } catch (e) {} };
let delai = 0, course = null;
const plusTard = () => { clearTimeout(delai); if (nuage()) delai = setTimeout(() => synchroniser().catch(() => {}), 2500); };
export const compte = async () => (await window.NourAccount?.acces?.().catch(() => null)) || null;
// Ce qui revient du compte est revérifié : un identifiant ou une langue d'une autre forme n'entre pas sur l'appareil
export const sain = x => /^[a-z0-9]{1,64}$/.test(x.id) && (!x.d || (/^[a-z]{2,3}(-[A-Z][a-z]{3})?$/.test(x.d.lang) && !!x.d.corps && typeof x.d.corps === 'object'));
// Fonction pure : ce qu'il faut envoyer et recevoir
export function comparer(ici, labas) {
  const la = new Map(labas.map(x => [x.id, x.t])), moi = new Map(ici.map(x => [x.id, x.t]));
  return { envoyer: ici.filter(p => (la.get(p.id) ?? -1) < p.t).map(p => p.id), recevoir: labas.filter(x => (moi.get(x.id) ?? -1) < x.t).map(x => x.id) };
}
export function synchroniser() {
  return (course ||= (async () => {
    const c = await compte(); if (!c) throw new Error('compte'); await suis(c.id); const T = c.sb.from('nour_sync_preches'), dire = r => { if (r.error) throw new Error(r.error.message); return r.data; };
    const ici = await tous(true), labas = dire(await T.select('id,t')), { envoyer, recevoir } = comparer(ici, labas);
    for (const id of envoyer) { const p = ici.find(x => x.id === id); dire(await c.sb.from('nour_sync_preches').upsert({ user_id: c.id, id, t: p.t, d: p.efface ? null : p })); }
    for (let i = 0; i < recevoir.length; i += 20) for (const x of dire(await c.sb.from('nour_sync_preches').select('id,t,d').in('id', recevoir.slice(i, i + 20)))) if (sain(x)) await garder(x.d ? { ...x.d, id: x.id, t: x.t, qui: c.id } : { id: x.id, t: x.t, efface: true, qui: c.id }, false);
    return recevoir.length;
  })().finally(() => { course = null; }));
}
