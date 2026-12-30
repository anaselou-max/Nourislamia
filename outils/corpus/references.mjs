// outils/corpus/references.mjs — Contrôle, sans IA, que chaque référence qu'une réponse peut citer s'ouvre du début à la fin : node outils/corpus/references.mjs [--ecrire <fichier>] [--livres a,b]
// Étapes suivies : registre, identité, lecture du repère par le contrôle, affichage, retour dans la conversation, traduction, bouton de la page, PDF, adresse #livre=.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('../../', import.meta.url)));
const R = await import('../../api/_references.js'), C = await import('../../api/_corpus.js'), P = await import('../../api/_preuves.js'), L = await import('../../api/_livres.js'), V = await import('../../api/_verifier.js'), { REF_LIVRE } = await import('../../livres-donnees.js');
const page = readFileSync('index.html', 'utf8'), pdf = readFileSync('export.js', 'utf8'), motif = (s, avant) => { const i = s.indexOf(avant), m = /\.replace\((\/.*?\/g),/.exec(s.slice(s.lastIndexOf('.replace(', i))); return (0, eval)(m[1]); };
// Les motifs réellement écrits dans la page et dans le PDF, pas une copie
const BOUTON = motif(page, 'nour:([a-z]+\\/[\\w:~,-]+))'), LIEN = motif(page, '\\(nour:([a-z]+\\/[\\w:~,-]+)\\)'), PAPIER = motif(pdf, '\\(nour:([a-z]+\\/[\\w:~,-]+)\\)'), HASH = (0, eval)(/\/\^#livre=.*?\$\//.exec(page)[0]);
const choisis = process.argv.includes('--livres') ? process.argv[process.argv.indexOf('--livres') + 1].split(',') : null, bilan = {}, perdues = [], fonds = await L.unFonds(), tous = Object.keys(fonds.registre.editions);
const admissibles = await R.admissibles(), vues = new Set();
for (const id of tous) {
  if (choisis && !choisis.includes(id)) continue; const refs = admissibles.filter(c => c.startsWith(id + '/')), b = bilan[id] = { ia: refs.length > 0, references: 0, resolues: 0, pages_de_la_transcription: 0, reperes_internes: 0, numeros: 0, reperes_n: 0 };
  const x = await fonds.sommaire(id), cles = refs.length ? refs : x.ids.filter(k => !/^[cl]/.test(k)).map(k => `${id}/${k}`), rate = (cle, etape) => perdues.push({ cle, etape });
  for (let i = 0; i < cles.length; i += 200) {
    const lot = cles.slice(i, i + 200), D = new Map(), T = refs.length ? await Promise.all(lot.map(R.identite)) : [];
    for (const [j, cle] of lot.entries()) {
      b.references++; const ref = cle.slice(id.length + 1), n = perdues.length; if (/:n/.test(ref)) b.reperes_n++;
      if (T[j]) { if (!T[j].resolue) rate(cle, 'identité : ' + T[j].cause); else { if (vues.has(T[j].id)) rate(cle, 'identifiant en double'); vues.add(T[j].id); b[{ 'page de la transcription': 'pages_de_la_transcription', 'repère interne': 'reperes_internes' }[T[j].nature] || 'numeros']++; D.set(cle, { nom: fonds.registre.editions[id].nom, t: 'x' }); } }
      const l = REF_LIVRE.exec(cle); if (l?.[1] !== id || l?.[2] !== ref || (await fonds.trouver(id, ref))?.id !== ref) rate(cle, 'ouverture du livre'); if (HASH.exec('#livre=' + cle)?.[1] !== cle) rate(cle, 'adresse #livre=');
      if (!T[j]) { if (perdues.length === n) b.resolues++; continue; }
      const u = V.decouper(`Phrase [[p:${id}:${ref}]].`).U[0].reperes[0]; if (u.k !== 'p' || u.ref !== cle) rate(cle, 'contrôle du texte'); lot[j] = { cle, n, ok: perdues.length === n };
    }
    if (!T.length) continue;
    const lignes = lot.map(({ cle }) => `Phrase [[p:${cle.replace('/', ':')}]].`), f = P.poser(new Map(), 'fr', false, D), s = (await f.ajouter(lignes.join('\n') + '\n') + await f.finir()).split('\n'), k = await L.connusLivres(lignes.join('\n'));
    lot.forEach(({ cle, ok }, j) => { const a = perdues.length, t = s[j] || ''; if (!t.includes(`(nour:${cle})`)) rate(cle, 'mise en page'); if (P.replier(t).trim() !== lignes[j]) rate(cle, 'retour dans la conversation'); if (!k.has(cle)) rate(cle, 'traduction');
      if (!t.replace(BOUTON, (m, h, p) => `<${p}>`).includes(`<${cle}>`)) rate(cle, 'bouton de la page'); if (!t.replace(LIEN, (m, p) => `<${p}>`).includes(`<${cle}>`)) rate(cle, 'copie et partage'); if (!t.replace(PAPIER, (m, p) => `<${p}>`).includes(`<${cle}>`)) rate(cle, 'PDF');
      if (/:n/.test(cle) && /page/i.test(t)) rate(cle, 'repère interne dit « page »'); if (ok && perdues.length === a) b.resolues++; });
  }
}
const total = Object.values(bilan).reduce((n, b) => ({ references: n.references + b.references, resolues: n.resolues + b.resolues }), { references: 0, resolues: 0 }), ia = Object.values(bilan).filter(b => b.ia).reduce((n, b) => ({ references: n.references + b.references, resolues: n.resolues + b.resolues }), { references: 0, resolues: 0 });
const r = { note: 'Contrôle par programme, sans IA. « Page de la transcription » : numéro donné par la source, non comparé à un exemplaire imprimé. Les livres non transmis à l’IA sont contrôlés pour l’ouverture seulement.', total, transmissibles_ia: ia, livres: bilan, non_resolues: perdues };
const i = process.argv.indexOf('--ecrire'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(r, null, 1) + '\n'); console.log(total, ia, JSON.stringify(bilan.mabsut), perdues.length, perdues.slice(0, 8));
