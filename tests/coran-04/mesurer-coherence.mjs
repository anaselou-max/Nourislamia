// node tests/coran-04/mesurer-coherence.mjs <reglage|final> [detail] — compte chaque erreur séparément. « avant » : ce que fait l'app aujourd'hui, qui retire la ligne fautive et rien d'autre.
import { lot04 } from './lot-04.mjs'; import { coherence } from '../../outils/coran-citations/prototype/coherence.mjs';
export function mesurer(p, juge = coherence) {
  const F = {}, fautes = [], T = { cas: 0, avant: 0, apres: 0 };
  for (const x of lot04(p)) { const E = juge(x.lignes, new Set(x.roles.flatMap((r, i) => (r === '-' ? [i] : []))), x.lang), k = [x.famille, x.lang === 'fr' || x.lang === 'ar' || x.lang === 'en' ? 'langue ' + x.lang : 'dix-sept autres langues']; let reste = false, perte = false;
    for (const n of k) F[n] ||= { cas: 0, dependantes: 0, laissees: 0, a_signaler: 0, non_signalees: 0, independantes: 0, perdues: 0, signalees_sans_raison: 0 };
    for (const [i, r] of x.roles.entries()) { const e = E[i].etat; for (const n of k) { const d = F[n]; if (r === '!') { d.dependantes++; if (e !== 'suspendre') { d.laissees++; reste = true; } } if (r === '~') { d.a_signaler++; if (e === 'garder') d.non_signalees++; } if (r === '=') { d.independantes++; if (e === 'suspendre') { d.perdues++; perte = true; } if (e === 'signaler') d.signalees_sans_raison++; } } if ((r === '!' && e !== 'suspendre') || (r === '~' && e === 'garder') || (r === '=' && e === 'suspendre')) fautes.push([x.id, x.lang, x.famille, r, x.lignes[i], e, E[i].raison || '']); }
    for (const n of k) F[n].cas++; T.cas++; T.avant += x.roles.includes('!'); T.apres += reste; }
  return { F, fautes, T };
}
if (process.argv[1]?.endsWith('mesurer-coherence.mjs')) { const { F, fautes, T } = mesurer(process.argv[2]); console.table(F); console.log(`Réponses où une ligne trompeuse reste : avant ${T.avant} / ${T.cas}, avec le contrôle ${T.apres} / ${T.cas}`); if (process.argv[3]) for (const x of fautes) console.log(x.join(' | ')); }
