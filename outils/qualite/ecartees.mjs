// outils/qualite/ecartees.mjs — Les pages attendues que le seuil écarte, une par une, avec ce qui a manqué. Gratuit : aucune IA. Rien n'est modifié.
// node outils/qualite/ecartees.mjs [--ecrire <fichier>]
import { readFileSync, writeFileSync } from 'node:fs';
import * as C from '../../api/_corpus.js';
import * as A from '../../api/_arabe.js';
const { demandes } = JSON.parse(readFileSync('docs/qualite/v3/recherches.json')), IDS = ['nukhba', 'ibnsalah', 'malik', 'bidayamujtahid'], Ls = await Promise.all(IDS.map(C.livre)), s = C.REGLAGES.seuil, l = []; let vues = 0, horsListe = 0;
for (const d of demandes.filter(d => d.jeu === 'controle' && Object.keys(d.attendus).length)) {
  const M = new Map(), G = await C.preparer(d.q); for (const L of Ls) for (const x of await C.noter(L, d.q)) { const k = `${L.id}/${x.u.ref}`, n = C.classement(x); if (!M.has(k) || M.get(k).n < n) M.set(k, { ...x, n }); }
  const rangs = [...M].sort((a, b) => b[1].n - a[1].n).map(x => x[0]), forts = Object.keys(d.attendus).filter(k => d.attendus[k] === 2), gardees = forts.filter(k => M.get(k)?.pertinence >= s);
  for (const k of forts) {
    const x = M.get(k); if (!x) { horsListe++; continue; } vues++; if (x.pertinence >= s) continue;
    const m = A.mots(x.u.titre + ' ' + x.u.t), F = new Set([...m, ...m.map(y => '~' + A.radical(y))]), touche = g => g.a.some(([c]) => F.has(c));
    l.push({ demande: d.id, question: d.q, page: k, rang: rangs.indexOf(k) + 1, pertinence: +x.pertinence.toFixed(2), mots_absents: G.filter(g => !touche(g)).map(g => g.mot), mots_presents: G.filter(touche).map(g => g.mot), marques: x.u.marques, imams: x.u.imams, nature: x.u.nature, longueur: x.u.t.length, autres_pages_gardees: gardees });
  }
}
console.log(JSON.stringify({ seuil: s, attendues: vues, ecartees: l.length, hors_liste: horsListe })); for (const e of l) console.log(e.demande, e.page, e.pertinence, '#' + e.rang, '| absents :', e.mots_absents.join(' '), '| présents :', e.mots_presents.join(' '), '|', e.marques.join(','), '| gardées :', e.autres_pages_gardees.length);
const i = process.argv.indexOf('--ecrire'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify({ seuil: s, attendues: vues, ecartees: l }, null, 1) + '\n');
