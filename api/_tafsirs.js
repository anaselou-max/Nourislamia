// api/_tafsirs.js — Tafsirs donnés à l'IA : où les prendre, et comment les découper en courts passages qu'elle peut citer.
import { N, LANGUES } from './_langues.js';
import { siteTransmissible } from './_droits.js';

// Nom et nombre de versets des 114 sourates : les mêmes que dans assets/coran/index.json (contrôlé par les tests)
const NOMS = 'Al-Fatihah|Al-Baqarah|Ali ’Imran|An-Nisa|Al-Ma’idah|Al-An’am|Al-A’raf|Al-Anfal|At-Tawbah|Yunus|Hud|Yusuf|Ar-Ra’d|Ibrahim|Al-Hijr|An-Nahl|Al-Isra|Al-Kahf|Maryam|Taha|Al-Anbiya|Al-Hajj|Al-Mu’minun|An-Nur|Al-Furqan|Ash-Shu’ara|An-Naml|Al-Qasas|Al-’Ankabut|Ar-Rum|Luqman|As-Sajdah|Al-Ahzab|Saba|Fatir|Ya-Sin|As-Saffat|Sad|Az-Zumar|Ghafir|Fussilat|Ash-Shura|Az-Zukhruf|Ad-Dukhan|Al-Jathiyah|Al-Ahqaf|Muhammad|Al-Fath|Al-Hujurat|Qaf|Adh-Dhariyat|At-Tur|An-Najm|Al-Qamar|Ar-Rahman|Al-Waqi’ah|Al-Hadid|Al-Mujadila|Al-Hashr|Al-Mumtahanah|As-Saff|Al-Jumu’ah|Al-Munafiqun|At-Taghabun|At-Talaq|At-Tahrim|Al-Mulk|Al-Qalam|Al-Haqqah|Al-Ma’arij|Nuh|Al-Jinn|Al-Muzzammil|Al-Muddaththir|Al-Qiyamah|Al-Insan|Al-Mursalat|An-Naba|An-Nazi’at|’Abasa|At-Takwir|Al-Infitar|Al-Mutaffifin|Al-Inshiqaq|Al-Buruj|At-Tariq|Al-A’la|Al-Ghashiyah|Al-Fajr|Al-Balad|Ash-Shams|Al-Layl|Ad-Duha|Ash-Sharh|At-Tin|Al-’Alaq|Al-Qadr|Al-Bayyinah|Az-Zalzalah|Al-’Adiyat|Al-Qari’ah|At-Takathur|Al-’Asr|Al-Humazah|Al-Fil|Quraysh|Al-Ma’un|Al-Kawthar|Al-Kafirun|An-Nasr|Al-Masad|Al-Ikhlas|Al-Falaq|An-Nas'.split('|');
const VERSETS = [7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112, 78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59, 37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52, 52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21, 11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6];
export const sourate = n => ({ n, nom: NOMS[n - 1], versets: VERSETS[n - 1] });

// ── OÙ LES PRENDRE ────────────────────────────────
async function json(adresse) {
  const r = await fetch(adresse, { headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw new Error(new URL(adresse).host + ' ' + r.status);
  return r.json();
}
// Un passage explique les versets a à b. QuranEnc demande que la version de l'édition soit citée avec elle.
const quranenc = (cle, nom, arabe, langue) => ({ nom, arabe, langue, rtl: N.rtl(langue), site: 'QuranEnc.com', async lire(n) {
  const [{ result }, { version }] = await Promise.all([json(`https://quranenc.com/api/v1/translation/sura/${cle}/${n}`), json('https://quranenc.com/api/v1/translations/updates?key=' + cle)]);
  if (!result.length) throw new Error('réponse vide');
  return { version, passages: result.map(v => ({ a: +v.aya, b: +v.aya, texte: v.translation })) };
} });
const qurancom = (cle, nom, arabe, langue = 'ar') => ({ nom, arabe, langue, rtl: N.rtl(langue), site: 'Quran.com', async lire(n) {
  const l = [];
  for (let page = 1; page; ) {
    const d = await json(`https://api.quran.com/api/v4/tafsirs/${cle}/by_chapter/${n}?per_page=300&page=${page}`);
    for (const t of d.tafsirs) { const a = +t.verse_key.split(':')[1]; l.push({ a, b: a, texte: t.text }); }
    page = d.pagination && d.pagination.next_page;
  }
  if (!l.length) throw new Error('réponse vide');
  // Un même commentaire couvre parfois plusieurs versets : les suivants arrivent vides. Tous vides : ce savant n'a rien ici sur cette sourate.
  return { passages: l.reduce((r, p) => { if ((p.texte || '').trim()) r.push(p); else if (r.length) r[r.length - 1].b = p.b; return r; }, []) };
} });

const MUKHTASAR = ['Al-Mukhtasar fi at-Tafsir', 'المختصر في التفسير'];
const IBN_KATHIR = ['Tafsir Ibn Kathir', 'تفسير ابن كثير'];
const CLASSIQUES = [
  qurancom('ar-tafseer-al-saddi', 'Tafsir As-Sa’di', 'تفسير السعدي'),
  qurancom('ar-tafsir-al-tabari', 'Tafsir At-Tabari', 'تفسير الطبري'),
  qurancom('ar-tafsir-al-baghawi', 'Tafsir Al-Baghawi', 'تفسير البغوي')
];
const ARABES = [qurancom('ar-tafsir-ibn-kathir', ...IBN_KATHIR), ...CLASSIQUES];
const mukhtasar = (cle, langue) => quranenc(cle + '_mokhtasar', ...MUKHTASAR, langue);
const ARABE = mukhtasar('arabic', 'ar'), ANGLAIS = qurancom('en-tafisr-ibn-kathir', ...IBN_KATHIR, 'en');
// D'abord un tafsir concis, lu en entier, puis les grands classiques. Quand Al-Mukhtasar n'existe pas dans la langue du lecteur,
// c'est l'arabe, ou une langue proche, qui est lu. Chaque passage est montré dans la langue de son édition.
const PROPRES = {
  fr: [mukhtasar('french', 'fr'), ...ARABES],
  en: [ARABE, ANGLAIS, ...CLASSIQUES],
  ar: [ARABE, quranenc('arabic_moyassar', 'At-Tafsir Al-Muyassar', 'التفسير الميسر', 'ar'), ...ARABES],
  es: [mukhtasar('spanish', 'es'), ...ARABES],
  pt: [mukhtasar('spanish', 'es'), ...ARABES],
  id: [mukhtasar('indonesian', 'id'), ...ARABES],
  ms: [mukhtasar('indonesian', 'id'), ...ARABES],
  bn: [mukhtasar('bengali', 'bn'), ...ARABES],
  hi: [mukhtasar('hindi', 'hi'), ...ARABES],
  tr: [mukhtasar('turkish', 'tr'), ...ARABES],
  fa: [mukhtasar('persian', 'fa'), ...ARABES],
  'zh-Hans': [mukhtasar('chinese', 'zh-Hans'), ...ARABES],
  'zh-Hant': [mukhtasar('chinese', 'zh-Hans'), ...ARABES],
  it: [mukhtasar('italian', 'it'), ...ARABES],
  ur: [ARABE, qurancom('tafseer-ibn-e-kaseer-urdu', ...IBN_KATHIR, 'ur'), ...CLASSIQUES],
  ru: [ARABE, qurancom('ru-tafseer-al-saddi', 'Tafsir As-Sa’di', 'تفسير السعدي', 'ru'), ARABES[0], ...CLASSIQUES.slice(1)],
};
// Haoussa, swahili, allemand, néerlandais : l'arabe, et Ibn Kathir en anglais
export const SOURCES = Object.fromEntries(LANGUES.map(c => [c, PROPRES[c] || [ARABE, ANGLAIS, ...CLASSIQUES]]));

// NOUR_SANS=mukhtasar : Al-Mukhtasar n'est plus transmis à l'IA (droit à confirmer). Une explication déjà écrite et gardée reste lisible.
export const lues = (langue, env = process.env) => SOURCES[langue].filter(s => !(s.nom === MUKHTASAR[0] && /(?:^|[\s,])mukhtasar(?:$|[\s,])/.test(env.NOUR_SANS || '')));

// ── COMMENT LES DÉCOUPER ──────────────────────────
const SIGNES = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', laquo: '«', raquo: '»', hellip: '…', ndash: '–', mdash: '—', zwnj: '\u200c', zwj: '\u200d', rlm: '\u200f', lrm: '\u200e' };
const MAX = 600;
// Le texte du savant n'est jamais réécrit : les balises sont retirées, puis il est coupé entre deux paragraphes ou deux phrases
export function decouper(html) {
  const brut = html.replace(/<(?:br|\/p|\/div|\/li|\/h\d|\/blockquote)\b[^>]*>/gi, '\n').replace(/<\/?[a-z][^>]*>/gi, '')
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(\w+));/gi, (e, d, h, nom) => (d ? String.fromCodePoint(+d) : h ? String.fromCodePoint(parseInt(h, 16)) : SIGNES[nom.toLowerCase()] ?? e));
  const l = [];
  for (const p of brut.split(/[\r\n]+/)) {
    let morceau = '';
    for (const phrase of p.replace(/[ \t\u00a0]+/g, ' ').trim().split(/(?<=[.!?؟؛][»”"’)\]]?) /)) {
      if (morceau && morceau.length + phrase.length >= MAX) { l.push(morceau); morceau = ''; }
      morceau += (morceau && ' ') + phrase;
    }
    if (morceau) l.push(morceau);
  }
  return l;
}

// L'arabe compte à peu près deux fois plus que le français pour l'IA, à longueur égale
const poids = (s, rtl) => s.length / (rtl ? 2 : 3.5);
const TOTAL = 72000, CONCIS = 46000, PART = 700;
// Ordre qui se répartit dans toute la sourate : le début, le milieu, les quarts…
function* repartis(n) {
  const vus = new Set([0]); yield 0;
  for (let d = 2; vus.size < n; d *= 2) for (let k = 1; k < d; k += 2) { const i = Math.floor(n * k / d); if (!vus.has(i)) { vus.add(i); yield i; } }
}
// Un tafsir trop long pour être lu en entier donne des extraits : le début du commentaire de versets répartis dans la sourate
export function choisir(passages, rtl, budget) {
  const blocs = passages.map(p => decouper(p.texte).map(x => ({ a: p.a, b: p.b, x }))), total = blocs.flat().reduce((s, b) => s + poids(b.x, rtl), 0);
  if (total <= budget) return { blocs: blocs.flat(), poids: total, extraits: false };
  const part = Math.max(PART, budget / blocs.length), pris = []; let reste = budget;
  for (const i of repartis(blocs.length)) {
    let ici = 0, k = 0;
    for (const b of blocs[i]) { const p = poids(b.x, rtl); if (p > reste || (k && ici + p > part)) break; ici += p; reste -= p; k++; }
    pris[i] = blocs[i].slice(0, k);
    if (reste < 60) break;
  }
  return { blocs: pris.flat(), poids: budget - reste, extraits: true };
}

// Réunit les tafsirs d'une sourate. complet : toutes les sources ont répondu.
export async function reunir(n, langue) {
  if (!siteTransmissible()) return { documents: [], complet: false };      // droits d'usage par une IA non écrits par ces sites (_droits.js)
  const repondu = (await Promise.all(lues(langue).map(async s => {
    try { return { s, ...await s.lire(n) }; }
    catch (e) { console.error('[savants]', s.nom, e.message); return null; }
  }))).filter(Boolean), lus = repondu.filter(r => r.passages.length);
  let reste = TOTAL; const documents = [];
  lus.forEach(({ s, passages, version }, i) => {
    const c = choisir(passages, s.rtl, i ? reste / (lus.length - i) : Math.min(CONCIS, reste)); reste -= c.poids;
    if (c.blocs.length) documents.push({ nom: N.rtl(langue) ? s.arabe : s.nom, source: s.site, version, rtl: s.rtl, langue: s.langue, extraits: c.extraits, blocs: c.blocs });
  });
  return { documents, complet: repondu.length === lues(langue).length };
}
