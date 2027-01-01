// CORAN 04 — étape 4 : ce que l'IA recevrait vraiment. node outils/coran-citations/acces.mjs <src.json> <sortie.json>
// Aucun appel à une IA : on demande au code du site (api/_livres.js, coran-garde.js) ce qu'il mettrait dans le message, passage par passage.
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { passages, pourNour } from '../../api/_livres.js';
import { recueil } from '../../api/_imam.js';
import { gardien } from '../../api/_coran.js';
const nets = t => t.replace(/[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[^\u0621-\u064a]+/g, ' ').trim();
const B = JSON.parse(readFileSync(process.argv[2], 'utf8')), TROIS = pourNour({}), R = {};
const { l } = await recueil(), H = l.map(h => [h.i, ` ${nets(h.c + ' ' + h.t)} `, h.m, h.t]), { elider } = await gardien({ lang: 'ar' });
for (const b of B) {
  const x = nets(b.brut), r = R[b.id] = { nour: 'livre non transmis', preches: '', hadiths: [] };
  if (TROIS.includes(b.livre)) {
    const v = /^\d+:\d+/.exec(b.passage)?.[0], P = v ? await passages([v], 'ar') : new Map(), t = P.get(`${b.livre}/${v}`)?.t;
    r.nour = !t ? 'passage non trouvé' : ` ${nets(t)} `.includes(` ${x} `) ? 'transmis' : /\[…\]$/.test(t) && !t.includes('[…]', 0) ? 'au-delà de la coupe' : 'masqué ou au-delà de la coupe';
    if (r.nour[0] === 'm') {      // lequel des deux ?
      const e = elider('{' + b.brut + '}').texte; r.nour = e.includes(b.brut) ? 'au-delà de la coupe' : 'masqué';
    }
  }
  // même suite de mots dans un hadith du recueil (cinq mots au moins : en dessous, la rencontre ne prouve rien)
  if (x.split(' ').length >= 5) for (const [i, t, m] of H) if (t.includes(` ${x} `)) r.hadiths.push(i + (m ? '*' : ''));
  r.preches = r.hadiths.length ? 'oui' : 'non';
}
writeFileSync(process.argv[3], JSON.stringify(R)); const c = {}; for (const [k, r] of Object.entries(R)) { c[r.nour] = (c[r.nour] || 0) + 1; c['recueil ' + r.preches] = (c['recueil ' + r.preches] || 0) + 1; } console.log(c);
