// api/_selection.js — Étape B : parmi ce que la recherche a trouvé, ce qui peut partir à l'IA, et à quel titre. Sans IA.
// Phase 4D : sur 378 passages réellement transmis, 174 étaient hors sujet ou risqués et aucun de ceux-là n'a été cité. Trouver par les mots n'est pas choisir : aucun nombre minimal, aucun remplissage.
// Le programme ne juge pas le sens. Il vérifie qu'un passage répond à une recherche précise du plan, dit à laquelle, et ne détache jamais une réponse ou une exception de ce qu'elle corrige.
// Éteint en production ; NOUR_SELECTION=4c rend la sélection d'avant (_version.js).
import * as C from './_corpus.js';
import * as A from './_arabe.js';

// Réglés sur les 378 passages de la 4C et cinq cas de développement (docs/qualite/v9), jamais sur les cas de validation.
// COUVRE : la part d'une recherche d'au moins deux mots, pesée par la rareté, que le passage doit contenir dans une même suite de FENETRE mots pleins : deux mots épars dans une longue page ne disent rien.
// Plus haut, des preuves indispensables se perdent. Une condition ou un avis opposé seul, ou une chose que les livres anciens ne nomment pas, demande NET : la ressemblance de hasard y est la plus fréquente.
export const COUVRE = .5, NET = .7, FORCE = .4, FENETRE = 60;
// Un abrégé de science du hadith dit une règle en dix mots : dans une question de cette science, ses passages comptent dès qu'un quart d'une recherche y est
const ABREGES = new Set(['nukhba', 'ibnsalah']), BREF = .25;
export const FONCTIONS = ['preuve', 'limite ou avis opposé', 'définition', 'suite d’un passage', 'appoint'];

const simple = s => A.pliee(s).replace(/ة/g, 'ه').trim();
// Ce qui commence par ces mots répond à ce qui précède, le corrige ou le limite : seul, l'avis d'avant dirait le contraire de l'auteur
const REPLIQUE = /^(?:\S+ ){0,2}?(?:و?لنا|قلنا|قلت|فقلت|قيل له|و?الجواب|فالجواب|و?الا ان|الا|غير ان|و?لكن|ما لم|و?لا يصح|وهذا (?:ضعيف|غلط|خطا|ليس)|فان قيل|فان قال قايل|و?الصحيح|و?الاصح)(?= |$)/;
// sens 1 : u suit le passage gardé ; sens -1 : u le précède, et c'est au passage gardé (suivant) de dire s'il lui répond
// « ouverte » : le livre a été découpé au milieu d'une phrase ; les deux moitiés restent ensemble
const coupee = u => !!u?.ouverte && /[.؟!]/.test(u.t);      // un livre sans ponctuation (al-Mabsut) paraît coupé partout : là, le signe ne dit rien
export const liee = (u, sens, garde = null) => coupee(sens > 0 ? garde : u) || REPLIQUE.test(simple((sens > 0 ? u : garde).t.slice(0, 160)));

const racines = q => [...new Set(A.mots(q).map(A.radical))];
// Prépare le tri d'une question : le poids de chaque mot vient de sa rareté dans tous les livres ouverts
// autres : les recherches de l'analyse, l'autre façon dont l'IA a compris la question
export async function trieur(etude, { autres = [] } = {}) {
  const L = await Promise.all([...await C.ouvrages('generation'), ...await C.renforts()].map(C.livre)), n = L.reduce((a, x) => a + x.index.n, 0), P = new Map(), poids = r => { if (!P.has(r)) P.set(r, Math.log(1 + n / (1 + L.reduce((a, x) => a + (x.index.termes['~' + r]?.length || 0) / 2, 0)))); return P.get(r); };
  const sujet = [...etude.sous_questions.flatMap((s, i) => s.recherches.map(q => ({ q, sous: i + 1 }))), ...[...etude.expressions, ...etude.concepts.map(c => c.arabe), ...etude.variantes, ...autres].map(q => ({ q }))].map(x => ({ ...x, r: racines(x.q) }));
  const bornes = [...(etude.conditions || []), ...(etude.exceptions || []), ...(etude.contraires || [])].map(q => ({ q, r: racines(q) })).filter(x => x.r.length > 1), precises = sujet.filter(x => x.r.length > 1), W = new Map(); for (const x of sujet) for (const r of x.r) W.set(r, (W.get(r) || 0) + 1);
  const V = [...W].map(([r, w]) => [r, Math.sqrt(w) * poids(r)]).sort((a, b) => b[1] - a[1]), plein = V.slice(0, 6).reduce((a, x) => a + x[1], 0) || 1, minimum = etude.recent ? NET : COUVRE;
  // La plus grande part de la recherche réunie dans une même fenêtre ; le titre du chapitre compte partout, mais jamais seul
  const part = (r, M, H) => { const w = r.map(poids), t = w.reduce((a, b) => a + b, 0), ou = []; M.forEach((m, i) => { const j = r.indexOf(m); if (j >= 0) ou.push([i, j]); }); let mieux = 0; for (let a = 0; a < ou.length; a++) { const vus = new Set(); for (let z = a; z < ou.length && ou[z][0] - ou[a][0] < FENETRE; z++) vus.add(ou[z][1]); mieux = Math.max(mieux, r.reduce((n, m, j) => n + (vus.has(j) || H.has(m) ? w[j] : 0), 0)); } return t ? mieux / t : 0; };
  return { juger(L, u, { role = 'preuve', texte = u.t } = {}) {
    const suite = A.mots(texte).map(A.radical), T = new Set(suite), H = new Set(racines(u.titre || '')), note = l => l.map(x => ({ ...x, c: part(x.r, suite, H) })).sort((a, b) => b.c - a.c), s = note(precises), b = note(bornes), c = s[0]?.c || 0, d = b[0]?.c || 0;
    const force = V.reduce((a, [r, w]) => a + (T.has(r) ? w : 0) + (H.has(r) ? w / 2 : 0), 0) / plein, seuil = etude.discipline === 'mustalah' && ABREGES.has(L?.fiche?.id) ? BREF : minimum, sous = [...new Set(s.filter(x => x.sous && x.c >= minimum).map(x => x.sous))].sort(), mesure = { couverture: Math.round(Math.max(c, d) * 100) / 100, force: Math.round(force * 100) / 100, recherche: (c >= d ? s : b)[0]?.q || '', sous };
    if (role === 'définition') return { garde: true, fonction: 'définition', ...mesure }; if (c < seuil && d < (seuil < minimum ? seuil : NET)) return { garde: false, cause: `aucune recherche précise du plan n’y est ${etude.recent ? 'nettement' : 'à moitié'} présente`, ...mesure };
    return { garde: true, fonction: d >= NET && d > c ? 'limite ou avis opposé' : role === 'contexte' ? 'suite d’un passage' : c >= NET && force >= FORCE ? 'preuve' : 'appoint', ...mesure };
  } };
}

// Le commentaire d'un verset : un seul suffit quand on ne demande ni d'expliquer ni de comparer, sauf si le second répond lui-même à une recherche du plan. Le seul disponible n'est jamais retiré.
export function commentaires(P, etude, tri = null) {
  if (!etude || etude.discipline === 'tafsir' || ['comprendre', 'comparer des avis', 'vérifier une affirmation'].includes(etude.intention)) return P;
  const vus = new Set(); return new Map([...P].filter(([k, p]) => { const v = k.slice(k.indexOf('/') + 1); if (vus.has(v)) return !!tri?.juger(null, { t: p.t }).garde; vus.add(v); return true; }));
}
