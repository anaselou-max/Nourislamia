// outils/qualite/temoin-4a.mjs — Prouve que NOUR_CONTROLE=4a rend le contrôle d'avant la 4B : node outils/qualite/temoin-4a.mjs <dossier api> <sortie.json>
// Les 20 réponses de la 4A et leurs avis enregistrés passent dans verifier(), sans IA. Le témoin publié (docs/qualite/v8/temoin-4a.json) a été écrit avec le code du commit b82e329.
import { readFileSync, writeFileSync } from 'node:fs'; import { createHash } from 'node:crypto'; import { resolve } from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const racine = fileURLToPath(new URL('../../', import.meta.url));
export async function temoin(dossier = racine + 'api') {
  process.env.ANTHROPIC_API_KEY ||= 'essai'; const { contexte, avisEnregistres } = await import('./rejeu-4b.mjs'), { flux } = await import('./simulateur.mjs'), V = await import(pathToFileURL(resolve(dossier, '_verifier.js')).href), N = await import('../../api/_verifier.js');
  const E = JSON.parse(readFileSync(racine + 'docs/qualite/v6/essais/essai-4a.json')), avant = globalThis.fetch, r = {}; try {
    for (const x of E) {
      const C = await contexte(x), B = x.essai.brouillons; let k = -1; C.lang = x.lang;
      globalThis.fetch = async () => { const b = B[++k]; return flux(JSON.stringify({ manques: [], ...avisEnregistres(await N.analyser(b.texte, C), b) })); };
      const v = await V.verifier(B[0].texte, C, { corriger: async () => B[1]?.texte || '', reste: () => (k < 1 ? 2 : 0), note: m => { if (B[1]) throw new Error(m); } });
      r[x.id] = { empreinte: createHash('sha256').update(v.texte).digest('hex').slice(0, 16), retirees: v.retirees, corrections: v.corrections, refusees: v.brouillons.map(b => b.refusees) };
    } } finally { globalThis.fetch = avant; } return r;
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const r = await temoin(process.argv[2]); writeFileSync(process.argv[3], JSON.stringify(r, null, 1) + '\n'); console.log(Object.entries(r).map(([k, v]) => `${k} ${v.empreinte} ${v.retirees}`).join('\n')); }
