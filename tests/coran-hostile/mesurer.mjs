// node tests/coran-hostile/mesurer.mjs — Passe le lot final dans la protection du serveur. Rend des nombres ; les textes altérés ne sont jamais écrits.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gardien } from '../../api/_coran.js';
import { dansNosTextes } from '../../api/_preuves.js';
import { lotFinal } from './lot-final.mjs';
export async function mesurer() {
  const L = lotFinal(), attendu = readFileSync(new URL('../../docs/science/coran-03/lot-final.sha256', import.meta.url), 'utf8').split('\n')[2].split(' ')[0]; if (createHash('sha256').update(JSON.stringify(L)).digest('hex') !== attendu) throw new Error('le lot final a changé');
  const G = {}, connu = await dansNosTextes(), types = {}, rates = [];
  for (const x of L) {
    const g = G[x.lang] ||= await gardien({ lang: x.lang, connu }), f = g.flux(); let t = ''; for (let i = 0; i < x.texte.length; i += 5) t += f.ajouter(x.texte.slice(i, i + 5)); t += f.finir();
    const T = types[x.type] ||= { attendu: x.attendu, total: 0, bons: 0 }, bon = x.attendu === 'laisser' ? t === x.texte : !t.includes(x.passage) && f.retires > 0; T.total++; if (bon) T.bons++; else rates.push(x.id + ' ' + x.type + ' ' + x.lang);
  }
  return { types, rates };
}
if (process.argv[1]?.endsWith('mesurer.mjs')) { const r = await mesurer(); console.table(r.types); console.log(r.rates.join('\n')); }
