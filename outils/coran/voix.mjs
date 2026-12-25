// Les enregistrements du Coran, verset par verset : écrit assets/coran/voix.json, lu par coran-voix.js.
//   node outils/coran/voix.mjs              contrôle tout et écrit le fichier
//   node outils/coran/voix.mjs fr nl        ne refait que ces éditions
// Rien n'est copié : l'app écoute les fichiers chez leur éditeur. Ce programme demande seulement si chaque fichier existe et quelle est sa taille.
// À relancer après outils/coran/traductions.mjs : une piste n'est jouée que pour la version du texte avec laquelle elle a été contrôlée.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';

const DOSSIER = new URL('../../assets/coran/', import.meta.url), json = f => JSON.parse(readFileSync(new URL(f, DOSSIER), 'utf8'));
const index = json('index.json'), avant = existsSync(new URL('voix.json', DOSSIER)) ? json('voix.json') : { traductions: {} }, demandees = process.argv.slice(2);
const trois = n => String(n).padStart(3, '0'), VERSETS = index.sourates.flatMap((s, i) => Array.from({ length: s.v }, (_, a) => trois(i + 1) + trois(a + 1)));

// Récitation : l'identifiant vient du catalogue de Quran Foundation. « Mahmoud Khalil Al-Husary » sans style est son murattal ; « Muallim » et « Mujawwad » sont d'autres enregistrements.
const CATALOGUE = 'https://api.quran.com/api/v4/';
// Traductions : clé de l'édition affichée, exactement. langue : langue entendue. narrateur : seulement si l'éditeur le nomme.
const QURANENC = cle => ({ cle, adresse: `https://d.quranenc.com/data/audio/${cle}/{n}.mp3`, source: 'QuranEnc.com', lien: 'https://quranenc.com/en/audio' });
const TRADUCTIONS = {
  fr: { ...QURANENC('french_rashid'), langue: 'fr' }, pt: { ...QURANENC('portuguese_nasr'), langue: 'pt' }, nl: { ...QURANENC('dutch_center'), langue: 'nl' },
  fa: { ...QURANENC('persian_ih'), langue: 'fa' }, 'zh-Hans': { ...QURANENC('chinese_suliman'), langue: 'cmn' },
  en: { cle: 'english_saheeh', adresse: 'https://everyayah.com/data/English/Sahih_Intnl_Ibrahim_Walk_192kbps/{n}.mp3', langue: 'en', narrateur: 'Ibrahim Walk', source: 'EveryAyah.com', lien: 'https://everyayah.com' }
};

// Éditions lues en direct chez Quran Foundation, à côté de celles rangées dans assets/coran/ : leurs conditions interdisent de recopier le texte dans un dépôt public.
// ressource : numéro de la traduction dans leur catalogue. Elles n'ont pas de numéro de version. On ne les ajoute que si un enregistrement lit exactement ce texte.
const DIRECTES = {
  'ur-jalandhari': { langue: 'ur', ressource: 234, cle: 'quran.com-234', version: '', court: 'Jalandhari', courtLocal: 'جالندھری', nom: 'Fateh Muhammad Jalandhari', local: 'مولانا فتح محمد جالندھری', source: 'Quran Foundation', lien: 'https://quran.com/{s}/{a}?translations=234' }
};
TRADUCTIONS['ur-jalandhari'] = { cle: 'quran.com-234', adresse: 'https://everyayah.com/data/translations/urdu_shamshad_ali_khan_46kbps/{n}.mp3', langue: 'ur', narrateur: 'Shamshad Ali Khan', source: 'EveryAyah.com', lien: 'https://everyayah.com' };

const attendre = ms => new Promise(ok => setTimeout(ok, ms));
async function demander(url, o) {
  for (let essai = 1; ; essai++) {
    try { const r = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(20000), ...o }); if (r.status !== 429 && r.status < 500) return r; throw new Error('HTTP ' + r.status); }
    catch (e) { if (essai === 5) throw new Error(url + ' : ' + e.message); await attendre(500 * 2 ** essai); }
  }
}
// Un fichier vide ou de moins de 2 Ko ne contient aucune parole
async function controler(modele, liste = VERSETS) {
  const absents = [], tailles = {}, file = [...liste];
  await Promise.all(Array.from({ length: 32 }, async () => { for (let n; (n = file.shift());) { const r = await demander(modele.replace('{n}', n), { method: 'HEAD' }), t = +r.headers.get('content-length'); if (r.status === 200 && /^audio\//.test(r.headers.get('content-type')) && t > 2000) tailles[n] = t; else absents.push(n); } }));
  return { absents: absents.sort(), tailles };
}
const jour = new Date().toISOString().slice(0, 10), sortie = { directes: DIRECTES, ...avant, traductions: { ...avant.traductions } }; sortie.directes = DIRECTES;
if (!demandees.length || demandees.includes('ar')) {
  const { recitations } = await (await demander(CATALOGUE + 'resources/recitations?language=en')).json(), r = recitations.filter(x => /Husary/.test(x.reciter_name) && !x.style);
  if (r.length !== 1) throw new Error('REFUS : le catalogue ne donne plus une seule récitation murattal de Husary');
  const { audio_files: [f] } = await (await demander(`${CATALOGUE}recitations/${r[0].id}/by_ayah/15:9`)).json(), adresse = new URL(f.url, 'https://verses.quran.com/').href.replace('015009', '{n}');
  if (!adresse.includes('{n}') || !/\/Husary_\d+kbps\//.test(adresse)) throw new Error('REFUS : adresse inattendue ' + adresse);
  // Chez Quran Foundation, un contrôle léger : le début et la fin de chaque sourate, et un verset sur cinquante
  const liste = VERSETS.filter((n, i) => i % 50 === 0 || n.endsWith('001') || !VERSETS[i + 1]?.startsWith(n.slice(0, 3))), { absents } = await controler(adresse, liste);
  sortie.recitation = { id: r[0].id, nom: { ar: 'محمود خليل الحصري', autres: 'Mahmoud Khalil Al-Husary' }, style: 'murattal', riwaya: 'hafs', adresse, absents, controles: liste.length, source: 'Quran Foundation', lien: 'https://quran.com/reciters/6', verifie: jour };
  console.log('récitation', liste.length, 'contrôlés,', absents.length, 'absents');
}
for (const [l, t] of Object.entries(TRADUCTIONS)) {
  if (demandees.length && !demandees.includes(l)) continue; const e = index.traductions[l] || DIRECTES[l]; if (e.cle !== t.cle) throw new Error(`REFUS : l'édition affichée en ${l} est ${e.cle}`);
  const { absents, tailles } = await controler(t.adresse); sortie.traductions[l] = { ...t, version: e.version, absents, verifie: jour };
  if (process.env.TAILLES) writeFileSync(`${process.env.TAILLES}/${l}.json`, JSON.stringify(tailles)); console.log(l, VERSETS.length - absents.length, '/', VERSETS.length, absents.slice(0, 12).join(' '));
}
writeFileSync(new URL('voix.json', DOSSIER), JSON.stringify(sortie, null, 1) + '\n');
