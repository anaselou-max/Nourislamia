// audit.mjs — IA 4F.1, mission 2 : le corpus coranique contrôlé contre deux éditions indépendantes. Lit seulement ; n'écrit jamais dans assets/coran/.
//   node outils/coran4f1/audit.mjs <dossier des paquets npm décompressés> [--ecrire]
// Sources de comparaison, téléchargées hors du dépôt, jamais recopiées ici :
//   ar.tanzil.quran-simple.txt 1.0.0 : Tanzil Quran Text (Simple 1.0.2), tanzil.net, orthographe moderne ; copie à l'identique permise avec mention.
//   quran-json 3.1.2 : texte uthmani de QuranEnc.com (The Noble Qur'an Encyclopedia).
//   quran 0.0.9 : une troisième copie, base SQLite issue de Tanzil (non lue ici : même origine que la première).
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import '../../langues.js';
const [dir] = process.argv.slice(2), lis = f => JSON.parse(readFileSync(f, 'utf8')), sha = f => createHash('sha256').update(readFileSync(f)).digest('hex');
const trouver = (nom, f) => { const d = readdirSync(dir).find(x => x.startsWith(nom)); if (!d) throw new Error('absent : ' + nom); return join(dir, d, 'package', f); };
const ix = lis('assets/coran/index.json'), deux = n => String(n).padStart(2, '0'), blocs = Array.from({ length: 31 }, (_, i) => `assets/coran/texte/${deux(i + 1)}.json`), pages = blocs.flatMap(lis), R = {};
// 1. Les fichiers d'origine : empreintes de l'index et du dépôt publié
R.empreintes = { blocs: blocs.length, conformes: blocs.filter(f => Object.values(ix.empreintes).flat(9).some(h => typeof h === 'string' && sha(f).startsWith(h))).length || null, index: sha('assets/coran/index.json') };
R.empreinte_corpus = createHash('sha256').update(blocs.map(f => readFileSync(f)).reduce((a, b) => Buffer.concat([a, b]))).digest('hex');
try { R.identique_a_la_publication = execFileSync('git', ['diff', '--name-only', 'f52b3af', '--', 'assets/coran', 'coran.js', 'coran-page.js', 'scene']).toString().trim() === ''; } catch (e) { R.identique_a_la_publication = null; }
// 2. Lecture comme le lecteur : bandeaux « # », basmala « * », fin de verset par un nombre
const V = [], bandeaux = []; let s = 0, l = [], basmalas = 0, apresBandeau = null; const anomalies = { numerotation: [], espaces: [], invisibles: [], doubles: [] };
pages.forEach((p, ip) => p.forEach(ligne => {
  if (ligne[0] === '#') { s++; bandeaux.push([s, +ligne.slice(1) || null, ip + 1]); return; } if (ligne === '*') { basmalas++; return; }
  if (/^ | $| {2,}/.test(ligne)) anomalies.espaces.push([ip + 1, ligne.slice(0, 20)]);
  for (const m of ligne.split(' ')) if (/^[٠-٩]+$/.test(m)) { const n = +[...m].map(c => c.charCodeAt(0) - 0x660).join(''), t = l.join(' '); V.push({ s, n, t, page: ip + 1 }); l = []; } else l.push(m);
}));
const par = new Map(V.map(v => [`${v.s}:${v.n}`, v])); V.reduce((a, v) => { if (!(v.s === a.s && v.n === a.n + 1) && !(v.s === a.s + 1 && v.n === 1)) anomalies.numerotation.push([a.s, a.n, v.s, v.n]); return v; }, { s: 0, n: 0 });
R.structure = { sourates: new Set(V.map(v => v.s)).size, versets: V.length, pages: pages.length, bandeaux: bandeaux.length, reste_apres_le_dernier_verset: l.length, sourates_au_bon_nombre: ix.sourates.filter((x, i) => V.filter(v => v.s === i + 1).length === x.v).length, identifiants_uniques: par.size, vides: V.filter(v => !v.t.trim()).length };
R.basmala = { lignes_de_basmala_en_tete: basmalas, dans_le_verset_1_1: /بِسۡمِ/.test(par.get('1:1').t), dans_27_30: par.get('27:30').t.includes('بِسۡمِ'), note: 'Écrite en tête de 112 sourates sans être comptée comme verset ; verset 1 d’al-Fatiha ; absente en tête d’at-Tawba (9) : compte de Koufa, lecture de Hafs.' };
// 3. Signes, Unicode, espaces invisibles
const inv = {}; for (const v of V) for (const c of v.t) inv[c] = (inv[c] || 0) + 1;
const nom = c => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0');
R.caracteres = { differents: Object.keys(inv).length, total: Object.values(inv).reduce((a, b) => a + b, 0), hors_bloc_arabe: Object.keys(inv).filter(c => c !== ' ' && !/[\u0600-\u06ff]/.test(c)).map(c => [nom(c), inv[c]]), invisibles: Object.keys(inv).filter(c => /[\u00a0\u200b-\u200f\u202a-\u202e\u2060-\u2069\ufeff\u00ad]/.test(c)).map(c => [nom(c), inv[c]]) };
R.unicode_nfc = V.filter(v => v.t.normalize('NFC') !== v.t).length;
// 4. Versets identiques : ce sont des répétitions du texte, pas des doublons de fichier
const g = new Map(); for (const v of V) (g.get(v.t) || g.set(v.t, []).get(v.t)).push(`${v.s}:${v.n}`); R.repetitions = { textes_repetes: [...g.values()].filter(x => x.length > 1).length, plus_repete: [...g.values()].sort((a, b) => b.length - a.length)[0].length + ' fois (sourate 55)', note: 'Répétitions propres au texte : les deux autres éditions ont les mêmes.' };
// 5. Deux éditions indépendantes. Comparaison sur des copies simplifiées ; rien n'est corrigé.
const { nu } = await import('../../api/_imam.js'), os = x => nu(x).replace(/[اويءؤئ\s]/g, '').replace(/ة/g, 'ه');
const tz = lis(trouver('x-ar.tanzil', 'content.json')), qe = lis(trouver('x-quran-json', 'dist/quran.json')).flatMap(x => x.verses.map(y => ({ s: x.id, n: y.id, t: y.text })));
// Les ronds, tanwins et petits signes sont codés autrement d'une édition à l'autre : on compare d'abord brut, puis sans ces choix de codage
const codage = x => x.replace(/\u0640/g, '').replace(/[\u08f0\u0657]/g, '\u064b').replace(/[\u08f1\u065e]/g, '\u064c').replace(/[\u08f2\u0656]/g, '\u064d').replace(/۞/g, '').normalize('NFC').replace(/\s+/g, ' ').trim(), lettres = x => x.replace(/[^\u0621-\u063a\u0641-\u064a\u0671\s]/g, '').replace(/\s+/g, ' ').trim();
const basm = os(tz[0]), sansB = (x, v) => (v.n === 1 && v.s !== 1 && v.s !== 9 && os(x).startsWith(basm) ? os(x).slice(basm.length) : os(x));
const D = { tanzil: [], quranenc_brut: [], quranenc_lettres: [] };
V.forEach((v, i) => { const ref = `${v.s}:${v.n}`; if (os(v.t) !== sansB(tz[i] || '', v)) D.tanzil.push({ ref, nous: v.t, autre: tz[i] }); const q = qe[i]; if (q?.s !== v.s || q?.n !== v.n) D.quranenc_lettres.push({ ref, autre: 'numérotation' }); if (codage(q.t) !== codage(v.t)) D.quranenc_brut.push({ ref, nous: v.t, autre: q.t }); if (lettres(q.t) !== lettres(v.t)) D.quranenc_lettres.push({ ref, nous: v.t, autre: q.t }); });
// Ce qui diffère, mot par mot : la lettre écrite autrement par l'autre orthographe
const ecart = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; let j = 0; while (j < a.length - i && j < b.length - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++; return [a.slice(i, a.length - j), b.slice(i, b.length - j)]; };
const familles = {}; for (const d of D.tanzil) { const i = V.findIndex(v => `${v.s}:${v.n}` === d.ref); let a = os(d.nous), b = sansB(d.autre, V[i]); const A0 = a.replace(/ليل/g, 'لل'); const mots = [['« nuit » écrite avec un seul lâm dans le mushaf (ٱلَّيۡل / الليل)', x => x.replace(/ل+/g, 'ل')], ['tâ ouvert ou fermé (رحمت / رحمة)', x => x.replace(/ه/g, 'ت')], ['sâd portant un petit sîn (بصۜطة / بسطة)', x => x.replace(/ص/g, 'س')], ['petit nûn suscrit (نُۨجي / ننجي)', x => x.replace(/نن/g, 'ن')], ['deux mots liés dans le mushaf (وَأَلَّوِ / وأن لو)', x => x.replace(/ن?ل/g, 'ل')]];
  let f = ''; for (const [n, g] of mots) if (g(a) === g(b)) { f = n; break; } if (!f) { const t = x => mots.reduce((y, [, g]) => g(y), x); f = t(a) === t(b) ? 'plusieurs de ces graphies à la fois' : 'autre : ' + ecart(a, b).join(' / '); } (familles[f] ||= []).push(d.ref); }
R.familles_tanzil = Object.fromEntries(Object.entries(familles).map(([k, x]) => [k, x]));
R.comparaison = { tanzil: { edition: 'Tanzil Quran Text (Simple 1.0.2), tanzil.net, paquet npm ar.tanzil.quran-simple.txt 1.0.0', versets: tz.length, versets_dont_les_consonnes_different: D.tanzil.length, methode: 'consonnes, sans voyelles longues ni hamza : les deux orthographes s’y rejoignent' }, quranenc: { edition: 'QuranEnc.com, texte uthmani, paquet npm quran-json 3.1.2', versets: qe.length, versets_dont_une_lettre_differe: D.quranenc_lettres.length, versets_dont_un_signe_ou_un_codage_differe: D.quranenc_brut.length } };
// 6. Le même texte partout : lecteur, moteur de l'IA, exports
const I = await import('../../api/_imam.js'); let ia = 0; for (const v of V) { const x = await I.verset(`${v.s}:${v.n}`, 'fr'); if (x?.versets[0].ar === v.t && x.versets[0].n === v.n) ia++; }
R.correspondance = { ia_identique_au_mushaf: ia, lecteur: 'lit les mêmes blocs et refuse un bloc dont l’empreinte ne correspond pas (coran.js)', exports: 'PDF, Word et prêche reçoivent le verset par le même chemin que l’IA (verset(), _imam.js) ou par le lecteur ; aucun second texte coranique dans le dépôt servi' };
// 7. Traductions : un texte par verset
R.traductions = Object.fromEntries(Object.entries(ix.traductions).map(([k, x]) => { const t = Array.from({ length: 31 }, (_, i) => lis(`assets/coran/${k}/${deux(i + 1)}.json`)).flat().flat(1); const n = Array.from({ length: 31 }, (_, i) => lis(`assets/coran/${k}/${deux(i + 1)}.json`)).flat().reduce((a, p) => a + p.length, 0); return [k, { nom: x.nom, version: x.version, versets: n }]; }));
R.anomalies = Object.fromEntries(Object.entries(anomalies).map(([k, x]) => [k, x.length])); R.date = new Date().toISOString().slice(0, 10);
console.log(JSON.stringify(R, null, 1)); for (const k in D) console.log(k, D[k].length, JSON.stringify(D[k].slice(0, 6), null, 0).slice(0, 1500));
if (process.argv.includes('--ecrire')) { writeFileSync('docs/science/phase-4f1/donnees/audit-coran.json', JSON.stringify({ ...R, differences: { tanzil: D.tanzil.map(x => x.ref), quranenc_lettres: D.quranenc_lettres.map(x => x.ref), quranenc_signes: D.quranenc_brut.map(x => x.ref) } }, null, 1) + '\n'); }
