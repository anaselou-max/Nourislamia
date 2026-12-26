// imam-garde.js — La bibliothèque de l'imam : prêches gardés sur l'appareil, lecture sans connexion, sauvegarde facultative dans le compte.
const BASE = new URL('.', import.meta.url), NOM = 'nour_imam', CHOIX = 'nour_imam_nuage';
let base = null; export let sansMemoire = false; const secours = new Map();
const attendre = r => new Promise((ok, non) => { r.onsuccess = () => ok(r.result); r.onerror = () => non(r.error); });
const ouvrir = () => (base ||= new Promise((ok, non) => {
  const r = indexedDB.open(NOM, 1); r.onupgradeneeded = () => r.result.createObjectStore('preches', { keyPath: 'id' });
  r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); base = null; }; ok(r.result); }; r.onerror = () => non(r.error); r.onblocked = () => non(new Error('bloquée'));
}).catch(e => { base = null; throw e; }));
const magasin = async (mode, f) => { const b = await ouvrir(), t = b.transaction('preches', mode), r = await attendre(f(t.objectStore('preches'))); if (mode === 'readwrite') await new Promise((ok, non) => { t.oncomplete = ok; t.onerror = t.onabort = () => non(t.error); }); return r; };
// Un prêche supprimé laisse une trace vide, pour que la sauvegarde l'efface aussi sur les autres appareils
export async function tous(avecTraces = false) {
  let l; try { l = await magasin('readonly', s => s.getAll()); } catch (e) { sansMemoire = true; l = [...secours.values()]; }
  return l.filter(p => avecTraces || !p.efface).sort((a, b) => b.t - a.t);
}
export async function garder(p, dater = true) {
  if (dater) p.t = Date.now(); const copie = JSON.parse(JSON.stringify(p));
  try { await magasin('readwrite', s => s.put(copie)); navigator.storage?.persist?.().catch(() => {}); } catch (e) { sansMemoire = true; secours.set(p.id, copie); }
  if (dater) plusTard(); return p;
}
export const effacer = id => garder({ id, efface: true });
export const lire = async id => (await tous()).find(p => p.id === id);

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
// Fonction pure : ce qu'il faut envoyer et recevoir
export function comparer(ici, labas) {
  const la = new Map(labas.map(x => [x.id, x.t])), moi = new Map(ici.map(x => [x.id, x.t]));
  return { envoyer: ici.filter(p => (la.get(p.id) ?? -1) < p.t).map(p => p.id), recevoir: labas.filter(x => (moi.get(x.id) ?? -1) < x.t).map(x => x.id) };
}
export function synchroniser() {
  return (course ||= (async () => {
    const c = await compte(); if (!c) throw new Error('compte'); const T = c.sb.from('nour_sync_preches'), dire = r => { if (r.error) throw new Error(r.error.message); return r.data; };
    const ici = await tous(true), labas = dire(await T.select('id,t')), { envoyer, recevoir } = comparer(ici, labas);
    for (const id of envoyer) { const p = ici.find(x => x.id === id); dire(await c.sb.from('nour_sync_preches').upsert({ user_id: c.id, id, t: p.t, d: p.efface ? null : p })); }
    for (let i = 0; i < recevoir.length; i += 20) for (const x of dire(await c.sb.from('nour_sync_preches').select('id,t,d').in('id', recevoir.slice(i, i + 20)))) await garder(x.d ? { ...x.d, id: x.id, t: x.t } : { id: x.id, t: x.t, efface: true }, false);
    return recevoir.length;
  })().finally(() => { course = null; }));
}
