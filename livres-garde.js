// livres-garde.js — Signets, notes, dernière lecture et réglages de la bibliothèque : sur cet appareil, une copie par compte.
// Après une déconnexion, un autre compte ne voit jamais les notes du premier.
const CLE = 'nour_livres:', qui = () => { try { return localStorage.getItem('nour_owner') || ''; } catch (e) { return ''; } };
let secours = null; export let sansMemoire = false;
const brut = q => { try { return JSON.parse(localStorage.getItem(CLE + q)); } catch (e) { return null; } };
const neuf = () => ({ lus: [], signets: [], notes: [], signales: [], r: {} });
const sain = o => { const n = neuf(); if (o && typeof o === 'object') for (const k in n) if (Array.isArray(n[k]) ? Array.isArray(o[k]) : o[k] && typeof o[k] === 'object') n[k] = o[k]; return n; };
const poser = (q, o) => { try { localStorage.setItem(CLE + q, JSON.stringify(o)); sansMemoire = false; secours = null; } catch (e) { sansMemoire = true; secours = o; } };
const unir = (a, b, cle) => { const m = new Map(); for (const x of [...a, ...b].sort((x, y) => (x.t || 0) - (y.t || 0))) m.set(cle(x), x); return [...m.values()].sort((x, y) => (y.t || 0) - (x.t || 0)); };
export function lire() {
  const q = qui(); if (secours) return secours; let o = sain(brut(q));
  if (q && brut('')) { const l = sain(brut('')); o = { lus: unir(o.lus, l.lus, x => x.id), signets: unir(o.signets, l.signets, x => x.id + '/' + x.p), notes: unir(o.notes, l.notes, x => x.id + '/' + x.p), signales: [...o.signales, ...l.signales], r: { ...l.r, ...o.r } }; poser(q, o); if (!sansMemoire) localStorage.removeItem(CLE); }      // commencées sans compte, elles rejoignent le premier compte connecté
  return o;
}
export const changer = f => { const o = lire(); f(o); poser(qui(), o); return o; };
export const lu = (id, p, part) => changer(o => { o.lus = [{ id, p, part, t: Date.now() }, ...o.lus.filter(x => x.id !== id)].slice(0, 30); });
export const signet = (id, p) => lire().signets.some(x => x.id === id && x.p === p);
export const basculerSignet = (id, p) => changer(o => { const n = o.signets.length; o.signets = o.signets.filter(x => !(x.id === id && x.p === p)); if (o.signets.length === n) o.signets.unshift({ id, p, t: Date.now() }); });
export const note = (id, p) => lire().notes.find(x => x.id === id && x.p === p)?.x || '';
export const noter = (id, p, x) => changer(o => { o.notes = o.notes.filter(n => !(n.id === id && n.p === p)); if (x.trim()) o.notes.unshift({ id, p, x: x.trim().slice(0, 4000), t: Date.now() }); });
export const regler = r => changer(o => { Object.assign(o.r, r); });
export const effacer = q => { try { localStorage.removeItem(CLE + q); } catch (e) {} };
