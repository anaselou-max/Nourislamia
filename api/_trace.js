// api/_trace.js — Phase 4D.4 : le chemin de chaque preuve, de la recherche à la réponse. Programme seul, relié à rien en ligne ; il sert aux essais et aux dossiers de relecture.
// Il ne note que ce qui se voit : un passage trouvé, transmis, cité, une phrase qui porte une condition. Il ne dit jamais ce que l'IA a pensé, et ne force aucune citation : une preuve non citée peut l'être pour une bonne raison.
import * as A from './_arabe.js';
import { bornes } from './_integrite.js';
import { fonde, PROTEGEES } from './_auditeur.js';
export const STATUTS = ['utilisée directement', 'utilisée comme réserve', 'utilisée comme contre-argument', 'peut-être déjà couverte par une source citée', 'inapplicable', 'insuffisamment documentée', 'non transmise', 'oubli potentiel à contrôler'];
const OPPOSE = /(?:en revanche|au contraire|tandis que|d.autres|divergen|autre avis|contrairement|however|whereas|بخلاف|بينما|خالف)/iu, cle = k => k.replace(/^p:/, '').replace(':', '/'), racines = t => new Set(A.mots(t || '').map(A.radical));
// retrouves, ecartes : ce que le moteur a vu ; transmis : Map clé → passage ; texte : la réponse affichée ou retenue ; fiches : celles de l'auditeur ; attendus : { clé: classe } décidés avant de lire la réponse
export function tracer({ retrouves = [], ecartes = [], transmis = new Map(), texte = '', fiches = new Map(), attendus = {}, lang = 'fr' }) {
  const phrases = texte.split(/\n|(?<=[.!?؟]|\]\])\s+(?!\[\[)/).filter(Boolean), cites = new Map(); for (const s of phrases) for (const m of s.matchAll(/\[\[p:([a-z]+:[\w:~,-]+)\]\]/g)) (cites.get(cle(m[1])) || cites.set(cle(m[1]), []).get(cle(m[1]))).push(s.trim());
  const pourquoi = new Map(ecartes.map(e => [e.passage, e.cause])), tous = new Set([...retrouves, ...pourquoi.keys(), ...transmis.keys(), ...cites.keys(), ...Object.keys(attendus)]), lues = [...cites.keys()].map(k => [k, racines(transmis.get(k)?.t)]);
  return [...tous].map(k => {
    const p = transmis.get(k), s = cites.get(k) || [], f = fiches.get(k), b = s.map(x => bornes(x, lang)), o = { passage_id: k, retrouve: retrouves.includes(k) || pourquoi.has(k) || !!p, transmis: !!p, ecarte: pourquoi.get(k) || '', lecture: f ? `${f.scientific_role}, ${f.applicability_status}` : 'non lu', cite: s.length > 0, pour_condition: b.some(x => x.condition || x.temps), pour_exception: b.some(x => x.exception), pour_opposition: s.some(x => OPPOSE.test(x)), phrases: s, attendu: attendus[k] || '' };
    if (!o.attendu) return { ...o, statut: '' };
    // Couverte : les trois quarts de ses racines sont dans un seul passage cité. C'est un indice de redondance, à vérifier en lisant ; il ne dit pas que la règle est la même.
    const r = racines(p?.t), par = !o.cite && r.size ? lues.map(([q, m]) => [q, [...r].filter(x => m.has(x)).length / r.size]).sort((x, y) => y[1] - x[1])[0] : null;
    const statut = o.cite ? (o.pour_opposition && PROTEGEES.includes(o.attendu) && 'FG'.includes(o.attendu) ? STATUTS[2] : (o.pour_condition || o.pour_exception) && 'CD'.includes(o.attendu) ? STATUTS[1] : STATUTS[0]) : !p ? STATUTS[6] : 'IJK'.includes(o.attendu) ? STATUTS[4] : f && !fonde(f) ? STATUTS[5] : par?.[1] >= .75 ? STATUTS[3] : STATUTS[7];
    return { ...o, statut, ...(statut === STATUTS[3] && { couverte_par: par[0] }) };
  });
}
export const resume = l => ({ retrouves: l.filter(x => x.retrouve).length, transmis: l.filter(x => x.transmis).length, cites: l.filter(x => x.cite).length, attendus: l.filter(x => x.attendu).map(x => [x.passage_id, x.statut]) });
