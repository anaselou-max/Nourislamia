// api/_conditions.js — Une règle et ce qui la borne : condition, exception, limite de temps. Programme seul, sans IA.
// Le programme repère les mots du livre qui posent une limite et regarde si la réponse en dit une aussi. Il ne comprend pas le droit : il signale, il ne complète jamais lui-même.
// Aucune heure n'est calculée : « نصف النهار » reste écrit comme le livre l'écrit, avec la définition du livre s'il en donne une ; ce n'est jamais traduit en « midi ».
import * as A from './_arabe.js';
import { plat, voit } from './_lexique.js';
import { bornes, modes, nomsDe, ecolesDe } from './_integrite.js';
import { refuseDeGeneraliser } from './_presentation.js';
import { quatreNiveaux, controle4d4 } from './_version.js';

const simple = s => { const { r, p } = A.situee(s); return { r: r.replace(/ة/g, 'ه'), p }; }, M = '(?<![\\u0621-\\u064a])', FIN = '(?![\\u0621-\\u064a])';
const TEMPS = '(?:فجر|زوال|غروب|طلوع|ليل|ليله|ليالي|ليال|نهار|شمس|شفق|وقت|يوم|يومين|ايام|شهر|شهرين|اشهر|شهور|سنه|سنتين|سنين|حول|حولين|انتصاف|نصف (?:ال)?(?:نهار|ليل)|ظهر|عصر|مغرب|عشا|صبح|ضحي|ضحوه|سحر|عده|رمضان|اسبوع|ساعه)', NOMBRE = '(?:ثلاث|ثلاثه|اربع|اربعه|خمس|خمسه|ست|سته|سبع|سبعه|ثمانيه|تسعه|عشر|عشره|عشرين|ثلاثين|اربعين|ستين|تسعين|مايه)';
// type, motif, et « dure » : une limite sans laquelle la règle n'est plus la même. Le reste oriente le lecteur du dossier, sans plus.
const SIGNES = [
  ['limite de temps', `${M}(?:و|ف)?(?:قبل|الي|حتي|بعد|ما لم|ما دام|مدام|من)(?: ان)?(?: [\\u0621-\\u064a]+){0,2} (?:ال|وال|بال|لل)?${TEMPS}(?:ه|ها|هم)?${FIN}`, true], ['limite de temps', `${M}(?:ال)?${NOMBRE} (?:ايام|ليال|ليالي|اشهر|شهور|سنين|يوما|ليله|سنه)${FIN}`, true],
  ['limite de temps', `${M}(?:و|ف)?(?:الي ان|حتي) (?:ي|ت|ن)[\\u0621-\\u064a]{2,}${FIN}`, true],
  ['condition de validité', `${M}(?:و|ف)?(?:لا|لم|ليس) (?:ي|ت)?(?:صح|جوز|جزي|جزيه|تم|نعقد|عتبر)[\\u0621-\\u064a]*(?: [\\u0621-\\u064a]+){0,4} الا${FIN}`, true], ['condition', `${M}(?:و|ف|ب|ال|وال)?(?:شرط|بشرط|يشترط|تشترط|اشترط|شروط|شرطه|شرطها|انما يجوز|انما يصح|انما تصح|انما يجزي)[\\u0621-\\u064a]*${FIN}`, true], ['condition', `${M}(?:و|ف)?(?:اذا|ان كان|ان كانت|لو كان)${FIN}`, false],
  ['exception', `${M}(?:الا (?:ان|انه|في|اذا|لمن|من|ما)|ما لم|ما عدا|سوي|استثني|يستثني|غير ان|بخلاف)${FIN}`, true], ['empêchement', `${M}(?:و|ف)?(?:يمنع|تمنع|مانع|موانع|لا يجزي|لا يجزيه|لا تجزي|لا تجزيه)${FIN}`, false], ['dispense', `${M}(?:و|ف|ل|ال|لل)?(?:رخصه|رخص|عذر|معذور|ضروره|اضطر)[\\u0621-\\u064a]*${FIN}`, false],
  ['divergence', `${M}(?:و|ف)?(?:اختلف|اختلفوا|خلاف|خلافا|اختلاف)${FIN}`, false], ['avis de l’auteur', `${M}(?:و|ف)?(?:عندي|والذي اراه|الصواب عندي|وهو الاصح|الاصح)${FIN}`, false], ['avis rapporté', `${M}(?:و|ف)?(?:روي عن|حكي عن|في روايه|عنه روايتان|روايتان)${FIN}`, false]
].map(([type, m, dure]) => ({ type, r: new RegExp(m, 'g'), dure }));
// Les limites écrites dans un texte arabe : le type, les mots exacts du livre, et la phrase qui les porte
export function limites(t) {
  const { r, p } = simple(t), l = []; if (!r) return l;
  for (const s of SIGNES) for (const m of r.matchAll(s.r)) { const a = p[m.index], b = p[Math.min(p.length - 1, m.index + m[0].length - 1)] + 1; if (!/^[^\s]*ألا/.test(t.slice(a, b)) && !l.some(x => a >= x.a && b <= x.b && (x.type === s.type || x.dure >= s.dure))) l.push({ type: s.type, dure: s.dure, a, b, mots: t.slice(a, b).trim(), phrase: phraseDe(t, a, b) }); }
  return l.sort((x, y) => x.a - y.a);
}
// La phrase autour d'un endroit : jusqu'à la ponctuation forte, ou 220 lettres quand le livre n'en a pas
function borneDe(t, a, b, large = 220) { let d = a, f = b; while (d > 0 && a - d < large && !/[.؟!؛\n]/.test(t[d - 1])) d--; while (f < t.length && f - b < large && !/[.؟!؛\n]/.test(t[f])) f++; while (d > 0 && /\S/.test(t[d - 1]) && /\S/.test(t[d]) && !/[.؟!؛\n]/.test(t[d - 1])) d++; return [d, f]; }
const phraseDe = (t, a, b) => t.slice(...borneDe(t, a, b)).trim();
// Où se trouvent, dans la source, les mots que la seconde lecture a montrés
export function situerMots(extrait, t) { const e = simple(extrait).r.trim(), { r, p } = simple(t), i = e ? r.indexOf(e) : -1; return i < 0 ? null : [p[i], p[Math.min(p.length - 1, i + e.length - 1)] + 1]; }

const REGLE = /(?:permet|interdi|autoris|exig|requi|admet|valable|valide|suffi|compte|accept|admet|annul|romp|rompt|dispens|rattrap|raccourci|jeun|valid|suffic|count|invalidat|break|make up|يصح|تصح|يجزي|تجزي|يبطل|تبطل|يجوز|تجوز)/iu;
export const estRegle = u => !u.titre && !/^[^*]{2,90}\*\*\s*$/.test(u.t) && !u.seul && !DISCUTE.test(plat(u.t)) && !(quatreNiveaux() && DESACCORD.test(plat(u.t))) && !(controle4d4() && refuseDeGeneraliser(u.t, modes)) && (!!modes(u.t) || REGLE.test(u.t));
// « Ibn Rushd évoque une discussion sur… », « il définit… » : décrire un débat ou un mot n'est pas énoncer une règle
const DISCUTE = /(?<!\p{L})(?:evoque|discussion|discut|definit|designe|explique la divergence|sexplique|discusses?|debate|defines|explains the|يعرف|تعريف|سبب الخلاف|سبب اختلاف)/u;
// « Ibn Rushd signale un désaccord : un ordre indique-t-il… » : la phrase dit qu'on diverge, elle ne pose pas de règle à borner (phase 4D.2)
const DESACCORD = /(?<!\p{L})(?:signale|rapporte|mentionne|evoque|note|expose|reports?|mentions?|notes?)(?: aussi| egalement| also)? (?:un|une|ce|cette|des|le|la|a|this|that)? ?(?:desaccord|divergence|disagreement)/u;
// Ce qu'un livre rapporte d'un imam se compare au livre de son école, sans que l'un devienne l'avis de l'autre
const FONDATEURS = { hanafi: /ab[ou]{1,2} hanif|ابو حنيف|ابي حنيف|абу ханиф/u, shafii: /(?:ash|al|ach)-?ch?s?(?:h)?afi.?i(?!t)|الشافعي/u, hanbali: /ahmad (?:ibn|b\.|bin) hanbal|ibn hanbal|احمد بن حنبل/u };
const voisines = (A, u) => A.U.filter(v => v !== u && !v.seul && v.section === u.section && !(v.fautes?.length) && (v.l === u.l || v.precise === u.id || v.depend?.some(d => d.id === u.id) || (Math.abs(v.l - u.l) <= 4 && v.portee?.some(k => u.portee?.includes(k)))));
// Le moment dont parle une limite, dans l'arabe du livre et dans la réponse. « Après le fajr » ne dit pas la limite « avant le milieu du jour » : ce sont deux moments.
// Sert à reconnaître seulement. « milieu du jour » réunit les mots الزوال, نصف النهار et انتصاف النهار pour voir si la réponse en parle ; le livre peut les distinguer, et aucun n'est une heure.
const MOMENTS = [['aube', /فجر|صبح|سحر|fajr|fadschr|aube|aurore|dawn|alba|alvorada|aurora|fayr|subuh|imsak|fecir|alfajiri|alfijir|рассвет|фаджр|morgendammer|dageraad|ফজর|फज्र|फ़ज्र|黎明|晨/u], ['milieu du jour', /زوال|نصف (?:ال)?نهار|انتصاف|ضحو|zawal|zeval|zenit|milieu d[eu] (?:la )?jour|mi-?journee|moitie d[eu] (?:la )?jour|midi|mid-?day|noon|half (?:of )?the day|mediodia|meio-?dia|mezzogiorno|tengah hari|adhuhuri|зенит|полд|полудн|mittag|middag|正午|中午|দুপুর|दोपहर/u], ['coucher', /غروب|مغرب|coucher|sunset|puesta|por do sol|tramonto|terbenam|gunes bat|закат|sonnenuntergang|zonsondergang|日落/u], ['nuit', /ليل|nuit|night|noche|noite|notte|malam|gece|usiku|dare|ноч|nacht|夜|রাত|रात/u], ['lever', /طلوع الشمس|شروق|lever du soleil|sunrise|salida del sol|nascer do sol|terbit|восход|sonnenaufgang|zonsopgang|日出/u], ['durée', /(?:ثلاث|اربع|خمس|ست|سبع|ثماني|تسع|عشر|عشرين|ثلاثين|اربعين)\S* |شهر|اشهر|سنه|سنين|حول|عده|delai|viduite|waiting period|iddah?|plazo|prazo|wartezeit|wachttijd|masa tunggu|bekleme|выжидат|\d|jours|mois|ans |annee|days|months|years|dias|meses|anos|hari|bulan|gun|ay |дн|месяц|лет|tage|monat|jahr|dagen|maand|天|日|月|年/u]];
const SITUES = MOMENTS.map(([nom, r]) => [nom, new RegExp(r.source.split('|').map(x => (/^[a-z\u0430-\u044f(\\]/.test(x) ? '(?<!\\p{L})' + x : x)).join('|'), 'u')]);      // « mes » dans « hommes » n'est pas un mois
const moments = s => { s = s.replace(/\[\[[^\]\n]*\]\]/g, ' '); const p = simple(s).r + ' ' + plat(s) + ' '; return SITUES.filter(m => m[1].test(p)).map(m => m[0]); };
const ditUneBorne = (L, lang, type, mots = '') => { const b = L.map(x => bornes(x.t, lang)); if (type === 'limite de temps') { const m = moments(mots), d = new Set(L.flatMap(x => moments(x.t))); return m.length ? m.some(k => d.has(k)) : b.some(x => x.temps); } return b.some(x => x.condition || x.exception || x.temps); };

// « … s'il ne vend pas à chacun… » : un « si » collé aux mots montrés fait partie de la règle, plus loin il parle souvent d'un autre cas
// Chaque règle de la réponse, avec ce que son passage pose comme limite et ce que la réponse en dit.
// ailleurs : les autres passages reçus. Une limite écrite dans le propre livre de l'école compte, même si la réponse cite un autre livre qui ne la donne pas (phase 4A, Q03).
export function regles(A0, { passages = new Map(), lang = A0.lang || 'fr' } = {}) {
  const R = []; for (const u of A0.U) {
    if (!estRegle(u) || u.fautes?.length || !u.portee?.length || (u.statut && !['direct', 'interpretation', 'divergence'].includes(u.statut))) continue; const groupe = [u, ...voisines(A0, u)], src = A0.sources.get(u.source) || A0.sources.get(u.portee.find(k => k.startsWith('p:'))), manques = [], tenues = [];
    const voir = (t, zone, ou) => { for (const x of limites(t)) { if (!x.dure && !(x.type === 'condition' && x.a >= zone[2] && x.a - zone[2] < 45 && !/[.؟!؛]/.test(t.slice(zone[2], x.a))) || x.b < zone[0] || x.a > zone[1]) continue; const o = { type: x.type, mots: x.mots, phrase: x.phrase, passage: ou }; if (ditUneBorne(groupe, lang, x.type, x.mots)) tenues.push(o); else if (!manques.some(y => y.type === o.type && y.passage === ou)) manques.push(o); } };
    if (src?.k === 'p') { const ou = u.reference && situerMots(u.reference, src.t); if (ou) voir(src.t, [...borneDe(src.t, ...ou, 120), ou[1]], src.cle); }
    const ecoles = [...new Set([...ecolesDe(u.t), ...Object.keys(FONDATEURS).filter(e => voit(FONDATEURS[e], u.t))])], autres = []; if (ecoles.length && src?.k === 'p' && u.reference) { const m = new Set(A.mots(src.t.slice(...(situerMots(u.reference, src.t) ? borneDe(src.t, ...situerMots(u.reference, src.t)) : [0, 400]))).map(A.radical));
      for (const [k, p] of passages) { const cle = 'p:' + k.replace('/', ':'); if (cle === src.cle || A0.sources.has(cle) || !p.ecole || !ecoles.includes(p.ecole)) continue; for (const x of limites(p.t)) { if (!x.dure) continue; const n = [...new Set(A.mots(x.phrase).map(A.radical))].filter(r => m.has(r)).length; if (n >= 3 && (x.type !== 'limite de temps' || groupe.some(y => moments(y.t).length)) && !ditUneBorne(groupe, lang, x.type, x.mots)) { autres.push({ type: x.type, mots: x.mots, phrase: x.phrase, passage: cle, communs: n }); } } } autres.sort((a, b) => b.communs - a.communs); }
    const de = t => tenues.filter(x => t.includes(x.type)).map(x => x.mots);
    R.push({ rule_id: 'r' + u.id, unite: u.id, subject: u.t.trim().slice(0, 160), ruling: modes(u.t) || 'non reconnu', source_ids: src ? [src.livre || src.k] : [], passage_ids: u.portee, scholar: nomsDe(u.t), school: ecoles, legal_scope: groupe.some(x => bornes(x.t, lang).general) ? 'dite générale' : 'non précisée', applicability: groupe.some(x => bornes(x.t, lang).condition) ? 'conditionnelle' : 'non précisée', prerequisites: de(['condition de validité']), conditions: de(['condition', 'condition de validité']), exceptions: de(['exception']), time_limits: de(['limite de temps']),
      relevant_context: src?.titre || '', opposing_views: A0.U.filter(v => v.precise === u.id).map(v => v.id), dependencies: (u.depend || []).map(d => ({ id: d.id, type: d.type, famille: d.famille || '' })), verification_status: manques.length ? 'limite du passage non dite' : autres.length ? 'limite écrite dans un autre passage reçu, non dite' : u.reference ? 'mots de la source montrés, limite repérable dite ou absente' : 'non vérifiée', missing_information: [...manques, ...autres.slice(0, 2)] });
  }
  return R;
}
// Pour le dossier de l'IA : les passages qui portent une limite sur le sujet cherché, avec les mots du livre
export function limitesDesPassages(passages, requetes, { max = 14 } = {}) {
  const m = new Set(requetes.flatMap(A.mots).map(A.radical)), r = []; for (const [k, p] of passages) { const l = limites(p.t).filter(x => x.dure).map(x => ({ ...x, n: new Set(A.mots(x.phrase).map(A.radical).filter(y => m.has(y))).size })).filter(x => x.n >= 2).sort((a, b) => b.n - a.n), vus = []; for (const x of l) if (vus.length < 2 && !vus.some(y => y.type === x.type)) vus.push(x); if (vus.length) r.push({ passage: k, n: vus[0].n, limites: vus.map(({ type, mots }) => ({ type, mots })) }); }
  return r.sort((a, b) => b.n - a.n).slice(0, max);
}
