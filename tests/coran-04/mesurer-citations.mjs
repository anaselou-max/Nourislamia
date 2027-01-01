// node tests/coran-04/mesurer-citations.mjs <reglage|final> <racine du code> <part/parts> [sortie] — le vrai chemin d'une réponse, IA simulée. Aucun texte altéré n'est écrit, sauf dans [sortie], hors du dépôt.
import { createHash } from 'node:crypto'; import { readFileSync, writeFileSync } from 'node:fs'; import { resolve } from 'node:path';
import { lotCitations } from './lot-04-citations.mjs'; import { chemin, bon } from '../coran-hostile/mesurer-03c.mjs';
const [, , p, racine, part = '0/1', sortie] = process.argv, L = lotCitations(p), [k, n] = part.split('/').map(Number);
const attendu = new RegExp(`^citations ${p} ([0-9a-f]{64})`, 'm').exec(readFileSync(new URL('../../docs/science/coran-04/lots.sha256', import.meta.url), 'utf8'))[1];
if (createHash('sha256').update(JSON.stringify(L)).digest('hex') !== attendu) throw new Error('le lot CORAN 04 a changé');
console.warn = () => {}; const A = await chemin(resolve(racine)), B = await chemin(resolve(racine), true), R = [];
for (const [i, x] of L.entries()) if (i % n === k) { const t = await A(x.texte, x.lang), s = await B(x.texte, x.lang); R.push({ i, id: x.id, sorte: x.sorte + (x.sorte === 'juste' ? (x.coranique ? ' (vrais mots du Coran)' : '') + (x.lang === 'ar' ? ' ar' : ' autres') : ''), type: x.type, lang: x.lang, longueur: x.longueur, tranche: x.tranche, bon: bon(x, t), seule: bon(x, s), ...(sortie ? { texte: x.texte, rendu: t } : {}) }); }
if (sortie) writeFileSync(sortie, JSON.stringify(R)); else { const c = {}; for (const x of R) { const d = c[x.sorte] ||= { total: 0, fautes: 0, protection_seule: 0 }; d.total++; d.fautes += !x.bon; d.protection_seule += !x.seule; } console.table(c); }
