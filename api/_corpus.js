// api/_corpus.js — Le moteur documentaire commun à tous les ouvrages : une seule façon de découper, chercher, élargir et décrire un passage.
// Ajouter un ouvrage : une ligne dans outils/corpus/registre.mjs, puis « node outils/corpus/indexer.mjs ». Aucun code propre à un livre.
// Le texte rendu est toujours celui du livre. Les étiquettes (nature, marques) viennent d'un programme : elles orientent, elles ne valident rien.
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { gunzipSync } from 'node:zlib';
import { join } from 'node:path';
import { lire } from './_langues.js';
import { textesDe } from '../livres-donnees.js';
import { unFonds } from './_livres.js';
import * as A from './_arabe.js';

export const VERSION_INDEX = 3;
// Réglés sur les demandes de réglage de docs/qualite/v3/recherches.json, jamais sur le jeu réservé (outils/qualite/recherche.mjs)
export const REGLAGES = { seuil: .42, large: .34, parLivre: 3, longueur: 2600 };

// ── REGISTRE ── cinq niveaux séparés ; aucun ne découle d'un autre
export const registre = () => lire('assets/corpus/registre.json');
// Livres possédés, ouverts un par un pour une version d'essai : NOUR_LIVRES=zadmaad,ilam (phase 4D.2). Ignoré en production. Chacun a été étudié (docs/science/phase-4d2/08) : texte complet, droits « oui », disciplines dites ici.
// Le registre n'est pas changé : un tel livre n'entre ni dans la recherche générale, ni dans la rareté des mots, ni dans l'avis d'une école.
export const ETUDIES = { zadmaad: ['fiqh', 'hadith'], ilam: ['fiqh'], muwafaqat: ['tafsir'], risalashafii: ['tafsir'], fatawa: ['fiqh', 'hadith'] };
export const demandesEnPrive = () => (process.env.VERCEL_ENV === 'production' ? [] : (process.env.NOUR_LIVRES || '').split(',').map(s => s.trim().toLowerCase()).filter(id => Object.hasOwn(ETUDIES, id)));
export async function fiche(id) {
  const r = await registre(), o = Object.hasOwn(r.ouvrages, id) ? r.ouvrages[id] : null; if (!o || o.connecte || !demandesEnPrive().includes(id)) return o;
  if (!o.completude.startsWith('complet') || !Object.values(o.droits).every(d => d === 'oui')) return o; return { ...o, connecte: true, renfort: true, prive: true, forme: 'expose', niveaux: { ...o.niveaux, generation: true } };
}
export async function prives(discipline) { const l = []; for (const id of demandesEnPrive()) if (ETUDIES[id].includes(discipline) && (await fiche(id))?.prive && await generable(id)) l.push(id); return l; }
export async function ouvrages(niveau = 'generation') { const r = await registre(); return Object.values(r.ouvrages).filter(o => o.connecte && !o.renfort && o.niveaux[niveau]).map(o => o.id); }
// Les livres d'école : cherchés seulement quand une question demande l'avis des écoles. Ils ne changent ni la recherche générale, ni la rareté des mots.
export async function renforts() { const r = await registre(); return Object.values(r.ouvrages).filter(o => o.connecte && o.renfort && o.niveaux.generation).map(o => o.id); }
// Peut-il partir chez le fournisseur d'IA ? Tout doit être dit « oui » ; un droit incertain, un livre retiré ou exclu par le réglage du propriétaire suffit à refuser
export async function generable(id) {
  const o = await fiche(id), hors = (process.env.NOUR_EXCLURE_IA || '').split(',').map(s => s.trim().toLowerCase());
  return !!o && o.connecte && o.niveaux.generation && o.droits.transmission_ia === 'oui' && o.droits.indexation === 'oui' && !hors.includes(id) && !(await unFonds()).retires.has(id);
}

// ── NATURE D'UN PASSAGE ──
export const NATURES = { parole: 'parole rapportée du Prophète ﷺ', acte: 'acte rapporté du Prophète ﷺ', approbation: 'approbation possible du Prophète ﷺ', description: 'description du Prophète ﷺ', mention: 'récit qui mentionne le Prophète ﷺ, nature à déterminer', compagnon: "parole ou acte d'un Compagnon", successeur: "parole ou acte d'un successeur", pratique: 'pratique de Médine rapportée par Malik', avis: "avis de l'auteur", commentaire: "exposé de l'auteur", indetermine: 'nature non déterminée' };
export const DU_PROPHETE = ['parole', 'acte', 'approbation', 'description', 'mention'];
const COMPAGNONS = 'عمر بن الخطاب|عثمان بن عفان|علي بن ابي طالب|ابا بكر الصديق|ابي بكر الصديق|ابو بكر الصديق|عبد الله بن عمر|عبد الله بن عباس|ابن عباس|ابن عمر|عبد الله بن مسعود|ابن مسعود|عائشه|عايشه|حفصه|ام سلمه|ابي هريره|ابا هريره|ابو هريره|انس بن مالك|زيد بن ثابت|جابر بن عبد الله|ابي سعيد الخدري|سعد بن ابي وقاص|معاويه|عبد الله بن الزبير|ابي بن كعب|ابي الدرداء|ابا الدرداء|ابي ايوب|معاذ بن جبل|طلحه بن عبيد الله|الزبير بن العوام|عبد الرحمن بن عوف|حذيفه|ابي موسي|عمرو بن العاص|اسماء بنت ابي بكر|فاطمه|البراء|المسور بن مخرمه';
const SUCCESSEURS = 'سعيد بن المسيب|عروه بن الزبير|القاسم بن محمد|سليمان بن يسار|عمر بن عبد العزيز|ابن شهاب|سالم بن عبد الله|ربيعه|عطاء بن|نافع|ابي سلمه بن عبد الرحمن|يحيي بن سعيد|مروان بن الحكم|عبد الملك بن مروان|ابي بكر بن عبد الرحمن|هشام بن عروه|زيد بن اسلم|حميد بن قيس|عمره بنت عبد الرحمن|كعب الاحبار|طاوس|مجاهد|الحسن|ابراهيم النخعي|عبد الله بن دينار|خارجه بن زيد|محمد بن سيرين';
const simple = s => A.pliee(s).replace(/ة/g, 'ه'), S = l => l.split('|').map(simple).join('|');
const R = { P: '(?:رسول الله|النبي|نبي الله)', prophete: /(?:رسول الله|النبي|نبي الله) صلي الله عليه وسلم|(?:رسول الله|النبي) (?:قال|يقول|كان)/, compagnon: new RegExp(`(?:${S(COMPAGNONS)})`), successeur: new RegExp(`(?:${S(SUCCESSEURS)})`) };
const PRIERE = '(?: صلي الله عليه وسلم)?', DIT = '(?:قال|يقول|فقال|قالوا)';
const PAROLE = new RegExp(`(?:${DIT}(?: لي| لنا| له| لها| لهم| لهما)? ${R.P}${PRIERE})|(?:${R.P} صلي الله عليه وسلم(?: انه)?(?: كان)?(?: \\S+)? ?${DIT})|(?:${R.P} صلي الله عليه وسلم (?:نهي|امر|رخص|ارخص|لعن|حرم|قضي|سيل))|(?:(?:نهي|امر|رخص|ارخص|قضي|سيل) ${R.P})`);
const ACTE = new RegExp(`(?:كان ${R.P})|(?:ان ${R.P} صلي الله عليه وسلم (?!قال|يقول)\\S+)|(?:(?:رايت|راي|رايا|اتي|خرج|دخل|صلي|فصلي|سقيت|سقي|توضا|فعل|وضات|مع) (?:مع |علي |الي |لنا |بنا )?${R.P})|(?:${R.P} صلي الله عليه وسلم (?:فعل|يفعل|يصلي|صلي|شرب|توضا|يتوضا|قبل|يقبل|اكل|ياكل|سجد|ركع|اعتكف|طاف|رمي|نحر|يرفع|رفع|جمع|قصر|اقام|وهو))`);
const APPROBATION = /(?:علي عهد|في عهد|في زمان|في زمن) (?:رسول الله|النبي)|فلم (?:يعب|ينكر|ينهنا|ينه)/, DESCRIPTION = /(?:شعر|وجه|لون|خاتم|قدم|كف|لحيه|مشيه|صفه) (?:رسول الله|النبي)|ليس بالطويل/;
// Un récit : ce qui est rapporté, et de qui. Le dernier nom de la chaîne avant le texte l'emporte.
export function natureDe(t, entier = '') {
  const s = simple(t); if (entier.trim()) return 'parole';                  // la source sépare elle-même la parole du Prophète ﷺ de sa chaîne
  if (R.prophete.test(s)) return PAROLE.test(s) ? 'parole' : APPROBATION.test(s) ? 'approbation' : DESCRIPTION.test(s) ? 'description' : ACTE.test(s) ? 'acte' : 'mention';
  if (APPROBATION.test(s)) return 'approbation';
  const der = (r, x) => { let i = -1; for (const m of x.matchAll(new RegExp(r.source, 'g'))) i = m.index; return i; }, c = der(R.compagnon, s), u = der(R.successeur, s); return c < 0 && u < 0 ? 'indetermine' : c >= 0 ? 'compagnon' : 'successeur';
}

// ── DÉCOUPER ── un livre de transmission mêle récits et paroles de l'auteur : chaque morceau garde son auteur. Le texte n'est pas changé, seulement partagé.
const COUPE = /(?:و?حدثني (?:يحيي |زياد )?(?:عن )?مالك|(?:قال يحيي )?(?:و?سيل|و?سمعت) مالكا?|قال يحيي قال مالك|قال مالك)(?= )/g;
export function segments(t) {
  const { r, p } = A.situee(t), x = r.replace(/ة/g, 'ه'), l = [0]; for (const m of x.matchAll(COUPE)) if (m.index > 0 && (x[m.index - 1] === ' ') && !/^قال مالك بن/.test(x.slice(m.index))) l.push(p[m.index]);
  return [...new Set(l)].map((a, i, L) => ({ a, b: L[i + 1] ?? t.length })).filter(x => t.slice(x.a, x.b).trim()).map(({ a, b }) => { const s = t.slice(a, b), n = simple(s), auteur = /^(?:قال يحيي )?(?:قال مالك|و?سيل مالك|و?سمعت مالكا?)(?= )/.test(n); return { a, b, nature: auteur ? (/الامر (?:المجتمع عليه )?عندنا|الامر الذي ادركت|السنه عندنا|ادركت (?:الناس|اهل العلم)/.test(n) ? 'pratique' : 'avis') : natureDe(s) }; });
}
const MARQUES = { divergence: /اختلف|خلاف|اختلاف/, accord: /اتفق|اجمع|اجماع|لا خلاف/, cause: /سبب (?:اختلاف|الاختلاف|الخلاف|خلاف)|السبب في/, exception: /(?:^| )(?:الا|استثني|ما لم|غير ان|الا ان) /, refute: /(?:^| )(?:ضعيف عند|وهم|غلط|خطا|ليس بصحيح|لا يصح|فيه نظر|متعقب)/, majorite: /الجمهور|جمهور|اكثر (?:الفقهاء|العلماء|اهل العلم)/, retenu: /المشهور (?:عن|من|عند|عنه)|المعتمد في/ };
export const IMAMS = { hanafi: /اب[ويا] ?حنيف|الحنفيه|الكوفيون/, maliki: /(?:^| )(?:مالك|مالكا|لمالك|المالكيه)(?= |$)/, shafii: /الشافعي/, hanbali: /(?:^| )(?:احمد|الحنابله|الحنبلي)(?= |$)(?! بن (?!حنبل))/, zahiri: /اهل الظاهر|الظاهريه|(?:^| )داود(?= |$)(?! بن)/ };
const marquesDe = s => { const n = simple(s); return Object.keys(MARQUES).filter(k => MARQUES[k].test(n)); }, imamsDe = s => { const n = simple(s); return Object.keys(IMAMS).filter(k => IMAMS[k].test(n)); };
// Une question juridique commence ici : ce qui suit lui appartient jusqu'à la suivante, ou jusqu'au titre
const QUESTION = /^(?:\(? ?(?:و?اما |فاما )?(?:المسال[هة]|المسيله|المسلي)|\(?(?:الشرط|الركن|الموضع|القول في|الفصل|فصل)|واما (?:المسال|الموضع|الشرط|الركن)|(?:و)?اختلفوا في|القول في|و?اجمع(?:وا)? |و?اتفق(?:وا)? )/;
const SUITE = /^(?:واما|فاما|فمن|ومن|وقال|وقالت|فقال|فقالت|وسبب|والسبب|وانما|فان|وان|ولذلك|لكن|ولكن|الا ان|غير ان|وعمده|وحجه|واحتج|وروي|وكذلك|ويويد|والاصل|ثم|فقد|وهو|وهي|وهذا|والذي|والفريق|ومنهم|فمنهم|وجوابه|قلت|والثاني|والثالث|فالاول)(?= |$|:)/;
const finie = t => /[.؟!»"”)}]\s*$/.test(t);

// « 473~2 » : un second passage que la source numérote 473. Il garde ce repère, que le lecteur sait ouvrir.
// Les unités d'un livre : un passage d'exposé en est une ; un passage de transmission en donne une par auteur. ref reste celui que le lecteur peut ouvrir.
export function decouper(id, passages, x, f) {
  const U = [], titres = [...x.toc.map(([t, i]) => [i, 0, t]), ...(x.sous || []).map(([t, i]) => [i, 1, t])].sort((a, b) => a[0] - b[0] || a[1] - b[1]); let k = 0, livre = '', sous = '', h = '', q = 0, chapitre = 0;
  passages.forEach((s, i) => {
    while (k < titres.length && titres[k][0] <= i) { if (titres[k][1]) sous = titres[k][2]; else { livre = titres[k][2]; sous = ''; } k++; h = ''; chapitre++; }
    if (s[1] === 'k') { h = s[2]; chapitre++; q++; return; } if (s[1] === 'r') return;
    const titre = [...new Set([livre, sous, h].map(t => (t || '').trim()).filter(Boolean))].join(' ← ');
    if (s[1] === 'h') { const t = textesDe(s).join(' '), corps = s[3] || '', g = corps.trim() && s[2]?.trim() ? [{ a: 0, b: (s[2] + ' ' + corps).length, nature: 'parole' }, ...segments(t.slice((s[2] + ' ' + corps).length)).map(y => ({ ...y, a: y.a + (s[2] + ' ' + corps).length, b: y.b + (s[2] + ' ' + corps).length }))] : segments(t); q++;
      for (const y of g) { const z = t.slice(y.a, y.b); if (A.mots(z).length < 2) continue; U.push({ i: U.length, ref: s[0], place: i, titre, chapitre, question: q, t: z, a: y.a, nature: y.nature, marques: marquesDe(z), imams: y.nature === 'avis' || y.nature === 'pratique' ? ['maliki'] : [] }); } return; }
    const t = textesDe(s).join('\n'), n = simple(t.slice(0, 120)); if (!t.trim()) return; if (QUESTION.test(n.trim())) q++;
    U.push({ i: U.length, ref: s[0], place: i, titre, chapitre, question: q, t, a: 0, nature: 'commentaire', marques: marquesDe(t), imams: f?.renfort ? [...new Set([f.ecole, ...imamsDe(t)])] : f?.compare ? imamsDe(t) : [], suite: SUITE.test(n.trim()), ouverte: !finie(t) });
  });
  // La place dans le chapitre : un auteur définit d'abord, puis détaille
  let c = -1, n = 0; for (const u of U) { if (u.chapitre !== c) { c = u.chapitre; n = 0; } u.rang = n++; } return U;
}

// ── LIVRE OUVERT ── ses unités et son index. L'index du disque sert s'il correspond exactement au texte ; sinon il est refait en mémoire.
const ouverts = new Map(), chemin = id => `assets/corpus/index/${id}.json.gz`;
export const documents = U => U.map(u => [[u.t, 1], [u.titre, 1.5]]);
export async function livre(id) {
  if (!ouverts.has(id)) ouverts.set(id, (async () => {
    const f = await unFonds(), o = await fiche(id), x = await f.sommaire(id), U = decouper(id, await f.tranche(id, 'ar', 0, x.n), x, o); let ix = null;
    try { const d = JSON.parse(gunzipSync(await readFile(join(process.cwd(), chemin(id))))); if (d.version === VERSION_INDEX && d.empreinte === f.registre.editions[id].h && d.index.n === U.length) ix = A.ouvrir(d.index); } catch (e) { /* pas d'index préparé : il est refait */ }
    return { id, fiche: o, U, index: ix || A.ouvrir(A.serrer(A.construire(documents(U)))), prepare: !!ix };
  })().catch(e => { ouverts.delete(id); throw e; })); return ouverts.get(id);
}
export const chauffer = async ids => Promise.all((ids || await ouvrages('recherche')).map(id => livre(id).catch(e => { console.error('[corpus]', id, e.message); return null; })));
export const oublier = () => ouverts.clear();

const equivalents = (() => { let p; return () => (p ||= lire('assets/corpus/synonymes.json').then(d => { const m = new Map(); for (const g of d.familles) { const r = [...new Set(g.flatMap(x => A.mots(x).map(A.radical)))]; for (const x of r) m.set(x, [...new Set([...(m.get(x) || []), ...r.filter(y => y !== x)])]); } return m; })); })();
export const preparer = async (q, { synonymes = true } = {}) => A.demande(q, { synonymes: synonymes ? await equivalents() : null });

// ── CHERCHER ──
// Les ouvrages qui servent ensemble à juger la rareté d'un mot : tous ceux qui sont connectés pour la génération
const reference = async () => Promise.all((await ouvrages('generation')).map(livre));
// pertinence, de 0 à 1 : la part des mots de la demande présents, corrigée par leur proximité. note : le classement entre passages pertinents.
const debut = (u, G) => { if (u.rang > 1 || !u.titre) return 1; const t = new Set(A.pliee(u.titre).split(' ').map(A.radical)); return G.some(g => g.poids === 1 && t.has(g.radical)) ? (u.rang ? 1.3 : 1.6) : 1; };
export async function noter(L, q, options = {}) {
  const G = await preparer(q, options), tous = L.fiche?.niveaux.generation && !L.fiche.renfort ? (await reference()).map(x => x.index) : [L.index]; if (!G.length) return []; const l = [...A.interroger(L.index, G, { tous })].sort((a, b) => b[1].note * b[1].couverture - a[1].note * a[1].couverture).slice(0, 60);
  return l.map(([i, s]) => { const u = L.U[i], p = A.proximite(u.titre + ' ' + u.t, G), exact = A.contient(u.t, q); const pertinence = Math.min(1, s.couverture * (.72 + .28 * p) + (exact ? .15 : 0)); return { livre: L.id, u, pertinence, note: s.note * s.couverture * (1 + .5 * p) * (exact ? 1.4 : 1) * debut(u, G), exact }; }).sort((a, b) => b.note - a.note);
}
// La pertinence d'abord ; à pertinence proche, la note
export const classement = x => x.pertinence * (.5 + .5 * x.note / (x.note + 8));
// requetes : plusieurs formulations d'une même question. Un passage garde sa meilleure pertinence ; être trouvé par plusieurs formulations le fait monter.
// filtre(u, livre) : par nature, par école, par chapitre… Rien au-dessus du seuil : la liste est vide, et c'est un résultat.
export async function chercher(requetes, { livres, seuil = REGLAGES.seuil, max = 8, parLivre = REGLAGES.parLivre, filtre = null, niveau = 'generation', synonymes = true, memo = null } = {}) {
  // memo : une même recherche n'est faite qu'une fois pour une question. Elle vit le temps de cette question : rien n'est gardé ni partagé entre lecteurs.
  const ids = livres || await ouvrages(niveau), T = new Map(), Q = [...new Set(requetes.map(q => q.trim()).filter(Boolean))].slice(0, 12), ecartes = [];
  for (const L of await Promise.all(ids.map(livre))) for (const q of Q) {
    const c = `${L.id}|${synonymes}|${q}`, l = memo?.get(c) || await noter(L, q, { synonymes }); memo?.set(c, l);
    l.forEach((x, rang) => { if (filtre && !filtre(x.u, L)) return; const k = `${L.id}/${x.u.i}`, v = T.get(k); const n = classement(x) + .02 * Math.max(0, 5 - rang); if (!v) T.set(k, { ...x, rangement: n, par: [q] }); else { v.par.push(q); if (x.pertinence > v.pertinence) v.pertinence = x.pertinence; v.exact ||= x.exact; v.rangement = Math.max(v.rangement, n) + (x.pertinence >= seuil ? .04 : 0); } });
  }
  const tous = [...T.values()].sort((a, b) => b.rangement - a.rangement), n = {}, pris = [], refs = new Set();
  for (const x of tous) { if (x.pertinence < seuil) { ecartes.push(x); continue; } const r = `${x.livre}/${x.u.ref}`; if (refs.has(r + x.u.nature) || (n[x.livre] || 0) >= parLivre || pris.length >= max) continue; if (pris.some(y => semblable(x.u.t, y.u.t))) continue; refs.add(r + x.u.nature); n[x.livre] = (n[x.livre] || 0) + 1; pris.push(x); }
  return { pris, ecartes: ecartes.slice(0, 5), livres: ids, requetes: Q };
}
function semblable(a, b) { const x = new Set(A.mots(a)), y = new Set(A.mots(b)); if (Math.min(x.size, y.size) < 6) return false; let c = 0; for (const m of x) if (y.has(m)) c++; return c / Math.min(x.size, y.size) > .8; }

// ── CONTEXTE ── un passage coupé au milieu d'une question, une règle avant son exception, un avis avant sa réponse : la suite vient avec lui.
// Ne sort jamais du chapitre. Rend les unités dans l'ordre du livre, et dit ce qui a été laissé de côté.
export function contexte(L, u, { longueur = REGLAGES.longueur } = {}) {
  const l = [u], voisine = d => { const x = L.U[(d < 0 ? l[0] : l.at(-1)).i + d]; return x && x.chapitre === u.chapitre ? x : null; }; let total = u.t.length, avant = false, apres = false;
  const ajouter = (x, d) => { if (total + x.t.length > longueur) return false; total += x.t.length; d < 0 ? l.unshift(x) : l.push(x); return true; };
  if (L.fiche?.forme === 'transmission') { for (const d of [-1, 1]) for (let x; (x = voisine(d)) && x.ref === u.ref;) if (!ajouter(x, d)) { d < 0 ? avant = true : apres = true; break; } return { unites: l, avant, apres }; }
  for (let x; l[0].suite && (x = voisine(-1)) && x.question === l[0].question;) if (!ajouter(x, -1)) { avant = true; break; }
  for (let x; (x = voisine(1)) && x.question === u.question && (l.at(-1).ouverte || x.suite || x.marques.some(m => ['exception', 'cause', 'refute'].includes(m)));) if (!ajouter(x, 1)) { apres = true; break; }
  const x = voisine(1); if (x && x.question === u.question && !l.includes(x)) apres = true; return { unites: l, avant, apres };
}

// ── RÉCITS NON CONTRÔLÉS ── le programme sait qu'ils existent ; il ne rend que leur référence et leur nature estimée. Aucun texte ne part à l'IA.
let recits = null;
export function lesRecits() {
  return (recits ||= (async () => { const d = JSON.parse(gunzipSync(await readFile(join(process.cwd(), 'assets/corpus/recits.json.gz')))), e = (await unFonds()).registre.editions; if (d.version !== VERSION_INDEX || Object.entries(d.empreintes).some(([i, h]) => e[i].h !== h)) throw new Error('récits : index périmé'); d.index = A.ouvrir(d.index); return d; })().catch(e => { recits = null; throw e; }));
}
export async function signaler(requetes, { max = 4, seuil = .82, natures = ['acte', 'approbation', 'mention', 'compagnon'] } = {}) {
  const d = await lesRecits(), noms = Object.keys(NATURES), T = new Map();
  for (const q of requetes.slice(0, 8)) { const G = await preparer(q); if (G.filter(g => g.poids === 1).length < 2) continue; for (const [i, s] of A.interroger(d.index, G)) { const n = noms[d.natures[i]]; if (s.couverture < seuil || !natures.includes(n)) continue; const v = s.note * s.couverture; if (!T.has(i) || T.get(i).note < v) T.set(i, { ref: d.refs[i], nature: n, pertinence: s.couverture, note: v }); } }
  return [...T.values()].sort((a, b) => b.note - a.note).slice(0, max);
}

// ── HADITHS CONTRÔLÉS ── part des mots de chaque recherche présents dans le hadith ou le titre de son chapitre. Sert à écarter un hadith hors sujet.
let duRecueil = null;
const leRecueil = () => (duRecueil ||= (async () => { const o = join(process.cwd(), 'assets/'), d = JSON.parse(gunzipSync(await readFile(o + 'corpus/recueil.json.gz'))); if (d.version !== VERSION_INDEX || createHash('sha256').update(await readFile(o + 'imam/hadiths.json.gz')).digest('hex').slice(0, 12) !== d.empreinte) throw new Error('recueil : index périmé'); const { l } = await (await import('./_imam.js')).recueil(); return { l, index: A.ouvrir(d.index), rang: new Map(l.map((h, i) => [h.i, i])) }; })().catch(e => { duRecueil = null; throw e; }));
export async function pertinenceHadiths(refs, requetes) {
  const { index, rang } = await leRecueil(), M = new Map(refs.map(r => [r, { pertinence: 0, par: [] }]));
  for (const q of requetes) { const S = A.interroger(index, await preparer(q)); for (const r of refs) { const c = S.get(rang.get(r))?.couverture || 0, m = M.get(r); if (c >= .67) m.par.push(q); if (c > m.pertinence) m.pertinence = c; } }
  return M;
}
// Les hadiths contrôlés les plus proches d'une phrase, avec la part de ses mots retrouvée
export async function prochesDuRecueil(phrase, { max = 6, seuil = .6 } = {}) {
  const { l, index } = await leRecueil(); return [...A.interroger(index, await preparer(phrase))].filter(([, s]) => s.couverture >= seuil).sort((a, b) => b[1].couverture - a[1].couverture || b[1].note - a[1].note).slice(0, max).map(([i, s]) => ({ ...l[i], couverture: s.couverture }));
}
