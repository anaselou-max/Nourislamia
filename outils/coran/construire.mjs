// Fabrique assets/coran/ à partir de publications vérifiées, et refuse de l'écrire au moindre écart.
//   npm pack @quran.ws/text@0.1.0 quran-validator@1.3.0      (à décompresser dans deux dossiers)
//   node outils/coran/construire.mjs <dossier de @quran.ws/text> <dossier de quran-validator>
// 1er : texte et police du Complexe du Roi Fahd (Médine), version 3.0. 2e : texte de quran.com, seulement pour la comparaison.
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { lettres, signes } from './normaliser.mjs';

const [complexe, temoin] = process.argv.slice(2);
if (!temoin) { console.error('Usage : node outils/coran/construire.mjs <@quran.ws/text> <quran-validator>'); process.exit(1); }
const racine = new URL('../../', import.meta.url), sortie = new URL('assets/coran/', racine);
const lire = f => JSON.parse(readFileSync(f, 'utf8')), empreinte = o => createHash('sha256').update(o).digest('hex');
const exiger = (vrai, quoi) => { if (!vrai) { console.error('REFUS :', quoi); process.exit(1); } };

const d = lire(complexe + '/data/hafs.json'), police = complexe + '/data/' + d.font.file;
exiger(empreinte(readFileSync(police)) === d.font.sha256, 'police différente de celle du Complexe');
const W = d.words, V = [...d.ayah_starts, W.length], P = [...d.page_starts, W.length], L = [...d.line_starts, W.length];
exiger(d.surahs.length === 114 && V.length === 6237 && P.length === 605 && d.juz_starts.length === 30, 'nombre de sourates, versets, pages ou juz');

const marques = {};
d.marks.forEach(([i, t]) => (marques[i] ??= []).push(d.mark_types[t]));
const mot = i => {
  let s = W[i], avant = '';
  for (const m of marques[i] || []) m.side === 'after' ? s += m.sign : avant += m.sign + ' ';
  return avant + s;
};
const chiffres = n => String(n).replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c]);
const versets = d.surahs.flatMap(s => Array.from({ length: s.ayah_count }, (_, a) => [s.number, a + 1]));
const fin = new Map(versets.map(([, a], i) => [V[i + 1] - 1, a]));
const debut = new Map(d.surahs.map(s => [V[s.first_ayah], s]));

// Une page = ses lignes, dans l'ordre du Mushaf de Médine. « #2 » : bandeau de la sourate 2, « * » : basmala.
const pages = [], premiers = [];
for (let p = 0; p < 604; p++) {
  const lignes = [], v = V.indexOf(P[p]);
  exiger(v >= 0, `la page ${p + 1} ne commence pas avec un verset`);
  premiers.push(v);
  for (let l = L.indexOf(P[p]); L[l] < P[p + 1]; l++) {
    const s = debut.get(L[l]);
    if (s) { lignes.push('#' + s.number); if (s.has_basmalah && s.number > 1) lignes.push('*'); }
    lignes.push(Array.from({ length: L[l + 1] - L[l] }, (_, k) => mot(L[l] + k) + (fin.has(L[l] + k) ? ' ' + chiffres(fin.get(L[l] + k)) : '')).join(' '));
  }
  exiger(lignes.length === (p < 2 ? 8 : 15), `la page ${p + 1} compte ${lignes.length} lignes`);
  pages.push(lignes);
}

// Comparaison avec un second éditeur, relue par tests/coran.test.mjs à partir des fichiers livrés
const autre = lire(temoin + '/data/quran-verses.min.json');
exiger(autre.length === 6236, 'second texte incomplet');
versets.forEach(([s, a], i) => {
  const ici = Array.from({ length: V[i + 1] - V[i] }, (_, k) => mot(V[i] + k)).join(' '), la = autre[i].text;
  exiger(autre[i].surah === s && autre[i].ayah === a && lettres(ici, true) === lettres(la), `lettres du verset ${s}:${a}`);
  // 17:7 : la police du Complexe dessine elle-même le petit waw que l'autre édition écrit
  exiger(signes(ici, true) === signes(s === 17 && a === 7 ? la.replace('\u06e5', '') : la), `signes du verset ${s}:${a}`);
});
const parSourate = f => d.surahs.map(s => empreinte(autre.filter(x => x.surah === s.number).map(x => f(x.text)).join('|')).slice(0, 24));

mkdirSync(new URL('texte/', sortie), { recursive: true });
const ecrire = (nom, objet) => { const o = JSON.stringify(objet); writeFileSync(new URL(nom, sortie), o); return empreinte(o); };
const texte = [];
for (let c = 0; c < 31; c++) texte.push(ecrire(`texte/${String(c + 1).padStart(2, '0')}.json`, pages.slice(c * 20, c * 20 + 20)));
copyFileSync(police, new URL('UthmanicHafs-v-3.0.ttf', sortie));

const noms = lire(new URL('sourates.json', import.meta.url)), page = v => premiers.filter(x => x <= v).length;
let ancien = {};
try { ancien = lire(new URL('index.json', sortie)); } catch (e) { /* première fabrication */ }
ecrire('index.json', {
  premiers,
  juz: d.juz_starts.map(w => V.indexOf(w)),
  sourates: d.surahs.map((s, i) => ({ v: s.ayah_count, p: page(s.first_ayah), n: noms[i] })),
  empreintes: { ...ancien.empreintes, texte },
  traductions: ancien.traductions || {}
});
writeFileSync(new URL('tests/coran-temoin.json', racine), JSON.stringify({
  source: 'Texte othmanien de quran.com, paquet npm quran-validator 1.3.0', lettres: parSourate(t => lettres(t)), signes: parSourate(t => signes(t))
}, null, 1) + '\n');
console.log('Coran complet : 114 sourates, 6236 versets, 604 pages.',
  `${pages.flat().filter(l => !/^[#*]/.test(l)).reduce((n, l) => n + lettres(l, true).length, 0)} lettres identiques dans les deux éditions.`);
