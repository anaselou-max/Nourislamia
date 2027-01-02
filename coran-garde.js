// coran-garde.js — La protection commune des citations du Coran. Lue par le serveur (api/_coran.js) et par la page.
// Règle : une IA ne fournit qu'une RÉFÉRENCE ([[2:255]] ou [QURAN:2:255]). Le texte arabe d'un verset vient toujours du corpus protégé.
// Tout ce qui est écrit ou présenté comme du Coran sans passer par une référence est retiré, même exact : ici, « exact » ne se devine pas.
// L'écriture simplifiée ci-dessous sert à RECONNAÎTRE un passage. Elle n'est jamais affichée, et ne prouve jamais qu'une voyelle est juste.

import { CITATIONS, SUPPLEMENT } from './coran-citations.js';

// ── LES HUIT SORTES DE CONTENU ── (attribut data-contenu à l'écran ; champ « sorte » ici)
export const SORTES = { coran: 'texte coranique arabe, tiré du corpus protégé', sens: 'traduction du sens, éditeur nommé', tafsir: 'commentaire d’un savant', citation: 'citation du Coran telle que l’écrit un ouvrage', savant: 'parole d’un savant', hadith: 'hadith du recueil contrôlé', question: 'texte écrit par la personne', ia: 'explication écrite par l’IA' };

// ── ÉCRITURE SIMPLIFIÉE, POUR RECONNAÎTRE ──
const INVISIBLES = '\\u00ad\\u034f\\u061c\\u200b-\\u200f\\u2060-\\u2064\\ufeff', LETTRE = '\\u0620-\\u065f\\u066e-\\u06d3\\u06d5-\\u06dc\\u06df-\\u06ed\\u06fa-\\u06ff\\u0750-\\u077f\\u0870-\\u08ff\\ufb50-\\ufd3d\\ufd50-\\ufdf9\\ufdfc\\ufe70-\\ufefc';
const MOT = new RegExp(`[${LETTRE}](?:[${LETTRE}${INVISIBLES}*_]*[${LETTRE}])?`, 'g'), SANS = new RegExp(`[${INVISIBLES}*_]`, 'g'), ARABE = new RegExp(`[${LETTRE}]`);
const MEMES = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ٲ': 'ا', 'ٳ': 'ا', 'ى': 'ي', 'ی': 'ي', 'ې': 'ي', 'ے': 'ي', 'ک': 'ك', 'ڪ': 'ك', 'ہ': 'ه', 'ھ': 'ه', 'ۃ': 'ه', 'ۀ': 'ه', 'ة': 'ه', 'ە': 'ه' };
const lie = s => (/[\ufb50-\ufdfc\ufe70-\ufefc]/.test(s) ? s.normalize('NFKC') : s).replace(SANS, '');
// Sans voyelles, sans hamza, sans lettres d'allongement : le mushaf et l'orthographe courante se rejoignent
export const squelette = m => lie(m).replace(/[^\u0621-\u064a\u0671-\u06d5]/g, '').replace(/[أإآٱٲٳىیېےکڪہھۃۀةە]/g, c => MEMES[c]).replace(/[اويءؤئ]/g, '').replace(/ل+/g, 'ل');

// ── COPIES FAUTIVES CONNUES ── (CORAN 04D) 87 citations de livres portent une faute de copie démontrée. Reconnues par l'empreinte de trois mots qui ne se lisent que là, avec ou sans voyelles.
// Les lettres d'allongement comptent ici : « نهاكما » et la même suite sans son alif ne se confondent pas. Une empreinte n'est jamais une preuve religieuse, seulement un repère.
const nue = m => lie(m).replace(/[^\u0621-\u064a\u0671-\u06d5]/g, '').replace(/\u0640/g, '').replace(/[أإآٱٲٳىیېےکڪہھۃۀةە]/g, (c, i, s) => (c === 'أ' && i && i === s.length - 1 ? 'ء' : MEMES[c]));      // une hamza finale compte : « لهأ » n'est pas « لها »
export const motsNus = t => [...t.matchAll(MOT)].map(m => nue(m[0])).filter(Boolean);
export const empreinte = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
// Deux citations aux mêmes mots (at-Tabari, 30:39, deux endroits) gardent chacune leur numéro : seule leur place dans le livre les distingue.
// Devant une empreinte, « = » : ces mots sont justes ailleurs, seule l'écriture exacte de la copie (signes compris) est reconnue ; « ~ » : un petit alif écrit (graphie indo-pakistanaise) rend le mot juste ; « ?…:… » : mots qui se lisent, à une lettre près, dans un autre verset : le numéro n'est donné que si les huit premiers mots se suivent, sinon aucun.
const FAUTIVES = new Map(); for (const [id, lieu, v, ...E] of [...CITATIONS, ...SUPPLEMENT]) for (const s of E) { const [e, suite] = s.replace(/^[=~?]+/, '').split(':'), x = FAUTIVES.get(e); FAUTIVES.set(e, x ? { ...x, ids: [...x.ids, id] } : { id, ids: [id], lieu, v, sauf: s[0] === '~', suite }); }
export const exacte = q => '=' + lie(q).replace(/\s+/g, ' ').normalize('NFC');
/** Les copies fautives connues dans un texte : [{ a, b, id, lieu, v }]. Rien n'est corrigé. */
export function fautives(t) {
  const M = [...t.matchAll(MOT)].map(m => ({ n: nue(m[0]), a: m.index, b: m.index + m[0].length })).filter(m => m.n), R = [];
  for (let i = 0; i + 2 < M.length; i++) for (const n of [3, 4]) { const f = M[i + n - 1]; if (!f) continue; const q = t.slice(M[i].a, f.b), y = FAUTIVES.get(empreinte(M.slice(i, i + n).map(m => m.n).join(' '))) || FAUTIVES.get(empreinte(exacte(q))); if (!y || (y.sauf && /[\u0670\u066e]/.test(q))) continue; const { sauf, suite, ...x } = y; if (suite && empreinte(M.slice(i, i + 8).map(m => m.n).join(' ')) !== suite) x.v = ''; const d = R.at(-1); if (d && d.id === x.id && M[i].a <= d.b) { d.b = Math.max(d.b, f.b); d.v ||= x.v; } else R.push({ a: M[i].a, b: f.b, ...x }); }
  return R;
}
// Les mots reconnus peuvent mordre sur le voisin d'une citation de deux mots : on se cale sur ses accolades
export const caler = (t, a, b) => { const o = t.slice(a, b).search(/[{﴿]/), f = t.slice(a, b).search(/[}﴾]/); if (o >= 0 && f < 0) a += o; else if (f >= 0 && o < 0) b = a + f; else if (o >= 0 && f > o) { b = a + f; a += o; } return [a, b]; };
/** Les mêmes, étendues à la citation entière (jusqu'à ses accolades) : [{ a, b, ids, lieu, v }]. Deux citations qui se touchent restent deux numéros. */
export function citationsFautives(t) {
  const R = []; for (const x of fautives(t)) { let [a, b] = caler(t, x.a, x.b); const g = Math.max(t.lastIndexOf('{', a), t.lastIndexOf('﴿', a)), d = /[}﴾]/.exec(t.slice(b)); if (g >= 0 && d && !/[}﴾]/.test(t.slice(g, a)) && b + d.index - g < 600 && !/[{﴿]/.test(t.slice(b, b + d.index))) { a = g; b += d.index + 1; } const p = R.at(-1); if (p && (a <= p.b || (p.id === x.id && !/[.؟!\n}﴾]/.test(t.slice(p.b, a))))) { p.b = Math.max(p.b, b); p.ids = [...new Set([...p.ids, ...x.ids])]; } else R.push({ ...x, a, b }); }
  return R;
}
/** La marque des copies fautives d'un lot à traduire ('' s'il n'y en a pas) : elle entre dans la clé d'une traduction gardée. Une faute ajoutée au registre change la marque : l'ancienne traduction reste où elle est, mais n'est plus lue. */
export const marqueCopies = textes => { const l = [...new Set(textes.flatMap(t => fautives(t).flatMap(x => x.ids)))].sort(); return l.length ? empreinte(l.join()) : ''; };
/** Une traduction gardée, relue d'un seul tenant : chaque repère ⟦n⟧ est remplacé par son verset avant de chercher une copie fautive, pour voir celle qu'un repère coupe en deux. Le verset touché devient « … », les mots fautifs restés autour partent. Rend une copie. */
export function recoller({ t, versets }) {
  const V = (versets || []).map(v => [...(v || [])]), T = t.map(x => {
    let plat = '', k = 0; const S = []; const poser = (s, n, a) => { S.push({ a: plat.length, b: plat.length + s.length, n, o: a }); plat += s; };
    for (const m of x.matchAll(/⟦(\d+)⟧/g)) { poser(x.slice(k, m.index), 0, k); poser(V[m[1] - 1]?.[0] || '', +m[1], m.index); k = m.index + m[0].length; } if (!k) return x; poser(x.slice(k), 0, k);
    const ote = []; for (const f of fautives(plat)) { const P = S.filter(s => s.a < f.b && s.b > f.a); if (!P.some(s => s.n)) continue; for (const s of P) if (s.n) { if (V[s.n - 1]) V[s.n - 1] = ['…', f.v]; } else ote.push([s.o + Math.max(s.a, f.a) - s.a, s.o + Math.min(s.b, f.b) - s.a]); }
    let r = x; for (const [a, b] of ote.sort((p, q) => q[0] - p[0])) r = r.slice(0, a) + (r.slice(a, b).includes('\n') ? '\n' : ' ') + r.slice(b); return r;
  }); return { t: T, versets: V };
}
/** Pour un texte montré au lecteur : la citation laisse « … » et, s'il est certain, le numéro du verset. */
export function sansCopie(t) { let r = '', k = 0; for (const x of citationsFautives(t)) { r += t.slice(k, x.a) + '…' + (x.v ? ` (${x.v})` : ''); k = x.b; } return r + t.slice(k); }
/** Pour un texte donné à une IA : la citation laisse la place au repère du verset officiel. Le reste de l'explication est transmis tel quel. */
export function sansFautives(t) {
  const R = citationsFautives(t); let r = '', k = 0; for (const x of R) { r += t.slice(k, x.a) + `[citation non transmise, copie fautive${x.v ? ` : lire [[${x.v}]]` : ''}]`; k = x.b; } return { texte: r + t.slice(k), ids: [...new Set(R.flatMap(x => x.ids))] };
}
/** Une copie fautive coupée entre plusieurs lignes, paragraphes, titres ou messages : [{ id, v, morceaux: [{ i, a, b }] }], seulement celles qui passent d'un texte au suivant. (CORAN 04G) */
export function fautivesJointes(T) {
  const D = []; let t = ''; for (const x of T) { D.push(t.length); t += x + '\n'; }
  return fautives(t).map(({ a, b, ...x }) => ({ ...x, morceaux: T.flatMap((y, i) => { const d = Math.max(a, D[i]), f = Math.min(b, D[i] + y.length); return d < f ? [{ i, a: d - D[i], b: f - D[i] }] : []; }) })).filter(x => x.morceaux.length > 1);
}
/** Les mêmes textes, sans les mots de ces citations coupées. Les autres textes sont rendus tels quels. */
export function sansJointes(T) {
  const R = T.map(() => []); for (const x of fautivesJointes(T)) x.morceaux.filter(m => ARABE.test(T[m.i].slice(m.a, m.b))).forEach((m, k) => R[m.i].push({ ...m, avis: k ? '[…]' : `[citation non transmise, copie fautive${x.v ? ` : lire [[${x.v}]]` : ''}]` }));
  return T.map((t, i) => { let r = '', k = 0; for (const m of R[i].sort((x, y) => x.a - y.a)) { if (m.a < k) continue; r += t.slice(k, m.a) + m.avis; k = m.b; } return k ? r + t.slice(k) : t; });
}

// ── VOYELLES ── (repris de la phase 4F.2) pour refuser une formule courante écrite avec une voyelle contraire au mushaf
const VOYELLES = { '\u064e': 'a', '\u064f': 'u', '\u0650': 'i', '\u064b': 'A', '\u064c': 'U', '\u064d': 'I', '\u0652': '0', '\u06e1': '0', '\u0651': 'w', '\u0657': 'A', '\u065e': 'U', '\u0656': 'I', '\u08f0': 'A', '\u08f1': 'U', '\u08f2': 'I' };
const lettres = mot => { const r = []; for (const c of lie(mot).normalize('NFC')) { if (/[\u0621-\u063a\u0641-\u064a\u0671\u06cc\u06a9]/.test(c)) r.push({ l: MEMES[c] || { 'ؤ': 'و', 'ئ': 'ي' }[c] || c, v: '' }); else if (VOYELLES[c] && r.length) { const x = r.at(-1); if (!x.v.includes(VOYELLES[c])) x.v = [...x.v + VOYELLES[c]].sort().join(''); } } return r; };
const muette = x => /[اويء]/.test(x.l) && !x.v.replace('0', '');
// Vrai si un signe écrit contredit celui du mushaf. La voyelle finale n'est pas jugée : elle suit la place du mot dans la phrase, ou tombe à l'arrêt.
export function contredit(lu, vrai) {
  const a = lettres(lu), b = lettres(vrai); let i = 0, j = 0;
  while (i < a.length && j < b.length) {
    if (a[i].l !== b[j].l) { if (muette(a[i])) { i++; continue; } if (muette(b[j])) { j++; continue; } return true; }
    const x = a[i].v.replace(/[0w]/g, ''), y = b[j].v.replace(/[0w]/g, ''), fin = i === a.length - 1 || j === b.length - 1;
    if (!fin && ((x && y && x !== y) || (x && !y && b[j].v.includes('0')) || (a[i].v.includes('0') && y && !/[اوي]/.test(b[j].l)))) return true;
    if (fin && x && y && x !== y && !lu.includes('\u0640')) return true;
    i++; j++;
  }
  return a.slice(i).some(x => !muette(x)) || b.slice(j).some(x => !muette(x));
}

// Expressions de tous les jours qui se lisent aussi dans le Coran : permises hors d'une citation, si aucune voyelle ne contredit le mushaf
const COURANTES = ['بسم الله الرحمن الرحيم', 'بسم الله', 'الحمد لله رب العالمين', 'الحمد لله', 'لا إله إلا الله', 'لا إله إلا هو', 'محمد رسول الله', 'رسول الله', 'إن شاء الله', 'ما شاء الله', 'سبحان الله', 'رضي الله عنهم', 'رضي الله عنه', 'صلى الله عليه', 'والله أعلم', 'إنا لله وإنا إليه راجعون', 'حسبنا الله ونعم الوكيل', 'وهو على كل شيء قدير',
  'على كل شيء قدير', 'في سبيل الله', 'يوم القيامة', 'بإذن الله', 'يا أيها الناس', 'يا أيها الذين آمنوا', 'الذين آمنوا', 'السلام عليكم', 'ذي الجلال والإكرام', 'ذا الجلال والإكرام', 'رحمة الله', 'رحمة الله وبركاته', 'من الشيطان الرجيم', 'في الدنيا والآخرة', 'الدنيا والآخرة', 'السماوات والأرض', 'بالله واليوم الآخر', 'الأمر بالمعروف والنهي عن المنكر', 'أهل الكتاب', 'شهر رمضان', 'صلاة الفجر', 'المسجد الحرام', 'من دون الله', 'إلا بالله', 'من عند الله', 'هو الله'].map(x => x.split(' ').map(squelette).join('')).sort((a, b) => b.length - a.length);

// ── CE QUI ANNONCE UNE PAROLE DU CORAN ──
const DIEU = "Allah?|Alá|Alah|Dieu|God|Dios|Deus|Gott|Dio|Tanrı|Rabbimiz|Mungu|Mwenyezi|Ubangiji|Аллах\\p{L}*|Всевышн\\p{L}*|Господ\\p{L}*|اللہ|خداوند|خدا|پروردگار|আল্লাহ\\p{M}*|আল্লাহর?|अल्लाह|Lord|Seigneur|Herr|Heer", LIVRE = "Qur['’ʼ]?[aā]n\\p{L}*|Coran|Cor[aá]n|Corano|Alcor[aã]o|Kur['’]?[aâ]n\\p{L}*|Koran\\p{L}*|Alƙur['’]?ani|Коран\\p{L}*|القرآن|قرآن|القران|محكم\\s+التنزيل|الذكر\\s+الحكيم|كتاب\\s+(?:الله|ربنا)(?=\\s*(?:تعالى|عز|العزيز|الكريم)?\\s*[:：«“\"﴿])|الكتاب\\s+العزيز|কুরআন\\p{M}*\\p{L}*|क़?ुरआन|कुरआन|क़ुरआन|古兰经|古蘭經|可兰经|versets?|verses?|vers[ií]culos?|versett[oi]|ayat|ayet\\p{L}*|аят\\p{L}*|Verse?s?|আয়াত\\p{L}*|आयत\\p{L}*|经文|經文|节|節|الآية|الاية|آیت|آیه";
const PROPHETE = /ﷺ|proph|messag|mensaj|mensag|bote\b|boodschapper|gesandt|rasul|nabi\b|nabii|mtume|manzo|annab|peygamb|пророк|посланник|رسول|النبي|النبی|نبی|পয়গম্বর|নবী|রাসূল|রাসুল|नबी|रसूल|पैग़?म्बर|使者|先知|hadith|hadis|хадис|حديث|حدیث|হাদিস|हदीस|圣训|聖訓/iu;
const ANNONCE = new RegExp(`(?:安拉|真主|(?<!\\p{L})(?:${DIEU}|${LIVRE}))[^.!?。؟۔\\n:：«»“”„"「」『』‹›﴿{]{0,90}(?:[:：،,-]?\\s*(?=[«“„"「『‹﴿{])|[:：][\\s*_]*)`, 'giu');
// « قال تعالى », « قوله تعالى », « ارشادِ باری »… : la parole suit, avec ou sans deux points
const PAROLE = /(?:(?:قال|يقول|قول|قوله|بقوله|لقوله|كقوله|وقوله|فقال|وقال|ويقول)\s+(?:الله|ربنا|ربكم|المولى|الحق|العزيز|سبحانه|تعالى|تبارك|عز|جل|جلّ|عزّ)|(?:قوله|بقوله|لقوله|كقوله|قال)\s*(?:تعالى|سبحانه|جل|عز)|ارشاد[ِ]?\s*(?:باری|ربانی|خداوندی)|فرمان\s+الہی|الله\s+(?:[^\s:.]+\s+){0,3}(?:يقول|قال|أنزل)(?=[^\n.]{0,40}[:：«“"﴿{])|(?:فرمایا|فرماتا ہے|فرماتے ہیں|می[\u200c ]?فرماید|فرموده|فرمود))(?:\s*(?:و?تعالى|سبحانه|و?تبارك|عز|و?جل|في\s+(?:كتابه|محكم\s+(?:كتابه|تنزيله)|القرآن|سورة\s+\S+)(?:\s+(?:الكريم|العزيز))?|تعالیٰ|ہے|ہیں))*/gu;

// Des formules qui nomment Allah sans rapporter sa parole : cachées (même longueur) avant de chercher une annonce
const FORMULES = /(?:رضي|رضى|رضِي|رَضِيَ)\s+\S+\s+عن\S*|(?:صلى|صلّى|صَلَّى)\s+\S+\s+عل\S+(?:\s+\S*آله)?\s+و\S+|رسول\s+الله|رَسُولُ?\S?\s+اللَّ?هِ|عبد\s+الله|(?:رحمه|رحمك|رحمهم|حفظه|رحمها)\s+الله|(?:رسول|عبد)\s+اللہ|إن شاء الله|الحمد لله|والله أعلم|بإذن الله/gu;
const cacher = t => t.replace(FORMULES, x => '\u0001'.repeat(x.length));
const OUVRE = { '«': '»', '“': '”', '„': '“”', '"': '"', '「': '」', '『': '』', '‹': '›', '﴿': '﴾', '﴾': '﴿', '{': '}', '(': ')' };
export const chiffres = s => s.replace(/[\p{Nd}]/gu, c => { const n = c.codePointAt(0), z = [0x660, 0x6f0, 0x966, 0x9e6, 0x7c0, 0xff10].find(z => n >= z && n < z + 10); return z ? n - z : c; });
const FORT = ['ar', 'ur', 'fa'];

export const SEUILS = { seul: 40, forme: 28, voyelles: 22 };

// textes : les 6 236 versets, dans l'ordre ; comptes : le nombre de versets de chaque sourate. Le corpus doit avoir été contrôlé avant (empreintes).
// hybride (CORAN 04H, éteint par défaut) : le trait d'allongement « ـ » ne cache plus un mot, une répétition pure n'est pas un verset
export function creerGarde({ textes, comptes, hybride = false }) {
  const sq = hybride ? m => squelette(m).replace(/\u0640/g, '') : squelette;
  if (textes.length !== 6236 || comptes.length !== 114 || comptes.reduce((a, b) => a + b, 0) !== 6236) throw new Error('corpus incomplet : protection impossible');
  // plat : tous les squelettes à la suite, une barre entre les sourates ; debut : où commence chaque mot
  let plat = ''; const mots = [], debut = [], place = new Map(); let r = 0;
  comptes.forEach((n, s) => { for (let a = 1; a <= n; a++, r++) for (const o of textes[r].split(' ')) { const q = sq(o); if (!/[\u0621-\u064a\u0671]/.test(o)) continue; if (q) { if (!place.has(q)) place.set(q, []); place.get(q).push(mots.length); } debut.push(plat.length); mots.push({ o, q, s: s + 1, a }); plat += q; } plat += '|'; });
  const motA = p => { let a = 0, b = debut.length - 1; while (a < b) { const m = (a + b + 1) >> 1; debut[m] <= p ? a = m : b = m - 1; } return a; };

  const bords = new Uint8Array(plat.length + 2); debut.forEach(p => { bords[p] = 1; }); for (let i = 0; i < plat.length; i++) if (plat[i] === '|') bords[i] = 1;
  // Ces mots se lisent-ils dans le mushaf aux mêmes coupures ? (une coupure de différence admise : « يا أيها » s'écrit en un mot)
  function aligne(l, a, b) { const c = []; let s = ''; for (let i = a; i < b; i++) { if (l[i].q) c.push(s.length); s += l[i].q; } c.push(s.length); for (let p = plat.indexOf(s), n = 0; p >= 0 && n < 400; p = plat.indexOf(s, p + 1), n++) if (bords[p] && bords[p + s.length] && c.filter(x => !bords[p + x]).length <= 1) return true; return false; }

  // Une référence : { s, a, b } si elle existe et ne se lit que d'une façon, sinon null
  function reference(x) {
    const m = /^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/.exec(chiffres(String(x)).replace(/[\s\u200e\u200f\u2066-\u2069]/g, '').replace(/^qur['’]?an:/i, '').replace(/[–—−‑]/g, '-')); if (!m) return null;
    const s = +m[1], a = +m[2], b = m[3] === undefined ? a : +m[3]; return s >= 1 && s <= 114 && a >= 1 && b >= a && b <= comptes[s - 1] ? { s, a, b, ref: `${s}:${a}${b > a ? '-' + b : ''}` } : null;
  }
  const rang = (s, a) => { let n = a - 1; for (let i = 0; i < s - 1; i++) n += comptes[i]; return n; };
  // Le texte protégé d'une référence, dans la forme où l'app l'affiche
  const passage = ref => { const x = reference(ref); return x && Array.from({ length: x.b - x.a + 1 }, (_, i) => `${textes[rang(x.s, x.a) + i]} ${String(x.a + i).replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c])}`).join(' '); };
  const entiers = new Map(); textes.forEach((t, i) => { const l = entiers.get(t); l ? l.push(i) : entiers.set(t, [i]); });
  // Un cadre ﴿…﴾ déjà posé par l'app (copie, PDF) : accepté seulement s'il est, signe pour signe, une suite de versets du corpus avec leurs numéros
  function cadreExact(x) {
    const l = [...x.trim().matchAll(/([^٠-٩]+?) ([٠-٩]+)(?: |$)/g)]; if (!l.length || l.map(m => m[0]).join('') !== x.trim()) return null;
    for (const i of entiers.get(l[0][1]) || []) { let k = i, s = 0, n = 0; while (n + comptes[s] <= k) n += comptes[s++]; const a = i - n + 1; if (l.every((m, j) => a + j <= comptes[s] && textes[i + j] === m[1] && +chiffres(m[2]) === a + j)) return `${s + 1}:${a}${l.length > 1 ? '-' + (a + l.length - 1) : ''}`; }
    return null;
  }

  // Les suites de mots qui se lisent dans le mushaf : exactes (mêmes consonnes), puis proches (un mot changé, ajouté, oublié ou déplacé)
  // Un texte très long est lu par tranches de 120 mots qui se recouvrent : la durée reste proportionnelle à sa longueur
  const ressemblances = (l, fort, large) => retenir(`p ${fort} ${large ? 1 : 0} ${l.map(m => m.x).join(' ')}`, () => comparer(l, fort, large));
  function comparer(l, fort, large) {
    if (l.length <= 140) return tranche(l, fort, large);
    const r = [], vus = new Map(); for (let i = 0; i < l.length; i += 100) { const x = l.slice(i, i + 120), k = x.map(m => m.x).join(' '); if (!vus.has(k)) vus.set(k, tranche(x, fort, large)); for (const [a, b, m] of vus.get(k)) r.push([a + i, b + i, m]); } return r;
  }
  function tranche(l, fort, large) {
    const n = l.length, pris = new Uint8Array(n), trouves = [];
    const voyelles = (a, b) => { let v = 0, c = 0; for (let k = a; k < b; k++) { v += (l[k].x.match(/[\u064b-\u0652\u06e1\u08f0-\u08f2]/g) || []).length; c += l[k].x.length; } return v / c > .22; };
    for (let i = 0; i < n; i++) {
      if (!l[i].q) continue; let s = '', k = i, fin = 0, long = 0; while (k < n) { s += l[k].q; if (s && !plat.includes(s)) break; k++; fin = k; long = s.length; }
      while (fin > i && !l[fin - 1].q) fin--;
      const m = fin - i; if (m < 2) continue;
      const seuil = fort === 'ar' ? m >= 6 && long >= 12 || m >= 5 && long >= 14 : fort ? m >= 5 || (m >= 3 && long >= 5 && voyelles(i, fin)) : m >= 4 && long >= 7 || m >= 3 && long >= 8;
      if (seuil && aligne(l, i, fin) && !courante(l, i, fin)) { trouves.push([i, fin, 'exacte']); for (let j = i; j < fin; j++) pris[j] = 1; i = fin - 1; }
    }
    // Proche : les mots posés sur une même diagonale du mushaf, à deux près
    const min = fort === 'ar' ? 6 : fort ? 5 : large ? 3 : 5, vote = new Map();
    l.forEach((m, i) => { if (m.q.length < 2) return; const P = place.get(m.q); if (!P || P.length > 900) return; for (const p of P) { const d = p - i + n; const c = d >> 2; for (const b of [c, c - 1]) { let v = vote.get(b); if (!v) vote.set(b, v = []); v.push([i, p]); } } });
    for (const v of [...vote.values()].filter(v => v.length >= 3).sort((a, b) => b.length - a.length).slice(0, 60)) {
      const i0 = v[0][0], i1 = v.at(-1)[0], p0 = Math.min(...v.map(x => x[1])), p1 = Math.max(...v.map(x => x[1])); if (mots[p0].s !== mots[p1].s) continue;
      // Alignement ordonné (plus longue suite commune) entre le passage lu et le mushaf autour
      const A = l.slice(Math.max(0, i0 - 3), i1 + 4), da = Math.max(0, i0 - 3), db = Math.max(0, p0 - 4), B = mots.slice(db, p1 + 5).filter(x => x.s === mots[p0].s), D = db + mots.slice(db, p1 + 5).findIndex(x => x.s === mots[p0].s);
      const T = Array.from({ length: A.length + 1 }, () => new Uint16Array(B.length + 1)); for (let a = A.length - 1; a >= 0; a--) for (let b = B.length - 1; b >= 0; b--) T[a][b] = A[a].q === B[b].q && (A[a].q || squeletteVide(A[a].x, B[b].o)) ? T[a + 1][b + 1] + 1 : Math.max(T[a + 1][b], T[a][b + 1]);
      const L = []; for (let a = 0, b = 0; a < A.length && b < B.length;) { if (A[a].q === B[b].q && (A[a].q || squeletteVide(A[a].x, B[b].o))) { L.push([da + a, D + b]); a++; b++; } else if (T[a + 1][b] >= T[a][b + 1]) a++; else b++; }
      // La plus dense partie de cet alignement
      for (let deb = 0; deb < L.length; deb++) for (let f = L.length - 1; f - deb + 1 >= min - 1 && f > deb; f--) { const c = f - deb + 1, ea = L[f][0] - L[deb][0] + 1, eb = L[f][1] - L[deb][1] + 1, e = Math.max(ea, eb); if (c < min - (e >= min ? 1 : 0) || e < min || c / e < (fort === 'ar' ? .7 : .66)) continue; if (L.slice(deb, f + 1).reduce((s, x) => s + l[x[0]].q.length, 0) < (fort === 'ar' ? 11 : 6)) break; let a = L[deb][0], b = L[f][0] + 1; if (!courante(l, a, b)) { trouves.push([a, b, 'proche']); for (let j = a; j < b; j++) pris[j] = 1; } deb = L.length; break; }
    }
    return trouves;
  }
  // ── CITATION NON ANNONCÉE ── (CORAN 03B) Compter les mots ou les lettres trompe : « ثم لا يموت فيها » est court mais rare, « رب السماوات والأرض » est long mais courant.
  // Chaque mot du mushaf apporte donc le poids de sa rareté ; un mot changé, ajouté ou oublié en retire. Un passage est retenu si le total de sa suite de mots dépasse un seuil.
  const combien = new Map(); for (const m of mots) if (m.q) combien.set(m.q, (combien.get(m.q) || 0) + 1);
  const poids = q => Math.log2(mots.length / (combien.get(q) || .25)), PERTE = 5;
  // Un texte piégé (la même annonce des milliers de fois) ne doit pas occuper le serveur : un passage déjà lu n'est pas relu, et seules les 400 places les plus lourdes sont comparées
  const lus = new Map(), retenir = (k, f) => { let x = lus.get(k); if (!x) { if (lus.size > 400) lus.clear(); lus.set(k, x = f()); } return x; };
  const rares = (l, seuil) => retenir(`r ${seuil} ${l.map(m => m.x).join(' ')}`, () => peser(l, seuil));
  function peser(l, seuil) {
    if (l.length > 140) { const r = []; for (let i = 0; i < l.length; i += 100) for (const [a, b, s] of rares(l.slice(i, i + 120), seuil)) r.push([a + i, b + i, s]); return r; }
    const k = l.map((m, i) => i).filter(i => l[i].q), n = k.length, vote = new Map(), r = [];
    k.forEach((i, j) => { const P = place.get(l[i].q); if (!P || P.length > 1500) return; const w = poids(l[i].q); for (const p of P) { const c = (p - j + 256) >> 1; for (const b of [c, c - 1]) { const v = vote.get(b); if (!v) vote.set(b, [w, j]); else if (v[1] !== j) { v[0] += w; v[1] = j; } } } });
    let places = [...vote].filter(x => x[1][0] >= seuil * .55); if (places.length > 400) places = places.sort((x, y) => y[1][0] - x[1][0]).slice(0, 400);
    for (const [b] of places) {
      const d = b * 2 - 256; let s = 0, deb = 0, haut = 0, A = 0, Z = 0;
      for (let j = 0; j < n; j++) { let ok = false; for (let e = 0; e < 4 && !ok; e++) ok = mots[d + j + e]?.q === l[k[j]].q && !/^ب[\u064b-\u0652]?ن[\u064b-\u0652]?$/.test(l[k[j]].x); if (ok) { if (!s) deb = j; s += poids(l[k[j]].q); if (s > haut) { haut = s; A = deb; Z = j; } } else { s = Math.max(0, s - PERTE); if (haut >= seuil && s === 0) { r.push([k[A], k[Z] + 1, haut]); haut = 0; } } }
      if (haut >= seuil) r.push([k[A], k[Z] + 1, haut]);
    }
    return r.sort((x, y) => y[2] - x[2]);
  }
  const voyelle = x => /[\u064b-\u0652\u06e1\u08f0-\u08f2]/.test(x);
  // Une citation se trahit aussi par sa forme : seule écrite avec ses voyelles, ou seule en arabe dans une autre langue. Le seuil baisse alors.
  function cachees(g, fort) {
    const R = [], part = (a, b) => (b - a) / g.length;
    for (const [a, b, s] of rares(g, SEUILS.voyelles)) {
      if (R.some(x => a >= x[0] && b <= x[1])) continue; const n = b - a, dehors = [...g.slice(0, a), ...g.slice(b)], v = l => l.filter(m => voyelle(m.x)).length / (l.length || 1);
      const seuil = n >= 3 && dehors.length >= 2 && v(g.slice(a, b)) >= .7 && v(dehors) < .35 ? SEUILS.voyelles : n >= (fort ? 5 : 3) && part(a, b) >= (fort ? .8 : .6) ? SEUILS.forme : SEUILS.seul;
      if (s >= seuil && !courante(g, a, b)) R.push([a, b, 'proche']);
    }
    // Les règles d'avant restent : en écriture arabe partout ; ailleurs, pour un passage arabe isolé (un long texte arabe y est un livre, pas une citation)
    for (const [a, b, m] of fort || g.length <= 14 ? ressemblances(g, fort) : []) if (!R.some(x => a >= x[0] && b <= x[1]) && (fort || part(a, b) >= .5)) R.push([a, b, m]);
    return R;
  }
  const squeletteVide = (a, b) => a.replace(/[^\u0621-\u064a\u0671]/g, '').replace(/[أإآٱ]/g, 'ا') === b.replace(/[^\u0621-\u064a\u0671]/g, '').replace(/[أإآٱ]/g, 'ا');
  // Une suite faite seulement d'expressions courantes, écrites sans contredire le mushaf
  function courante(l, a, b) {
    let s = l.slice(a, b).map(x => x.q).join(''); for (const c of COURANTES) s = s.split(c).join('·'); if (s.replace(/·/g, '').length > 1) return false;
    return !contredite(l, a, b);
  }
  // Ses voyelles contredisent-elles tous les endroits du mushaf où ces consonnes se lisent ?
  function contredite(l, a, b) {
    const s = l.slice(a, b).map(x => x.q).join(''); if (!s || !l.slice(a, b).some(x => /[\u064b-\u0652\u06e1]/.test(x.x))) return false; let vu = false;
    for (let p = plat.indexOf(s), n = 0; p >= 0 && n < 300; p = plat.indexOf(s, p + 1), n++) { const m = motA(p); let q = 0, juste = true, c = 0; for (let i = a; i < b; i++, q++) { while (mots[m + q] && !mots[m + q].q && l[i].q) q++; if (!mots[m + q] || mots[m + q].q !== l[i].q) { c = 1; break; } if (contredit(l[i].x, mots[m + q].o)) { juste = false; break; } } if (c) continue; vu = true; if (juste) return false; }
    return vu;
  }

  // ── UNE LIGNE ── rend les morceaux à retirer : [début, fin, motif]
  // c : ce qui précède { annonce : la ligne d'avant annonçait un verset ; queue : ses derniers mots }
  function analyser(t, { lang = 'fr', cadres = false, connu = null, avis = '' } = {}, c = {}) {
    const R = [], retirer = (a, b, motif) => { if (b > a) R.push([a, b, motif]); }, fort = FORT.includes(lang) ? lang : '', libre = [];      // libre : ce que l'app a posé elle-même
    if (avis) for (let i = t.indexOf(avis); i >= 0; i = t.indexOf(avis, i + 1)) libre.push([i, i + avis.length]);
    for (const m of t.matchAll(/\u2067[^\u2067\u2069\n]*\u2069|\u2068[^\u2068\u2069\n]*\u2069(?= \(nour:)/g)) if (m[0][0] === '\u2068' || !connu || connu(m[0].replace(/[\u2067\u2069«»]/g, '').trim(), true)) libre.push([m.index, m.index + m[0].length]);      // un hadith posé par l'app : relu dans le recueil quand il est là
    const permis = (a, b) => libre.some(x => a < x[1] && b > x[0]), arabe = s => ARABE.test(s.replace(/[\u064b-\u065f]/g, ''));
    for (const m of t.matchAll(/\[\[([^[\]\n]{1,80})\]\]|\[\s*(qur['’]?an\s*:[^[\]\n]{1,40})\]/gi)) { if (/^\s*[hpda]\s*:/i.test(m[1] || '')) { libre.push([m.index, m.index + m[0].length]); continue; } if (reference(m[1] || m[2])) libre.push([m.index, m.index + m[0].length]); else retirer(m.index, m.index + m[0].length, 'reference'); }
    // Une référence écrite dans la phrase, qui n'existe pas
    for (const m of chiffres(t).matchAll(/\((\d{1,3})\s?:\s?(\d{1,3})(?:\s?[-–—]\s?(\d{1,3}))?\)/g)) if (!reference(m[0].slice(1, -1)) && t.length === chiffres(t).length && !permis(m.index, m.index + 1) && ((+m[1] > 23 || +m[2] > 59) || new RegExp(LIVRE, 'iu').test(t))) retirer(m.index, m.index + m[0].length, 'reference');
    // Une copie fautive connue, même sans guillemets ni annonce
    for (const x of fautives(t)) if (!permis(x.a, x.b)) retirer(x.a, x.b, 'fautive');
    // (CORAN 04H) De l'arabe suivi de sa référence, « … (94:6) », est donné pour un verset, même court
    if (hybride && !fort) for (const m of chiffres(t).length === t.length ? chiffres(t).matchAll(/[\u0621-\u064a\u0671][\u0600-\u06ff\s،]*[»”"›」』*)﴾﴿}\]\s]{0,6}[(\[（]\s*(?:\p{L}[\p{L}’'-]*\.?\s*){0,3}(\d{1,3})\s?[:：]\s?(\d{1,3})(?:\s?[-–]\s?\d{1,3})?\s*[)\]）]/gu) : []) if (!permis(m.index, m.index + 1) && reference(`${m[1]}:${m[2]}`) && !/\p{Script=Latin}/u.test(m[0].replace(/[(\[（].*/su, '')) && !new RegExp(LIVRE, 'iu').test(m[0].replace(/[(\[（].*/su, ''))) { const l = decoupe(m[0].replace(/[(\[（].*/su, ''), m.index); if (l.length > 1) retirer(l[0].i, l.at(-1).f, 'annoncee'); }
    // Les signes du Coran : ﴿ ﴾, dans un sens ou dans l'autre, et les accolades
    for (let i = 0; i < t.length; i++) { const o = t[i]; if (!'﴿﴾{'.includes(o) || permis(i, i + 1)) continue; let f = t.slice(i + 1).search(o === '{' ? /\}/ : /[﴿﴾]/); const b = f < 0 ? t.length : i + 1 + f + 1, x = t.slice(i + 1, f < 0 ? b : b - 1); if (o === '{' && !arabe(x)) continue; const exact = cadres && o === '﴿' && f >= 0 && cadreExact(x); if (exact) { const e = /^\{[\w-]+\}/.exec(t.slice(b)); libre.push([i, b + (e ? e[0].length : 0)]); } else retirer(i, b, 'cadre'); i = b - 1; }
    // Une parole annoncée comme venant d'Allah ou du Coran
    // « Demande à Allah : « … » », « Ô Allah : » : une invocation, pas une parole d'Allah. Le passage reste relu comme un texte sans annonce.
    const annonces = []; let suite = false; const adresse = (i, m) => /^\p{L}+[\s*_]*[:：]?[\s*_]*$/u.test(m) && /(?:^|[^\p{L}])(?:à|ô|to|unto|o|oh|ó|ao|a|ad|zu|an|aan|tot|kepada|ya|wahai|kwa|ewe|ga|к|о)\s+[*_]*$/iu.test(t.slice(Math.max(0, i - 12), i));
    const tc = cacher(t); for (const m of tc.matchAll(ANNONCE)) { const avant = t.slice(Math.max(0, m.index - 30), m.index + m[0].length); if (!PROPHETE.test(avant) && !adresse(m.index, m[0]) && !(lang === 'fr' && /^vers(?!\p{L})/iu.test(m[0]))) annonces.push([m.index + m[0].length, true]); }
    for (const m of tc.matchAll(PAROLE)) { if (/رسول|النبي|النبی/.test(t.slice(Math.max(0, m.index - 24), m.index + m[0].length))) continue; const q = /^[^.!?。؟۔\n:：«“"﴿{]{0,60}[:：«“"﴿{]/.exec(t.slice(m.index + m[0].length, m.index + m[0].length + 80)), b = m.index + m[0].length; annonces.push(q && !/[.!?؟۔]/.test(q[0]) ? [b + q[0].length - (/[:：]$/.test(q[0]) ? 0 : 1), true] : [b, false]); }
    if (c.annonce && t.trim()) annonces.push([0, true]);
    const fait = [0, 0], LOIN = 3000;      // un même endroit n'est relu qu'une fois ; une citation annoncée s'arrête au plus à 3 000 signes, ce qui suit est relu comme le reste
    if (R.length > 300) return { retraits: [[0, t.length, 'cadre']], etat: { annonce: false, queue: [] } };
    for (const [p, sur] of annonces) {
      if (p < fait[+sur] || R.length > 300) continue;
      const saut = /^[\s*_>•-]*/.exec(t.slice(p, p + LOIN))[0].length, i = p + saut; if (i >= t.length) { suite = suite || sur; continue; } if (permis(i, i + 1) || R.some(x => i >= x[0] && i < x[1])) continue;
      const ferme = OUVRE[t[i]], cite = ferme && t[i] !== '('; let b; if (cite) { const f = t.slice(i + 1, i + LOIN).search(new RegExp(`[${ferme.replace(/[\]\\]/g, '\\$&')}]`)); b = f < 0 ? Math.min(t.length, i + LOIN) : i + f + 2; } else { const f = t.slice(i, i + LOIN).search(/[.!?。؟۔](?:\s|$)|\n/); b = f < 0 ? Math.min(t.length, i + LOIN) : i + f; for (const x of libre) if (x[0] > i && x[0] < b) b = x[0]; }
      if (!cite || !sur) fait[+sur] = b;
      const x = t.slice(i, b), n = [...x.matchAll(MOT)].length;
      if (!sur && !fort) { const [s] = suites(t, i, b); if (s && s[0] <= i + 1 && s[1] - s[0] < 160 && [...t.slice(s[0], s[1]).matchAll(MOT)].length >= 2 && /^[\s»”"،,]*\p{L}/u.test(t.slice(s[1]))) { retirer(s[0], s[1], 'annoncee'); continue; } }      // « قال الله … » en arabe, au milieu d'une phrase d'une autre langue
      if (!sur) { if (n >= 3) { const l = decoupe(x, i); for (const [a, z] of ressemblances(l, '', true)) retirer(l[a].i, l[z - 1].f, 'annoncee'); } continue; }
      if (cite) { if (n || x.split(/\s+/).length >= 4 || (x.match(/[\p{Script=Han}]/gu) || []).length >= 5) retirer(i, b, n ? 'annoncee' : 'sens'); }      // une « traduction » du verset écrite par l'IA n'est pas une édition publiée
      else if (fort) { if (n && !(fort !== 'ar' && !(x.match(/[\u064b-\u0652]/g) || []).length && !enArabe(x) && !ressemblances(decoupe(x, i), '', true).length)) retirer(i, b, 'annoncee'); }
      else for (const s of suites(t, i, b)) retirer(s[0], s[1], 'annoncee');
    }
    // Du texte coranique sans aucune annonce, guillemets ou non
    const l = decoupe(t, 0).filter(m => !permis(m.i, m.f) && !R.some(x => m.i < x[1] && m.f > x[0]));
    if (R.length > 300) return { retraits: [[0, t.length, 'cadre']], etat: { annonce: false, queue: [] } };
    // En arabe, tout le texte est arabe : le poids de rareté y retirait trop de phrases justes (30 au lieu de 17 sur le lot 03B). L'ancienne règle y reste, l'autre sert partout ailleurs.
    for (const g0 of groupes(l, t)) for (const g of [hybride ? unefois(g0) : g0]) for (const [a, b, motif] of g.length < g0.length && !(lang === 'ar' ? ressemblances(g0, fort) : cachees(g0, fort)).length ? [] : lang === 'ar' ? ressemblances(g, fort) : cachees(g, fort)) { const i = g[a].i, f = g[b - 1].f; if (!connu?.(t.slice(g[0].i, g.at(-1).f), contredite(g, a, b))) retirer(i, f, motif); }
    // Un verset coupé en petites lignes : les derniers mots de la ligne d'avant sont relus avec les premiers de celle-ci
    const queue = c.queue || []; if (queue.length && l.length) { const j = [...queue, ...l.slice(0, 14)], q = queue.length; for (const [a, b] of ressemblances(j, c.coupe ? '' : fort, c.coupe)) if (a < q && b > q && (!hybride || (!c.clos && suit(queue, l, b - q)))) retirer(l[0].i, l[b - q - 1].f, 'coupee'); }
    // Une copie fautive connue coupée par un retour à la ligne : trois ou quatre mots, gardés d'une ligne à l'autre même quand chaque ligne n'en porte qu'un
    const tous = decoupe(t, 0).filter(m => !permis(m.i, m.f)), fil = c.fil || [], avec = (m, k, L) => { const e = t.slice(m.f, L[k + 1]?.i); return m.x + (/\p{L}/u.test(e) ? ' ' : e || ' '); }; if (fil.length && tous.length) { const tete = t.slice(0, tous[0].i), avant = fil.join('').trimEnd() + ' ' + (/\p{L}/u.test(tete) ? '' : tete), F = fautives(avant + tous.slice(0, 8).map(avec).join('')).filter(x => x.a < avant.length && x.b > avant.length); if (F.length) retirer(tous[0].i, tous[Math.min(3, tous.length) - 1].f, 'fautive'); }
    const etat = { ...(hybride && { clos: t.trim() ? /[}﴾»"”)\]][\s.،,;؛:!؟?۔*_]*$/.test(t) : c.clos }), fil: [...fil, ...tous.slice(-3).map(avec)].slice(-3), annonce: suite || (!!c.annonce && !t.trim()), coupe: t.trim() ? R.some(x => !/[.!؟?۔]/.test(t.slice(x[0])) && !/[\p{L}]/u.test(t.slice(x[1]))) : c.coupe, queue: t.trim() ? decoupe(t, 0).filter(m => !permis(m.i, m.f)).slice(-12).filter(m => t.length - m.f < 200).map(m => ({ ...m, i: -1, f: -1 })) : queue };
    return { retraits: R, etat };
  }
  // (CORAN 04H) Un ou deux mots au début d'une ligne ne prolongent un verset que s'ils le suivent vraiment dans le mushaf : « وقال » après une citation n'en fait pas partie
  const suit = (u, v, n) => { if (n > 2) return true; const x = [...u.slice(-2), ...v.slice(0, n)]; return x.length > n && !!x[x.length - n].q && aligne(x, 0, x.length); };
  const unefois = g => { for (let p = 1; p <= 8 && 2 * p <= g.length; p++) if (g.every((m, i) => i < p || m.q === g[i - p].q)) return g.slice(0, p); return g; };
  // (CORAN 04H) Un verset écrit en petits morceaux, d'une ligne à l'autre, parfois séparés par leur traduction : relu une fois tout le texte connu. Seulement si les mots pèsent le poids d'un verset ; une liste de noms, un mot par ligne, n'en est pas un.
  function enMorceaux(T, o) {
    const fort = FORT.includes(o.lang) ? o.lang : '', R = new Set(); let g = [];
    const vider = () => { if (new Set(g.map(m => m.n)).size > 1) for (const [a, b] of rares(unefois(g), fort ? SEUILS.seul : SEUILS.voyelles)) { const L = [...new Set(g.slice(a, b).map(m => m.n))]; if (L.length > 1 && b - a >= 5 && (b - a) / L.length >= 2 && (b - a) / g.length >= .5) L.forEach(i => R.add(i)); } g = []; };
    T.forEach((t, i) => { const l = decoupe(t, 0), autre = t.replace(/[\u0600-\u06ff]+/g, ''); if (!l.length) { if (t.length >= 120) vider(); return; } if (/\p{L}{3}/u.test(autre) || /[\u2067\u2068\[﴿﴾]/.test(t) || l.length > 40) return vider(); g.push(...l.map(m => ({ ...m, n: i }))); if (g.length > 200 || /[}﴾»"”)\].!؟?۔][\s*_]*$/.test(t)) vider(); }); vider(); return R;
  }
  const decoupe = (x, d) => [...x.matchAll(MOT)].filter(m => /[\u0621-\u064a\u0671-\u06d3\ufb50-\ufefc]/.test(m[0])).map(m => ({ x: m[0].replace(SANS, ''), q: sq(m[0]), i: d + m.index, f: d + m.index + m[0].length }));
  // En ourdou et en persan : la plupart de ces mots sont-ils des mots du mushaf ?
  const enArabe = x => { const l = decoupe(x, 0).filter(m => m.q.length > 1); return l.length > 1 && l.filter(m => place.has(m.q)).length / l.length >= .7; };
  // Les suites arabes d'une phrase écrite dans une autre écriture, avec leurs guillemets
  function suites(t, a, b) { const l = decoupe(t.slice(a, b), a), r = []; for (const m of l) { const d = r.at(-1); if (d && !/\p{Script=Latin}|\p{Script=Cyrillic}|\p{Script=Han}|\p{Script=Bengali}|\p{Script=Devanagari}/u.test(t.slice(d[1], m.i))) d[1] = m.f; else r.push([m.i, m.f]); } return r; }
  function groupes(l, t) { const r = [], tc = cacher(t); for (const m of l) { if (tc[m.i] === '\u0001') { r.push([]); continue; } const d = r.at(-1); if (d?.length && !/[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Han}\p{Script=Bengali}\p{Script=Devanagari}.!؟?۔|]/u.test(t.slice(d.at(-1).f, m.i))) d.push(m); else r.push([m]); } return r.filter(x => x.length); }

  // La ligne entière part, jamais un morceau : sans lui, le reste de la phrase peut perdre sa négation, son exception ou son auteur et dire autre chose.
  // Seules restent les références exactes du Coran, [[2:255]] ou le repère ⟦1⟧ d'une traduction : elles ouvrent le vrai verset.
  const poserAvis = (t, avis) => retirerLigne(t, avis, [...new Set([...normaliser(t).matchAll(/\[\[(\d[^[\]\n]{0,80})\]\]|⟦\d+⟧/g)].filter(m => !m[1] || reference(m[1])).map(m => m[0]))].join(' '));
  const normaliser = t => t.replace(/\[\[([^[\]\n]{1,80})\]\]|\[\s*(qur['’]?an\s*:[^[\]\n]{1,40})\]/gi, (m, a, b) => { const x = !/^\s*[hpda]\s*:/i.test(a || '') && reference(a || b); return x ? `[[${x.ref}]]` : m; });
  // (CORAN 04H) Points de suspension, barres de tableau, balises : ils séparent à l'œil, pas le verset. La ligne est relue sans eux, à longueur égale.
  const neutre = t => t.replace(/\.{2,}|…|<[^<>\n]{1,12}>|\||(^|\n)(\s*[\d٠-٩]{1,3}[.)-])(?=\s)/g, (m, d) => (m[0] === '\n' ? '\n' : '') + ' '.repeat(m.length - +(m[0] === '\n')));
  function ligne(t, o, c) { let { retraits, etat } = analyser(t, o, c); if (hybride && !retraits.length && !o.cadres) { const x = neutre(t); if (x !== t && decoupe(t, 0).length > 3) for (const g of groupes(decoupe(x, 0), x)) for (const [a, b] of rares(unefois(g), FORT.includes(o.lang) ? SEUILS.seul : SEUILS.voyelles)) if (b - a > 4 && !o.connu?.(t.slice(g[a].i, g[b - 1].f))) retraits.push([g[a].i, g[b - 1].f, 'coupee']); } if (o.citees) for (const [a, b] of o.citees(t, o.connu)) if (!retraits.some(x => x[0] < b && x[1] > a)) retraits.push([a, b, 'annoncee']); if (retraits.length && o.remplacer) { const x = o.remplacer(t, retraits); if (x) { const y = analyser(x, o, c); if (!y.retraits.length) return { t: normaliser(x), n: 0, motifs: [], etat: { ...y.etat, queue: etat.queue, coupe: etat.coupe, fil: etat.fil, clos: etat.clos }, remplacee: 1 }; } } return { t: normaliser(retraits.length ? poserAvis(t, o.avis) : t), n: retraits.length, motifs: retraits.map(x => x[2]), etat, ...(o.detail && { ou: retraits }) }; }
  // Ligne après ligne, en se souvenant de ce qui précède : une annonce, un verset coupé en morceaux
  // Dans un PDF ou une copie, les lignes « > » qui suivent un verset exact sont l'édition publiée de son sens, posée par l'app : elles restent telles quelles
  function suivre(o) { let c = {}, retires = 0, edition = false; return { ligne(t) { if (o.cadres) { if (edition && /^>/.test(t) && !/[﴿﴾{}]/.test(t)) return { t, n: 0, motifs: [], etat: c }; const m = /^\s*>?\s*﴿([^﴿﴾]*)﴾(?:\{[\w-]+\})?\s*$/.exec(t); edition = !!m && !!cadreExact(m[1]); if (edition) { c = {}; return { t, n: 0, motifs: [], etat: c }; } } const y = ligne(t, o, c); c = y.etat; retires += y.n; return y; }, oublier() { c = {}; }, get retires() { return retires; } }; }
  // Un texte entier. Rend { texte, retires, motifs } ; l'original n'est jamais modifié
  function proteger(texte, o) { const s = suivre(o), T = String(texte).split('\n'), l = T.map(x => s.ligne(x)); for (const x of fautivesJointes(T)) for (const { i } of x.morceaux) if (!l[i].n) l[i] = { ...l[i], t: poserAvis(T[i], o.avis), n: 1, motifs: ['fautive'] }; if (hybride && !o.cadres) for (const i of enMorceaux(T, o)) if (!l[i].n) l[i] = { ...l[i], t: poserAvis(T[i], o.avis), n: 1, motifs: ['coupee'] }; return { texte: l.map(y => y.t).join('\n'), retires: l.reduce((n, y) => n + y.n, 0), motifs: l.flatMap(y => y.motifs), ...(o.detail && { lignes: l }) }; }
  // Au fil de l'écriture : rien ne sort avant que sa ligne soit finie et contrôlée. Une conclusion déjà montrée ne pourrait plus être retirée avec sa preuve.
  function flux(o) {
    let reste = ''; const s = suivre(o);
    return {
      get retires() { return s.retires; },
      ajouter(t) { let r = ''; const l = (reste + t).split('\n'); reste = l.pop(); for (const x of l) r += s.ligne(x).t + '\n'; return r; },
      finir() { const r = reste ? s.ligne(reste).t : ''; reste = ''; return r; }
    };
  }
  // Un livre donné à l'IA pour lecture : ses citations du Coran qui s'écartent du mushaf sont cachées à l'IA. Le livre montré au lecteur, lui, n'est pas touché.
  function elider(t) {
    const F = sansFautives(t); let n = F.ids.length; const texte = F.texte.replace(/[{﴿]([^{}﴿﴾]+)[}﴾]/g, (m, x) => { const l = decoupe(x, 0); if (!l.length) return m; const s = l.map(y => y.q).join(''); if (s && plat.includes(s) && !contredite(l, 0, l.length)) return m; if (l.length < 3 && !contredite(l, 0, l.length)) return m; n++; return '[…]'; });
    return { texte, n };
  }
  return { reference, passage, analyser, proteger, flux, suivre, elider, cadreExact, interne: { neutre, mots, plat, bords, motA, decoupe, groupes, ressemblances, rares, suit, seuils: SEUILS } };
}
// L'avis prend la place de la ligne ; la puce, le titre, le retrait ou la rangée du tableau restent en forme
export function retirerLigne(t, avis, refs = '') {
  const x = avis + (refs && ' ' + refs); if (/^\s*\|/.test(t)) return `| ${x} |` + ' |'.repeat(Math.max(0, t.trim().replace(/\|$/, '').split('|').length - 2));
  return /^\s*(?:(?:[>*•–-]|\d{1,3}[.)]|#{1,6})\s+)*/.exec(t)[0] + x;
}
// Sans corpus contrôlé, rien n'est tenu pour vérifié : tout arabe présenté comme du Coran, ou long de quatre mots, est retiré
export function secours(texte, { avis, lang = 'fr' }) {
  return String(texte).split('\n').map(t => { const x = t.replace(/\u2067[^\u2067\u2069\n]*\u2069|[﴿﴾][^\n]*?(?:[﴿﴾]|$)|\{[^{}\n]*[\u0621-\u064a][^{}\n]*\}|\[\[\s*\d[^\]\n]*\]\]/g, x => (x[0] === '\u2067' ? x : avis)).replace(FORT.includes(lang) ? /[«“"][^»”"\n]*[\u064b-\u0652][^»”"\n]*[»”"]/g : new RegExp(`(?<!\u2067[^\u2069\\n]*)[${LETTRE}]+(?:[\\s،,]+[${LETTRE}]+){3,}`, 'g'), avis); return x === t ? t : retirerLigne(t, avis); }).join('\n');
}
