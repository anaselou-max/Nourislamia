// api/_mushaf.js — IA 4F.1 : comparer une phrase au mushaf, mot par mot, sans jamais toucher au mushaf. Éteint sans NOUR_CORAN (voir _version.js).
// Six couches, jamais mêlées : 1 texte original, 2 copie simplifiée (ici, pour chercher), 3 traduction, 4 tafsir, 5 interprétation rapportée, 6 résumé de l'IA. Ce fichier ne connaît que 1 et 2.

import { mushaf, recueil } from './_imam.js';
import { radical } from './_arabe.js';

const unefois = f => { let p; return () => (p ||= f().catch(e => { p = null; throw e; })); };
const SIGNES = /[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u08d3-\u08ff\u200b-\u200f\u2066-\u2069]/g;
// La phrase du lecteur, dans l'orthographe courante : voyelles ôtées, formes de hamza réunies. « قل » et « قال » restent deux mots différents.
export const simple = s => s.replace(/\u0670/g, '').replace(SIGNES, '').replace(/[أإآٱ]/g, 'ا').replace(/ؤ/g, 'و').replace(/[ئى]/g, 'ي').replace(/ء/g, '').replace(/ة/g, 'ه').replace(/[^\u0621-\u064a]+/g, ' ').trim();
export const squelette = s => simple(s).replace(/[اوي\s]/g, '');

// ── LE MUSHAF, MOT PAR MOT ── chaque mot devient une suite de lettres permises : l'écriture uthmanienne et l'écriture courante s'y rejoignent, rien d'autre.
// [lettres admises, facultative ?]. Une lettre en trop, en moins ou changée ne passe pas.
export function lettresDe(mot) {
  const L = [], c = [...mot.replace(/[\u0640\u06d6-\u06db\u06dd\u06de\u06e9]/g, '')];
  const suite = i => { let s = ''; for (let k = i + 1; k < c.length && /[\u064b-\u065f\u0670\u06dc\u06df-\u06e8\u06ea-\u06ed\u08f0-\u08f2]/.test(c[k]); k++) s += c[k]; return s; };
  for (let i = 0; i < c.length; i++) {
    const x = c[i], s = suite(i), fin = !c.slice(i + 1).some(y => /[\u0621-\u064a\u0671]/.test(y));
    if (/[اويى]/.test(x) && /[\u0652\u06df]/.test(s)) L.push([x === 'ى' ? 'ي' : x, true]);            // « اْ » : lettre écrite, non lue
    else if (x === 'ا' && fin && c.slice(0, i).includes('ء') && !/[\u064b\u08f0]/.test(c[i - 1] || '')) L.push(['اي', false]);      // « رَءَا » / رأى
    else if (x === 'أ' && fin && c.slice(0, i).includes('و')) L.push(['ا', true]);                      // « تَبُوٓأَ » / تبوء
    else if (x === 'ا' && fin && /^[وف]?لَدَا/.test(mot)) L.push(['اي', false]);
    else if (/[أإآٱا]/.test(x)) L.push(['ا', false]);
    else if (x === 'س' && i && s.includes('\u06e1') && /^[وف]/.test(mot) && /^[\u0640]?[\u064b-\u0650]*[\u0654]/.test(mot.slice(mot.indexOf('س') + 2))) L.push(['ا', true], ['س', false]);      // « وَسۡـَٔلِ » / واسأل
    else if (x === 'و' && s.includes('\u0670')) L.push(['وا', false], ['ا', true]);                  // ٱلصَّلَوٰة / الصلاة
    else if (x === 'ى' || x === 'ي' || x === 'ئ') { L.push([x === 'ى' && s.includes('\u0670') ? 'يا' : 'ي', x === 'ئ' || /[\u0654\u0655\u06e1]/.test(s) && c.slice(0, i).some(y => /[إ\u0655]/.test(y)) || s.includes('\u0655')]); }
    else if (x === 'ؤ') L.push(['و', true]); else if (x === 'ء') L.push(['اوي', true]);
    else if (x === 'ص' && s.includes('\u06dc')) L.push(['صس', false]);
    else if (x === 'ة' || (x === 'ت' && fin)) L.push(['هت', false]);
    else if (x === 'ل' && /\u0651/.test(s) && i && c[i - 1] === 'ٱ') L.push(['ل', false], ['ل', true]);    // ٱلَّيۡل / الليل
    else if (/[\u0621-\u064a]/.test(x)) L.push([x, false]);
    for (const m of s) if (m === '\u0670' && !/[ىو]/.test(x)) L.push(['ا', true]); else if (m === '\u06e5') L.push(['و', true]); else if (m === '\u06e6' || m === '\u06e7') L.push(['ي', true]); else if (m === '\u06e8') L.push(['ن', true]); else if (m === '\u0654' || m === '\u0655') L.push(['اوي', true]);
    if (fin && x === 'و') L.push(['ا', true]); if (fin && x === 'ي') L.push(['ي', true]);      // « بَآءُو » / باءوا, « يُحۡيِ » / يحيي
  }
  return L;
}
export const lemushaf = unefois(async () => {
  const { textes, debuts, ix } = await mushaf(), mots = [], versets = []; let s = 0;
  textes.forEach(([t], i) => { while (s < 113 && debuts[s + 1] <= i) s++; const n = i - debuts[s] + 1, a = mots.length; for (const m of t.split(' ')) if (/[\u0621-\u064a\u0671]/.test(m)) mots.push({ v: i, o: m, l: lettresDe(m), k: squelette(m.replace(/\u0670/g, '')), r: '' }); versets.push({ s: s + 1, n, ref: `${s + 1}:${n}`, a, b: mots.length }); });
  // La forme courante la plus simple de chaque mot : sans les lettres facultatives. Elle sert aux recherches approchées, jamais à dire « exact ».
  const inv = new Map(); mots.forEach((m, i) => { m.x = m.l.filter(l => !l[1]).map(l => l[0][0] === 'و' && l[0] === 'وا' ? 'ا' : l[0][0]).join(''); m.r = radical(m.x); for (const k of new Set([m.r, '#' + m.k])) { let e = inv.get(k); if (!e) inv.set(k, e = new Set()); e.add(m.v); } });
  // Par quelle lettre un mot peut commencer : on n'essaie que ceux-là
  const debut = new Map(); mots.forEach((m, i) => { const vues = new Set(); for (const [x, libre] of m.l) { for (const c of x) vues.add(c); if (!libre) break; } for (const c of vues) { let e = debut.get(c); if (!e) debut.set(c, e = []); e.push(i); } });
  return { debut, textes, debuts, ix, mots, versets, inv, par: new Map(versets.map((v, i) => [v.ref, i])) };
});
// Jusqu'où le mot du mushaf peut se lire dans la phrase, à partir de chaque place de départ
function avance(l, U, de) { let P = new Set(de); for (const [x, libre] of l) { const Q = new Set(libre ? P : []); for (const p of P) if (p < U.length && x.includes(U[p])) Q.add(p + 1); P = Q; if (!P.size) break; } return P; }
// Toutes les places où la phrase se lit à la lettre, d'un début de mot à une fin de mot, sans quitter la sourate
export async function places(phrase, max = 40, departs = null) {
  const M = await lemushaf(), U = simple(phrase).replace(/ /g, ''), r = []; if (U.length < 2) return r; const fin = U.length;
  const D = departs || M.debut.get(U[0]) || []; for (let z = 0; z < D.length && r.length < max; z++) { const i = D[z];
    let P = avance(M.mots[i].l, U, [0]); if (!P.size || (P.size === 1 && P.has(0))) continue;
    for (let j = i; ; j++) { if (P.has(fin)) { r.push([i, j]); break; } if (j + 1 >= M.mots.length || M.versets[M.mots[j + 1].v].s !== M.versets[M.mots[i].v].s) break; P = avance(M.mots[j + 1].l, U, P); if (!P.size) break; }
  }
  return r;
}
const refDe = (M, i, j) => { const a = M.versets[M.mots[i].v], b = M.versets[M.mots[j].v]; return a === b ? a.ref : `${a.ref}-${b.n}`; };

// ── RÉFÉRENCES ── « 2:255 », « sourate al-Baqara verset 255 », « الآية ٦ من سورة الحجرات »
const chiffre = s => +[...s].map(c => { const n = c.codePointAt(0); return n >= 0x660 && n <= 0x669 ? n - 0x660 : n >= 0x6f0 && n <= 0x6f9 ? n - 0x6f0 : c; }).join('');
const sansAccent = s => s.normalize('NFD').replace(/[\u0300-\u036f\u0653-\u0655]/g, '').toLowerCase();
// Les noms de sourates s'écrivent de mille façons : on compare les consonnes, sans l'article
export const nomNu = s => sansAccent(s).replace(/['’ʿʾ`´-]/g, ' ').replace(/3/g, '').replace(/7/g, 'h').replace(/^\s*(?:(?:al|el|l|an|ar|as|ash|at|ad|az|adh|ath)\s+)/, '').replace(/ou|oo/g, 'u').replace(/ee/g, 'i').replace(/dh|th/g, x => x[0]).replace(/kh/g, 'h').replace(/j|dj/g, 'j').replace(/q/g, 'k').replace(/[aeiuoyw\s]/g, '').replace(/(.)\1+/g, '$1').replace(/h$/, '');
const lesNoms = unefois(async () => { const { ix } = await mushaf(), l = []; ix.sourates.forEach((s, i) => { l.push([simple(s.n[0]).replace(/^ال/, ''), i + 1, 'ar']); for (const x of [s.n[1]]) l.push([nomNu(x), i + 1, 'lat']); }); return l; });
const SOURATE = 'sourates?|surah?s?|surat[ei]?|sura|sorat|suresi|sure|s[ou]+rat|سورة|سوره|سورۃ|سورت', AYA = 'versets?|verses?|ayahs?|ayats?|ayas?|aya|ayet[i]?|vers[eé]|vers|الآية|الاية|اية|آية|الايه|ايه|آیت';
const NOMMES = [[/(?:ayat|ayet|ayah|ayatou?l|aya)[\s-]*(?:al|el|ul|l|u[’']?l|ü?l)?[\s'’-]*k[uo]u?rs[iy]+|(?:verset|verse) du tr[oô]ne|throne verse|اي[هة] الكرسي/i, '2:255'], [/verset de la dette|اي[هة] (?:الدين|المداين[هة])(?!\s*(?:ال|في))/i, '2:282']];      // noms courants, employés dans nos tafsirs
export async function references(question) {
  const { ix } = await mushaf(), r = [], q = question.replace(/[\u064b-\u0652]/g, ''), plat = sansAccent(q), ajouter = (s, n, dit) => { const S = ix.sourates[s - 1], ref = n ? `${s}:${n}` : `${s}`; if (!r.some(x => x.ref === ref)) r.push({ ref, dit, sourate: s, verset: n || null, existe: !!S && (n === null || (n >= 1 && n <= S.v)), versets: S?.v || 0 }); };
  for (const m of q.matchAll(/(?<![\d:])([\d٠-٩۰-۹]{1,3})\s?:\s?([\d٠-٩۰-۹]{1,3})(?![\d:])/g)) ajouter(chiffre(m[1]), chiffre(m[2]), m[0]);
  for (const [x, ref] of NOMMES) if (x.test(plat) || x.test(simple(q))) { const [s, n] = ref.split(':').map(Number); ajouter(s, n, 'nom courant'); }
  const N = await lesNoms(), sourate = t => { const a = /[\u0621-\u064a]/.test(t); const mots = t.trim().split(/\s+/); for (let n = Math.min(3, mots.length); n; n--) { const x = mots.slice(0, n).join(' ').replace(/[?؟.,«»"!:]+$/, ''), k = a ? simple(x).replace(/^ال/, '') : nomNu(x); if (!k || (!a && k.length < 2)) continue; const e = N.find(y => y[2] === (a ? 'ar' : 'lat') && y[0] === k); if (e) return e[1]; } return 0; };
  const num = '([\\d٠-٩۰-۹]{1,3})', re = [
    [new RegExp(`(?:${SOURATE})\\s+${num}(?!\\d).{0,14}?(?:${AYA}|,|v\\.?)\\s*(?:n°|no|numero|رقم)?\\s*${num}`, 'giu'), m => [chiffre(m[1]), chiffre(m[2])]],
    [new RegExp(`(?:${AYA})\\s*(?:n°|no|numero|رقم)?\\s*${num}\\s*(?:de|d’|d'|of|من|in|l|dyal|ديال|dari)?\\s*(?:la\\s+)?(?:${SOURATE})\\s+(.{2,28})`, 'giu'), m => [/^[\d٠-٩]/.test(m[2]) ? chiffre(/^[\d٠-٩]+/.exec(m[2])[0]) : sourate(m[2]), chiffre(m[1])]],
    [new RegExp(`(?:${SOURATE})\\s+([^\\d٠-٩۰-۹]{2,30}?)[\\s,]*(?:l\\s+)?(?:${AYA})\\s*(?:n°|no|numero|رقم)?\\s*${num}`, 'giu'), m => [sourate(m[1]), chiffre(m[2])]],
    [new RegExp(`([\\p{L}'’-]{3,20})\\s+(?:${SOURATE})(?:nin|si|sinin)?\\s+${num}\\.?\\s*(?:${AYA})?`, 'giu'), m => [sourate(m[1]), chiffre(m[2])]],
    [new RegExp(`(?:${SOURATE})\\s+${num}(?!\\d)`, 'giu'), m => [chiffre(m[1]), null]]];
  for (const [x, f] of re) for (const m of x === re.at(-1)[0] && r.length ? [] : plat.matchAll(x)) { const [s, n] = f(m); if (s && !(n === null && r.some(y => y.sourate === s))) ajouter(s, n, m[0].trim()); }
  return r;
}

// ── LA PHRASE CITÉE ── ce que le lecteur donne comme une citation : entre guillemets, ou une suite arabe dans sa question
const GUILLEMETS = /«\s*([^»]{3,600})\s*»|“([^”]{3,600})”|"([^"]{3,600})"|\{([^}]{3,600})\}|﴿([^﴾]{3,600})﴾/g;
// Mots qui posent la question en arabe et en darija : ôtés aux deux bouts, jamais au milieu
const AUTOUR = new Set('هل ما ماذا في اي اين كم شنو اشنو واش فين كاين كاينه علاش معني المعني معناها تفسير شرح اشرح لي اريد ارجو توجد يوجد وردت ورد عباره العباره ايه الايه ايات سوره السوره رقم نص هذا هذه صحه صحيح قال الله تعالي قوله بقوله قول يقول المقصود المراد من عن تعني يعني ان كل الناس ديال بلي القران فالقران الكريم هو هي'.split(' '));
const INTRODUIT = /(?:sourate|verset|surah|sura|verse|ayah|ayat|ayet|coran|quran|qur[’']?an|سورة|سوره|آية|الآية|ايه|القرآن|قال الله|قوله|عبارة|بقوله)/i;
const arabe = t => (t.match(/[\u0621-\u064a]/g) || []).length;
export function citees(question) {
  const l = []; for (const m of question.matchAll(GUILLEMETS)) { const t = m.slice(1).find(Boolean).trim(); l.push({ t, guillemets: true, arabe: arabe(t) > t.length / 3 }); }
  if (l.some(x => x.arabe)) return l; const suites = question.replace(GUILLEMETS, ' | ').match(/[\u0600-\u06ff][\u0600-\u06ff\s]*[\u0600-\u06ff]/g) || [];
  for (const s of suites) { let m = s.replace(/[؟،؛]/g, ' ').trim().split(/\s+/); while (m.length && AUTOUR.has(simple(m[0]))) m.shift(); while (m.length && AUTOUR.has(simple(m.at(-1)))) m.pop(); if (m.length >= 2) l.push({ t: m.join(' '), guillemets: false, arabe: true }); }
  return l;
}

// ── RECONNAÎTRE ── rend toujours un état ; « exacte » et « partielle » demandent la lettre, jamais une ressemblance
export const ETATS = { exacte: 'un verset entier, à la lettre', partielle: 'une partie d’un verset, à la lettre', plusieurs: 'la même suite de mots se lit à plusieurs endroits', approchee: 'proche d’un verset, mais des mots diffèrent', melange: 'des morceaux de versets différents réunis', hadith: 'absente du mushaf ; se lit dans un recueil de hadiths', absente: 'non trouvée dans le mushaf contrôlé', 'mauvaise-reference': 'le texte existe, mais pas à la référence donnée', inexistante: 'cette référence n’existe pas dans la numérotation du mushaf', sens: 'ressemblance de sens seulement ; ce n’est pas une citation' };
const idfDe = (M, k) => Math.log(1 + 6236 / ((M.inv.get(k)?.size || 0) + 1));
// Deux mots : la même écriture, le même squelette, ou le même radical
const parente = (u, m) => (avance(m.l, u.x, [0]).has(u.x.length) ? 1 : u.k && u.k.length > 1 && u.k === m.k ? .8 : u.r === m.r && u.r.length > 2 ? .6 : 0);
export async function approcher(phrase, { max = 3 } = {}) {
  const M = await lemushaf(), mots = simple(phrase).split(' ').filter(Boolean).slice(0, 60).map(x => ({ x, k: squelette(x), r: radical(x) })); if (mots.length < 2) return [];
  const P = new Map(); for (const u of mots) { u.w = Math.max(idfDe(M, u.r), 0); for (const k of new Set([u.r, '#' + u.k])) for (const v of M.inv.get(k) || []) P.set(v, Math.max(P.get(v) || 0, 0) + u.w); }
  const total = mots.reduce((n, u) => n + u.w, 0) || 1, r = [];
  for (const [v] of [...P].sort((a, b) => b[1] - a[1]).slice(0, 40)) {
    // La plus longue suite commune, dans l'ordre ; le verset suivant est joint, une citation passe parfois de l'un à l'autre
    const V = M.versets[v], fin = M.versets[v + 1]?.s === V.s ? M.versets[v + 1].b : V.b, W = M.mots.slice(V.a, fin), n = mots.length, m = W.length, D = Array.from({ length: n + 1 }, () => new Float64Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) { const p = parente(mots[i], W[j]); D[i][j] = Math.max(D[i + 1][j], D[i][j + 1], p ? mots[i].w * p + .01 + D[i + 1][j + 1] : 0); }
    const pris = []; for (let i = 0, j = 0; i < n && j < m;) { const p = parente(mots[i], W[j]); if (p && Math.abs(D[i][j] - (mots[i].w * p + .01 + D[i + 1][j + 1])) < 1e-9) pris.push([i++, j++, p]); else if (D[i][j] === D[i + 1][j]) i++; else j++; }
    if (!pris.length || pris.every(([, j]) => V.a + j >= V.b)) continue; const etendue = pris.at(-1)[1] - pris[0][1] + 1, note = pris.reduce((x, [i, , p]) => x + mots[i].w * p, 0) / total;
    r.push({ ref: V.ref, note: Math.round(note * 1000) / 1000, mots: n, communs: pris.length, etendue, ecarts: { en_trop: mots.filter((_, i) => !pris.some(p => p[0] === i)).map(u => u.x), autres: pris.filter(p => p[2] < 1).map(([i, j]) => [mots[i].x, W[j].o]), sautes: W.slice(pris[0][1], pris.at(-1)[1] + 1).filter((_, j) => !pris.some(p => p[1] === j + pris[0][1])).map(w => w.o) } });
  }
  return r.sort((a, b) => b.note - a.note || a.etendue - b.etendue).slice(0, max);
}
// Les morceaux exacts d'une phrase : trois mots de suite au moins, le plus long d'abord
async function morceaux(phrase) {
  const m = simple(phrase).split(' ').slice(0, 60), r = []; for (let i = 0; i + 2 < m.length;) { let mieux = null, D = null; for (let j = i + 3; j <= m.length; j++) { const p = await places(m.slice(i, j).join(' '), 200, D); if (!p.length) break; D = [...new Set(p.map(x => x[0]))]; mieux = { de: i, a: j, places: p }; } if (mieux) { r.push(mieux); i = mieux.a; } else i++; } return { r, n: m.length };
}
// Sans guillemets, la citation est mêlée aux mots de la question : la plus longue suite d'au moins quatre mots qui se lit à la lettre
// Si les mots d'à côté viennent du même endroit du mushaf sans s'y suivre, la phrase a été changée : elle est « approchée », jamais « partielle » (défaut vu au lot final)
export async function dansLaPhrase(phrase) {
  const { r } = await morceaux(phrase), M = await lemushaf(), m = simple(phrase).split(' '), x = r.sort((a, b) => (b.a - b.de) - (a.a - a.de))[0]; if (!x || x.a - x.de < 4) return { t: '' };
  const pres = (mots, W) => { const S = W.map(w => squelette(w.x)); return mots.filter(u => squelette(u).length > 1 && S.includes(squelette(u))).length; };
  for (const [i, j] of x.places) if (pres(m.slice(x.a, x.a + 4), M.mots.slice(j + 1, j + 9)) + pres(m.slice(Math.max(0, x.de - 4), x.de), M.mots.slice(Math.max(0, i - 8), i)) >= 2) return { t: m.slice(x.de, x.a).join(' '), changee: refDe(M, i, j) };
  return { t: m.slice(x.de, x.a).join(' ') };
}
const lesHadiths = unefois(async () => (await recueil()).l.map(h => [h.i, ' ' + simple(h.t) + ' ']));

export const REGLAGES = { approchee: .62, latin: .74 };
export async function reconnaitre(phrase) {
  const M = await lemushaf(), p = await places(phrase), n = simple(phrase).split(' ').length;
  if (p.length) {
    const refs = [...new Set(p.map(([i, j]) => refDe(M, i, j)))], entier = p.some(([i, j]) => M.versets[M.mots[i].v].a === i && M.versets[M.mots[j].v].b === j + 1);
    if (n < 2 && !entier) return { etat: 'absente', refs: [], court: true };      // un seul mot n'est pas une citation
    if (refs.length > 1) return { etat: 'plusieurs', refs, entier }; return { etat: entier ? 'exacte' : 'partielle', refs, entier };
  }
  // Un hadith connu passe avant une ressemblance : la phrase entière s'y lit
  const s = simple(phrase), h = s.replace(/ /g, '').length >= 9 ? (await lesHadiths()).filter(([, t]) => t.includes(' ' + s + ' ')).slice(0, 3).map(x => x[0]) : [];
  const { r, n: total } = n >= 6 ? await morceaux(phrase) : { r: [], n };
  if (r.length > 1) { const lieux = r.map(x => x.places.map(([i, j]) => refDe(M, i, j))), couvert = r.reduce((a, x) => a + x.a - x.de, 0); const proches = lieux.some((a, i) => i && a.some(x => lieux[i - 1].some(y => x.split('-')[0] === y.split('-')[0])));
    if (!proches && couvert / total >= .75) return { etat: 'melange', refs: [...new Set(lieux.map(x => x[0]))], morceaux: lieux.map((x, i) => ({ mots: s.split(' ').slice(r[i].de, r[i].a).join(' '), refs: x.slice(0, 4) })) }; }
  if (h.length) return { etat: 'hadith', refs: [], hadiths: h };
  const a = (await approcher(phrase))[0]; if (a && a.communs >= 2 && a.note >= REGLAGES.approchee && a.etendue <= Math.max(a.mots * 1.8, a.mots + 3)) return { etat: 'approchee', refs: [a.ref], note: a.note, ecarts: a.ecarts };
  return { etat: 'absente', refs: [], proche: a ? { ref: a.ref, note: a.note } : null };
}

// ── LETTRES LATINES ── « inna ma3a al 3osri yosra » : on compare des familles de sons, sur les consonnes. Le résultat est toujours « approché ».
const SONS_AR = { ب: 'b', ت: 't', ط: 't', ة: '', ث: 's', س: 's', ص: 's', ش: 'c', ج: 'j', ح: 'h', ه: 'h', خ: 'x', د: 'd', ض: 'd', ذ: 'z', ز: 'z', ظ: 'z', ر: 'r', ف: 'f', ق: 'k', ك: 'k', ل: 'l', م: 'm', ن: 'n', غ: 'g', و: '', ي: '', ا: '', ع: '' };
const sonsArabes = l => { let r = ''; for (const [x, libre] of l) if (!libre) r += SONS_AR[x[0]] ?? ''; return r; };
export const sonsLatins = t => sansAccent(t).replace(/[’'`ʿʾ]/g, '').replace(/kh|5/g, 'x').replace(/sh|ch/g, 'c').replace(/gh/g, 'g').replace(/th/g, 's').replace(/dh/g, 'z').replace(/dj/g, 'j').replace(/7/g, 'h').replace(/9|q/g, 'k').replace(/[^a-z ]/g, '').replace(/[aeiouyw ]/g, '').replace(/(.)\1+/g, '$1').replace(/v/g, 'f').replace(/p/g, 'b');
const lesSons = unefois(async () => { const M = await lemushaf(); return M.versets.map((v, i) => ({ ref: v.ref, t: M.mots.slice(v.a, v.b).map(m => sonsArabes(m.l)).join('').replace(/(.)\1+/g, '$1') })); });
// La meilleure place d'une suite de sons dans un verset : distance d'écriture, début et fin libres
function distance(q, t) { let A = new Uint16Array(t.length + 1); for (let i = 1; i <= q.length; i++) { const B = new Uint16Array(t.length + 1); B[0] = i; for (let j = 1; j <= t.length; j++) B[j] = Math.min(A[j] + 1, B[j - 1] + 1, A[j - 1] + (q[i - 1] === t[j - 1] ? 0 : 1)); A = B; } return Math.min(...A); }
export async function latin(texte) {
  const q = sonsLatins(texte); if (q.length < 6 || arabe(texte) > 2) return { etat: 'absente', refs: [] }; const r = [], G = []; for (let i = 0; i + 2 < q.length; i++) G.push(q.slice(i, i + 3));
  for (const v of await lesSons()) { const n = G.filter(g => v.t.includes(g)).length; if (n >= Math.max(1, G.length * .3)) r.push([v.ref, 1 - distance(q, v.t) / q.length, 1 - distance(q, v.t.slice(0, q.length + 2)) / q.length, Math.abs(v.t.length - q.length)]); }
  // À égalité, le verset qui commence ainsi, puis le plus court
  r.sort((a, b) => b[1] - a[1] || b[2] - a[2] || a[3] - b[3]); const m = r[0]; if (!m || m[1] < REGLAGES.latin) return { etat: 'absente', refs: [], proche: m ? { ref: m[0], note: Math.round(m[1] * 100) / 100 } : null };
  return { etat: 'approchee', refs: r.filter(x => x[1] >= m[1] - .01 && x[2] >= m[2] - .01).slice(0, 3).map(x => x[0]), note: Math.round(m[1] * 100) / 100, sons: q.length, latin: true };
}
