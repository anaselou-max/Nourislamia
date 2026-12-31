// Prépare ou met à jour l'index du sens : node outils/recherche/indexer-sens.mjs <livre,livre…>
// NOUR_SENS_DOSSIER : où ranger l'index, hors du dépôt. NOUR_SENS_ADRESSE : le service local (service-sens.py). Seuls les passages changés sont recalculés ; un livre sans droits est refusé.
import * as C from '../../api/_corpus.js'; import * as S from '../../api/_sens.js';
for (const id of (process.argv[2] || '').split(',').filter(Boolean)) { if (!await S.admis(id)) { console.log(id, ': droits non établis, passé'); continue; } const d = Date.now(), r = await S.indexer(id, (await C.livre(id)).U, { plonger: S.serviceLocal() }); console.log(JSON.stringify(r), Math.round((Date.now() - d) / 1000) + ' s'); }
