// api/_concepts.js — Reconnaître de quoi parle une question, quels que soient ses mots : français, anglais, darija, malais, indonésien, ourdou, arabe ou translittération. Sans IA.
// Un concept reconnu ne prouve rien et n'est jamais affiché : il propose des recherches en arabe classique. Dictionnaire : assets/corpus/concepts.json (écrit par IA, à relire).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { plat } from './_lexique.js';

// Une seule écriture pour comparer : sans accent, sans voyelle arabe, lettres persanes et ourdoues ramenées aux lettres arabes, ponctuation remplacée par une espace
export const net = s => ' ' + plat(s.replace(/['’ʼ`´-]/g, ' ')).replace(/ة/g, 'ه').replace(/ے/g, 'ي').replace(/ں/g, 'ن').replace(/ٹ/g, 'ت').replace(/ڈ/g, 'د').replace(/ڑ/g, 'ر').replace(/گ/g, 'ك').replace(/چ/g, 'ج').replace(/پ/g, 'ب').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
const ARABE = /[\u0600-\u06ff]/, sur = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Un mot arabe garde ses particules collées (و ب ل ف ك ال) ; un mot latin de plus de trois lettres accepte le pluriel (« sai » n'est pas « sais »). Rien n'est deviné au-delà.
const motif = m => { const n = net(m).trim(); return ARABE.test(n) ? `(?:[وفبلك]{0,2}(?:ال)?|لل)${n.length > 3 && n[0] === 'ي' ? '[اينت]' + sur(n.slice(1)) : sur(n)}(?:ه|ها|هم|ي|ك|ا)?` : sur(n) + (n.length > 3 ? '(?:s|e|es)?' : ''); };
// Malais et indonésien : préfixes et suffixes réguliers. Darija en lettres arabes : « نصلي », « كنصلي », « غيصلي » sont le même verbe. Réservé aux mots de ces listes.
const MALAIS = m => { const n = net(m).trim(); return n.includes(' ') || n.length < 4 ? motif(m) : `(?:di|ber|ter|me|mem|men|meng|ke|pe|pen)?${sur(n)}(?:nya|kan|lah|kah|an|i)?`; };
const DARIJA = m => { const n = net(m).trim(); if (!ARABE.test(n) || n.includes(' ') || n.length < 3) return motif(m); return n.length > 3 && /^[نيت]/.test(n) ? `(?:ك|غ)?[نيت]${sur(n.slice(1))}(?:و|ها|ه|هم)?` : `${motif(m)}(?:ت|و|نا)?(?:لي|ليا|ليه|ليها|لينا)?`; };
let D = null;
export function dictionnaire() {
  if (D) return D; const j = JSON.parse(readFileSync(join(process.cwd(), 'assets/corpus/concepts.json'), 'utf8')), C = j.concepts.map(c => { const mots = [...c.formes.map(f => f.mot), ...c.francais, ...c.anglais, ...c.ourdou, ...c.translitterations].map(motif).concat(c.darija.map(DARIJA), c.malais_indonesien.map(MALAIS)); return { ...c, r: new RegExp(` (?:${[...new Set(mots)].sort((a, b) => b.length - a.length).join('|')})(?= )`, 'u') }; });
  const longs = [...new Set(j.concepts.flatMap(c => [...c.francais, ...c.anglais, ...c.malais_indonesien, ...c.translitterations]).map(m => net(m).trim()).filter(m => m.length >= 8 && !m.includes(' ') && !ARABE.test(m)))];
  return (D = { version: j.version, concepts: C, themes: j.themes, longs });
}
// Les concepts d'une question, puis les sujets précis qu'ils forment ensemble. Un sujet demande tous les concepts d'un de ses chemins ; le plus précis passe d'abord.
// Une lettre de trop, de moins ou changée, dans un mot long : corrigée seulement si un seul mot du dictionnaire convient et si la question n'a rien donné sans cela
const proche = (a, b) => { if (Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false; let i = 0; while (a[i] === b[i] && i < a.length) i++; let x = a.length - 1, y = b.length - 1; while (x >= i && y >= i && a[x] === b[y]) x--, y--; return x - i < 1 && y - i < 1 || (x - i === 1 && y - i === 1 && a[i] === b[x] && a[x] === b[i]); };
const corriger = q => net(q).trim().split(' ').map(m => { if (m.length < 7 || ARABE.test(m)) return m; const { longs, concepts } = dictionnaire(); if (concepts.some(c => c.r.test(` ${m} `))) return m; const l = longs.filter(x => proche(m, x)); return l.length === 1 ? l[0] : m; }).join(' ');
export function reconnaitre(question) { const r = lire(question); if (r.themes.length) return r; const c = corriger(question); return c === net(question).trim() ? r : { ...lire(c), corrige: true }; }
function lire(question) {
  const { concepts, themes, version } = dictionnaire(), q = net(question), ids = new Set(concepts.filter(c => c.r.test(q)).map(c => c.id)), l = [];
  for (const t of themes) { const poids = Math.max(0, ...t.chemins.map(c => (c.every(g => g.some(x => ids.has(x))) ? c.length : 0))); if (poids) l.push({ ...t, poids, par: new Set(t.chemins.filter(c => c.every(g => g.some(x => ids.has(x)))).flat(2).filter(x => ids.has(x))) }); }
  // Un sujet général s'efface devant un sujet plus précis qui contient tous ses concepts
  const gardes = l.filter(t => !l.some(x => x !== t && x.poids > t.poids && [...t.par].every(i => x.par.has(i)))).sort((a, b) => b.poids - a.poids);
  return { version, concepts: [...ids], themes: gardes.map(({ id, d, requetes, poids, par }) => ({ id, d, requetes, poids, par: [...par] })) };
}

// Les sous-questions d'une question, complétées par les concepts. Un sujet lexical trop général est laissé quand un sujet plus précis le contient déjà ; rien d'autre n'est retiré.
const CONCEPT_DE = { ablutions: 'ablution', toucher: 'contact', jeune: 'jeune', voyageur: 'voyage', chaussons: 'chaussettes', vendredi: 'vendredi', zakat: 'zakat', bijoux: 'bijoux', divorce: 'divorce', oubli: 'oubli', manger: 'manger', rattraper: 'rattraper', sejour: 'sejour', regles: 'regles', sacrifice: 'sacrifice', egorger: 'abattre', isnad: 'chaine', jarh: 'fiable', shadh: 'shadh', gusl: 'gusl' };
const PARTIES = /[?？؟]+|(?:,|;|\bet\b|\band\b|\bdan\b)\s+(?=(?:que|qu'|est-ce|suis-je|dois|doit|peut|puis|faut|comment|quand|combien|quel|what|when|how|can|must|do i|should|apakah|bolehkah|berapa)(?![\p{L}]))/iu;
export function enrichir(compris, question, { max = 6 } = {}) {
  const { themes: tous, version } = reconnaitre(question), parts = question.split(PARTIES).filter(x => x && x.trim().length > 6), themes = [...tous];
  // Deux questions en une : chaque morceau garde son sujet, même si l'autre est plus précis
  if (parts.length > 1) for (const p of parts) for (const t of reconnaitre(p).themes.slice(0, 1)) if (!themes.some(x => x.id === t.id)) themes.push(t);
  if (!themes.length) return { ...compris, concepts: { version, themes: [] } };
  const pris = themes.slice(0, max - 1), vus = new Set(pris.flatMap(t => t.par)), precis = pris.some(t => t.poids > 1), noms = new Set(pris.map(t => t.id));
  const garde = compris.sous.filter(s => s.requetes.length && !(precis && s.sujets.every(i => noms.has(i) || vus.has(CONCEPT_DE[i])))), l = [];
  for (const t of pris) { const m = garde.findIndex(s => s.sujets[0] === t.id); if (m >= 0) { const [s] = garde.splice(m, 1); l.push({ ...s, requetes: [...new Set([...t.requetes, ...s.requetes])] }); } else l.push({ texte: question.trim().slice(0, 220), sujets: [t.id], requetes: t.requetes, d: t.d }); }
  const sous = [...l, ...garde].slice(0, max); return { ...compris, sous, disciplines: [...new Set([...compris.disciplines, ...pris.map(t => t.d)])], intention: compris.intention === 'comprendre' ? (sous.length > 1 ? 'plusieurs questions' : 'connaître une règle') : compris.intention, vague: false, concepts: { version, themes: pris.map(t => t.id) } };
}
