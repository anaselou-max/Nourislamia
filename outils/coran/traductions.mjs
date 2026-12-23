// Range les traductions de QuranEnc.com comme les pages du livre : assets/coran/<langue>/01..31.json, vingt pages par fichier.
//   node outils/coran/traductions.mjs            (à relancer pour suivre les nouvelles versions)
// QuranEnc autorise la reprise sans modification, avec la source et le numéro de version : le texte n'est donc jamais retouché.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const CLES = { fr: 'french_hameedullah', en: 'english_saheeh', ar: 'arabic_moyassar', es: 'spanish_garcia', pt: 'portuguese_nasr' };
const NOMS = {                                             // tels qu'ils sont cités sous la traduction
  fr: 'Muhammad Hamidullah', en: 'Saheeh International', ar: 'التفسير الميسر، مجمع الملك فهد', es: 'Isa García', pt: 'Helmi Nasr'
};
const SOURCE = process.env.QURANENC || 'https://quranenc.com/api/v1';
const sortie = process.argv[2] ? pathToFileURL(process.argv[2].replace(/\/*$/, '/')) : new URL('../../assets/coran/', import.meta.url);
const empreinte = o => createHash('sha256').update(o).digest('hex');
const exiger = (vrai, quoi) => { if (!vrai) throw new Error('REFUS : ' + quoi); };

async function lire(chemin) {
  for (let essai = 1; ; essai++) {
    try { const r = await fetch(SOURCE + chemin); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    catch (e) { if (essai === 4) throw new Error(chemin + ' : ' + e.message); await new Promise(f => setTimeout(f, 700 * essai)); }
  }
}

const index = JSON.parse(readFileSync(new URL('index.json', sortie), 'utf8'));
async function ranger(langue, cle) {
  const fiche = (await lire('/translations/list')).translations.find(t => t.key === cle); exiger(fiche, cle + ' absente de la liste');
  const versets = [], suite = index.sourates.map((s, i) => i + 1), parts = [];
  await Promise.all(Array.from({ length: 6 }, async () => { for (let s; (s = suite.shift());) parts[s] = (await lire(`/translation/sura/${cle}/${s}`)).result; }));
  index.sourates.forEach((s, i) => {
    const l = parts[i + 1]; exiger(l?.length === s.v, `${cle}, sourate ${i + 1} : ${l?.length} versets au lieu de ${s.v}`);
    l.forEach((v, k) => {
      exiger(+v.sura === i + 1 && +v.aya === k + 1 && v.translation?.trim(), `${cle}, verset ${i + 1}:${k + 1}`);
      // Le numéro placé en tête par certaines éditions est déjà dans le médaillon du verset
      const texte = v.translation.trim().replace(new RegExp(`^(?:\\(${k + 1}\\)|${k + 1}\\s*[.)-])\\s*`), ''), note = (v.footnotes || '').trim();
      versets.push(note ? [texte, note] : texte);
    });
  });
  exiger(versets.length === 6236, cle + ' incomplète');
  const dossier = new URL(langue + '/', sortie); mkdirSync(dossier, { recursive: true });
  const pages = index.premiers.map((v, p) => versets.slice(v, index.premiers[p + 1] ?? 6236)), sommes = [];
  for (let c = 0; c < 31; c++) { const o = JSON.stringify(pages.slice(c * 20, c * 20 + 20)); writeFileSync(new URL(String(c + 1).padStart(2, '0') + '.json', dossier), o); sommes.push(empreinte(o)); }
  index.empreintes[langue] = sommes;
  index.traductions[langue] = { nom: NOMS[langue], source: 'QuranEnc.com, version ' + fiche.version };
  return `${langue} : ${cle}, version ${fiche.version}, ${versets.filter(Array.isArray).length} notes`;
}

const ordre = Object.entries(CLES), dits = await Promise.all(ordre.map(([l, c]) => ranger(l, c)));
index.traductions = Object.fromEntries(ordre.map(([l]) => [l, index.traductions[l]]));
writeFileSync(new URL('index.json', sortie), JSON.stringify(index));
console.log(dits.join('\n'));
