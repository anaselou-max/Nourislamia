// outils/qualite/rejeu-4c.mjs — Rejoue sans IA le contrôle entier des huit réponses de la 4C (ou des vingt de la 4A) : node outils/qualite/rejeu-4c.mjs [--4a|--4d3] [--ecrire <fichier>]
// Les textes et les avis de la seconde lecture sont ceux des essais payants. Seul le programme change. NOUR_CONTROLE=4b rejoue le contrôle essayé : six réponses sur huit sortent à la lettre ; Q01 et Q14 gardent en plus une phrase, car la trace ne garde pas les liens entre phrases donnés par la seconde lecture.
import { readFileSync, writeFileSync } from 'node:fs'; import { fileURLToPath } from 'node:url'; const racine = fileURLToPath(new URL('../../', import.meta.url)); process.env.ANTHROPIC_API_KEY ||= 'essai';
const { contexte, avisEnregistres } = await import('./rejeu-4b.mjs'), { flux } = await import('./simulateur.mjs'), V = await import('../../api/_verifier.js');
export const ESSAIS = { '4c': 'docs/qualite/v8/essais/essai-4c.json', '4a': 'docs/qualite/v6/essais/essai-4a.json', '4d3': 'docs/qualite/v12/essais/essai-4d3.json' };
export async function rejouer(nom = '4c') {
  const E = JSON.parse(readFileSync(racine + ESSAIS[nom])), avant = globalThis.fetch, r = {}; try { for (const x of E) {
    const C = await contexte(x), B = x.essai.brouillons; let k = -1; C.lang = x.lang; globalThis.fetch = async () => { const b = B[++k]; return flux(JSON.stringify({ manques: [], ...avisEnregistres(await V.analyser(b.texte, C), b) })); };
    const v = await V.verifier(B[0].texte, C, { corriger: async () => B[1]?.texte || '', reste: () => (k < 1 && B[1] ? 2 : 0), note: () => {} });
    const lignes = t => t.split('\n').map(l => l.trim()).filter(Boolean), a = lignes(x.essai.retenu), b = lignes(v.texte);
    r[x.configuration ? `${x.id} ${x.configuration}` : x.id] = { identique: v.texte === x.essai.retenu, essentiel: v.essentiel, correction_gardee: v.brouillons.at(-1).garde && v.corrections > 0, refusees: v.analyse.U.filter(V.refusee).map(u => u.t.trim()), levees: v.analyse.U.filter(u => u.levees).map(u => ({ phrase: u.t.trim(), raison: u.motifs })), ajoutees: b.filter(l => !a.includes(l)), parties: a.filter(l => !b.includes(l)), texte: v.texte };
  } } finally { globalThis.fetch = avant; } return r;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const r = await rejouer(process.argv.includes('--4a') ? '4a' : process.argv.includes('--4d3') ? '4d3' : '4c'), k = process.argv.indexOf('--ecrire'); if (k > 0) writeFileSync(process.argv[k + 1], JSON.stringify(r, null, 1) + '\n'); for (const [q, y] of Object.entries(r)) console.log(q, y.identique ? 'identique' : 'changée', '|', y.essentiel, '| refus', y.refusees.length, ...(y.identique ? [] : ['\n   +', y.ajoutees.join('\n     '), '\n   -', y.parties.join('\n     ')])); }
