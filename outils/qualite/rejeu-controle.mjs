// outils/qualite/rejeu-controle.mjs — Rejoue le retrait des phrases refusées sur les textes réels de l'essai payant, sans IA : node outils/qualite/rejeu-controle.mjs [--ecrire <fichier>]
// Les refus sont ceux du jour de l'essai. Pour R10 et R12, corrigées par l'IA, le texte recomposé est le texte publié où les phrases refusées sont remises à leur place.
// Ce rejeu montre ce que le programme retire. Il ne dit pas ce que la vraie IA écrirait aujourd'hui.
import { readFileSync, writeFileSync } from 'node:fs';
const { questions } = JSON.parse(readFileSync('docs/qualite/v3/2c/essai-v3.json')), V = await import(process.env.VERIFICATEUR || '../../api/_verifier.js'), r = [];
const REMISES = { R10: ["Je n'ai pas trouvé ces deux récits", 'Ce récit a été jugé faible'], R12: ["Je ne l'ai pas trouvé"] };
const nettoie = s => s.replace(/\s*⁨\([^⁩]*\)⁩ \(nour:([a-z]+)\/([\d:]+)\)/g, ' [[p:$1:$2]]').replace(/^> .*$|^- \*\*(?:Isnad|Degré|Référence).*$/gm, '').replace(/\n{3,}/g, '\n\n');
for (const q of questions) {
  const refus = q.phrases_refusees.map(p => p.texte.trim()); if (!refus.length) continue; let t = q.premier_texte_avant_controle;
  if (REMISES[q.id]) { t = nettoie(q.reponse); if (q.id === 'R10') t = t.replace('Ce récit a été jugé faible', `${refus[1]} Ce récit a été jugé faible`).replace('Ibn Kathir écrit que l', `**${refus[0]} Ibn Kathir écrit que l`); else t = t.replace("Je ne l'ai pas trouvé", `**${refus[0]}\n\nJe ne l'ai pas trouvé`); }
  const A = V.decouper(t); A.lang = q.lang; for (const u of A.U) { u.portee = u.seul ? u.reperes.map(x => (x.k === 'h' ? 'h:' : '') + x.ref) : []; u.etiquette = /^\**\s*(?:Sens|المعنى)/.test(u.t); }
  const ids = A.U.filter(u => refus.includes(u.t.trim())).map(u => u.id); if (!ids.length) { r.push({ id: q.id, note: 'phrase refusée absente du texte conservé (réponse corrigée ensuite par l’IA) : non rejouée' }); continue; }
  const x = V.retirer(A, ids).texte, parties = A.U.filter(u => !ids.includes(u.id) && !x.includes(u.t.trim().replace(/\s*[:：]\s*\**$/, '')) && !x.includes(u.t.replace(/\*\*/g, '').trim())).map(u => u.t.trim()); r.push({ id: q.id, refusees: ids.length, parties_avec_elles: parties });
}
if (process.argv.includes('--ecrire')) writeFileSync(process.argv.at(-1), JSON.stringify({ note: 'Programme seul, sans IA. Refus de l’essai réel du 30/12/2026.', questions: r }, null, 1) + '\n'); else console.log(JSON.stringify(r, null, 1));
