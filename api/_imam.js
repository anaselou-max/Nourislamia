// api/_imam.js — Les sources de l'Espace Imam côté serveur : recueil de hadiths contrôlé, mushaf et éditions publiées, recherche et contrôles.
// L'IA ne fournit jamais un texte sacré : elle donne un repère, et ce fichier rend le texte exact, ou rien.
import { readFile } from 'node:fs/promises';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { N, lire } from './_langues.js';
import { TOUTES, INVOCATIONS, RYTHMES, VERSETS_FIXES, REF_VERSET, REF_HADITH, cle, citations, duree } from '../imam-document.js';
import { corpus, gardien } from './_coran.js';
import { fautives, fautivesJointes } from '../coran-garde.js';
import { jugements, reserve, statut } from '../attributions-hadith.js';

// ── ÉCRITURE ARABE ── pour chercher et comparer seulement ; le texte montré reste celui de la source
const SIGNES = /[\u0610-\u061a\u0640\u064b-\u065f\u06d6-\u06ed]/g;
export const nu = s => s.replace(/\u0670/g, 'ا').replace(SIGNES, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/[^\u0621-\u064a]+/g, ' ').trim();
// Sans voyelles longues, sans hamza et sans espaces, l'orthographe du mushaf et l'orthographe courante se rejoignent (« يا أيها » et « يَٰٓأَيُّهَا »)
const os = s => nu(s).replace(/[اويءؤئ\s]/g, '').replace(/ة/g, 'ه');
function racine(m) {
  let x = m.replace(/^(?:وال|فال|بال|كال|ولل|لل|ال)(?=...)/, ''); if (x === m) x = x.replace(/^[وفبلك](?=....)/, '');
  return x.replace(/(?:هما|كما|تما|هم|هن|كم|نا|ها|وا|ون|ين|ان|ات|تم)$/, y => (x.length - y.length >= 3 ? '' : y)).replace(/[هةيك]$/, y => (x.length > 3 ? '' : y)).replace(/ة$/, 'ه');
}
const VIDES = new Set('من في على عن الى ان انه ما لا هو هي قال يقول كان الله اللهم رسول النبي صلي عليه وسلم ثم او الذي التي هذا ذلك اذا لم له به كل احد باب جاء قوله تعالي يا ايها قد لن'.split(' '));
const jetons = s => nu(s).split(' ').filter(x => x.length > 1 && !VIDES.has(x)).map(racine);

// ── RECUEILS ──
const unefois = f => { let p; return () => (p ||= f().catch(e => { p = null; throw e; })); };
const chemin = f => join(process.cwd(), f);
// Le fichier reste entier ; à la lecture, seuls restent les jugements dont l'auteur est établi, et un hadith à réserve, au jugement seulement probable ou plus établi n'est plus proposé par l'IA
export const recueil = unefois(async () => { const l = JSON.parse(gunzipSync(await readFile(chemin('assets/imam/hadiths.json.gz')))).map(h => { if (!h.g?.length) return h; const t = jugements(h.i, h.g).avis.map(x => [x.nom, x.degre]), g = t.some(x => x[0] === 'Al-Albani') ? t : []; return { ...h, g, ...((!g.length || reserve(h.i) || statut(h.i, 'Al-Albani') !== 'A') && { m: 1 }) }; }), par = new Map(l.map(h => [h.i, h])); return { l, par }; });
export const formules = () => lire('assets/imam/formules.json');
const deux = n => String(n).padStart(2, '0');
const coran = unefois(async () => {
  const ix = await lire('assets/coran/index.json'), { versets: textes, comptes } = await corpus(); let n = 0;      // les 31 fichiers, comparés à leurs empreintes
  if (ix.sourates.some((x, i) => x.v !== comptes[i])) throw new Error('index du Coran différent du corpus');
  const debuts = ix.sourates.map(s => (n += s.v) - s.v);
  return { ix, textes, debuts, plat: textes.map((t, i) => (debuts.includes(i) ? '|' : '') + os(t[0])).join('') };      // les versets d'une sourate se suivent : une citation peut passer de l'un à l'autre
});
// L'édition publiée de la langue ; sinon la première langue de secours qui en a une, et le document le dit
export const editionDe = l => [N.LANGUES[l].coran, ...N.LANGUES[l].secours, 'en'].find(x => x && N.LANGUES[x]?.coran === x);
const edition = new Map();
// Un fichier contient des pages, une page contient ses versets : « sens » ou [« sens », « note »]
const sens = l => { if (!edition.has(l)) edition.set(l, Promise.all(Array.from({ length: 31 }, (_, i) => lire(`assets/coran/${l}/${deux(i + 1)}.json`))).then(f => { const t = f.flat().flatMap(p => p); if (t.length !== 6236) throw new Error('édition incomplète : ' + l); return t; }).catch(e => { edition.delete(l); throw e; })); return edition.get(l); };
const RANG = { ar: 0, fr: 2, en: 3, es: 4, pt: 5 };
async function nomSourate(s, l) {
  const { ix } = await coran(), n = ix.sourates[s - 1].n; if (l === 'ar') return n[0]; if (l in RANG) return n[1];
  const c = [l, ...N.LANGUES[l].secours].find(x => N.FICHIERS[x]?.s); return c ? (await lire(`contenus/sourates/${c}.json`))[s - 1][0] : n[1];
}
export async function verset(ref, l) {
  const { ix, textes, debuts } = await coran(), m = REF_VERSET.exec(ref); if (!m) return null; const s = +m[1], a = +m[2], b = +(m[3] || a);
  if (!(s >= 1 && s <= 114 && a >= 1 && b >= a && b <= ix.sourates[s - 1].v && b - a < 10)) return null;
  const e = editionDe(l), t = await sens(e), d = debuts[s - 1] - 1;
  return { ref: `${s}:${a}${b > a ? '-' + b : ''}`, nom: await nomSourate(s, l), langue: e, auteur: ix.traductions[e].nom, version: ix.traductions[e].version,
    versets: Array.from({ length: b - a + 1 }, (_, i) => { const x = t[d + a + i]; return { n: a + i, ar: textes[d + a + i][0], num: textes[d + a + i][1], sens: (Array.isArray(x) ? x[0] : x).replace(/^\d+[.,] /, '').replace(/\s*\[\d+\]/g, '').trim() }; }) };
}
export async function resoudre(blocs, l) {
  const { par } = await recueil(), r = {}, manquent = [];
  for (const b of blocs) { const x = b.k === 'v' ? await verset(b.ref, l) : b.k === 'h' ? par.get(b.ref) : null; if (x) r[cle(b)] = x; else if (b.k !== 'd') manquent.push(b.ref); }
  return { refs: r, manquent };
}
export const fixes = async l => (await resoudre(VERSETS_FIXES.map(ref => ({ k: 'v', ref })), l)).refs;

// ── RECHERCHE ── BM25 sur l'arabe : le texte, puis le titre du chapitre où le savant l'a rangé
function indexer(docs) {
  const inv = new Map(), longs = docs.map((d, i) => { let n = 0; for (const [t, poids] of d) for (const j of jetons(t)) { n += poids; let m = inv.get(j); if (!m) inv.set(j, m = new Map()); m.set(i, (m.get(i) || 0) + poids); } return n; }), moy = longs.reduce((a, b) => a + b, 0) / docs.length;
  return q => { const s = new Map(); for (const j of new Set(jetons(q))) { const m = inv.get(j); if (!m) continue; const idf = Math.log(1 + (docs.length - m.size + .5) / (m.size + .5)); for (const [i, f] of m) s.set(i, (s.get(i) || 0) + idf * f * 2.2 / (f + 1.2 * (.4 + .6 * longs[i] / moy))); } return s; };
}
const suites = unefois(async () => (await recueil()).l.map(h => ' ' + jetons(h.t).join(' ') + ' '));
const parHadith = unefois(async () => { const { l } = await recueil(); return indexer(l.map(h => [[h.t, 1], [h.k, 1.5]])); });
const parVerset = unefois(async () => indexer((await coran()).textes.map(t => [[t[0], 1]])));
const meilleurs = (s, max, bonus = () => 1) => [...s].map(([i, x]) => [i, x * bonus(i)]).sort((a, b) => b[1] - a[1]).slice(0, max);
// auto : pour l'IA, sans les hadiths marqués « m », qui demandent l'explication d'un savant (voir MANUEL, outils/imam/hadiths.py)
export async function chercherHadiths(q, max = 8, auto = false) {
  // Des mots demandés qui se suivent dans le hadith valent bien plus que les mêmes mots épars
  const { l } = await recueil(), t = await suites(), m = jetons(q), paires = m.slice(1).map((x, i) => ` ${m[i]} ${x} `), vus = [];
  const court = i => { const n = l[i].t.split(' ').length; return (1 + 1.5 * paires.filter(x => t[i].includes(x)).length / Math.max(1, paires.length)) * (/^(bukhari|muslim)/.test(l[i].i) ? 1.25 : 1) * (n <= 45 ? 1.1 : n > 75 ? .8 : 1); };
  // Le même hadith se trouve souvent dans plusieurs livres : un seul est proposé, le mieux établi d'abord
  for (const [i] of meilleurs((await parHadith())(q), max * 6, court)) { if (auto && l[i].m) continue; const e = new Set(jetons(l[i].t)); if (vus.some(v => { const c = [...e].filter(x => v.e.has(x)).length; return c / Math.min(e.size, v.e.size) > .72; })) continue; vus.push({ e, h: l[i] }); if (vus.length === max) break; }
  return vus.map(v => v.h);
}
const lieuDe = async i => { const { debuts } = await coran(); let s = 113; while (debuts[s] > i) s--; return `${s + 1}:${i - debuts[s] + 1}`; };
export const chercherVersets = async (q, max = 8) => Promise.all(meilleurs((await parVerset())(q), max).map(([i]) => lieuDe(i)));
// Dans la traduction affichée : tous les mots demandés, le plus court d'abord
export async function chercherDansSens(q, l, max = 8) {
  const e = editionDe(l), t = await sens(e), plat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), m = plat(q).split(/[^\p{L}\p{M}\p{N}]+/u).filter(x => x.length > 2 || /\p{Script=Han}/u.test(x)); if (!m.length || e !== l) return [];
  return Promise.all(t.map((x, i) => [i, plat(Array.isArray(x) ? x[0] : x)]).filter(([, x]) => m.every(y => x.includes(y))).sort((a, b) => a[1].length - b[1].length).slice(0, max).map(([i]) => lieuDe(i)));
}

// ── CONTRÔLE D'UN PRÊCHE REÇU ──
const texte = (x, max) => typeof x === 'string' && x.length <= max;
// Rend un prêche propre, fait seulement des champs connus ; null si la demande est mal faite
export function propre(p) {
  if (!p || !N.connue(p.lang) || !texte(p.titre, 300) || !p.titre.trim() || !texte(p.sujet, 600) || !texte(p.public, 40) || !texte(p.contexte, 1200) || ![10, 15, 20].includes(p.duree) || !Object.hasOwn(RYTHMES, p.rythme) || !/^20\d\d-\d\d-\d\d$/.test(p.date) || isNaN(new Date(p.date)) || !p.corps || typeof p.corps !== 'object') return null;
  const corps = {}; let total = 0, n = 0;
  for (const s of TOUTES) {
    const l = p.corps[s] ?? []; if (!Array.isArray(l) || l.length > 60) return null; corps[s] = [];
    for (const b of l) {
      if (b?.k === 'texte' && texte(b.x, 6000)) { if (b.x.trim()) corps[s].push({ k: 'texte', x: b.x.trim() }); total += b.x.length; }
      else if (b?.k === 'v' && texte(b.ref, 12) && REF_VERSET.test(b.ref)) { corps[s].push({ k: 'v', ref: b.ref }); n++; }
      else if (b?.k === 'h' && texte(b.ref, 24) && REF_HADITH.test(b.ref) && texte(b.sens ?? '', 3000)) { corps[s].push({ k: 'h', ref: b.ref, sens: (b.sens || '').trim() }); total += (b.sens || '').length; n++; }
      else if (b?.k === 'd' && INVOCATIONS.includes(b.ref)) corps[s].push({ k: 'd', ref: b.ref });
      else return null;
    }
  }
  if (total > 60000 || n > 60) return null;
  return { lang: p.lang, titre: p.titre.trim(), sujet: p.sujet, public: p.public, contexte: p.contexte, duree: p.duree, rythme: p.rythme, date: p.date, valide: !!p.valide, corps };
}
// Le nombre de mots de suite qui se lisent dans le Coran, écrits hors d'un repère : ils échapperaient au texte contrôlé
const motsDuCoran = async x => suiteLue(x, (await coran()).plat);
// ── LE CORAN DANS UN LIVRE ── rend chaque passage coranique cité, avec sa place dans le texte et son verset ; pres : le verset commenté, préféré si la formule se lit à plusieurs endroits
const places = unefois(async () => { const { textes, debuts, plat } = await coran(), l = []; let n = 0; textes.forEach((t, i) => { if (debuts.includes(i)) n++; l.push(n); n += os(t[0]).length; }); return { plat, l }; });
export async function coranDans(t, { pres = '', accolades = true } = {}) {
  const { plat, l } = await places(), { debuts } = await coran(), trouves = [], [ps, pa] = pres.split(':').map(Number), ici = pres ? debuts[ps - 1] + pa - 1 : -1;
  const lieu = async o => { let choix = -1; for (let k = plat.indexOf(o), n = 0; k >= 0 && n < 400; k = plat.indexOf(o, k + 1), n++) { let a = 0, b = l.length - 1; while (a < b) { const m = (a + b + 1) >> 1; l[m] <= k ? a = m : b = m - 1; } if (choix < 0 || (ici >= 0 && Math.abs(a - ici) < Math.abs(choix - ici))) choix = a; if (ici < 0) break; } return choix < 0 ? '' : lieuDe(choix); };
  // Un mot court ne reçoit de référence que s'il est dans le verset commenté ou tout près ; sinon il reste en arabe, sans référence
  const prendre = async (a, b) => { const o = os(t.slice(a, b)); if (!o || !plat.includes(o)) return false; trouves.push({ a, b, ref: (ici >= 0 && await autour(o)) || (o.length > 7 ? await lieu(o) : '') }); return true; };
  const autour = async o => { for (const d of [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, 6]) { const i = ici + d, r = i >= 0 && i < l.length ? l[i] : -1; if (r >= 0 && plat.slice(r, l[i + 1] ?? plat.length).includes(o)) return lieuDe(i); } return ''; };
  // Entre accolades, les tafsirs écrivent le Coran : un seul mot suffit
  if (accolades) for (const m of t.matchAll(/\{([^{}]+)\}/g)) await prendre(m.index, m.index + m[0].length);
  // Ailleurs, six mots de suite au moins, sans virgule : « établir la prière, donner la zakat » se dit aussi hors du Coran
  const mots = [...t.matchAll(/[\u0600-\u06ff]+/g)].filter(m => nu(m[0])).map(m => ({ a: m.index, b: m.index + m[0].length })), pris = (a, b) => trouves.some(x => a < x.b && b > x.a);
  for (let i = 0; i + 6 <= mots.length; i++) {
    let n = 0; for (let k = 6; i + k <= mots.length; k++) { const a = mots[i].a, b = mots[i + k - 1].b; if (pris(a, b) || /[.؟!:؛،{}()\n]/.test(t.slice(a, b))) break; const o = os(t.slice(a, b)); if (!plat.includes(o)) break; if (o.length >= 20) n = k; }
    if (n && await prendre(mots[i].a, mots[i + n - 1].b)) i += n - 1;
  }
  return trouves.sort((x, y) => x.a - y.a);
}
const parolesPlates = unefois(async () => (await recueil()).l.map(h => os(h.t)).join('|')), motsDuRecueil = async x => suiteLue(x, await parolesPlates());
function suiteLue(x, plat) {
  let max = 0;
  for (const suite of x.match(/[\u0600-\u06ff][\u0600-\u06ff\s]*/g) || []) {
    const m = nu(suite).split(' ').filter(Boolean);
    for (let i = 0; i + 5 <= m.length; i++) for (let n = Math.max(5, max + 1); n <= 14 && i + n <= m.length; n++) { const s = os(m.slice(i, i + n).join(' ')); if (!s || !plat.includes(s)) break; if (s.length >= 11) max = n; if (max >= 7) return max; }
  }
  return max;
}
const REFERENCE = /(?<![\d:])\d{1,3}\s?:\s?\d{1,3}(?![\d:])|\b(?:al-)?b[ou]{1,2}kh[aâāo]r[iîīy]|\btirm[iī][dḏz]h?[iîīy]|\babou? d[aâā][wv]?[ouūû]+d|\b(?:an-)?nas[aâā]['’ʾ]?[iîī]\b|\bibn m[aâā]d?jah?\b|\bm[ou]{1,2}s+lim[^.\n]{0,12}\d{1,4}|البخاري|الترمذي|أبو داود|أبي داود|النسائي|ابن ماجه|مسلم[^.\n]{0,12}[\d٠-٩]{1,4}/i;
// Le mot « sourate » ou « verset » de chaque langue, suivi d'un numéro
const parNumero = unefois(async () => { const g = await lire('langues/glossaire.json'), m = [...Object.values(g.sourate), ...Object.values(g.verset)].map(x => x.split(/[（(,،]/)[0].trim()).filter(x => x.length > 1); return new RegExp(`(?:${[...new Set(m)].map(x => /\p{Script=Han}/u.test(x) ? x : `(?<!\\p{L})${x}(?!\\p{L})`).join('|')})[^.\\n]{0,24}[\\d٠-٩۰-۹]{1,3}`, 'iu'); });
// Une parole rapportée après deux points, sans citation contrôlée : « Le Prophète ﷺ a dit : … », « Allah dit : « … » »
const DEUX_POINTS = /[:：]\s*$/, PAROLE = /ﷺ[^.!?。؟:：\n]{0,60}[:：]\s*\S/, GUILLEMETS = /[«“„"「『‹][^»”“"」』›]{12,}/, ALLAH = /Allah|Аллах|الله|اللہ|আল্লাহ|अल्लाह|安拉|真主/;
// Constatés par programme sur les textes sacrés : le serveur refuse aussi d'en faire un PDF
export const CERTAINS = ['coranLibre', 'arabeLibre', 'inconnue'];
// Contrôles qui ne dépendent d'aucune IA. gravite : « bloquer » empêche de valider, « verifier » demande un regard
export async function controler(p, refs, u) {
  const l = [], F = await formules(), dit = (code, gravite, partie, extrait = '', v = {}) => l.push({ code, gravite, partie, extrait: extrait.slice(0, 240), ...v });
  for (const s of TOUTES) for (const b of p.corps[s]) {
    if (b.k === 'texte') {
      const arabes = Math.max(0, ...(b.x.match(/[\u0600-\u06ff]+(?:\s+[\u0600-\u06ff]+)*/g) || []).map(x => x.split(/\s+/).length));
      // En arabe, quelques mots du Coran entrent dans la langue courante (« إن الله على كل شيء قدير ») : à vérifier, puis bloqué dès sept mots
      const lus = await motsDuCoran(b.x);
      if (/[﴿﴾]/.test(b.x) || lus >= (p.lang === 'ar' ? 7 : 5)) dit('coranLibre', 'bloquer', s, b.x);
      else if (lus) dit('coranLibre', 'verifier', s, b.x);
      else if (!N.rtl(p.lang) && arabes >= 4) dit('arabeLibre', 'bloquer', s, b.x);
      if (REFERENCE.test(b.x)) dit('referenceLibre', 'verifier', s, b.x);
      else if ((await parNumero()).test(b.x)) dit('referenceLibre', 'verifier', s, b.x);
      const suite = p.corps[s][p.corps[s].indexOf(b) + 1];
      if (PAROLE.test(b.x) || (GUILLEMETS.test(b.x) && (b.x.includes('ﷺ') || ALLAH.test(b.x)))) dit('paroleLibre', 'bloquer', s, b.x);
      else if (GUILLEMETS.test(b.x)) dit('paroleLibre', 'verifier', s, b.x);
      if (DEUX_POINTS.test(b.x) && (!suite || suite.k === 'texte')) dit('annonceSeule', !suite && (b.x.includes('ﷺ') || ALLAH.test(b.x)) ? 'bloquer' : 'verifier', s, b.x);
      if (N.rtl(p.lang) && !lus && await motsDuRecueil(b.x) >= 6) dit('paroleLibre', 'bloquer', s, b.x);
    } else if (b.k !== 'd' && !refs[cle(b)]) dit('inconnue', 'bloquer', s, b.ref, { ref: b.ref });
    else if (b.k === 'h' && !b.sens && p.lang !== 'ar') dit('sansSens', 'verifier', s, b.ref, { ref: b.ref });
  }
  // La protection commune : signes du Coran, verset annoncé, même court, mot ou voyelle changés, référence qui n'existe pas
  const garde = (await gardien({ lang: p.lang })).suivre(), connu = b => l.some(x => x.gravite === 'bloquer' && x.extrait === b.slice(0, 240));
  for (const s of TOUTES) for (const b of p.corps[s]) { const x = b.k === 'texte' ? b.x : b.k === 'h' ? b.sens : ''; if (b.k !== 'texte') garde.oublier(); for (const t of (x || '').split('\n')) { const m = garde.ligne(t).motifs; if (m.some(y => ['cadre', 'annoncee', 'proche', 'coupee', 'corpus', 'fautive'].includes(y)) && !connu(x)) dit('coranLibre', 'bloquer', s, x); else if (fautives(t).length && !l.some(y => y.code === 'coranLibre' && y.gravite === 'bloquer' && y.extrait === x.slice(0, 240))) dit('coranLibre', 'bloquer', s, x); else if (m.includes('reference')) dit('referenceLibre', 'verifier', s, x); } if (b.k !== 'texte') garde.oublier(); }
  // Une des 87 copies fautives ne se garde jamais : ni sous une parole déjà signalée (ci-dessus), ni dans le titre
  if (fautives(p.titre).length) dit('coranLibre', 'bloquer', '', p.titre);
  // … ni coupée entre le titre, les paragraphes et les parties : chaque morceau est signalé
  { const M = [['', p.titre], ...TOUTES.flatMap(s => p.corps[s].filter(b => b.k === 'texte' || b.sens).map(b => [s, b.k === 'texte' ? b.x : b.sens]))]; for (const x of fautivesJointes(M.map(m => m[1] || ''))) for (const { i } of x.morceaux) if (!l.some(y => y.code === 'coranLibre' && y.gravite === 'bloquer' && y.partie === M[i][0] && y.extrait === M[i][1].slice(0, 240))) dit('coranLibre', 'bloquer', ...M[i]); }
  // Un verset coupé en petites lignes : les paragraphes voisins sont relus ensemble, d'une partie à l'autre aussi
  let suite = []; const deja = new Set(l.filter(x => x.gravite === 'bloquer').map(x => x.partie + x.extrait));
  for (const s of TOUTES) for (const b of p.corps[s]) {
    const x = b.k === 'texte' ? b.x.replace(/[^\p{L}\p{M}\s]+/gu, ' ').trim() : ''; if (!/[\u0600-\u06ff]/.test(x) || deja.has(s + b.x.slice(0, 240))) { if (x || b.k !== 'texte') suite = []; continue; }
    suite.push(x); if (suite.length > 14) suite.shift(); if (suite.length < 2) continue;
    // Les quatorze derniers mots de ce qui précède, puis le début de ce paragraphe
    const avant = suite.slice(0, -1).join(' ').split(/\s+/).slice(-14), ici = x.split(/\s+/).slice(0, 14), t = [...avant, ...ici].join(' '), arabes = Math.max(0, ...(t.match(/[\u0600-\u06ff]+(?:\s+[\u0600-\u06ff]+)*/g) || []).map(y => y.split(/\s+/).length));
    const code = await motsDuCoran(t) >= (p.lang === 'ar' ? 7 : 5) ? 'coranLibre' : !N.rtl(p.lang) && arabes >= 4 ? 'arabeLibre' : N.rtl(p.lang) && await motsDuRecueil(t) >= 6 ? 'paroleLibre' : '';
    if (code) { dit(code, 'bloquer', s, b.x); suite = []; }
  }
  for (const s of ['intro', 'preuves', 'lecons', 'rappel', 'conseils']) if (!p.corps[s].some(b => b.k === 'texte')) dit('vide', 'verifier', s);
  const c = citations(p); if (!c.some(b => b.k === 'v')) dit('sansVerset', 'verifier', 'preuves'); if (!c.some(b => b.k === 'h')) dit('sansHadith', 'verifier', 'preuves');
  const d = duree(p, refs, F, u), ecart = d.total / 60 / p.duree; if (ecart > 1.18 || ecart < .8) dit(ecart > 1 ? 'tropLong' : 'tropCourt', 'verifier', '', '', { minutes: Math.round(d.total / 60) });
  return l;
}
