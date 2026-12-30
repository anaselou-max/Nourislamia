// api/_concepts.js — Reconnaître de quoi parle une question, quels que soient ses mots : français, anglais, darija, malais, indonésien, ourdou, arabe ou translittération. Sans IA.
// Un concept reconnu ne prouve rien et n'est jamais affiché : il propose des recherches en arabe classique. Dictionnaire : assets/corpus/concepts.json (écrit par IA, à relire).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { plat } from './_lexique.js';

// Une seule écriture pour comparer : sans accent, sans voyelle arabe, lettres persanes et ourdoues ramenées aux lettres arabes, ponctuation remplacée par une espace
export const net = s => ' ' + plat(s.replace(/['’ʼ`´-]/g, ' ')).replace(/ة/g, 'ه').replace(/ے/g, 'ي').replace(/ں/g, 'ن').replace(/ٹ/g, 'ت').replace(/ڈ/g, 'د').replace(/ڑ/g, 'ر').replace(/گ/g, 'ك').replace(/چ/g, 'ج').replace(/پ/g, 'ب').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
const ARABE = /[\u0600-\u06ff]/, sur = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Un mot arabe garde ses particules collées (و ب ل ف ك ال) ; un mot latin de plus de trois lettres accepte le pluriel (« sai » n'est pas « sais »). Rien n'est deviné au-delà.
const motif = m => { const n = net(m).trim(); return ARABE.test(n) ? `(?:[وفبلك]{0,2}(?:ال)?|لل)${sur(n)}(?:ه|ها|هم|ي|ك|ا)?` : sur(n) + (n.length > 3 ? '(?:s|e|es)?' : ''); };
let D = null;
export function dictionnaire() {
  if (D) return D; const j = JSON.parse(readFileSync(join(process.cwd(), 'assets/corpus/concepts.json'), 'utf8')), C = j.concepts.map(c => { const mots = [...c.formes.map(f => f.mot), ...c.francais, ...c.anglais, ...c.darija, ...c.malais_indonesien, ...c.ourdou, ...c.translitterations]; return { ...c, r: new RegExp(` (?:${[...new Set(mots.map(motif))].sort((a, b) => b.length - a.length).join('|')})(?= )`, 'u') }; });
  return (D = { version: j.version, concepts: C, themes: j.themes });
}
// Les concepts d'une question, puis les sujets précis qu'ils forment ensemble. Un sujet demande tous les concepts d'un de ses chemins ; le plus précis passe d'abord.
export function reconnaitre(question) {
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
