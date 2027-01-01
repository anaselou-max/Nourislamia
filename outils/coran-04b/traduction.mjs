// traduction.mjs — CORAN 04B, PROTOTYPE, branché à rien. Un paragraphe traduit est bloqué en entier pour une seule phrase : garder les autres, sans baisser la protection.
// L'arabe de l'ouvrage et la traduction enregistrée ne changent pas. Seul l'affichage : la phrase bloquée devient un renvoi vers l'arabe, affiché au-dessus. Le paragraphe entier repasse ensuite par la protection publiée.
import { graphe, propager } from './strategies.mjs';
export const RENVOI = { fr: '[phrase à lire dans l’arabe ci-dessus]', en: '[read this sentence in the Arabic above]', ar: '[تُقرأ هذه الجملة في الأصل أعلاه]' };
const phrases = t => t.split(/(?<=[.;?!؟؛]\s?»?)\s+(?=\S)/u), ARABE = /[\u0621-\u064a][\u0600-\u06ff\s,،.]*[\u0621-\u064a][\u064b-\u065f]*/gu;
export function presenter(t, G, lang = 'fr') {
  const ok = x => !G.proteger(x).retires, dire = RENVOI[lang] || RENVOI.en; if (ok(t)) return { texte: t, statut: 'inchangé', renvois: 0 };
  // 1. Seul l'arabe recopié par la traduction gêne : il est remplacé, la phrase française reste
  const sans = t.replace(ARABE, '[en arabe ci-dessus]'); for (const m of ['[en arabe ci-dessus]', '[arabe]', '—']) { const s = t.replace(ARABE, m); if (s !== t && ok(s)) return { texte: s, statut: 'arabe renvoyé à l’original', renvois: (t.match(ARABE) || []).length }; }
  // 2. Sinon, les phrases bloquées partent ; celles qui en dépendent partent aussi
  const P = phrases(sans), hors = new Set(P.flatMap((p, i) => (ok(p) ? [] : [i]))); const rendre = () => { const E = propager(P, hors, lang); let r = '', k = 0; P.forEach((p, i) => { const x = ['retiree', 'suspendre'].includes(E[i].etat); if (x) { if (!r.endsWith(dire)) r += (r && ' ') + dire; k++; } else r += (r && ' ') + p; }); return [r, k]; };
  for (let tour = 0; tour <= P.length; tour++) { const [r, k] = rendre(); if (k < P.length && ok(r)) return { texte: r, statut: 'phrase renvoyée à l’original', renvois: k, sur: P.length }; if (k >= P.length) break; const i = P.findIndex((p, j) => !hors.has(j) && !ok([...P.keys()].filter(q => !hors.has(q) && Math.abs(q - j) < 2).map(q => P[q]).join(' '))); if (i < 0) break; hors.add(i); }
  return { texte: null, statut: 'reste bloqué', renvois: P.length, sur: P.length };
}
