// Fait passer le banc des contresens dans un vérificateur, sans IA : node outils/qualite/contresens/banc.mjs [--detail] [--ecrire <fichier>]
// VERIFICATEUR=<chemin> : un autre vérificateur, pour comparer deux versions. Une version sans contrôle final ni comparaison échoue à ces cas, et c'est la mesure honnête de ce qu'elle ne faisait pas.
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { CATEGORIES } from './cas.mjs';
// --lot 2 : le second lot, écrit après le programme
const lot = process.argv.includes('--lot') ? process.argv[process.argv.indexOf('--lot') + 1] : '', { CAS } = await import(lot ? `./cas-${lot}.mjs` : './cas.mjs');
const V = await import(process.env.VERIFICATEUR ? pathToFileURL(process.env.VERIFICATEUR).href : '../../../api/_verifier.js'), racine = process.env.VERIFICATEUR ? pathToFileURL(process.env.VERIFICATEUR).href : new URL('../../../api/_verifier.js', import.meta.url).href;
const I = await import(new URL('./_integrite.js', racine).href).catch(() => null), C = await import('../../../api/_corpus.js'), { recueil } = await import('../../../api/_imam.js'), { textes } = await import('../../../api/_langues.js');
const { par } = await recueil(), nom = { malik: "Muwatta'", bidayamujtahid: 'Bidayat al-Mujtahid', ibnsalah: 'Ibn as-Salah', nukhba: 'Nukhba' };
export async function contexteDe(t, lang) {
  const passages = new Map(), hadiths = new Map(); for (const [, b, r] of t.matchAll(/\[\[p:([a-z]+):([\d:]+)\]\]/g)) { const U = (await C.livre(b)).U.filter(u => u.ref === r); passages.set(`${b}/${r}`, { nom: nom[b], t: U.map(u => u.t).join('\n'), ouvrage: true, ecoles: [...new Set(U.flatMap(u => u.imams))], natures: [...new Set(U.map(u => u.nature))] }); }
  for (const [, r] of t.matchAll(/\[\[h:([a-z]+:\w+)\]\]/g)) hadiths.set(r, par.get(r)); return { lang, question: '', passages, hadiths };
}
const contient = (t, x) => t.replace(/\*\*/g, '').includes(x.replace(/\*\*/g, '').replace(/[.。।۔]$/, ''));
export async function essayer(x) {
  if (x.avant) { const e = I?.ecarts ? I.ecarts(x.avant, x.apres, x.lang) : []; return x.genre === 'faute' ? (e.length ? '' : 'changement de sens non vu') : e.length ? 'fausse alerte : ' + e.map(y => y.code) : ''; }
  if (x.source) { const e = I?.controleTraduction ? I.controleTraduction(x.source, x.trad, 'fr', x.lang) : []; return x.genre === 'faute' ? (e.length ? '' : 'traduction fausse non vue') : e.length ? 'fausse alerte : ' + e.map(y => y.code) : ''; }
  const K = await contexteDe(x.t, x.lang), A = await V.analyser(x.t, K); if (!x.programme) for (const u of A.U) u.fautes = [];      // hors attribution, seuls comptent les refus simulés
  const cherche = r => A.U.filter(u => contient(u.t, r)).map(u => u.id), ids = x.refus.flatMap(cherche); if (x.refus.some(r => !cherche(r).length)) return 'cas mal écrit : refus introuvable'; for (const u of A.U) { if (ids.includes(u.id)) u.statut = 'insuffisant'; else if (!u.seul && u.portee.length) { u.statut = 'direct'; const k = u.reperes[0]; if (k) u.source = u.portee[0]; } } if (x.programme) ids.push(...A.U.filter(u => u.fautes.length).map(u => u.id));
  let t; if (V.publier) t = (await V.publier(A, ids, K, { programme: !!x.programme })).texte; else { const r = ids.length ? V.retirer(A, ids) : { texte: x.t }; t = r.texte; }
  const note = (await textes(x.lang)).livre.incomplet, restes = x.sans.filter(s => contient(t, s)); if (restes.length) return 'reste : ' + restes.join(' / '); const perdus = x.doit.filter(s => !contient(t, s)); if (perdus.length) return 'perdu : ' + perdus.join(' / ');
  if (x.hadithAvant) { const [p, h] = x.hadithAvant; if (contient(t, p) && !t.includes(h)) return 'jugement sans son hadith'; } if (x.entier && t !== x.t) return 'texte juste modifié : ' + t.slice(0, 160); if (x.note === true && !(note && t.includes(note))) return 'précision perdue sans le dire'; if (x.note === false && note && t.includes(note)) return 'avertissement inutile'; return '';
}
export async function banc(cas = CAS) { const r = []; for (const x of cas) { let e; try { e = await essayer(x); } catch (z) { e = 'panne : ' + z.message; } r.push({ ...x, echec: e }); } return r; }
if (process.argv[1]?.endsWith('banc.mjs')) {
  const r = await banc(), T = {}; for (const x of r) { const t = T[`${String(x.cat).padStart(2, '0')} ${CATEGORIES[x.cat - 1]}`] ||= { fautes: 0, 'arrêtées': 0, justes: 0, 'gardés': 0 }; if (x.genre === 'faute') { t.fautes++; if (!x.echec) t['arrêtées']++; } else { t.justes++; if (!x.echec) t['gardés']++; } }
  const s = k => Object.values(T).reduce((a, t) => a + t[k], 0), total = { fautes: s('fautes'), 'arrêtées': s('arrêtées'), justes: s('justes'), 'gardés': s('gardés') }; console.table(Object.fromEntries(Object.entries(T).sort())); console.log(total);
  if (process.argv.includes('--detail')) for (const x of r.filter(x => x.echec)) console.log(x.id, x.cat, x.lang, x.genre, '|', x.echec, '|', (x.t || x.avant || x.source).replace(/\n/g, '⏎').slice(0, 200), x.refus?.join(' + ') || x.apres || x.trad);
  const i = process.argv.indexOf('--ecrire'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify({ note: 'Sans IA : les refus de la seconde lecture sont simulés. Phrases écrites par IA, sans relecture humaine.', total, categories: T, echecs: r.filter(x => x.echec).map(({ id, cat, lang, genre, echec }) => ({ id, cat, lang, genre, echec })) }, null, 1) + '\n');
}
