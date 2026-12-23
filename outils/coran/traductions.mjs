// Range les traductions de QuranEnc.com comme les pages du livre : assets/coran/<langue>/01..31.json, vingt pages par fichier.
//   node outils/coran/traductions.mjs            reprend les éditions dont une nouvelle version est parue
//   node outils/coran/traductions.mjs --tout     les reprend toutes
// QuranEnc autorise la reprise sans modification, avec l'auteur, la source et le numéro de version, et demande de suivre les nouvelles versions.
// Le texte est donc rangé tel quel, numéros et appels de note compris.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { lettres, signes } from './normaliser.mjs';

// cle : l'édition chez QuranEnc ; nom : l'auteur et l'éditeur, cités sous la traduction ; local : les mêmes, écrits dans la langue de l'édition
// Une seule édition par langue, parmi celles que QuranEnc laisse télécharger et reprendre. Russe et italien : consultables chez lui, pas encore reprenables.
// nqo : édition en écriture n'ko, choisie seulement par le lecteur ; il n'existe pas d'édition autorisée en bambara écrit en lettres latines
const EDITIONS = {
  fr: { cle: 'french_rashid', nom: 'Rachid Maach' },
  en: { cle: 'english_saheeh', nom: 'Saheeh International (Noor International Center)' },
  ar: { cle: 'arabic_moyassar', nom: 'التفسير الميسر، مجمع الملك فهد لطباعة المصحف الشريف' },
  es: { cle: 'spanish_garcia', nom: 'Muhammad Isa García' },
  pt: { cle: 'portuguese_nasr', nom: 'Helmi Nasr (Rowwad Translation Center)' },
  id: { cle: 'indonesian_affairs', nom: 'Kementerian Agama Republik Indonesia (Rowwad Translation Center)', local: 'Kementerian Agama Republik Indonesia (Pusat Terjemah Ruwwād)' },
  ur: { cle: 'urdu_junagarhi', nom: 'Muhammad Ibrahim Junagarhi (Rowwad Translation Center)', local: 'محمد ابراہیم جوناگڑھی (مرکز رواد الترجمہ)' },
  bn: { cle: 'bengali_rwwad', nom: 'Rowwad Translation Center', local: 'রুওয়াদ অনুবাদ সেন্টার' },
  ha: { cle: 'hausa_gummi', nom: 'Abubakar Mahmud Gumi (Rowwad Translation Center)', local: 'Abubakar Mahmud Gumi (Cibiyar fassara ta Ruwad)' },
  hi: { cle: 'hindi_omari', nom: 'Azizul Haq Al-Omari', local: 'अज़ीज़ुल हक़ उमरी' },
  tr: { cle: 'turkish_shahin', nom: 'Ali Özek et al. (Rowwad Translation Center)', local: 'Ali Özek ve diğerleri (Rowad Tercüme Merkezi)' },
  fa: { cle: 'persian_ih', nom: 'Rowwad Translation Center', local: 'مرکز ترجمهٔ رواد' },
  sw: { cle: 'swahili_rwwad', nom: 'Rowwad Translation Center', local: 'Kituo cha Tarjama cha Rowwad' },
  nqo: { cle: 'ankobambara_dayyan', nom: 'Baba Mamadi Jani', local: 'ߓߊ߬ߓߊ߫ ߡߊ߬ߡߊߘߌ߫ ߖߊ߰ߣߍ߫' },
  'zh-Hans': { cle: 'chinese_suliman', nom: 'Muhammad Makin (Ma Jian), Muhammad Sulaiman et al.', local: '穆罕默德·马坚翻译，穆罕默德·苏莱曼等校对' },
  de: { cle: 'german_bubenheim', nom: 'Abdullah as-Samit (Frank Bubenheim), Nadim Elias' },
  nl: { cle: 'dutch_center', nom: 'Nederlands Islamitisch Centrum (Rowwad Translation Center)' }
};
const SOURCE = process.env.QURANENC || 'https://quranenc.com/api/v1', mots = process.argv.slice(2), tout = mots.includes('--tout'), ailleurs = mots.find(m => !m.startsWith('--'));
const sortie = ailleurs ? pathToFileURL(ailleurs.replace(/\/*$/, '/')) : new URL('../../assets/coran/', import.meta.url);
const empreinte = o => createHash('sha256').update(o).digest('hex'), deux = n => String(n).padStart(2, '0');
const exiger = (vrai, quoi) => { if (!vrai) throw new Error('REFUS : ' + quoi); };

async function lire(chemin) {
  for (let essai = 1; ; essai++) {
    try { const r = await fetch(SOURCE + chemin, { signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); }
    catch (e) { if (essai === 4) throw new Error(chemin + ' : ' + e.message); await new Promise(f => setTimeout(f, 700 * essai)); }
  }
}

const index = JSON.parse(readFileSync(new URL('index.json', sortie), 'utf8'));
// Le texte arabe du livre, verset par verset : chaque traduction arrive avec le sien, qui doit être le même
const arabe = []; { let v = []; for (let c = 1; c <= 31; c++) for (const l of JSON.parse(readFileSync(new URL(`texte/${deux(c)}.json`, sortie), 'utf8')).flat()) if (l[0] !== '#' && l !== '*') for (const m of l.split(' ')) if (/^[٠-٩]+$/.test(m)) { arabe.push(v.join(' ')); v = []; } else v.push(m); }

async function ranger(langue, { cle, nom, local }) {
  const { version } = await lire('/translations/updates?key=' + cle), avant = index.traductions[langue]; exiger(/^\d+(\.\d+)+$/.test(version), cle + ' : version inconnue');
  if (!tout && avant?.cle === cle && avant.version === version && index.empreintes[langue]) return `${langue} : ${cle}, version ${version}, déjà à jour`;
  const versets = [], suite = index.sourates.map((s, i) => i + 1), parts = [];
  await Promise.all(Array.from({ length: 4 }, async () => { for (let s; (s = suite.shift());) parts[s] = (await lire(`/translation/sura/${cle}/${s}`)).result; }));
  index.sourates.forEach((s, i) => {
    const l = parts[i + 1]; exiger(l?.length === s.v, `${cle}, sourate ${i + 1} : ${l?.length} versets au lieu de ${s.v}`);
    l.forEach((v, k) => {
      const ici = `${cle}, verset ${i + 1}:${k + 1}`, a = arabe[versets.length];
      exiger(+v.sura === i + 1 && +v.aya === k + 1 && v.translation?.trim(), ici);
      exiger(lettres(v.arabic_text, true) === lettres(a, true) && signes(v.arabic_text, true) === signes(a, true), ici + ' : autre texte arabe');
      const texte = v.translation.trim(), note = (v.footnotes || '').trim();
      exiger(!/<[a-z/!]|&#?\w+;|\ufffd/i.test(texte + note), ici + ' : balise ou caractère abîmé');
      versets.push(note ? [texte, note] : texte);
    });
  });
  exiger(versets.length === 6236, cle + ' incomplète');
  const dossier = new URL(langue + '/', sortie); mkdirSync(dossier, { recursive: true });
  const pages = index.premiers.map((v, p) => versets.slice(v, index.premiers[p + 1] ?? 6236)), sommes = [];
  for (let c = 0; c < 31; c++) { const o = JSON.stringify(pages.slice(c * 20, c * 20 + 20)); writeFileSync(new URL(deux(c + 1) + '.json', dossier), o); sommes.push(empreinte(o)); }
  index.empreintes[langue] = sommes;
  index.traductions[langue] = { nom, ...(local && { local }), cle, version };
  return `${langue} : ${cle}, version ${version}, ${versets.filter(Array.isArray).length} versets avec une note`;
}

const suite = Object.entries(EDITIONS), dits = [];           // quatre éditions à la fois : QuranEnc est un service gratuit
await Promise.all(Array.from({ length: 4 }, async () => { for (let e; (e = suite.shift());) dits.push(await ranger(...e)); }));
index.traductions = Object.fromEntries(Object.keys(EDITIONS).map(l => [l, index.traductions[l]]));
writeFileSync(new URL('index.json', sortie), JSON.stringify(index));
console.log(dits.join('\n'));
