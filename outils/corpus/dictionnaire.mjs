// outils/corpus/dictionnaire.mjs — La fiche scientifique de chaque notion : assets/corpus/dictionnaire.json
//   node outils/corpus/concepts.mjs && node outils/corpus/dictionnaire.mjs
// Part de concepts.json. Les définitions, synonymes et divergences viennent des livres, par découpe exacte ; une donnée absente s'écrit « inconnu » ou reste vide.
// Ce fichier est une référence de travail pour le Conseil scientifique : le moteur de recherche ne l'ouvre pas.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const C = await import('../../api/_corpus.js'), A = await import('../../api/_arabe.js'), D = JSON.parse(readFileSync('assets/corpus/concepts.json'));
const lignes = f => readFileSync('outils/corpus/concepts/' + f, 'utf8').split('\n').filter(l => l.trim() && l[0] !== '#').map(l => l.split('|').map(x => x.trim()));
const passage = async k => { const [i, r] = k.split('/'), U = (await C.livre(i)).U.filter(u => u.ref === r); if (!U.length) throw new Error('passage inconnu : ' + k); return U; };
// Du premier au dernier mot, lettres comparées sans voyelles ; le texte rendu garde celles du livre
async function decouper(k, debut, fin) {
  for (const u of await passage(k)) { const { r, p } = A.situee(u.t), n = s => A.situee(s).r.trim(), a = r.indexOf(n(debut)); if (a < 0) continue; const b = r.indexOf(n(fin), a + (n(debut).includes(n(fin)) ? 0 : 1)); if (b < 0) continue; let z = p[b + n(fin).length - 1] + 1; while (/[\u064b-\u0652\u0670]/.test(u.t[z] || '')) z++; return u.t.slice(p[a], z); }
  throw new Error(`définition introuvable : ${k} « ${debut} … ${fin} »`);
}
const defs = new Map(), syn = new Map(); for (const [id, k, a, b, dit] of lignes('definitions.txt')) defs.set(id, { texte: await decouper(k, a, b), passage: k, dit });
for (const [id, mot, k, preuve] of lignes('synonymes-sources.txt')) syn.set(id, [...(syn.get(id) || []), { mot, passage: k, dit: await decouper(k, preuve.split(' ')[0], preuve.split(' ').slice(1).join(' ')) }]);
for (const id of [...defs.keys(), ...syn.keys()]) if (!D.concepts.some(c => c.id === id)) throw new Error('notion inconnue : ' + id);
const themesDe = id => D.themes.filter(t => t.chemins.flat(2).includes(id)), fiches = [], livres = ['malik', 'ibnsalah', 'nukhba', 'bidayamujtahid'];
for (const c of D.concepts) {
  const T = themesDe(c.id), propres = T.filter(t => t.chemins.some(p => p[0].includes(c.id))), pris = propres.length ? (await C.chercher(propres.slice(0, 3).flatMap(t => t.requetes), { livres, max: 6 })).pris : [], k = x => `${x.livre}/${x.u.ref}`, d = defs.get(c.id);
  const attestes = [...new Set(c.formes.flatMap(f => f.preuves))], refs = [...new Set([...(d ? [d.passage] : []), ...attestes, ...pris.map(k)])].slice(0, 8), marque = m => [...new Set(pris.filter(x => x.u.marques.includes(m)).map(k))].slice(0, 4), sur = pris[0]?.u.titre || (attestes[0] ? (await passage(attestes[0]))[0].titre : '');
  fiches.push({ id: c.id, terme: c.terme, variantes: c.formes.map(f => f.mot).filter(m => m !== c.terme), racine: c.racine || 'inconnu', formes: c.formes, translitterations: c.translitterations, discipline: c.discipline || 'inconnu', sous_discipline: sur || 'inconnu',
    definition: d ? { texte: d.texte, passage: d.passage } : 'inconnu', explication: d ? { texte: d.dit, note: 'écrite par IA, non relue' } : 'inconnu', synonymes: syn.get(c.id) || [], expressions: { fr: c.francais, en: c.anglais, darija: c.darija },
    associes: c.associes || [], opposes: [], distinguer: (c.distincts || []).map(x => (typeof x === 'string' ? { id: x } : { id: x.id || x.avec, ...(x.pourquoi && { pourquoi: x.pourquoi }) })), conditions: T.filter(t => t.chemins.some(p => p.length > 1)).map(t => t.id).slice(0, 6), exceptions: marque('exception'), references: refs, divergences: marque('divergence'),
    traductions: { fr: c.francais[0] || 'inconnu', en: c.anglais[0] || 'inconnu', ms_id: c.malais_indonesien[0] || 'inconnu', ur: c.ourdou[0] || 'inconnu' }, provenance: refs.length ? 'livres cités dans « references » ; mots des autres langues proposés par IA' : 'proposé par IA, non retrouvé dans les livres',
    niveau: { cree: true, documente: attestes.length > 0 || !!d, utilisable: propres.some(t => t.trouve > 0), defini: !!d, valide: false }, date: '2026-12-30', version: 1 });
}
const n = k => fiches.filter(c => c.niveau[k]).length, inventaire = { crees: fiches.length, documentes: n('documente'), utilisables: n('utilisable'), definis: n('defini'), valides: 0 };
writeFileSync('assets/corpus/dictionnaire.json', '{"note":' + JSON.stringify("« documentes » : le programme a retrouvé son terme arabe, à la lettre, dans un livre ; « utilisables » : elle mène à un passage dans la recherche ; « definis » : une phrase du livre la définit ; « valides » : relue par une personne qualifiée, aucune à ce jour. « sous_discipline » est le titre du chapitre trouvé. « conditions » : sujets où elle se combine avec une autre notion. « opposes » est vide : aucun opposé n'a été documenté.") + `,"version":${JSON.stringify(D.version)},"inventaire":${JSON.stringify(inventaire)},"concepts":[\n` + fiches.map(f => JSON.stringify(f)).join(',\n') + '\n]}\n');
console.log(inventaire, Object.fromEntries([...new Set(fiches.map(f => f.discipline))].map(d => [d, fiches.filter(f => f.discipline === d).length]))); for (const [i, d] of defs) console.log(i, d.passage, d.texte.replace(/[\u064b-\u0652]/g, '').slice(0, 130));
