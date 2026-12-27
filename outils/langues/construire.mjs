// outils/langues/construire.mjs — Contrôle les fichiers de langue, puis met à jour les blocs calculés :
//   • langues.js : empreinte de chaque fichier (elle change quand le texte change) et parties traduites ;
//   • vercel.json : empreintes des scripts autorisés ;
//   • index.html : copie du registre et des textes français, pour que la page s'affiche sans attendre le réseau.
// À lancer après chaque modification de langues/, contenus/, assets/rites/, assets/arabe/textes/ assets/imam/textes/, assets/memoire/textes/, assets/livres/textes/ ou assets/plus/ :
//   node outils/langues/construire.mjs             écrit
//   node outils/langues/construire.mjs --verifier  n'écrit rien, échoue si quelque chose n'est pas à jour (tests)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../../langues.js';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const N = globalThis.NOUR_LANGUES;
const lire = f => (existsSync(join(RACINE, f)) ? readFileSync(join(RACINE, f), 'utf8') : null);
const json = f => { const t = lire(f); try { return t && JSON.parse(t); } catch (e) { throw new Error(f + ' : ' + e.message); } };
const empreinte = f => createHash('sha256').update(readFileSync(join(RACINE, f))).digest('hex').slice(0, 8);

// Aplatit un objet : { 'menu.coran': 'Le Coran', … }
const plat = (o, p = '', r = {}) => {
  for (const [k, v] of Object.entries(o)) (v && typeof v === 'object' ? plat(v, p + k + '.', r) : (r[p + k] = v));
  return r;
};
const reperes = s => (String(s).match(/\{\w+\}|<\/?\w+>|&\w+;/g) || []).sort().join(' ');
const PLURIEL = /\.(zero|one|two|few|many|other)$/;

// Textes de l'interface : mêmes clés, mêmes repères {…} et mêmes balises que le français
export function controlerTextes(code, t, fr) {
  const a = plat(fr), b = plat(t), e = [];
  for (const k of Object.keys(b)) {
    const modele = a[k] ?? (PLURIEL.test(k) ? a[k.replace(PLURIEL, '.other')] : undefined);
    if (modele === undefined) e.push(`${code} : clé inconnue ${k}`);
    else if (typeof b[k] !== 'string' || !b[k].trim()) e.push(`${code} : ${k} est vide`);
    else if (!(PLURIEL.test(k) && !b[k].includes('{n}')) && reperes(modele) !== reperes(b[k])) e.push(`${code} : ${k} n'a pas les mêmes repères (${reperes(modele)} / ${reperes(b[k])})`);
  }
  const manquent = Object.keys(a).filter(k => !(k in b) && !(PLURIEL.test(k) && !k.endsWith('.other')));
  if (manquent.length && N.LANGUES[code].etat !== 'ebauche') e.push(`${code} : ${manquent.length} textes manquent (${manquent.slice(0, 5).join(', ')}…)`);
  return { erreurs: e, manquent };
}

// Contenus : une partie n'est proposée que si elle est complète
function parties(code, commun, fr, ffr) {
  const p = [], e = [], c = json(`contenus/${code}.json`), f = json(`contenus/fiches/${code}.json`), r = json(`assets/rites/${code}.json`), s = json(`contenus/sourates/${code}.json`);
  const plein = v => (typeof v === 'string' ? !!v.trim() : Array.isArray(v) ? v.length && v.every(plein) : v && typeof v === 'object' ? Object.values(v).every(plein) : false);
  const memesCles = (a, b) => JSON.stringify(Object.keys(a).sort()) === JSON.stringify(Object.keys(b || {}).sort());
  if (c) {
    const boites = ['mots', 'siecles', 'degres', 'livres', 'rubriques'].filter(k => !c[k] || !memesCles(fr[k], c[k]) || !plein(c[k]));
    if (boites.length) e.push(`contenus/${code}.json : incomplet (${boites.join(', ')})`); else p.push('mots');
    if (c.hadiths && c.hadiths.length) { if (c.hadiths.length === commun.hadiths.length && plein(c.hadiths)) p.push('hadiths'); else e.push(`contenus/${code}.json : hadiths incomplets`); }
    if (c.sources && Object.keys(c.sources).length) { if (memesCles(fr.sources, c.sources) && plein(c.sources)) p.push('sources'); else e.push(`contenus/${code}.json : sources incomplètes`); }
    if (c.sujets && Object.keys(c.sujets).length) {
      const juste = memesCles(fr.sujets, c.sujets) && Object.entries(c.sujets).every(([k, s]) => plein(s) && s.s.length === fr.sujets[k].s.length);
      if (juste) p.push('sujets'); else e.push(`contenus/${code}.json : sujets incomplets`);
    }
    for (const n of Object.keys(c.noms || {})) if (!connus(commun).has(n)) e.push(`contenus/${code}.json : nom inconnu « ${n} »`);
  }
  if (f) { if (memesCles(commun.fiches, f) && Object.entries(f).every(([k, x]) => x.length === (commun.fiches[k].chaine ? 6 : 7) && x.every((y, i) => plein(y) !== ((i === 3 || i === 6) && !ffr[k][i])))) p.push('fiches'); else e.push(`contenus/fiches/${code}.json : fiches incomplètes`); }
  if (r) {                                                  // en arabe, les hadiths et les invocations se lisent sans traduction, et un verset porte le nom de sa sourate
    const sans = ({ sens, paroles, sourates, ...o }) => o, entier = json('assets/rites/fr.json'), m = code === 'ar' ? sans(entier) : entier, x = code === 'ar' ? sans(r) : r;
    const forme = o => (o && typeof o === 'object' ? (Array.isArray(o) ? '[' + o.map(forme) + ']' : '{' + Object.keys(o).sort().map(k => k + ':' + forme(o[k])) + '}') : 's'); if (forme(m) === forme(x)) p.push('rites'); else e.push(`assets/rites/${code}.json : structure différente du français`);
  }
  for (const [partie, dossier] of [['arabe', 'assets/arabe/textes'], ['imam', 'assets/imam/textes'], ['memoire', 'assets/memoire/textes'], ['plus', 'assets/plus'], ['livres', 'assets/livres/textes']]) {
    const a = json(`${dossier}/${code}.json`); if (!a) continue;
    const x = controlerTextes(code, a, json(`${dossier}/fr.json`)); if (x.erreurs.length || x.manquent.length) e.push(`${dossier}/${code}.json : ${[...x.erreurs, ...x.manquent].slice(0, 4).join(' ; ')}`); else p.push(partie);
  }
  if (s) { if (s.length === 114 && s.every(x => x.length === 2 && x.every(y => typeof y === 'string' && y.trim() === y && y))) p.push('sourates'); else e.push(`contenus/sourates/${code}.json : il faut 114 noms, chacun avec son sens`); }
  return { p, e };
}
// Tous les noms propres du catalogue : titres, auteurs, rapporteurs
let vus;
export function connus(commun) {
  if (vus) return vus;
  vus = new Set();
  for (const l of Object.values(commun.sources)) for (const [n, a] of l) { vus.add(n); vus.add(a); }
  const chaines = [...commun.hadiths, ...Object.values(commun.sujets), ...Object.values(commun.fiches)].map(x => x.chaine || []);
  for (const m of chaines.flat()) if (!/^[@#…]/.test(m)) for (const x of m.split(/[+,]/)) vus.add(x.replace(/\|\w$|\[\w+\]$| n°.*$/g, ''));
  return vus;
}

// Remplace le contenu d'un bloc /*<nom>*/ … /*</nom>*/
const bloc = (texte, nom, contenu) => {
  const a = `/*<${nom}>*/`, b = `/*</${nom}>*/`, i = texte.indexOf(a), j = texte.indexOf(b);
  if (i < 0 || j < i) throw new Error('bloc introuvable : ' + nom);
  return texte.slice(0, i + a.length) + contenu + texte.slice(j);
};
const enScript = s => s.replace(/<\//g, '<\\/').replace(/<!--/g, '<\\!--');

export function construire() {
  const erreurs = [], manques = {}, fr = json('langues/fr.json'), commun = json('contenus/commun.json'), cfr = json('contenus/fr.json'), ffr = json('contenus/fiches/fr.json');
  // Tous les nombres annoncés dans l'app viennent d'ici : ils sont comptés dans le catalogue, jamais écrits à la main
  const rubriques = Object.fromEntries(Object.entries(commun.sources).map(([k, l]) => [k, l.length]));
  const fichiers = { commun: empreinte('contenus/commun.json'), nombres: { sources: Object.values(rubriques).reduce((a, n) => a + n, 0), hadiths: commun.hadiths.length, tafsirs: commun.sources.coran.filter(s => s[0].startsWith('Tafsir ')).length, ...rubriques } };
  for (const code of N.CODES) {
    const t = json(`langues/${code}.json`);
    if (!t) { if (N.publiee(code)) erreurs.push(`langues/${code}.json manque`); continue; }
    const c = controlerTextes(code, t, fr); erreurs.push(...c.erreurs); if (c.manquent.length) manques[code] = c.manquent;
    const { p, e } = parties(code, commun, cfr, ffr); erreurs.push(...e);
    const x = fichiers[code] = { t: empreinte(`langues/${code}.json`) };
    if (lire(`contenus/${code}.json`)) x.c = empreinte(`contenus/${code}.json`);
    if (lire(`contenus/fiches/${code}.json`)) x.f = empreinte(`contenus/fiches/${code}.json`);
    if (lire(`assets/rites/${code}.json`)) x.r = empreinte(`assets/rites/${code}.json`);
    if (lire(`assets/arabe/textes/${code}.json`)) x.a = empreinte(`assets/arabe/textes/${code}.json`);
    if (lire(`assets/imam/textes/${code}.json`)) x.i = empreinte(`assets/imam/textes/${code}.json`);
    if (lire(`assets/memoire/textes/${code}.json`)) x.m = empreinte(`assets/memoire/textes/${code}.json`);
    if (lire(`assets/livres/textes/${code}.json`)) x.l = empreinte(`assets/livres/textes/${code}.json`);
    if (lire(`assets/plus/${code}.json`)) x.p = empreinte(`assets/plus/${code}.json`);
    if (lire(`contenus/sourates/${code}.json`)) x.s = empreinte(`contenus/sourates/${code}.json`);
    x.parties = ['textes', ...p];
  }
  const registre = bloc(lire('langues.js'), 'fichiers', 'const FICHIERS = ' + JSON.stringify(fichiers) + ';');
  const page = bloc(bloc(lire('index.html'), 'registre', '\n' + enScript(registre)), 'fr', 'const FR = ' + enScript(JSON.stringify(fr)) + ';');
  // Seuls les scripts écrits dans nos pages ont le droit de s'exécuter : leurs empreintes sont dans l'en-tête de sécurité
  const scripts = [page, lire('export.js'), lire('imam-document.js')].flatMap(t => [...t.matchAll(/<script>([\s\S]*?)<\\?\/script>/g)].map(m => m[1]));
  const surs = [...new Set(scripts.map(s => `'sha256-${createHash('sha256').update(s).digest('base64')}'`))].join(' ');
  const vercel = lire('vercel.json').replace(/script-src [^;]*;/, `script-src 'self' ${surs};`);
  return { erreurs, manques, fichiers, sorties: { 'langues.js': registre, 'index.html': page, 'vercel.json': vercel } };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { erreurs, manques, fichiers, sorties } = construire(), verifier = process.argv.includes('--verifier');
  for (const e of erreurs) console.error('✗ ' + e);
  if (erreurs.length) process.exit(1);
  let perimes = 0;
  for (const [f, t] of Object.entries(sorties)) if (lire(f) !== t) { perimes++; if (verifier) console.error('✗ ' + f + ' n\'est pas à jour : lance node outils/langues/construire.mjs'); else { writeFileSync(join(RACINE, f), t); console.log('écrit : ' + f); } }
  if (verifier && perimes) process.exit(1);
  for (const [c, x] of Object.entries(fichiers)) if (x.parties) console.log(c.padEnd(8), N.LANGUES[c].etat.padEnd(10), x.parties.join(' '), manques[c] ? `· ${manques[c].length} textes repris du ${N.LANGUES[c].secours[0]}` : '');
}
