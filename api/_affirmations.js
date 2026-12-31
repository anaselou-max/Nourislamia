// api/_affirmations.js — Une réponse lue comme une suite d'affirmations : qui parle, quel jugement, pour qui, à quelle condition, d'après quoi. Relié à rien.
// Il ne juge pas le vrai. Il compare une conclusion aux phrases dont elle dépend et désigne ce qu'il faut relire : aucune phrase n'est retirée sur sa seule foi.
// L'ancien contrôle par listes de mots (_logique.js, defauts) reste débranché et n'est pas repris ici.
import * as X from './_lexique.js';
import * as A from './_arabe.js';
import { nomsDe, ecolesDe } from './_integrite.js';

const net = t => ' ' + X.plat(X.ouvrirElision(t.replace(/\[\[[^\]]+\]\]/g, ' '))).replace(/['’`-]/g, ' ').replace(/[^\p{L}\p{N} ]+/gu, ' ').replace(/\s+/g, ' ').trim() + ' ';
// Les mots de grammaire d'un jugement, en français, anglais et arabe. L'interdit se lit avant le permis : « n'est pas permis » interdit.
const NON = '(?:ne |n |not |never |[وف]?لا |[وف]?ليس |[وف]?ليست |[وف]?لم |غير )', J = {
  oblige: / (?:obligatoires?|obligations?|doit|doivent|must|il faut|obligatory|mandatory|required|wajib|fard|واجب|واجبه|يجب|تجب|فرض|يلزم|يلزمه) /, interdit: / (?:interdite?s?|defendue?s?|illicites?|haram|forbidden|prohibited|unlawful|حرام|محرم|يحرم|تحرم|المنع|ممنوع) /,
  permis: / (?:permise?s?|permet|permettent|autorisee?s?|licites?|halal|permitted|permissible|allowed|permits?|lawful|يجوز|تجوز|جايز|جايزه|مباح|جواز|الجواز) /, conseille: / (?:recommandee?s?|meritoires?|recommended|encouraged|مستحب|يستحب|مندوب|سنه) /, deconseille: / (?:deconseillee?s?|reprouvee?s?|detestables?|disliked|discouraged|مكروه|يكره|تكره) /,
  annule: / (?:annulee?s?|annulent|invalides?|nulle?s?|invalid|invalidates?|nullif(?:ies|ied)|broken|ينقض|ينتقض|باطل|باطله|تبطل|بطلت|يبطل|انتقاض) /, valide: / (?:valides?|valid|صحيحه|تصح|يصح) / };
const nie = (t, r) => new RegExp('(?<!\\S)' + NON + '(?:\\S+ ){0,3}(?:pas |plus |jamais )?(?:\\S+ ){0,2}?' + r.source.trim()).test(t);
function jugementDe(t) { for (const [k, r] of Object.entries(J)) if (r.test(t)) { const n = nie(t, r); if (k === 'permis') return n ? 'interdit' : 'permis'; if (k === 'oblige') return n ? 'non obligatoire' : 'obligatoire'; if (k === 'interdit') return n ? 'non interdit' : 'interdit'; if (k === 'annule') return n ? 'non annulé' : 'annulé'; if (k === 'valide') return n ? 'non valide' : 'valide'; return n ? 'non ' + k : k; } return null; }
const PORTEE = [['tous', / (?:tous|toutes|toujours|aucune?|unanim\S*|consensus|all|every|always|none|جميع|كل|اجمع|اجمعوا|اجماع|اتفقوا|باتفاق) /], ['majorité', / (?:majorite|la plupart|majority|most|الجمهور|جمهور|اكثر) /], ['certains', / (?:certaine?s?|quelques|d autres|parfois|some|others|sometimes|بعض|قوم|طايفه|اخرون) /]], RANG = { certains: 1, 'majorité': 2, tous: 3 };
const SI = / (?:si|s il|s ils|a condition|lorsque|quand|tant que|pourvu|if|when|provided|as long as|unless|اذا|ان كان|بشرط|ما دام) /, SAUF = / (?:sauf|excepte|hormis|a l exception|mais non|except|but not|other than|الا|سوي|ما عدا) /, DOUTE = / (?:possible|peut etre|probable\S*|semble|pourrait|might|perhaps|possibly|seems?|لعل|قد يكون|ربما|يحتمل) /;
const RAPPORTE = / (?:rapporte\S*|ecrit|ecrivent|dit|disent|explique|precise|mentionne|attribue|considere|selon|d apres|pour|reports?|says?|states?|according|notes?|ذكر|ينقل|نقل|يقرر|قال|يقول|روي|عند|يورد|يذكر) /, FIN = /^ ?(?:en resume|en conclusion|donc|ainsi|au total|pour resumer|en bref|in summary|in short|therefore|so |thus|to sum up|الخلاصه|خلاصه|اذا |والحاصل|فالحاصل|وعليه)/, TITRE_FIN = /(?:resume|conclusion|en bref|reponse directe|reponse courte|summary|short answer|الخلاصه|الجواب المختصر|الجواب المباشر)/;
const quiDe = t => [...nomsDe(t), ...ecolesDe(t).map(e => 'ecole:' + e)];
const VIDES = new Set('dans avec pour cette celui celle leur leurs elle elles sont etre avoir fait faire selon rapporte rapportent resume conclusion ainsi donc aussi comme plus moins entre sans sous tous toutes certains that this with from they their which when have been will would there about school schools ecole ecoles savant savants avis point cela meme peut doit'.split(' '));
const sujetDe = t => { const l = new Set(); for (const m of t.replace(/[^\p{L}\p{N} ]+/gu, ' ').split(' ')) { if (/[\u0621-\u064a]/.test(m)) { const [x] = A.mots(m); if (x && x.length > 2) l.add(A.radical(x)); } else if (m.length > 3 && !VIDES.has(m) && !Object.values(J).some(r => r.test(` ${m} `)) && !quiDe(m).length && !/^(?:abou|hanif|malik)/.test(m)) l.add(m.replace(/(?:s|es|e|ed|ing)$/, '').slice(0, 7)); } return l; };

export function structurer(u) {
  const brut = u.t.replace(/\[\[[^\]]+\]\]/g, ' '), t = net(u.t), qui = quiDe(brut), portee = PORTEE.find(([, r]) => r.test(t))?.[0] || null, bouts = r => brut.split(/[,;:،؛]/).map(x => x.trim()).filter(x => r.test(net(x)));
  return { id: u.id, texte: brut.trim(), qui, voix: X.QUESTION.test(brut) ? 'question' : qui.length ? (RAPPORTE.test(t) ? 'rapportée' : 'nommée') : 'la réponse elle-même', sujet: [...sujetDe(t)], jugement: jugementDe(t), portee, conditions: bouts(SI), exceptions: bouts(SAUF), certitude: DOUTE.test(t) ? 'possible' : 'affirmée', preuves: (u.reperes || []).map(r => (r.k === 'h' ? 'h:' : '') + r.ref), section: u.section };
}
const commun = (a, b) => { const B = new Set(b.sujet); return a.sujet.filter(x => B.has(x)).length; };
// Les affirmations d'une réponse découpée, et ce dont chaque conclusion dépend : les phrases à preuve qui partagent son sujet
export function structure(D) {
  let fin = false; const l = []; for (const u of D.U) { if (u.titre) { fin = TITRE_FIN.test(net(u.t)); continue; } if (u.seul) continue; const a = structurer(u); if (a.voix === 'question') continue; a.role = fin || FIN.test(net(u.t)) ? 'conclusion' : a.preuves.length ? 'preuve' : 'énoncé'; l.push(a); }
  for (const c of l) c.depend = c.role !== 'conclusion' ? [] : l.filter(p => p !== c && p.role === 'preuve' && commun(c, p) >= Math.min(2, Math.max(1, c.sujet.length))).map(p => p.id); return l;
}
const OPPOSES = [['obligatoire', 'non obligatoire'], ['permis', 'interdit'], ['annulé', 'non annulé'], ['valide', 'non valide'], ['interdit', 'non interdit'], ['obligatoire', 'interdit'], ['valide', 'annulé']], opposes = (a, b) => OPPOSES.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
// Six comparaisons, chacune entre une conclusion et ses phrases d'appui. Une conclusion sans jugement ni portée n'est pas comparée.
export function controler(S) {
  const r = [], par = new Map(S.map(a => [a.id, a])), dit = (c, regle, p) => r.push({ id: c.id, regle, appuis: p.map(x => x.id) });
  for (const c of S.filter(a => a.role === 'conclusion' && a.depend.length)) {
    const P = c.depend.map(i => par.get(i)), memes = P.filter(p => c.jugement && p.jugement === c.jugement), G = memes.length ? memes : [];
    if (c.jugement && !G.length && P.some(p => opposes(p.jugement, c.jugement)) && !P.some(p => p.jugement && !opposes(p.jugement, c.jugement))) dit(c, 'jugement renversé', P.filter(p => opposes(p.jugement, c.jugement)));
    if (G.length && !c.qui.length && !c.portee && G.every(p => p.qui.length)) dit(c, 'avis devenu règle', G);
    else if (G.length && c.qui.length && !G.some(p => c.qui.every(q => p.qui.includes(q)))) dit(c, 'avis donné à un autre', G);
    if (G.length && !c.conditions.length && !c.exceptions.length && G.every(p => p.conditions.length || p.exceptions.length)) dit(c, 'condition perdue', G);
    if (G.length && c.certitude === 'affirmée' && G.every(p => p.certitude === 'possible')) dit(c, 'doute effacé', G);
    if (c.portee && RANG[c.portee] > 1) { const B = (G.length ? G : P).filter(p => p.portee); if (B.length && B.every(p => RANG[p.portee] < RANG[c.portee])) dit(c, 'portée élargie', B); }
  }
  return r;
}
// Ce qu'une IA relirait, et seulement cela : la conclusion en doute avec ses appuis. Sans doute, aucun appel.
export function aRelire(S, defauts) { const par = new Map(S.map(a => [a.id, a])), M = new Map(); for (const d of defauts) { const x = M.get(d.id) || M.set(d.id, { conclusion: par.get(d.id), premisses: new Map(), doutes: [] }).get(d.id); x.doutes.push(d.regle); for (const i of d.appuis) x.premisses.set(i, par.get(i)); } return [...M.values()].map(x => ({ ...x, premisses: [...x.premisses.values()] })); }
