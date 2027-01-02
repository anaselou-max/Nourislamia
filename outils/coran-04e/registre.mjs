// node outils/coran-04e/registre.mjs — recontrôle les 87 citations une par une dans les livres servis. Lit, compare, n'écrit et ne corrige rien ; aucun texte fautif n'est affiché.
// Chaque ligne de docs/science/coran-04e/registre-87.csv donne le livre, le fichier, le paragraphe, la place et l'empreinte des mots : un numéro de verset ne suffit jamais.
import { readFileSync, readdirSync } from 'node:fs'; import { gunzipSync } from 'node:zlib'; import { createHash } from 'node:crypto';
import { CITATIONS } from '../../coran-citations.js'; import { citationsFautives } from '../../coran-garde.js'; import { textesDe } from '../../livres-donnees.js';
const R = new URL('../../', import.meta.url), sha = t => createHash('sha256').update(t).digest('hex').slice(0, 16);
export const lireCsv = f => { const [h, ...L] = [...readFileSync(new URL(f, R), 'utf8').replace(/^\ufeff/, '').matchAll(/(?:"((?:[^"]|"")*)"|([^,\r\n]*))(,|\r?\n|$)/g)].reduce((a, m) => { if (!m[0]) return a; a.at(-1).push(m[1] !== undefined ? m[1].replace(/""/g, '"') : m[2]); if (m[3] !== ',') a.push([]); return a; }, [[]]).filter(x => x.length > 1); return L.map(l => Object.fromEntries(h.map((k, i) => [k, l[i]]))); };
/** Toutes les citations reconnues dans les livres en arabe ; livres : pour n'en relire que certains */
export function relever(livres = [...new Set(CITATIONS.map(c => c[1].split('/')[0]))]) {
  const r = []; let textes = 0;
  for (const l of livres) for (const f of readdirSync(new URL(`assets/livres/${l}/ar/`, R))) { const B = JSON.parse(gunzipSync(readFileSync(new URL(`assets/livres/${l}/ar/${f}`, R)))); for (const s of B) textesDe(s).forEach((t, k) => { textes++; for (const x of citationsFautives(t)) for (const id of x.ids) r.push({ id, lieu: `${l}/${s[0]}`, attendu: x.lieu, v: x.v, fichier: `${l}/ar/${f}`, paragraphe: k, place: x.a, longueur: x.b - x.a, empreinte: sha(t.slice(x.a, x.b)), t, a: x.a, b: x.b }); }); }
  return { r, textes };
}
export function ecarts({ r } = relever(), L = lireCsv('docs/science/coran-04e/registre-87.csv')) {
  const e = [], cle = x => [x.fichier, x.lieu, x.paragraphe, x.place, x.longueur, x.empreinte].join(' '); if (L.length !== 87 || new Set(L.map(x => x.identifiant)).size !== 87) e.push('registre : 87 lignes distinctes attendues');
  for (const x of L) { const ici = r.filter(y => y.id === x.identifiant); if (!ici.some(y => cle(y) === cle(x))) e.push(`${x.identifiant} ${x.lieu} : plus à sa place, ou mots changés`); const c = CITATIONS.find(c => c[0] === x.identifiant); if (!c || c[1] !== x.lieu || c[2] !== x.verset_officiel) e.push(`${x.identifiant} : livre, passage ou verset différent`); if (ici.length !== +x.occurrences) e.push(`${x.identifiant} : ${ici.length} occurrence(s) au lieu de ${x.occurrences}`); }
  for (const y of r) if (y.attendu !== y.lieu && !r.some(z => z.id === y.id && z.lieu === y.attendu)) e.push(`${y.id} vue dans ${y.lieu}`); return e;
}
if (import.meta.url === 'file://' + process.argv[1]) { const x = relever(), e = ecarts(x); console.log(`${new Set(x.r.map(y => y.id)).size} citations, ${x.r.length} occurrences, ${x.textes} paragraphes relus`); e.forEach(y => console.log('✗', y)); process.exit(e.length ? 1 : 0); }
