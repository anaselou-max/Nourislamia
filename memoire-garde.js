// memoire-garde.js — Où vit la progression de « Mémoriser » : sur l'appareil, et dans le compte seulement si la personne l'a choisi.
// Une copie par compte : après une déconnexion, un autre compte ne voit jamais la progression du premier.
import { neuf, sain, fusionner } from './memoire-calcul.js';
const CLE = 'memorisation:', TABLE = 'nour_sync_memoire', moi = () => { try { return localStorage.getItem('nour_owner') || ''; } catch (e) { return ''; } };
export let sansMemoire = false; let secours = null;
const brut = q => { try { return JSON.parse(localStorage.getItem(CLE + q)); } catch (e) { return null; } };
const poser = (q, o) => { try { localStorage.setItem(CLE + q, JSON.stringify(o)); sansMemoire = false; secours = null; } catch (e) { sansMemoire = true; secours = o; } };
const oter = q => { try { localStorage.removeItem(CLE + q); } catch (e) {} };
const canon = v => (v && typeof v === 'object' && !Array.isArray(v) ? Object.keys(v).sort().map(k => [k, canon(v[k])]) : v), egal = (a, b) => JSON.stringify(canon(a)) === JSON.stringify(canon(b));

// La progression commencée sans compte rejoint le compte à la première connexion
export function lire() {
  const q = moi(); let o = secours || brut(q);
  if (q) { const libre = brut(''); if (libre) { o = { ...fusionner(sain(o), sain(libre)), n: o?.n || 0 }; poser(q, o); if (!sansMemoire) oter(''); } }
  return sain(o);
}
// n : 0 sans sauvegarde, 1 demandée, 2 déjà faite une fois
export const nuage = () => (secours || brut(moi()))?.n || 0;
// Une autre page ouverte a pu avancer entre-temps : on réunit avant d'écrire
export function garder(E, n = nuage()) { const q = moi(), o = fusionner(E, sain(secours || brut(q))); poser(q, { ...o, n }); plusTard(); return o; }

let delai = 0, course = null;
const plusTard = () => { clearTimeout(delai); if (nuage()) delai = setTimeout(() => synchroniser().catch(() => {}), 3000); };
export const compte = async () => (await globalThis.NourAccount?.acces?.().catch(() => null)) || null;
const dire = r => { if (r.error) throw Object.assign(new Error(r.error.message), { code: r.error.code }); return r.data; };
export const synchroniser = () => (course ||= accorder().finally(() => { course = null; }));
async function accorder() {
  clearTimeout(delai); const c = await compte(), q = moi(); if (!c || c.id !== q) throw new Error('compte');
  for (let essai = 0; essai < 4; essai++) {
    const la = dire(await c.sb.from(TABLE).select('t,d').eq('user_id', q).maybeSingle());
    if (moi() !== q || !nuage()) return false;
    if (!la && nuage() === 2) { garder(lire(), 0); return false; }                     // effacée depuis un autre appareil : on ne la remet pas en ligne
    const E = la ? fusionner(lire(), sain(la.d)) : lire();
    if (!la) { const r = await c.sb.from(TABLE).insert({ user_id: q, t: Date.now(), d: E }); if (r.error?.code === '23505') continue; dire(r); }
    else if (!egal(E, la.d)) { if (!dire(await c.sb.from(TABLE).update({ t: Math.max(Date.now(), +la.t + 1), d: E }).eq('user_id', q).eq('t', la.t).select('t')).length) continue; }      // un autre appareil a écrit entre-temps
    if (moi() !== q || !nuage()) return false;
    poser(q, { ...fusionner(E, lire()), n: 2 }); return true;
  }
  throw new Error('occupé');
}
export async function choisirNuage(oui) {
  if (oui) { if (!(await compte())) throw new Error('compte'); garder(lire(), 1); return synchroniser(); }
  await course?.catch(() => {}); const c = await compte(); if (!c) throw new Error('compte');
  dire(await c.sb.from(TABLE).delete().eq('user_id', c.id)); garder(lire(), 0); return true;
}
// Déconnexion. effacer : le compte est supprimé ; rendre : rien du compte n'était en ligne, tout reste visible sur le téléphone
export async function partir(q, { effacer, rendre } = {}) {
  clearTimeout(delai); const o = brut(q); if (!q || !o) return;
  if (effacer) return oter(q);
  if (o.n) try { if (await Promise.race([synchroniser(), new Promise((ok, non) => setTimeout(non, 10000))])) return oter(q); } catch (e) {}
  if (rendre) { poser('', { ...fusionner(sain(brut(q)), sain(brut(''))), n: 0 }); if (!sansMemoire) oter(q); }
}
export const vide = E => !Object.values(E.p).some(p => !p.x);
export { neuf };
