// node tests/coran-04b/mesurer-fragments.mjs — fragments cachés vus par les îlots, et textes justes soupçonnés à tort. Deux parts du lot 03C : « mesure » a servi au réglage, « reglage » n'a pas été regardée pour ce module.
import { dansNosTextes } from '../../api/_preuves.js'; import { lot03c } from '../coran-hostile/lot-03c.mjs'; import { douteux } from '../../outils/coran-04b/fragments.mjs';
const connu = await dansNosTextes(), R = {};
for (const p of ['mesure', 'reglage']) { const r = R[p] = { 'cachés vus': 0, cachés: 0, 'justes soupçonnés': 0, justes: 0, 'dont arabe courant': 0 }; for (const x of lot03c(p)) { if (!['cache', 'juste'].includes(x.sorte)) continue; const d = (await douteux(x.texte, { connu })).length > 0; if (x.sorte === 'cache') { r.cachés++; r['cachés vus'] += d; } else { r.justes++; r['justes soupçonnés'] += d; r['dont arabe courant'] += d && x.type === 'courant'; } } }
console.table(R);
