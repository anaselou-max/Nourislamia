// outils/qualite/reference.mjs — Photographie, sans IA ni dépense, ce que fait une version du code : contrôles, recherches, consignes.
//   node outils/qualite/reference.mjs [dossier du code] [sortie.json]
// Pour refaire la référence d'avant la V2 : git worktree add ../avant 1174944 ; node outils/qualite/reference.mjs ../avant avant.json
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { TROMPEURS } from './cas.mjs';

const racine = resolve(process.argv[2] || '.'), sortie = process.argv[3]; process.chdir(racine); console.warn = () => {};
const de = f => import(pathToFileURL(resolve(racine, f))), P = await de('api/_preuves.js'), I = await de('api/_imam.js'), L = await de('api/_livres.js'), C = await de('api/_consignes.js'), { MODELE } = await de('api/_ia.js');
const V = existsSync(resolve(racine, 'api/_verifier.js')) ? await de('api/_verifier.js') : null, empreinte = s => createHash('sha256').update(s).digest('hex').slice(0, 16);
export async function passer(t, { lang = 'fr', hadiths = new Map(), passages = new Map(), question = '' } = {}) {
  if (V) t = (await V.nettoyer(t, { lang, hadiths, passages, question })).texte;
  const f = P.poser(hadiths, lang, false, passages); return (await f.ajouter(t) + await f.finir()).trim();
}
const cas = []; for (const x of TROMPEURS) { const r = await passer(x.t, x); cas.push({ id: x.id, nom: x.nom, avant: x.t, apres: r, touche: r !== x.t.trim(), arrete: !x.sans.test(r) }); }
const RECHERCHES = ['الأعمال بالنيات', 'الدين النصيحة', 'لا ضرر ولا ضرار', 'التيمم الصعيد', 'آية الكرسي', 'ليلة القدر', 'صدقة الفطر', 'بني الإسلام على خمس', 'بر الوالدين', 'الطلاق ثلاثا', 'المسح على الخفين', 'صلاة الاستخارة', 'الربا', 'صلاة المسافر قصر', 'الحيض الصلاة', 'الميراث الفرائض'];
const recherches = {}; for (const q of RECHERCHES) recherches[q] = (await I.chercherHadiths(q, 7, true)).map(h => h.i);
const versets = {}; for (const q of ['كتب عليكم الصيام', 'يوصيكم الله في اولادكم', 'الطلاق مرتان', 'الربا']) versets[q] = await I.chercherVersets(q, 5);
const git = (...a) => { try { return execFileSync('git', a, { cwd: racine }).toString().trim(); } catch (e) { return ''; } };
const R = { commit: git('rev-parse', 'HEAD'), modifie: !!git('status', '--porcelain', 'api'), modele: MODELE, consignes: empreinte(await C.consignes('chat', 'fr')), consignesEn: empreinte(await C.consignes('chat', 'en')), fichiers: Object.fromEntries(['api/chat.js', 'api/_consignes.js', 'api/_preuves.js', 'api/_imam.js', 'api/imam.js', 'api/_livres.js', 'api/_ia.js'].map(f => [f, empreinte(readFileSync(f))])), recueil: (await I.recueil()).l.length, passages: [...(await L.passages(['14:7', '2:183'], 'fr')).keys()], trompeurs: { arretes: cas.filter(x => x.arrete).length, total: cas.length, cas }, recherches, versets };
if (sortie) writeFileSync(resolve(process.env.PWD || '.', sortie), JSON.stringify(R, null, 1) + '\n');
console.log(`${R.commit.slice(0, 7)} : ${R.trompeurs.arretes} cas trompeurs sur ${R.trompeurs.total} arrêtés sans rien laisser d'inventé`); for (const x of cas) console.log(x.arrete ? 'oui' : 'NON', x.id, x.nom, '→', JSON.stringify(x.apres.slice(0, 90)));
