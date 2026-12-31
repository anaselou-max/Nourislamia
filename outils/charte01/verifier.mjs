// verifier.mjs — Contrôle de CHARTE 01 : références retrouvées dans les livres du dépôt, renvois existants, registre et scénarios cohérents.
// Usage : node outils/charte01/verifier.mjs. Ne lit jamais les questions réservées, n'appelle aucune IA, ne change rien. Il ne juge aucune règle religieuse.
import { gunzipSync } from 'node:zlib';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const R = fileURLToPath(new URL('../../', import.meta.url)), D = R + 'docs/science/charte-01/', lire = f => JSON.parse(readFileSync(D + 'donnees/' + f)), fautes = [], dit = x => fautes.push(x);
const net = s => s.replace(/[\u064b-\u065f\u0670\u0640]/g, '').replace(/[إأآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/[ؤئ]/g, 'ي').replace(/[^\u0621-\u064a ]/g, ' ').replace(/ +/g, ' ');

const refs = lire('references.json').sources, ids = new Set(refs.map(x => x.id)); if (ids.size !== refs.length) dit('identifiant de référence en double');
const livres = Map.groupBy(refs.filter(x => x.livre), x => x.livre); let retrouves = 0;
for (const [livre, l] of livres) { const T = new Map(), d = `${R}assets/livres/${livre}/ar/`;
  for (const f of readdirSync(d)) for (const s of JSON.parse(gunzipSync(readFileSync(d + f)))) if (s[1] !== 'k') T.set(String(s[0]), net(s.slice(2, 5).filter(x => typeof x === 'string').join(' ')));
  for (const x of l) { const t = T.get(x.repere); if (!t) dit(`${x.id} : repère absent`); else if (!t.includes(net(x.mots_retrouves).trim())) dit(`${x.id} : mots absents de ce passage`); else retrouves++; } }

const fichiers = (d = D) => readdirSync(d).flatMap(f => statSync(d + f).isDirectory() ? fichiers(d + f + '/') : f.endsWith('.md') ? [d + f] : []), RE = /\b(?:RIS|BID|MUW|IBS|NUK|ILM|MAL|MAB|UMM|MUG|TAH|IIFA|UMI|UCA|IIUI|ILB|FIQ|ANS|HDT|BIB)-\d+(?::\d+)?/g, RG = /\bR-\d{2,3}\b/g;
const regles = existsSync(D + 'donnees/regles.json') ? lire('regles.json').regles : [], R_ = new Set(regles.map(x => x.id)); let renvois = 0;
const voir = (ou, t) => { for (const m of t.match(RE) || []) { renvois++; if (!ids.has(m)) dit(`${ou} : référence inconnue ${m}`); } for (const m of t.match(RG) || []) if (!R_.has(m)) dit(`${ou} : règle inconnue ${m}`); };
for (const f of fichiers()) { const t = readFileSync(f, 'utf8'); voir(f.slice(D.length), t); for (const [, l] of t.matchAll(/\]\((?!https?:|#)([^)#]+)/g)) if (!existsSync(f.replace(/[^/]+$/, '') + l)) dit(`${f.slice(D.length)} : lien cassé ${l}`); }
if (R_.size !== regles.length) dit('règle en double');
for (const r of regles) { for (const c of ['texte', 'nature', 'justification', 'controle', 'etat', 'limite', 'decision']) if (!r[c]) dit(`${r.id} : ${c} vide`); voir(r.id, JSON.stringify(r)); if (r.valide_par_une_personne !== false) dit(`${r.id} : validation humaine annoncée sans preuve`); }

let N = 0; if (existsSync(D + 'donnees/scenarios.json')) { const S = lire('scenarios.json').scenarios; N = S.length; const vus = new Set(), q = new Set(), mots = s => new Set(net(s).trim() ? net(s).trim().split(' ') : s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').match(/\p{L}{3,}/gu) || []);
  if (N < 120) dit(`${N} scénarios`);
  for (const s of S) { if (vus.has(s.id)) dit(`${s.id} en double`); vus.add(s.id); if (q.has(s.question)) dit(`${s.id} : question répétée`); q.add(s.question); for (const c of ['type', 'question', 'attendu', 'technique', 'humain']) if (!s[c]?.length) dit(`${s.id} : ${c} vide`); if (s.paire && !S.some(x => x.id !== s.id && x.paire === s.paire)) dit(`${s.id} : paire seule`); voir(s.id, JSON.stringify(s)); }
  // Les anciens jeux, s'ils sont donnés (NOUR_ANCIENS=dossier) ; tout fichier « reserve » est écarté avant ouverture
  if (process.env.NOUR_ANCIENS) { const vieux = []; const va = d => { for (const f of readdirSync(d)) { if (/r[eé]serve/i.test(f)) continue; const p = d + '/' + f; if (statSync(p).isDirectory()) va(p); else if (f.endsWith('.json')) { const o = x => { if (Array.isArray(x)) x.forEach(o); else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (/^(question|q|demande)$/.test(k) && typeof v === 'string' && v.length > 20) vieux.push(v); else o(v); }; try { o(JSON.parse(readFileSync(p))); } catch {} } } }; va(process.env.NOUR_ANCIENS);
    const V = [...new Set(vieux)].map(x => [x, mots(x)]); for (const s of S) { const a = mots(s.question); for (const [x, b] of V) { const c = [...a].filter(m => b.has(m)).length / Math.min(a.size, b.size); if (Math.min(a.size, b.size) > 4 && c >= .75) dit(`${s.id} : trop proche d'une ancienne question (${c.toFixed(2)}) : ${x.slice(0, 90)}`); } } console.log(`${V.length} anciennes questions comparées, fichiers réservés non ouverts`); } }
for (const f of fautes) console.log('✗ ' + f);
console.log(`${retrouves} passages retrouvés mot pour mot, ${refs.length} références, ${renvois} renvois, ${regles.length} règles, ${N} scénarios, ${fautes.length} faute(s). Contrôle technique, pas une validation religieuse.`); process.exit(fautes.length ? 1 : 0);
