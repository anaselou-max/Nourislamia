// fragments.mjs — CORAN 04B, PROTOTYPE, branché à rien. Un morceau du Coran altéré, glissé sans guillemets dans une phrase ordinaire.
// Le signe n'est pas le mot mais le contraste : quelques mots voyellés au milieu d'une phrase qui ne l'est pas, des signes propres au mushaf, ou de l'arabe au milieu d'une autre langue.
// Un îlot n'est douteux que s'il ressemble au Coran ET ne s'y lit pas tel quel. L'arabe courant, même rare, n'est jamais touché.
import { contredit, squelette } from '../../coran-garde.js'; import { corpus } from '../../api/_coran.js';
const V = /[\u064b-\u0652\u0670\u06d6-\u06ed\u08f0-\u08f2]/g, MUSHAF = /[\u0671\u06d6-\u06ed\u08f0-\u08f2]|\u0670/, AR = /[\u0621-\u064a\u0671]/;
const charger = (() => { let p; return () => (p ||= corpus().then(({ versets }) => { const mots = versets.map(v => v[0].split(' ').filter(m => AR.test(m))), ou = new Map(), paires = new Map(), plat = []; mots.forEach((l, v) => l.forEach((m, i) => { const s = squelette(m); plat.push([s, m, v]); if (i) { const k = squelette(l[i - 1]) + ' ' + s; paires.set(k, (paires.get(k) || 0) + 1); } })); plat.forEach(([s], i) => { if (!ou.has(s)) ou.set(s, []); ou.get(s).push(i); }); return { plat, ou, paires }; })); })();
/** Îlots d'une phrase : [{ debut, fin, mots, signe }] */
export function ilots(t) {
  const M = [...t.matchAll(/\S+/gu)].map(m => ({ t: m[0], i: m.index, ar: AR.test(m[0]), v: (m[0].match(V) || []).length >= 1, q: MUSHAF.test(m[0]) })), R = [], lat = M.filter(m => !m.ar && /\p{L}/u.test(m.t)).length, prendre = (f, signe) => { let a = -1; for (let k = 0; k <= M.length; k++) if (k < M.length && f(M[k])) { if (a < 0) a = k; } else { if (a >= 0 && k - a >= 3 && k - a <= 14 && (k - a < M.length)) R.push({ debut: M[a].i, fin: M[k - 1].i + M[k - 1].t.length, mots: M.slice(a, k).map(m => m.t), signe }); a = -1; } };
  if (lat >= 2) prendre(m => m.ar, 'arabe au milieu d’une autre langue');
  else { const A = M.filter(m => m.ar), nus = A.filter(m => !m.v).length, dense = m => (m.t.match(V) || []).length / (m.t.match(/[\u0621-\u064a\u0671]/g) || ['']).length, K = A.map((m, k) => (m.v ? k : -1)).filter(k => k >= 0);
    if (nus >= 3 && K.length >= 2) { const a = K[0], b = K.at(-1), L = A.slice(a, b + 1); if (L.length >= 3 && L.length <= 14 && L.length - K.length <= 1 && L.reduce((s, m) => s + dense(m), 0) / L.length > .5) R.push({ debut: L[0].i, fin: L.at(-1).i + L.at(-1).t.length, mots: L.map(m => m.t), signe: 'mots voyellés dans une phrase qui ne l’est pas' }); } }
  return R;
}
export async function exact(mots) { const { plat, ou } = await charger(), S = mots.map(squelette); for (const d of ou.get(S[0]) || []) { let ok = true; for (let i = 0; i < S.length && ok; i++) ok = plat[d + i]?.[0] === S[i] && plat[d + i][2] === plat[d][2] && !contredit(mots[i], plat[d + i][1]); if (ok) return true; } return false; }
/** Rend les îlots douteux. connu : texte déjà contrôlé (hadiths, invocations). */
export async function douteux(t, { connu = null } = {}) {
  const { paires, ou } = await charger(), R = [];
  for (const x of ilots(t)) { const S = x.mots.map(squelette).filter(Boolean); if (S.length < 3) continue; let n = 0, propre = 0; for (let i = 1; i < S.length; i++) { const c = paires.get(S[i - 1] + ' ' + S[i]) || 0; n += c > 0; propre += c > 0 && c <= 6 && S[i].length + S[i - 1].length > 3; } if (!propre && !x.mots.some(m => MUSHAF.test(m))) continue; const rares = S.filter(s => s.length > 1 && ou.has(s)).length;
    if (n < Math.max(1, Math.ceil((S.length - 1) / 3)) || rares < S.length / 2) continue; if (await exact(x.mots)) continue; if (connu && await connu(x.mots.join(' '))) continue; R.push(x); }
  return R;
}
