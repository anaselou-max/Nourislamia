// outils/recherche/rejeu-4c.mjs — Que recevrait l'IA avec la sélection corrigée en 4C ? Les 28 plans réels (20 de la 4A, 8 de la 4C), sans IA : node outils/recherche/rejeu-4c.mjs <part> <parts>
// Compare NOUR_CONTEXTE=4b (sélection essayée) et la sélection corrigée. Aucune réponse n'en découle : la vraie IA n'a pas lu ces dossiers.
import { readFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const M = await import('../../api/_moteur.js'), I = await import('../../api/_imam.js'), L = await import('../../api/_livres.js'), { versetsAOuvrir } = await import('../../api/chat.js'), H = new Map((await I.recueil()).l.map(h => [h.i, h])), [i, n] = process.argv.slice(2).map(Number), r = [];
const T = [['4a', 'docs/qualite/v6/essais/essai-4a.json'], ['4c', 'docs/qualite/v8/essais/essai-4c.json']].flatMap(([p, f]) => JSON.parse(readFileSync(f)).map(x => ({ p, x })));
for (const [j, { p, x }] of T.entries()) { if (j % n !== i) continue; const e = x.essai, o = { phase: p, id: x.id, cites: [...new Set([...x.reponse.matchAll(/nour:(\w+\/[\d:n]+)/g)].map(m => m[1]))] };
  for (const v of ['4b', '4c']) { process.env.NOUR_CONTEXTE = v; const plan = e.plan, versets = await versetsAOuvrir(plan.versets || [], plan.recherches), q = [...(plan.recherches || []), ...(plan.sous_questions || []).flatMap(s => s.recherches || [])], P = await L.passages(versets, 'fr', { requetes: q, strict: true }), taf = [...P.values()].reduce((n, y) => n + y.t.length, 0);
    const D = await M.documenter({ question: x.q, plan, hadiths: new Map(e.hadiths_trouves.map(k => [k, H.get(k)]).filter(y => y[1])), planifie: true, fondue: false }); for (const [k, y] of D.passages) P.set(k, y);
    o[v] = { passages: P.size, caracteres: [...P.values()].reduce((n, y) => n + y.t.length, 0), tafsirs: taf, cles: [...P.keys()] }; }
  const a = new Set(o['4b'].cles), b = new Set(o['4c'].cles); o.gagnes = [...b].filter(k => !a.has(k)); o.perdus = [...a].filter(k => !b.has(k)); o.cites_perdus = o.cites.filter(k => a.has(k) && !b.has(k)); r.push(o); }
console.log(JSON.stringify(r));
