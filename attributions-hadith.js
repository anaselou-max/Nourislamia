// attributions-hadith.js — À qui revient un degré ? Le même contrôle sert au lecteur, au serveur et à l'IA.
// La base importée (quranlab, copie de hadith-api) met sous le nom de l'éditeur d'un livre des jugements d'al-Albani que Shamela a ajoutés à son édition,
// et sous le nom de Bashar Awad Maarouf la phrase d'at-Tirmidhi lui-même. Preuves : docs/science/biblio-01b1/README.md.
// Rien n'est effacé des données : ce qui n'est pas démontré n'est pas affiché. Un nom absent de cette table n'attribue jamais rien.
import { CONTRAIRES, ABSENTS, RESERVES, PROBABLES } from './attributions-donnees.js';
// A documentée · B probable · C non démontrée · D contradictoire · E démontrée incorrecte
const SOURCES = new Map(Object.entries({
  abudawud: { 'Al-Albani': 'A', 'Shuaib Al Arnaut': 'A', 'Zubair Ali Zai': 'C', 'Muhammad Muhyi Al-Din Abdul Hamid': 'E' },
  tirmidhi: { 'Al-Albani': 'A', 'Zubair Ali Zai': 'B', 'Ahmad Muhammad Shakir': 'E', 'Bashar Awad Maarouf': 'E' },
  nasai: { 'Al-Albani': 'A', 'Zubair Ali Zai': 'B', 'Abu Ghuddah': 'E' },
  ibnmajah: { 'Al-Albani': 'A', 'Shuaib Al Arnaut': 'A', 'Zubair Ali Zai': 'B', 'Muhammad Fouad Abd al-Baqi': 'E' }
}).map(([b, o]) => [b, new Map(Object.entries(o))]));
const ranger = s => new Set(String(s || '').split(' ').filter(Boolean)), prets = new Map();
const liste = (T, b, nom) => { const k = `${T === CONTRAIRES ? 'c' : T === ABSENTS ? 'a' : T === PROBABLES ? 'p' : 'r'}/${b}/${nom || ''}`; if (!prets.has(k)) prets.set(k, ranger(nom ? T[b]?.[nom] : T[b])); return prets.get(k); };
const lire = ref => { const m = /^([a-z]+):(\d+)/.exec(typeof ref === 'string' ? ref : ''); return m && SOURCES.has(m[1]) ? m.slice(1) : null; };
export function statut(ref, nom) {
  const r = lire(ref); if (!r) return 'C'; const [b, n] = r, s = SOURCES.get(b).get(nom) || 'C'; if (s !== 'A' && s !== 'B') return s;
  return liste(CONTRAIRES, b, nom).has(n) ? 'D' : liste(ABSENTS, b, nom).has(n) ? 'C' : liste(PROBABLES, b, nom).has(n) ? 'B' : s;
}
// Le verdict imprimé d'al-Albani ne vaut pas pour tout le texte, et la base a perdu cette précision
export const reserve = ref => { const r = lire(ref); return !!r && liste(RESERVES, r[0]).has(r[1]); };
export const famille = d => (/da.?if|weak|munkar|mawdu|maudu|shadh|batil|maalul/i.test(d) ? 'faible' : /sahih|hasan/i.test(d) ? 'accepte' : '');
// degres : [[nom, degré], …] tels que la base les donne. « consensus » reste vide : plusieurs avis ne font jamais un accord général.
export function jugements(ref, degres) {
  const l = (Array.isArray(degres) ? degres : []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && x[0] && typeof x[1] === 'string' && /[a-z]/i.test(x[1])), avis = [], vus = new Set(), doutes = [];
  for (const [nom, degre] of l) { const s = statut(ref, nom); if (s === 'C' || s === 'D') doutes.push(famille(degre)); if ((s !== 'A' && s !== 'B') || vus.has(nom)) continue; vus.add(nom); avis.push({ nom, degre, probable: s === 'B', reserve: nom === 'Al-Albani' && reserve(ref) }); }
  const montres = new Set(avis.map(x => famille(x.degre)).filter(Boolean));      // un avis caché qui allait dans l'autre sens est signalé : son absence ne doit pas ressembler à un accord
  return { avis, contraire: doutes.some(f => f && montres.size && !montres.has(f)), ecartes: new Set(l.map(x => x[0])).size - avis.length, temoins: avis.length, divergence: new Set(avis.map(x => famille(x.degre)).filter(Boolean)).size > 1, reserve: avis.some(x => x.reserve), consensus: null };
}
