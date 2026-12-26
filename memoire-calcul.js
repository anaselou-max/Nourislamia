// memoire-calcul.js — Les règles de « Mémoriser », sans écran ni réseau : quoi apprendre, quoi réviser, quand.
// Un verset est désigné par son rang dans le Coran (0 à 6235). x[rang] = [cran, jour de la prochaine révision, date du changement, jour d'apprentissage] ; cran -1 : effacé.
export const INTERVALLES = [1, 3, 7, 14, 30, 60], RYTHMES = [1, 3, 5, 10], ECOUTES = [3, 5, 10], PAR_SEANCE = 30, CONNUS_PAR_JOUR = 10, DERNIER = 6235;
export const jourDe = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);
export const dateDe = jour => { const d = new Date(jour * 864e5); return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 12); };
export const neuf = () => ({ p: {}, r: { rythme: 3, fois: 5, t: 0 }, x: {} });
export const su = (E, r) => !!E.x[r] && E.x[r][0] >= 0;

// Un verset qu'on vient d'apprendre revient le lendemain, quel que soit l'avis ; ensuite l'avis décide
export function juger(avant, avis, jour, t) {
  if (!avant || avant[0] < 0) return [0, jour + 1, t, jour];
  const c = avis === 'su' ? Math.min(INTERVALLES.length - 1, avant[0] + 1) : avis === 'hesite' ? Math.max(0, avant[0] - 1) : 0;
  return [c, jour + INTERVALLES[c], t, avant[3]];
}
// Revenir sur un avis : l'état d'avant, daté de maintenant pour l'emporter aussi sur les autres appareils
export const remettre = (avant, t) => (avant ? [avant[0], avant[1], t, avant[3]] : [-1, 0, t, 0]);

export const passages = E => Object.entries(E.p).filter(([, p]) => !p.x).map(([id, p]) => ({ id, d: p.d, f: p.f, t: p.t })).sort((a, b) => a.t - b.t || a.d - b.d);
const suite = (d, f) => Array.from({ length: f - d + 1 }, (_, i) => d + i);
export const appris = (E, { d, f }) => suite(d, f).filter(r => su(E, r)).length;
// combien : pour en apprendre davantage que le rythme du jour
export function nouveaux(E, jour, combien = Math.max(0, E.r.rythme - Object.values(E.x).filter(x => x[0] >= 0 && x[3] === jour).length)) {
  const l = new Set(); for (const { d, f } of passages(E)) for (let r = d; r <= f && l.size < combien; r++) if (!su(E, r)) l.add(r);
  return [...l];
}
export const aReviser = (E, jour) => Object.keys(E.x).map(Number).filter(r => su(E, r) && E.x[r][1] <= jour).sort((a, b) => E.x[a][1] - E.x[b][1] || a - b);
export const lotDuJour = (E, jour) => aReviser(E, jour).slice(0, PAR_SEANCE).sort((a, b) => a - b);
export const prochaine = E => { const l = Object.values(E.x).filter(x => x[0] >= 0).map(x => x[1]); return l.length ? Math.min(...l) : null; };

export function ajouter(E, d, f, t) { E.p[`${d}-${f}`] = { d, f, t }; return E; }
export function connaitre(E, d, f, jour, t) { ajouter(E, d, f, t); suite(d, f).filter(r => !su(E, r)).forEach((r, i) => { E.x[r] = [1, jour + Math.floor(i / CONNUS_PAR_JOUR), t, 0]; }); return E; }
export function retirer(E, id, t) {
  const { d, f } = E.p[id]; E.p[id] = { d, f, t, x: 1 }; const reste = passages(E);
  for (const r of suite(d, f)) if (su(E, r) && !reste.some(p => p.d <= r && r <= p.f)) E.x[r] = [-1, 0, t, 0];
  return E;
}

// Deux copies de la progression : pour chaque verset, chaque passage et les réglages, le changement le plus récent l'emporte
export function fusionner(a, b) {
  const recent = (x, y, t) => (!x ? y : !y ? x : t(y) > t(x) ? y : x), unir = (x, y, t) => Object.fromEntries([...new Set([...Object.keys(x), ...Object.keys(y)])].map(k => [k, recent(x[k], y[k], t)]));
  return { p: unir(a.p, b.p, o => o.t), r: recent(a.r, b.r, o => o.t), x: unir(a.x, b.x, o => o[2]) };
}
// Ce qui revient du téléphone ou du compte est revérifié ; ce qui n'a pas la bonne forme est laissé de côté
export function sain(o) {
  const E = neuf(), ent = (n, a, b) => Number.isInteger(n) && n >= a && n <= b, T = 1e14; if (!o || typeof o !== 'object') return E;
  for (const p of Object.values(o.p || {})) if (p && ent(p.d, 0, DERNIER) && ent(p.f, p.d, DERNIER) && ent(p.t, 0, T)) E.p[`${p.d}-${p.f}`] = { d: p.d, f: p.f, t: p.t, ...(p.x ? { x: 1 } : {}) };
  if (o.r && RYTHMES.includes(o.r.rythme) && ECOUTES.includes(o.r.fois) && ent(o.r.t, 0, T)) E.r = { rythme: o.r.rythme, fois: o.r.fois, t: o.r.t };
  for (const [k, x] of Object.entries(o.x || {})) if (/^\d{1,4}$/.test(k) && +k <= DERNIER && Array.isArray(x) && ent(x[0], -1, INTERVALLES.length - 1) && ent(x[1], 0, 1e6) && ent(x[2], 0, T) && ent(x[3], 0, 1e6)) E.x[+k] = x.slice(0, 4);
  return E;
}

// Les mots d'un verset ; un signe seul (۞) reste avec le mot qui le suit
export const mots = arabe => { const l = []; let signe = ''; for (const m of arabe.split(' ')) if (/[\u0621-\u064a\u0671]/.test(m)) { l.push(signe + m); signe = ''; } else signe += m + ' '; if (signe && l.length) l[l.length - 1] += ' ' + signe.trim(); return l; };
// Les mots cachés à chaque étape : un sur trois, deux sur trois, puis tous
export const caches = (n, etape) => suite(0, n - 1).filter(i => (etape === 'cache1' ? i % 3 === 1 : etape === 'cache2' ? i % 3 !== 0 : true));
export const etapes = (n, enchainer) => ['ecouter', ...(n > 2 ? ['cache1', 'cache2'] : []), 'coeur', ...(enchainer ? ['enchainer'] : [])];
