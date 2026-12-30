// outils/qualite/rejeu-2d.mjs — Repasse les réponses réelles de la phase 2D dans le contrôle d'aujourd'hui, sans IA : node outils/qualite/rejeu-2d.mjs [docs/qualite/v4/essais/essai-3a.json] [--ecrire <fichier>]
// Les statuts sont ceux que le second lecteur a donnés le jour de l'essai. Ce rejeu montre ce que le programme publierait des mêmes textes ; il ne dit pas ce que la vraie IA écrirait aujourd'hui.
import { readFileSync, writeFileSync } from 'node:fs';
import * as V from '../../api/_verifier.js';
import { recueil } from '../../api/_imam.js';
import * as C from '../../api/_corpus.js';
import { textes } from '../../api/_langues.js';
const CLE = Object.fromEntries(Object.entries(V.STATUTS).map(([k, v]) => [v, k]));
export async function rejouer(q, i = 0) {
  const P = new Map(); for (const [k, p] of Object.entries(q.passages_cites)) { const [l, ref] = k.split('/'), U = p.role !== 'tafsir' ? (await C.livre(l).catch(() => null))?.U.filter(u => u.ref === ref) || [] : []; P.set(k, { nom: l, t: p.t, ...(U.length ? { ouvrage: true, ecoles: [...new Set(U.flatMap(u => u.imams))], natures: [...new Set(U.map(u => u.nature))] } : {}) }); }
  const b = q.brouillons[i], { par } = await recueil(), hadiths = new Map([...b.texte.matchAll(/\[\[h:([a-z]+:\w+)\]\]/g)].map(m => [m[1], par.get(m[1])]).filter(x => x[1])), K = { lang: q.lang, question: q.question, hadiths, passages: P, signales: q.signales || [] }, A = await V.analyser(b.texte, K), F = new Map(b.fiches.map(f => [f.id, f])), levees = [];
  for (const u of A.U) { const f = F.get(u.id); if (!f) { if (!u.seul) u.statut = 'sans_objet'; continue; } u.reference = f.reference; u.nature = f.nature; u.source = f.passage; u.raison = f.raison;
    // Le statut d'origine d'une phrase refusée par le seul programme n'a pas été gardé : ses mots ayant été retrouvés dans la source, il est lu « direct »
    u.statut = f.fautes.length ? (f.reference ? 'direct' : f.raison ? 'insuffisant' : 'sans_objet') : CLE[f.statut]; if (u.statut === 'insuffisant' && V.signalAdmis(u.t, A)) u.statut = 'sans_objet'; V.lever(A, u); if (b.refusees.includes(u.id) && !V.refusee(u)) levees.push({ id: u.id, texte: u.t.trim(), fautes_du_jour: f.fautes }); }
  const refus = A.U.filter(V.refusee), r = await V.publier(A, refus.map(u => u.id), K), note = (await textes(q.lang)).livre.incomplet;
  return { id: q.id, brouillon: i, refusees_le_jour_meme: b.refusees.length, refusees_aujourdhui: refus.map(u => ({ id: u.id, texte: u.t.trim(), raison: u.fautes.map(f => f.code).join(', ') || u.raison })), levees, corrigerait: V.defautsImportants(A, { repond: true, manques: [] }).map(d => d.code), precisions: r.texte.split(note).length - 1, texte: r.texte };
}
if (process.argv[1]?.endsWith('rejeu-2d.mjs')) { const { questions } = JSON.parse(readFileSync(process.argv.find(x => /essai-\w+\.json$/.test(x)) || 'docs/qualite/v3/2d/essai-2d.json')), l = []; for (const q of questions) l.push(await rejouer(q)); const i = process.argv.indexOf('--ecrire'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify({ note: 'Programme seul, sans IA. Premier texte de chaque réponse.', questions: l }, null, 1) + '\n'); for (const x of l) console.log(x.id, 'refusées', x.refusees_le_jour_meme, '→', x.refusees_aujourdhui.length, '· levées', x.levees.map(y => y.id), '· précisions', x.precisions, '· correction', x.corrigerait); }
