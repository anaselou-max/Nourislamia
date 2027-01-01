// api/_coran.js — Le corpus protégé côté serveur, et la protection commune de tout ce qu'une IA écrit (coran-garde.js).
// Les 31 fichiers sont comparés à leurs empreintes (coran-empreintes.js) avant d'être lus. Un seul octet changé : aucun verset n'est rendu.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { TEXTE } from '../coran-empreintes.js';
import { creerGarde, secours, ATTEND } from '../coran-garde.js';
import { textes } from './_langues.js';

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
export const garde = unefois(async () => { const { versets, comptes } = await corpus(); return creerGarde({ textes: versets.map(v => v[0]), comptes }); });
export const avisDe = async lang => (await textes(lang)).coran.retiree;
const signaler = (ou, n) => { if (n) console.warn(`[coran] ${ou} : ${n} citation(s) non contrôlée(s) retirée(s)`); };      // ni texte, ni personne : seulement un nombre

// Une protection prête pour une langue : { proteger, flux, suivre }. connu(t, exact) : ce passage se lit dans nos hadiths et invocations contrôlés (ils citent parfois quelques mots du Coran)
export async function gardien({ lang = 'fr', ou = '', ...plus } = {}) {
  const { retiree: avis, autreLecture: avisLecture } = (await textes(lang)).coran, o = { lang, avis, avisLecture, ...plus }; let G; try { G = await garde(); } catch (e) { console.error('[coran]', e.message); }
  if (G) return { suivre: () => G.suivre(o), flux: () => G.flux(o), elider: G.elider, proteger: t => { const r = G.proteger(t, o); signaler(ou, r.retires); return r; }, signaler: n => signaler(ou, n) };
  // Corpus absent ou altéré : rien n'est tenu pour vérifié
  const net = t => secours(t, { avis, lang }), suivre = () => { let retires = 0; return { ligne(t) { const x = net(t), n = +(x !== t); retires += n; return { t: x, n, motifs: n ? ['corpus'] : [], etat: {} }; }, oublier() {}, get retires() { return retires; } }; };
  return { suivre, elider: texte => ({ texte: texte.replace(/[{﴿][^{}﴿﴾]+[}﴾]/g, '[…]'), n: 1 }), proteger: t => { const x = net(t); return { texte: x, retires: +(x !== t), motifs: x !== t ? ['corpus'] : [] }; }, signaler: n => signaler(ou, n),
    flux: () => { let r = '', n = 0; const f = t => { const x = net(t); n += +(x !== t); return x; }; return { get retires() { return n; }, ajouter(t) { const l = (r + t).split('\n'); r = l.pop(); return l.map(x => f(x) + '\n').join(''); }, finir() { const x = f(r); r = ''; return x; } }; } };
}
// L'explication d'une sourate arrive en morceaux { t } suivis de leurs sources { c }, puis { clos } : une ligne à contrôler est retenue avec ses sources
export function morceaux(gardien, emettre) {
  const s = gardien.suivre(); let sorti = '', tenus = [];
  const finir = () => {
    const brut = tenus.map(x => x.t || '').join(''), y = s.ligne(sorti + brut);
    if (y.t === sorti + brut) tenus.forEach(emettre); else { let i = 0; while (i < sorti.length && y.t[i] === sorti[i]) i++; if (y.t.length > i) emettre({ t: y.t.slice(i) }); tenus.filter(x => x.c).forEach(emettre); if (tenus.some(x => x.clos)) emettre({ clos: 1 }); }
    sorti = ''; tenus = [];
  };
  return {
    ajouter(o) {
      if (typeof o.t !== 'string') return tenus.length ? void tenus.push(o) : emettre(o);
      const l = o.t.split('\n'); l.forEach((x, i) => { if (x) { if (!tenus.length && !ATTEND.test(x)) { sorti += x; emettre({ t: x }); } else tenus.push({ t: x }); } if (i < l.length - 1) { finir(); emettre({ t: '\n' }); } });
    },
    finir() { finir(); gardien.signaler(s.retires); }, get retires() { return s.retires; }
  };
}
