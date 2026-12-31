// api/_coran.js — IA 4F.1 : chercher directement dans le mushaf, reconnaître une citation, joindre le contexte. Gratuit, sans IA. Éteint sans NOUR_CORAN=1, toujours éteint en production (_version.js).
// Ce fichier propose des versets et dit comment chacun a été trouvé. Il ne donne aucune règle, n'explique aucun verset et ne tranche rien.
import { readFile } from 'node:fs/promises';
import { editionDe, sensDe } from './_imam.js';
import { unFonds, versetExiste } from './_livres.js';
import { textesDe } from '../livres-donnees.js';
import { comprendre, langueDe } from './_question.js';
import { enrichir } from './_concepts.js';
import * as A from './_arabe.js';
import { lemushaf, places, references, citees, reconnaitre, dansLaPhrase, latin, approcher, simple, ETATS } from './_mushaf.js';
import { comprendre4f2 } from './_version.js';

const unefois = f => { let p; return () => (p ||= f().catch(e => { p = null; throw e; })); };
const plat = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const arabe = t => (t.match(/[\u0600-\u06ff]/g) || []).length;

// ── LANGUE ── seulement pour choisir l'édition publiée où chercher. Aucune édition en malais : l'indonésienne sert, et le résultat le dit.
const INDICES = { fr: 'le la les des une est que qui dans pour pas sur du et avec quel quelle verset coran peut faut on je', en: 'the is are what which does do in of to and about say where verse can how quran your not my', id: 'yang apa apakah dalam tentang dan dari bagi boleh ayat bagaimana untuk adalah saya di mana ada pada alquran surat', tr: 'ne bir ve hakkinda mi mu icin kuran ayet hangi nedir nasil ile var midir diyor suresi ayeti bu kac', ms: 'apakah tentang yang dalam boleh hukum bagaimana surah mengenai kata adakah saya nak' };
const LISTES = Object.fromEntries(Object.entries(INDICES).map(([l, s]) => [l, new Set(s.split(' '))]));
const OURDOU = /[ٹڈڑںےھہگچپکی]|(?:^|\s)(?:کیا|میں|کے|ہے)(?=\s|$)/;
export function langueEcrite(q) {
  if (arabe(q) > (q.match(/[a-zà-ÿ]/gi) || []).length) return OURDOU.test(q) ? 'ur' : 'ar';
  const m = plat(q).replace(/[’'`-]/g, ' ').split(/[^\p{L}\p{N}]+/u), n = Object.entries(LISTES).map(([l, s]) => [l, m.filter(x => s.has(x)).length]).sort((a, b) => b[1] - a[1]); return n[0][1] ? n[0][0] : '';
}
// ── LES MOTS QUI POSENT LA QUESTION ── ils ne disent pas le sujet
const CADRE = new Set(`le la les l d de des du un une est ce c qu que qui quoi dans pour par sur et ou a au aux en se s il elle on je tu nous vous ils elles me m t te y ne n pas plus son sa ses leur leurs mon ma mes notre votre cette ces cet si comment pourquoi quand quel quelle quels quelles dit dire dis parle parlent parler verset versets coran sourate sourates islam reference bien peut faut doit etre avoir fait faire explique expliquer moi sens signifie veut existe trouve cite selon entre avec sans tout tous toute exact texte complet donne esque dapre doi
the a an of to in on is are was be what which where who how does do did say says said about verse verses quran surah koran it its for and or not my your me i we you they their this that with from by there any can should must have has mean meaning tell explain
yang apa apakah di ke dari dalam tentang dan atau itu ini bagi untuk adalah al ayat surat surah quran alquran qur an menurut kata bagaimana boleh boleh kah saya kita mana ada pada dengan tidak hukum mengenai adakah nak kitab
ne bir ve hakkinda mi mu icin kur kuran ayet ayeti hangi nedir nasil ile var midir diyor suresi sure bu kac da de olan diye der gore eder konusunda
کیا میں کے ہے کی کا کو سے پر اور یہ وہ بارے آیا قرآن قران آیت سورہ سورت ہیں نے کہ کہتا کون سی سا جو ہو بھی اس`.split(/\s+/));
const CADRE_AR = new Set('ماذا يقول قول القران الكريم قران فالقران ايه ايات الايات الايه سوره هل ما هي هو كيف متي لماذا حكم تعالي الله وردت ورد ذكر ذكرت تتحدث تكلم تحدث عن علي في من هضر كيقول شنو واش علاش اشنو ملي كتكون بلي فين كاين عند التي الذي تدل الدليل دليل معني تفسير اي يوجد اريد ان قال نص'.split(' '));
const pied = m => (m.length > 7 ? m.slice(0, 6) : m.length > 5 ? m.slice(0, 5) : m.replace(/s$/, ''));      // une troncature, pas une grammaire : « contrainte » et « contraindre »
const LETTRES = /\p{Script=Arabic}/u, ourdou = s => s.replace(/[\u064b-\u065f\u0670]/g, '').replace(/[ىي]/g, 'ی').replace(/ك/g, 'ک').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ہ').replace(/ه/g, 'ہ');
export const motsDe = t => (LETTRES.test(t) ? ourdou(t) : plat(t)).replace(/[’'`ʿʾ-]/g, ' ').split(/[^\p{L}\p{N}]+/u).filter(m => m.length > 1 && !CADRE.has(m)).map(m => (LETTRES.test(m) ? m : pied(m)));

// ── INDEX ── BM25 et « couverture » : la part des mots demandés, pesés par leur rareté, que le verset contient
function index(textes, couper) { const T = new Map(), longs = textes.map((t, i) => { const m = couper(t); for (const x of m) { let e = T.get(x); if (!e) T.set(x, e = new Map()); e.set(i, (e.get(i) || 0) + 1); } return m.length; }), moy = longs.reduce((a, b) => a + b, 0) / longs.length, N = longs.length;
  return mots => { const S = new Map(); let total = 0; for (const x of new Set(mots)) { const e = T.get(x), w = Math.log(1 + (N - (e?.size || 0) + .5) / ((e?.size || 0) + .5)); total += w; if (e) for (const [i, f] of e) { const s = S.get(i) || { note: 0, couverture: 0, n: 0 }; s.note += w * f * 2.2 / (f + 1.2 * (.5 + .5 * longs[i] / moy)); s.couverture += w; s.n++; S.set(i, s); } } for (const s of S.values()) s.couverture = total ? s.couverture / total : 0; return S; }; }
const prete = ix => ({ ...ix, moyenne: ix.longs.reduce((a, b) => a + b, 0) / Math.max(1, ix.n) });
const editions = new Map();
const edition = l => { if (!editions.has(l)) editions.set(l, sensDe(l).then(t => { const x = t.map(v => (Array.isArray(v) ? v[0] : v).replace(/\[\d+\]/g, ' ')); return { t: x, ix: index(x, motsDe) }; }).catch(e => { editions.delete(l); throw e; })); return editions.get(l); };
const leTexte = unefois(async () => { const M = await lemushaf(), t = M.versets.map(v => M.mots.slice(v.a, v.b).map(m => m.x).join(' ')); return { t: t.map(x => ` ${x} `), ix: prete(A.construire(t.map(x => [[x, 1]]))) }; });
// Deux explications courtes, au droit d'usage par une IA établi. Al-Mukhtasar n'y est pas : son droit reste à confirmer.
export const TAFSIRS_CHERCHES = ['muyassar', 'sadi'];
const lesTafsirs = unefois(async () => { const f = await unFonds(), T = []; for (const id of TAFSIRS_CHERCHES) { const S = await f.tranche(id, 'ar', 0, 6236); S.forEach((s, i) => { (T[i] ||= []).push([textesDe(s).filter(x => !/^\{[^{}]*\}\.?$/.test(x)).join(' '), id === 'muyassar' ? 1.5 : 1]); }); } return { ix: prete(A.construire(T)) }; });

export const PORTES = { exacte: 'les mots demandés se lisent à la suite dans le mushaf', texte: 'les mots demandés sont dans le verset', traduction: 'les mots demandés sont dans la traduction publiée', tafsir: 'les mots demandés sont dans le commentaire du verset', reference: 'le lecteur a donné la référence', citation: 'le lecteur a cité ces mots', plan: 'proposé par l’IA qui prépare la recherche', semantique: 'ressemblance de sens, calculée' };
export const POIDS = { exacte: 1.6, texte: .9, tafsir: .7, traduction: 1, concepts: .7, semantique: .8 };
export const SEUIL = .34, NET = .5;
// « القرآن » dans la question veut dire le livre ; le dictionnaire y lisait « القران », le hajj et la omra réunis, et proposait 2:196
const LE_CORAN = /(?:ف|ب|من |في )?ال?قر[آا]ن(?: الكريم)?|l?qor[2a]?an|(?:le |the |al-?)?(?:kur|cor|qur|qor)[’'ʾ]?[aâā]n/giu;
const TERMES = { racines: null };
const clair = s => simple(s).split(' ').filter(m => !CADRE_AR.has(m)).join(' ');
// recherches : des mots arabes, écrits par le plan de l'IA ou pris dans la question. Rend chaque verset avec sa note et les portes par lesquelles il est entré.
export async function chercherCoran({ question = '', recherches = [], lang = '', max = 10, portes = { exacte: true, texte: true, tafsir: true, traduction: true, concepts: true }, poids = POIDS, sens = null } = {}) {
  const M = await lemushaf(), S = new Map(), ajouter = (i, n, porte, q, c = 1) => { const s = S.get(i) || { note: 0, portes: new Set(), par: [], couverture: 0 }; s.note += n; s.portes.add(porte); s.par.push([porte, q]); s.couverture = Math.max(s.couverture, c); S.set(i, s); };
  const demandes = recherches.map(q => [q, 1, 'plan']); const l = langueEcrite(question);
  if (question && l === 'ar') { const q = clair(question); if (q) demandes.push([q, 1, 'question']); }
  if (question && portes.concepts) { const nue = question.replace(LE_CORAN, ' '), E = enrichir(comprendre(nue), nue); for (const s of E.sous || []) for (const q of (s.requetes || []).slice(0, 2)) demandes.push([q, poids.concepts, 'dictionnaire']); }
  const vus = new Set(), D = demandes.filter(([q]) => { const k = simple(q); return k && !vus.has(k) && vus.add(k); });
  const verser = (R, p, porte, q, min) => { const x = [...R].filter(([, s]) => s.couverture >= min), m = Math.max(1e-9, ...x.map(([, s]) => s.note)); for (const [i, s] of x) ajouter(i, p * (s.note / m) * s.couverture ** 2, porte, q, s.couverture); };
  for (const [q, p, d] of D) {
    if (portes.exacte && simple(q).split(' ').length > 1) { const P = await places(q, 30); for (const i of new Set(P.map(([a]) => M.mots[a].v))) ajouter(i, p * poids.exacte / Math.sqrt(Math.max(1, P.length / 3)), 'exacte', q); }
    const G = A.demande(q, { racines: TERMES.racines }); if (!G.length) continue; const pd = d === 'question' && l === 'ar' ? 1 : p;
    if (portes.texte) { const T = await leTexte(), R = A.interroger(T.ix, G); if (G.length === 1) for (const i of [...R.keys()]) if (!T.t[i].includes(' ' + G[0].mot + ' ') && !T.t[i].includes(' ' + G[0].mot.replace(/^ال/, '') + ' ')) R.delete(i);      // un seul mot : lui-même, pas un mot de la même famille
      verser(R, pd * poids.texte, 'texte', q, .45); }
    if (portes.tafsir) verser(A.interroger((await lesTafsirs()).ix, G), pd * poids.tafsir, 'tafsir', q, .5);
  }
  const lt = l === 'ms' ? 'id' : l; if (portes.traduction && question && lt && lt !== 'ar') { const e = editionDe(lt); if (e === lt) { const q = motsDe(question.replace(/[\u0600-\u06ff]+/g, lt === 'ur' ? '$&' : ' ')); if (q.length) verser((await edition(lt)).ix(q), poids.traduction, 'traduction', q.join(' '), .4); } }
  if (sens) for (const [ref, n] of sens) ajouter(M.par.get(ref), poids.semantique * n, 'semantique', '', n);
  const forts = Math.max(1, D.length ** .5);
  return [...S].map(([i, s]) => ({ ref: M.versets[i].ref, i, note: Math.round(s.note / forts * 1000) / 1000, couverture: Math.round(s.couverture * 100) / 100, portes: [...s.portes], par: s.par })).sort((a, b) => b.note - a.note || a.i - b.i).slice(0, max);
}

// ── LIRE UNE CITATION ── ce que le lecteur cite ou référence, comparé au mushaf. « exacte » se dit seulement à la lettre ; une ressemblance de sens s'appelle « sens ».
// Sans guillemets, une phrase française pourrait ressembler par hasard à des consonnes arabes : il faut une ressemblance plus forte
const SEUIL_NU = .85;
const EUROPE = /[pvxéèêëçùœñß]/i;      // des lettres qu'on n'emploie pas pour écrire l'arabe en lettres latines
const TRADUIT = { note: .6, mots: 2 };
const LIT = /(?:verset|sourate|coran|qur|ayah?t?|ayet|surah?|verse|sure|que veut dire|c[’']est quelle|سور|آي|اي)/i;
export async function lireCitation(question) {
  const R = await references(question), faux = R.filter(r => !r.existe), bons = R.filter(r => r.existe && r.verset), Q = citees(question), ar = Q.filter(x => x.arabe && simple(x.t).split(' ').length > 1).sort((a, b) => b.guillemets - a.guillemets || b.t.length - a.t.length);
  if (faux.length) return { etat: 'inexistante', dite: faux[0].ref, refs: [], versets: faux[0].versets };
  // Sans guillemets, une phrase arabe n'est tenue pour une citation que si elle se lit vraiment dans un texte, ou si la question demande où elle se trouve
  for (const c of ar) {
    let r = await reconnaitre(c.t); if (!c.guillemets && r.etat === 'absente') { const { t, changee } = await dansLaPhrase(c.t); if (changee) r = { etat: 'approchee', refs: [changee] }; else if (t) { r = await reconnaitre(t); c.t = t; } }      // une phrase proche d'un verset, mais changée, reste « approchée »
    const demande = c.guillemets || /(?:سورة|سوره|آية|الآية|اية|عبارة|sourate|verset)/i.test(question);
    if (!c.guillemets && !demande && !['exacte', 'partielle', 'plusieurs', 'approchee', 'melange'].includes(r.etat)) continue; if (!c.guillemets && r.etat === 'absente' && (!demande || bons.length || langueDe(question).langue === 'darija')) continue; if (!c.guillemets && simple(c.t).split(' ').length < 3 && r.etat !== 'exacte' && r.etat !== 'partielle' && r.etat !== 'plusieurs') continue;
    r.citee = c.t; if (bons.length && r.refs?.length && !r.refs.some(x => { const [s, n] = x.split(':'), [a, b = a] = n.split('-'); return bons.some(y => y.sourate === +s && y.verset >= +a && y.verset <= +b); })) return { ...r, etat: 'mauvaise-reference', dite: bons[0].ref, lu: r.etat }; return r;
  }
  const lat = Q.filter(x => !x.arabe), l = langueEcrite(question);
  const nues = lat.length || arabe(question) > 4 ? [] : question.split(/[:?,]/).map(x => x.trim()).filter(x => x.split(/\s+/).length > 2);
  for (const t of [...lat.map(x => x.t), ...nues]) { const r = await latin(t); if (r.etat === 'approchee' && (lat.length ? r.note >= (EUROPE.test(t) ? .95 : langueEcrite(t) || r.sons < 9 ? SEUIL_NU : 0) : r.note >= SEUIL_NU && r.sons >= 9)) return { ...r, citee: t, ...(bons.length && !r.refs.some(x => bons.some(y => y.ref === x)) && { etat: 'mauvaise-reference', dite: bons[0].ref }) }; }
  if (lat.length) { const r = await parLeSens(lat[0].t, l); if (r) return { ...r, citee: lat[0].t, ...(bons.length && !r.refs.includes(bons[0].ref) && { dite: bons[0].ref }) }; if (!bons.length && LIT.test(question)) return { etat: 'absente', refs: [], citee: lat[0].t, traduite: true }; }
  if (bons.length) return { etat: 'exacte', par: 'reference', refs: bons.map(x => x.ref) };
  return { etat: '', refs: [] };
}
// Une traduction de mémoire : on cherche les mots dans l'édition publiée. Le résultat n'est jamais une citation, seulement « ce verset parle de cela ».
async function parLeSens(t, l) { const lt = l === 'ms' ? 'id' : l; if (!lt || lt === 'ar' || editionDe(lt) !== lt) return null; const m = [...new Set(motsDe(t))]; if (m.length < 3) return null; const r = [...(await edition(lt)).ix(m)].sort((a, b) => b[1].couverture - a[1].couverture || b[1].note - a[1].note)[0], M = await lemushaf(); return r && r[1].couverture >= TRADUIT.note && r[1].n >= TRADUIT.mots ? { etat: 'sens', refs: [M.versets[r[0]].ref], couverture: Math.round(r[1].couverture * 100) / 100 } : null; }
export { ETATS, references, approcher };

// ── CONTEXTE ── pas de fenêtre fixe : on ne joint un voisin que si un commentaire les explique ensemble, ou si le verset voisin commence par un mot qui ne tient pas seul

export const liens = unefois(async () => { const { gunzipSync } = await import('node:zlib'), { join } = await import('node:path'), j = JSON.parse(gunzipSync(await readFile(join(process.cwd(), 'assets/corpus/coran-liens.json.gz')))), de = new Map(); for (const [a, b, livre, type] of j.renvois) { (de.get(a) || de.set(a, []).get(a)).push({ ref: b, livre, type, sens: 'cite' }); (de.get(b) || de.set(b, []).get(b)).push({ ref: a, livre, type, sens: 'cité par' }); } return { suite: j.suite, de }; });
// Premier mot d'un verset qui dépend du précédent : exception, relative, alternative, but, suite du même propos
const ATTACHE = [['exception', /^(?:الا|غير)$/], ['relative', /^(?:الذين|الذي|التي|الاتي)$/], ['alternative', /^(?:او|ام)$/], ['restriction', /^(?:لاكن|ولاكن|لكن|ولكن|بل)$/], ['terme', /^(?:حتي)$/], ['suite conditionnelle', /^(?:فان|وان|فمن|فاذا|فلين)$/], ['suite', /^(?:في|علي|الي|فيها|فيهن|متكين|من|بما)$/]];
export const attache = (M, v) => ATTACHE.find(([, r]) => r.test(M.mots[v.a].x));
export const CONTEXTE = { max: 3, livres: 2 };
export async function contexteDe(ref, { max = CONTEXTE.max } = {}) {
  const M = await lemushaf(), { suite } = await liens(), [s, plage] = ref.split(':'), [a, b = a] = plage.split('-').map(Number), i0 = M.par.get(`${s}:${a}`), i1 = M.par.get(`${s}:${b}`); if (i0 === undefined || i1 === undefined) return null;
  const pourquoi = i => { const v = M.versets[i]; if (!v || v.n === 1 || v.s !== +s) return null; const l = suite[v.ref] || [], x = attache(M, v); if (l.includes('muyassar') || l.length >= CONTEXTE.livres) return { ref: v.ref, par: 'commentaires', livres: l }; if (x) return { ref: v.ref, par: 'grammaire', type: x[0], mot: M.mots[v.a].o, livres: l }; return null; };
  const avant = [], apres = []; for (let i = i0, k = 0; k < max; k++, i--) { const p = pourquoi(i); if (!p) break; avant.unshift({ ref: M.versets[i - 1].ref, lien: p }); } for (let i = i1 + 1, k = 0; k < max; k++, i++) { const p = pourquoi(i); if (!p) break; apres.push({ ref: p.ref, lien: p }); }
  return { ref, avant, apres };
}
// ── CE QUI BORNE LE VERSET, DANS SES PROPRES MOTS ── relevé, jamais interprété
const BORNES = [['exception', /^(?:و|ف)?(?:الا|غير|سوا)$/], ['condition', /^(?:و|ف|ل)?(?:ان|لو|اذا|لين|فان|فاذا)$/], ['terme', /^(?:و)?(?:حتي|الي)$/], ['cas prévu', /^(?:فمن|ومن|فمنكم)$/], ['restriction', /^(?:و)?(?:لاكن|لكن|بل)$/]];
export async function bornesDe(ref) {
  const M = await lemushaf(), v = M.versets[M.par.get(ref)], r = []; if (!v) return r; const w = M.mots.slice(v.a, v.b);
  w.forEach((m, k) => { for (const [type, x] of BORNES) if (x.test(m.x) && !(type === 'condition' && /(?:ن\u0651|^[وفل]?\u064e?أَ)/.test(m.o)) && !(m.x.endsWith('الا') && /^[وف]?\u064e?أَ/.test(m.o)) && !(type === 'terme' && !/ح/.test(m.x))) r.push({ type, mots: w.slice(k, k + 5).map(y => y.o).join(' ') }); }); return r;
}
// ── LIENS DOCUMENTÉS ── il faut deux livres. Les types relevés par mots-clés (condition, exception, abrogation…) ne sont ni montrés ni utilisés :
// relus sur 32 cas, ils se trompent souvent, et un livre qui écrit « l'abrogation n'y entre pas » était rangé sous « abrogation » (docs/science/phase-4f1/07).
const RANG_TYPE = { comparaison: 1 };
export async function liesA(ref, max = 3) {
  const { de } = await liens(), G = new Map(); for (const x of de.get(ref) || []) { const g = G.get(x.ref) || { ref: x.ref, livres: new Set(), types: new Set(), note: 0 }; g.livres.add(x.livre); g.types.add(x.type); g.note = Math.max(g.note, RANG_TYPE[x.type] || 0); G.set(x.ref, g); }
  return [...G.values()].map(g => ({ ref: g.ref, livres: [...g.livres], types: [...g.types], note: g.note + 2 * (g.livres.size - 1) })).filter(g => g.livres.length > 1).sort((a, b) => b.note - a.note).slice(0, max);
}

// ── LE DOSSIER CORANIQUE ── à part des autres preuves, avec sa propre place : il n'enlève ni hadith ni livre de droit
// Seuils réglés sur le lot de développement, choisis sur le lot de validation (docs/science/phase-4f1/04). Rien n'est ajouté pour remplir une place vide.
export const TRI = { absolu: .35, sansLettre: .44, relatif: .5, max: 5, place: 9000 };
export const trier = (r, t = TRI) => r.filter(x => x.note >= (x.portes.includes('exacte') ? t.absolu : t.sansLettre) && x.note >= t.relatif * r[0].note).slice(0, t.max);
// Huit natures de lien. Le programme n'en propose que six : dire qu'un verset est un « fondement général » ou qu'il est « hors sujet » demande de comprendre, donc une personne.
export const NATURES = { directe: 'preuve directement applicable et documentée (proposée par programme, à confirmer)', general: 'fondement général', complement: 'passage explicatif complémentaire', contexte: 'contexte utile', theme: 'ressemblance thématique', incertaine: 'applicabilité incertaine', hors: 'hors sujet', absente: 'absence de preuve coranique directe retrouvée' };
// « directe » demande des signes séparés : le lecteur l'a cité, ou deux demandes différentes (ou l'IA du plan et une recherche) mènent au même verset, à la lettre, et un commentaire en parle.
// Des mots communs ne suffisent pas : « deux, trois ou quatre » mène au mariage (4:3) et aux ailes des anges (35:1).
// Un vrai plan emploie les mots des juristes, que le verset n'a pas toujours : le commentaire du verset les porte tous, et cela compte (essai sur les plans déjà payés)
const parCommentaire = x => x.couverture >= .9 && (x.par || []).some(([p, q]) => p === 'tafsir' && simple(q).split(' ').length > 1);
export const natureDe = x => { const n = new Set((x.par || []).map(p => simple(p[1])).filter(Boolean)).size; return x.demande === true || (x.portes.includes('exacte') && x.portes.includes('tafsir') && (n > 1 || x.portes.includes('plan') || x.portes.includes('traduction'))) ? 'directe' : x.portes.filter(p => p !== 'plan').length > 1 || parCommentaire(x) || x.demande ? 'incertaine' : 'theme'; };
// plan.coran : des expressions coraniques que l'IA du plan pourrait proposer. Aucun plan actuel n'en a ; la demande est prête, jamais essayée (docs/science/phase-4f1/14).
export async function preuvesCoran({ question, plan = {}, versets = [], lang = 'fr' }) {
  const M = await lemushaf(), citation = await lireCitation(question), recherches = [...new Set([...(plan.coran || []), ...(plan.recherches || []), ...(plan.sous_questions || []).flatMap(s => s.recherches || [])])].slice(0, 12), P = new Map();
  const mettre = (ref, x) => { const o = P.get(ref); if (o) { o.demande ||= x.demande; for (const p of x.portes) if (!o.portes.includes(p)) o.portes.push(p); o.par.push(...(x.par || [])); o.note = Math.max(o.note, x.note || 0); o.couverture = Math.max(o.couverture, x.couverture || 0); } else if (M.par.has(ref)) P.set(ref, { ref, note: x.note || 0, couverture: x.couverture || 0, portes: [...x.portes], par: [...(x.par || [])], demande: x.demande || false }); };
  const deplier = r => { const [s, n] = r.split(':'), [a, b = a] = n.split('-').map(Number); return Array.from({ length: Math.min(b - a + 1, 5) }, (_, i) => `${s}:${a + i}`); };
  // Une citation fausse, inexistante ou d'un recueil de hadiths n'entraîne aucun verset ; une ressemblance entre avec son vrai nom
  if (['exacte', 'partielle', 'plusieurs', 'approchee', 'melange', 'mauvaise-reference', 'sens'].includes(citation.etat)) for (const r of (citation.refs || []).slice(0, 3).flatMap(deplier)) mettre(r, { portes: [citation.par === 'reference' ? 'reference' : 'citation'], demande: ['approchee', 'sens'].includes(citation.etat) ? 'proche' : true, note: 2 });      // une ressemblance n'est jamais une preuve directe à elle seule
  // Une citation reconnue suffit : les mots de la question autour d'elle n'amènent que du hasard
  const reconnue = citation.etat && !citation.traduite, brut = trier(await chercherCoran({ question: reconnue ? '' : question, recherches, max: 12 })), sur = brut.some(x => natureDe(x) === 'directe');
  // Une seule porte ne suffit pas ; à côté d'une preuve mieux établie, un verset incertain doit en être proche
  const trouves = brut.filter(x => natureDe(x) === 'directe' || natureDe(x) === 'incertaine' && (!sur || x.note >= .6 * brut[0].note));
  // Le lecteur a donné une traduction, et les mots arabes du plan se lisent dans un verset : c'est une ressemblance de sens, dite telle
  if (citation.etat === 'absente' && citation.traduite) { const x = trouves.find(x => x.portes.includes('exacte')); if (x) { citation.etat = 'sens'; citation.refs = [x.ref]; delete citation.traduite; } } for (const x of trouves) mettre(x.ref, x);
  for (const v of versets) for (const r of deplier(v)) if (await versetExiste(r)) mettre(r, { portes: ['plan'] });      // ceux de l'IA restent, avec leur origine : ils n'ont été trouvés dans le texte que si une autre porte le dit
  const tous = [...P.values()].sort((a, b) => !!b.demande - !!a.demande || b.note - a.note), deLIA = new Set(versets.flatMap(deplier)), choisis = [...tous.filter(x => !deLIA.has(x.ref)).slice(0, TRI.max), ...tous.filter(x => deLIA.has(x.ref)).slice(0, TRI.max)].sort((a, b) => !!b.demande - !!a.demande || b.note - a.note), dans = new Set(choisis.map(x => x.ref)), contexte = [], complement = [];
  for (const x of choisis) { x.nature = natureDe(x); x.bornes = await bornesDe(x.ref); const c = await contexteDe(x.ref); x.voisins = c ? [...c.avant, ...c.apres] : []; for (const v of x.voisins) if (!dans.has(v.ref)) { dans.add(v.ref); contexte.push({ ref: v.ref, de: x.ref, nature: 'contexte', lien: v.lien }); } }
  // Un verset que les commentaires eux-mêmes placent à côté : annoncé, avec le nom du livre, jamais comme une preuve de plus
  for (const x of choisis.filter(x => x.nature === 'directe').slice(0, 3)) for (const l of await liesA(x.ref, 2)) if (!dans.has(l.ref)) { dans.add(l.ref); complement.push({ ...l, de: x.ref, nature: 'complement' }); }
  return { citation, versets: choisis, contexte, complement: complement.slice(0, 4), absence: !choisis.some(x => x.nature !== 'theme'), confirmer: choisis.some(x => x.nature !== 'directe'), recherches };
}
const DIT = { exacte: 'Le lecteur cite un verset entier, à la lettre.', partielle: 'Le lecteur cite une partie d’un verset, à la lettre : le verset continue ou commence avant.', plusieurs: 'Ces mots se lisent à plusieurs endroits du Coran.', approchee: 'La phrase du lecteur ressemble à un verset, mais n’est PAS son texte exact. Dis-le, et montre le texte exact par son repère.', melange: 'La phrase du lecteur réunit des morceaux de versets différents. Dis-le.', hadith: 'Cette phrase n’est PAS un verset : elle se lit dans un recueil de hadiths. Dis-le.', absente: 'Cette phrase n’a pas été trouvée dans le mushaf. Dis-le sans l’attribuer à quelqu’un.', 'mauvaise-reference': 'Le texte cité existe, mais pas à la référence donnée. Corrige la référence.', inexistante: 'Cette référence n’existe pas dans la numérotation du mushaf. Dis-le ; ne devine pas laquelle était voulue.', sens: 'Le lecteur donne une traduction ou un sens. Le verset proche est proposé par ressemblance de mots : ce n’est pas une citation exacte.' };
const NOM = { muyassar: 'al-Muyassar', sadi: 'as-Sa‘di', ibnkathir: 'Ibn Kathir', baghawi: 'al-Baghawi', tabari: 'at-Tabari' };
// Le texte remis à l'IA qui écrit. Chaque couche porte son nom : texte original, traduction (avec son édition), commentaire (avec son auteur), relevé du programme.
export async function dossierCoran(D, lang = 'fr') {
  const { verset } = await import('./_imam.js'), f = await unFonds(), L = ['DOSSIER CORANIQUE — cherché dans le mushaf par programme. Un verset trouvé n’est pas une règle. Pose [[s:v]] pour citer ; n’écris jamais le texte toi-même.'];
  // Trouvé sans ses voyelles n'est pas « exact » : les signes sont comparés à part, et une différence n'est jamais dite fausse (une lecture reçue peut la porter)
  if (['exacte', 'partielle', 'plusieurs', 'mauvaise-reference'].includes(D.citation.etat) && D.citation.citee && comprendre4f2()) { const { comparerCitation, STATUTS } = await import('./_voyelles.js'), v = await comparerCitation(D.citation.citee); L.push(`VOYELLES DE LA CITATION : ${STATUTS[v.statut]}.${v.statut === 'a_verifier' ? ` Mots concernés : ${[...new Set(v.differences.map(d => `« ${d.cite} », et dans l’édition de référence « ${d.reference} »`))].slice(0, 3).join(' ; ')}. Ne dis pas que la citation est exacte, ni qu’elle est fausse : une lecture reçue peut différer, et nous n’avons pas de registre des lectures.` : ''}`); }
  if (D.citation.etat && D.citation.par !== 'reference') L.push(`CITATION DU LECTEUR : ${D.citation.traduite ? 'Cette phrase, donnée en traduction, n’a pas été retrouvée. Une traduction peut être très différente : dis seulement que tu ne l’as pas retrouvée.' : DIT[D.citation.etat]}${D.citation.refs?.length ? ' Lieu : ' + D.citation.refs.slice(0, 6).join(', ') + '.' : ''}${D.citation.citee ? ` Mots comparés, sans leurs voyelles : « ${D.citation.citee} ».` : ''}${D.citation.dite ? ` Référence donnée : ${D.citation.dite}.` : ''}`);
  let place = TRI.place - L.join('\n').length; const poser = t => { if (t.length > place) return false; L.push(t); place -= t.length; return true; }, omis = [];
  const deux = async ref => { const v = await verset(ref, lang); return `texte original : ${v.versets[0].ar}\n  traduction (${v.auteur}, ${v.langue} ${v.version || ''}) : ${v.versets[0].sens}`; };
  for (const x of D.versets) { const [m] = await f.tranche('muyassar', 'ar', (await f.trouver('muyassar', x.ref)).i, (await f.trouver('muyassar', x.ref)).i + 1);
    const long = `[[${x.ref}]] — lien : ${NATURES[x.nature]} ; trouvé par : ${x.portes.map(p => PORTES[p]).join(' ; ')}\n  ${await deux(x.ref)}\n  commentaire (al-Muyassar, Complexe du Roi Fahd, texte entier) : ${textesDe(m).join(' ')}${x.bornes.length ? `\n  mots qui bornent, relevés dans le verset : ${x.bornes.slice(0, 6).map(b => `${b.type} « ${b.mots} »`).join(' ; ')}` : ''}`; if (!poser(long)) omis.push(x.ref); }
  for (const x of D.contexte) { const v = `[[${x.ref}]] — à lire avec [[${x.de}]] (${x.lien.par === 'commentaires' ? 'expliqués ensemble par ' + x.lien.livres.map(l => NOM[l]).join(', ') : `commence par « ${x.lien.mot} », qui dépend de ce qui précède`})\n  ${await deux(x.ref)}`; if (!poser(v)) omis.push(x.ref); }
  for (const x of D.complement) poser(`[[${x.ref}]] — placé à côté de [[${x.de}]] par ${x.livres.map(l => NOM[l]).join(', ')} (ces livres le citent en expliquant ce verset ; la raison n’a pas été relevée). Ne conclus ni contradiction ni abrogation toi-même.`);
  if (omis.length) L.push(`Non transmis faute de place : ${omis.join(', ')}. Ne dis rien de leur contenu.`);
  if (D.confirmer) L.push('« Applicabilité incertaine » et « ressemblance thématique » : lis le verset ; s’il ne répond pas à la question, ne le cite pas et n’en tire aucune règle.');
  if (D.absence) L.push('Aucune preuve coranique directe retrouvée. Cela ne veut pas dire qu’il n’en existe pas. Si la Sunna ou les savants répondent, réponds avec eux ; n’ajoute aucun verset pour décorer.');
  return L.join('\n\n');
}
