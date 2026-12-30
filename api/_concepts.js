// api/_concepts.js — Reconnaître de quoi parle une question, quels que soient ses mots : français, anglais, darija, malais, indonésien, ourdou, arabe ou translittération. Sans IA.
// Un concept reconnu ne prouve rien et n'est jamais affiché : il propose des recherches en arabe classique. Dictionnaire : assets/corpus/concepts.json (écrit par IA, à relire).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { plat } from './_lexique.js';

// Une seule écriture pour comparer : sans accent, sans voyelle arabe, lettres persanes et ourdoues ramenées aux lettres arabes, ponctuation remplacée par une espace
export const net = s => ' ' + plat(s).replace(/ة/g, 'ه').replace(/ے/g, 'ي').replace(/ں/g, 'ن').replace(/ٹ/g, 'ت').replace(/ڈ/g, 'د').replace(/ڑ/g, 'ر').replace(/گ/g, 'ك').replace(/چ/g, 'ج').replace(/پ/g, 'ب').replace(/[^\p{L}\p{N}]+/gu, ' ').trim() + ' ';
const ARABE = /[\u0600-\u06ff]/, sur = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Un mot arabe garde ses particules collées (و ب ل ف ك ال) ; un mot latin accepte le pluriel. Rien n'est deviné au-delà.
const motif = m => { const n = net(m).trim(); return ARABE.test(n) ? `(?:[وفبلك]{0,2}(?:ال)?|لل)${sur(n)}(?:ه|ها|هم|ي)?` : `${sur(n)}(?:s|e|es)?`; };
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
