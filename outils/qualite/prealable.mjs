// outils/qualite/prealable.mjs — Contrôle gratuit à passer avant tout essai payant : node outils/qualite/prealable.mjs
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const { prealable } = await import('../../api/_prealable.js'), r = await prealable();
for (const c of r.composants) console.log(c.etat.padEnd(8), c.nom.padEnd(28), c.raison || c.douteux || `${c.controles} contrôle(s)`);
console.log(r.pret ? 'PRÊT' : 'NON PRÊT : aucun essai payant', JSON.stringify(r.lectures)); process.exitCode = r.pret ? 0 : 1;
