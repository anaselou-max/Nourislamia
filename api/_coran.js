// api/_coran.js — Le corpus protégé côté serveur, et la protection commune de tout ce qu'une IA écrit (coran-garde.js).
// Les 31 fichiers sont comparés à leurs empreintes (coran-empreintes.js) avant d'être lus. Un seul octet changé : aucun verset n'est rendu.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { TEXTE } from '../coran-empreintes.js';
import { creerGarde, retirerLigne, secours } from '../coran-garde.js';
import { creerHybride } from '../coran-hybride.js';
import { textes } from './_langues.js';
import { suites } from './_sens.js';

const unefois = f => { let p; return () => (p ||= f().catch(e => { p = null; throw e; })); };
// { pages, versets : [[texte, numéro]], comptes }
export const corpus = unefois(async () => {
  const pages = (await Promise.all(TEXTE.map(async (h, i) => {
    const f = `assets/coran/texte/${String(i + 1).padStart(2, '0')}.json`, o = await readFile(join(process.cwd(), f));
    if (createHash('sha256').update(o).digest('hex') !== h) throw new Error('corpus altéré : ' + f);
    return JSON.parse(o.toString('utf8'));
  }))).flat(), versets = [], comptes = []; let l = [];
  for (const p of pages) for (const ligne of p) if (ligne[0] === '#') comptes.push(0); else if (ligne !== '*') for (const m of ligne.split(' ')) if (/^[٠-٩]+$/.test(m)) { versets.push([l.join(' '), m]); comptes[comptes.length - 1]++; l = []; } else l.push(m);
  if (versets.length !== 6236 || comptes.length !== 114) throw new Error('corpus incomplet');
  return { pages, versets, comptes };
});
export const garde = unefois(async () => { const { versets, comptes } = await corpus(); return creerGarde({ textes: versets.map(v => v[0]), comptes, hybride: HYBRIDE }); });
// CORAN 04H : la version hybride, éteinte par défaut
export const HYBRIDE = process.env.NOUR_HYBRIDE === '1';
export const hybride = unefois(async () => creerHybride(await garde()));
export const avisDe = async lang => (await textes(lang)).coran.retiree;
const signaler = (ou, n) => { if (n) console.warn(`[coran] ${ou} : ${n} citation(s) non contrôlée(s) retirée(s)`); };      // ni texte, ni personne : seulement un nombre

// Une protection prête pour une langue : { proteger, flux, suivre }. connu(t, exact) : ce passage se lit dans nos hadiths et invocations contrôlés (ils citent parfois quelques mots du Coran)
// Les phrases d'un paragraphe, sans couper dans une citation : [début, fin]
function phrases(t, pris) { const P = []; let d = 0; for (const m of t.matchAll(/(?:[.!?؟۔।]+[»”")\]*]*(?=\s)|[。！？]+[」』”)]*)\s*/gu)) { const f = m.index + m[0].length; if (/^\s*(?:\d{1,3}|\p{L})$/u.test(t.slice(d, m.index)) || pris.some(z => z[0] < f && z[1] > f)) continue; P.push([d, f]); d = f; } if (d < t.length) P.push([d, t.length]); return P.length ? P : [[0, t.length]]; }
// reperes : ici, une citation exacte peut laisser la place à [[2:255]], que la page sait afficher (version hybride seulement)
export async function gardien({ lang = 'fr', ou = '', reperes = false, ...plus } = {}) {
  const avis = await avisDe(lang), o = { lang, avis, ...plus }; if (HYBRIDE && reperes) await hybride().then(H => { o.remplacer = H.remplacer; o.citees = H.citees; o.assembler = H.assembler; }, () => {}); let G; try { G = await garde(); } catch (e) { console.error('[coran]', e.message); }
  // Un texte entier, relu avec ses dépendances : { texte, retires, lignes : [{ texte, averti }] }
  const { dependance: douteux, incomplet } = (await textes(lang)).coran;
  if (G) return { ...(HYBRIDE && { reviser(t) {
      const T0 = String(t).split('\n'), T = o.assembler ? o.assembler(T0) : T0, r = G.proteger(T.join('\n'), { ...o, detail: true }), R = (T.forEach((x, i) => { const y = r.lignes[i]; for (const m of x.matchAll(/\ue000…/g)) { if (!y.n) { y.n = 1; y.ou = []; } (y.ou ||= []).push([m.index, m.index + 2]); } }), r.lignes.map(x => ({ texte: x.t.replace(/\ue000/g, ''), averti: !!x.n }))), partis = new Set(), U = [];
      // L'unité est la phrase entière, jamais un morceau de phrase : dans un paragraphe, les phrases qui ne touchent pas la citation restent
      T.forEach((x, i) => { const y = r.lignes[i], P = y.n && y.ou && !/^\s*(?:\||#)/.test(x) ? phrases(x, y.ou) : [[0, x.length]]; for (const [a, b] of P) { const ote = !!y.n && (P.length === 1 || y.ou.some(z => z[0] < b && z[1] > a)); if (ote) partis.add(U.length); U.push({ i, a, b, ote, x: y.n ? x.slice(a, b) : y.t, v: x.slice(a, b) }); } });
      if (partis.size) {
        const nu = k => { const u = U[k]; let t = u.v; for (const [a, b] of [...(r.lignes[u.i].ou || [])].sort((x, y) => y[0] - x[0])) if (a < u.b && b > u.a) t = t.slice(0, Math.max(0, a - u.a)) + ' ' + t.slice(Math.max(0, b - u.a)); return /^(?:ar|ur|fa)$/.test(lang) ? t : t.replace(/[\u0600-\u06ff][\u0600-\u06ff\s،؛]*/g, ' '); };
        const { suspendre, avertir } = suites(U.map(u => u.v), partis, lang, nu);
        T.forEach((x, i) => { const L = U.map((u, k) => ({ ...u, k })).filter(u => u.i === i), part = u => u.ote || suspendre.has(u.k); if (!L.some(u => part(u) || avertir.has(u.k))) return;
          const entier = () => ({ texte: retirerLigne(x, avis, [...new Set((r.lignes[i].n ? r.lignes[i].t : x).match(/\[\[\d[^\]]*\]\]/g) || [])].join(' ')), averti: true }), doute = z => (/\|\s*$/.test(z) ? z.replace(/\s*\|\s*$/, ` ${douteux} |`) : `${z.trimEnd()} ${douteux}`);
          if (L.every(part)) { R[i] = entier(); return; }
          let z = '', pose = false; for (const u of L) if (part(u)) { if (!pose) z += (z && !/\s$/.test(z) ? ' ' : '') + (/^\s*(?:(?:[>*•–-]|\d{1,3}[.)])\s+)*/.exec(u.a ? '' : x)[0]) + avis + ' '; pose = true; } else { pose = false; z += avertir.has(u.k) ? doute(u.x) + ' ' : u.x; }
          R[i] = G.analyser(z, o, {}).retraits.length ? entier() : { texte: z.trimEnd(), averti: true }; });
      }
      // Rien ne prouve qu'aucun autre lien n'existait : la réponse entière porte un avis, en tête
      return { incomplet: partis.size ? incomplet : '', texte: (partis.size ? incomplet + '\n\n' : '') + R.map(x => x.texte).join('\n'), retires: r.retires, lignes: R }; } }), suivre: () => G.suivre(o), flux: () => G.flux(o), elider: G.elider, proteger: t => { const r = G.proteger(t, o); signaler(ou, r.retires); return r; }, signaler: n => signaler(ou, n) };
  // Corpus absent ou altéré : rien n'est tenu pour vérifié
  const net = t => secours(t, { avis, lang }), suivre = () => { let retires = 0; return { ligne(t) { const x = net(t), n = +(x !== t); retires += n; return { t: x, n, motifs: n ? ['corpus'] : [], etat: {} }; }, oublier() {}, get retires() { return retires; } }; };
  return { suivre, elider: texte => ({ texte: texte.replace(/[{﴿][^{}﴿﴾]+[}﴾]/g, '[…]'), n: 1 }), proteger: t => { const x = net(t); return { texte: x, retires: +(x !== t), motifs: x !== t ? ['corpus'] : [] }; }, signaler: n => signaler(ou, n),
    flux: () => { let r = '', n = 0; const f = t => { const x = net(t); n += +(x !== t); return x; }; return { get retires() { return n; }, ajouter(t) { const l = (r + t).split('\n'); r = l.pop(); return l.map(x => f(x) + '\n').join(''); }, finir() { const x = f(r); r = ''; return x; } }; } };
}
// L'explication d'une sourate arrive en morceaux { t } suivis de leurs sources { c }, puis { clos } : chaque ligne est retenue, avec ses sources, jusqu'à son contrôle
export function morceaux(gardien, emettre) {
  const s = gardien.suivre(); let tenus = [];
  const finir = () => {
    const brut = tenus.map(x => x.t || '').join(''), y = s.ligne(brut);
    if (y.t === brut) tenus.forEach(emettre); else { emettre({ t: y.t }); tenus.filter(x => x.c).forEach(emettre); if (tenus.some(x => x.clos)) emettre({ clos: 1 }); }
    tenus = [];
  };
  return {
    ajouter(o) {
      if (typeof o.t !== 'string') return tenus.length ? void tenus.push(o) : emettre(o);
      const l = o.t.split('\n'); l.forEach((x, i) => { if (x) tenus.push({ t: x }); if (i < l.length - 1) { finir(); emettre({ t: '\n' }); } });
    },
    finir() { finir(); gardien.signaler(s.retires); }, get retires() { return s.retires; }
  };
}
