// CORAN 04H : un seul registre des copies numériques qui s'écartent du mushaf. Il ne corrige rien et n'écrit aucun texte fautif : lieu, place, longueur et empreinte suffisent à retrouver le passage.
// node outils/coran-04h/registre.mjs <sortie.csv> [dossier des sept autres lectures, hors du dépôt]
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fautives } from '../../coran-garde.js';
import { lots, parties } from '../../livres-donnees.js';
const R = new URL('../../', import.meta.url).pathname; process.chdir(R); console.warn = () => {};
const csv = f => { const t = readFileSync(R + f, 'utf8').replace(/^\ufeff/, ''), L = []; let l = [''], q = false; for (let i = 0; i < t.length; i++) { const c = t[i]; if (q) { if (c === '"') { if (t[i + 1] === '"') l[l.length - 1] += t[++i]; else q = false; } else l[l.length - 1] += c; } else if (c === '"') q = true; else if (c === ',') l.push(''); else if (c === '\n') { L.push(l); l = ['']; } else if (c !== '\r') l[l.length - 1] += c; } if (l.length > 1) L.push(l); const [h, ...r] = L; return r.map(x => Object.fromEntries(h.map((k, i) => [k, x[i] ?? '']))); };
const blocs = new Map(), lire = f => { if (!blocs.has(f)) blocs.set(f, JSON.parse(gunzipSync(readFileSync(R + 'assets/livres/' + f)))); return blocs.get(f); };
const sha = x => createHash('sha256').update(x).digest('hex');
const nus = t => t.normalize('NFC').replace(/[\u0610-\u061a\u0640\u064b-\u0655\u0670\u06d6-\u06ed\u08d0-\u08ff]/g, '').replace(/[أإآٱٲ]/g, 'ا').replace(/ى/g, 'ي').match(/[\u0621-\u064a]+/g) || [];
const phase = process.argv[2] === '--mesure';
const passages = () => {
  const P = [], ajouter = (x, o) => { const f = x.fichier.replace(/^assets\/livres\//, ''), ref = (x.reference || x.lieu).replace(/^[a-z]+\//, ''), livre = f.split('/')[0], B = lire(f), i = B.findIndex(b => b[0] === ref), p = i < 0 ? null : (parties(B[i])[+x.paragraphe] ?? null), t = p?.slice(+x.place, +x.place + +x.longueur) || ''; P.push({ livre, ref, f, i, par: +x.paragraphe, place: +x.place, lon: +x.longueur, t, h: sha(t).slice(0, 16), ...o }); };
  for (const x of csv('docs/science/coran-04e/registre-87.csv')) ajouter(x, { id: x.identifiant, origine: '87', versets: x.verset_officiel, classe: 'démontrée', nature: x.nature_de_l_ecart, risque: '', empreinte: x.empreinte, protege: 'oui' });
  for (const x of csv('docs/science/coran-04g/registre-14.csv')) ajouter(x, { id: x.identifiant, origine: '14', versets: x.verset_officiel, classe: 'démontrée', nature: x.nature, risque: x.risque, empreinte: x.empreinte, protege: 'oui' });
  for (const x of csv('docs/science/coran-04g/passages-281.csv')) { const d = P.find(y => y.livre === x.livre && y.ref === x.reference && y.par === +x.paragraphe && y.place < +x.place + +x.longueur && y.place + y.lon > +x.place); if (d) { d.aussi = '281'; if (!d.risque) d.risque = x.risque; continue; } ajouter(x, { id: '', origine: x.classe !== 'démontrée' ? '111' : x.protege_par_la_version_minimale === 'oui' ? 'déjà couverte' : '155', versets: x.versets, classe: x.classe, nature: x.nature, risque: x.risque, protege: x.protege_par_la_version_minimale }); }
  return P;
};
if (phase) {      // même parcours que « Traduire ce passage », sans IA
  const { masquer } = await import('../../api/_traduire.js'), { unFonds } = await import('../../api/_livres.js'), { sansCopies } = await import('../../api/_ia.js'), F = await unFonds(), S = {};
  for (const [n, x] of passages().entries()) { if (x.i < 0 || !x.t) { S[n] = ['introuvable', '']; continue; } const e = F.registre.editions[x.livre], B = lire(x.f), L = lots(B).find(l => l.some(([i, k, a, b]) => i === x.i && k === x.par && x.place >= a && x.place < b)); if (!L) { S[n] = ['hors traduction', '']; continue; }
    const l = L.map(([i, k, a, b]) => ({ ref: B[i][0], t: parties(B[i])[k].slice(a, b) })), m = await masquer(l.map(y => ({ ...y })), e), q = L.findIndex(([i, k, a, b]) => i === x.i && k === x.par && x.place >= a && x.place < b), env = nus(sansCopies(m.textes)[q].replace(/⟦\d+⟧/g, ' ء ')).join(' '), W = nus(x.t), pas = Math.min(4, W.length); let part = false; for (let i = 0; i + pas <= W.length; i++) if ((' ' + env + ' ').includes(' ' + W.slice(i, i + pas).join(' ') + ' ')) part = true;
    if (x.protege === 'oui') part = fautives(sansCopies(m.textes)[q]).length > 0;      // une copie de la liste : est-ce la faute elle-même qui part ?
    const V = [...m.textes[q].matchAll(/⟦(\d+)⟧/g)].map(y => m.versets[y[1] - 1]).filter(v => { const w = nus(v[0]).join(' '); return W.length && w && (w.includes(W.slice(0, 3).join(' ')) || w.includes(W.slice(-3).join(' ')) || nus(x.t).join(' ').includes(w)); });
    S[n] = [F.registre.sources[e.s].d.traduction !== 'oui' ? 'livre jamais traduit' : part ? 'oui' : 'non', V.some(v => v[1] && v[0] !== '…') ? (process.env.NOUR_HYBRIDE ? 'partie exacte numérotée' : 'comme un verset numéroté') : V.some(v => v[0] === '…') ? 'remplacée par …' : V.length ? (process.env.NOUR_HYBRIDE ? 'entre guillemets, sans numéro' : 'comme un verset, sans numéro') : 'non']; }
  process.stdout.write(JSON.stringify(S)); process.exit();
}
const P = passages(), mesure = async h => JSON.parse((await promisify(execFile)('node', [new URL(import.meta.url).pathname, '--mesure'], { env: { ...process.env, NOUR_HYBRIDE: h }, maxBuffer: 1e8 })).stdout), [A, D] = await Promise.all([mesure(''), mesure('1')]);
// ── LES SUSPICIONS ── rangées par programme, d'après sept autres lectures si elles sont fournies. Aucune n'est dite « faute » : il faudrait l'imprimé.
const { corpus } = await import('../../api/_coran.js'), { versets, comptes } = await corpus(), rang = new Map(); { let k = 0; comptes.forEach((n, s) => { for (let a = 1; a <= n; a++) rang.set(`${s + 1}:${a}`, k++); }); }
const dos = process.argv[3], LECT = {}; if (dos) for (const n of ['warsh', 'qaloon', 'doori', 'soosi', 'qumbul', 'bazzi', 'shouba']) LECT[n] = JSON.parse(readFileSync(`${dos}/ara-quran${n}.json`)).quran.map(v => [v.chapter + ':' + v.verse, nus(v.text)]);
const fort = w => w.replace(/[اويءؤئ]/g, '').replace(/ة$/, 'ه');
function classer(x) {
  const bornes = x.versets.split('-'), d = rang.get(bornes[0]), f = rang.get(bornes[1] || bornes[0]), W = nus(x.t), n = x.nature; if (d === undefined || f < d) return ['impossible à trancher', 'deux endroits mêlés'];
  const H = versets.slice(Math.max(0, d - 1), f + 2).flatMap(v => nus(v[0])), FH = new Set(H.map(fort)), autres = W.filter(w => !H.includes(w)), vrais = autres.filter(w => !FH.has(fort(w)));
  const cle = [...new Set(bornes)].join('-'), L = Object.entries(LECT).filter(([, v]) => { const s = bornes[0].split(':')[0], B = v.filter(([r]) => r.split(':')[0] === s).flatMap(r => r[1]); return vrais.length && vrais.every(w => B.includes(w) && H.length); }).map(y => y[0]);
  if (L.length && vrais.length <= 2) { const proche = Object.keys(LECT).filter(k => L.includes(k)); return ['variante de lecture possible', `mot lu dans la même sourate chez ${proche.join(', ')} : à confirmer au même verset`]; }
  if (/mel|deux versets|forme d|verbe de|mot de|mots de|pronom de|cas de|negation de|ordre de/.test(n)) return ['paraphrase ou mémoire', 'formes de deux versets réunies : auteur, copiste ou saisie, rien ne départage'];
  if (/absent|raccourci|sautes/.test(n)) return ['citation partielle', 'un mot manque ; raccourci d’auteur ou oubli de saisie'];
  if (!vrais.length && autres.length) return ['graphie', 'mêmes lettres fortes, écriture différente'];
  if (/fa pour waw|waw pour fa|fa ajoute|fa de tete|ba ajoute|« mais »|ajoute/.test(n)) return ['différence éditoriale', 'particule de liaison avec la phrase de l’auteur'];
  if (/synonyme/.test(n)) return ['paraphrase ou mémoire', 'mot de même sens'];
  return ['impossible à trancher', 'un mot réel remplace un autre : il faut l’imprimé'];
}
const vu = new Map(), L = [['identifiant', 'origine', 'livre', 'lieu', 'fichier', 'paragraphe', 'place', 'longueur', 'empreinte', 'verset', 'classe', 'nature', 'rangement_des_suspicions', 'motif_du_rangement', 'risque', 'protegee_par_la_liste_101', 'envoyee_a_l_ia_minimale', 'affichee_minimale', 'envoyee_a_l_ia_hybride', 'affichee_hybride', 'attribuable_a_l_auteur']];
P.forEach((x, n) => { let id = x.id || 'CF-' + sha([x.livre, x.ref, x.par, x.place, x.h].join('|')).slice(0, 12); const k = vu.get(id) || 0; vu.set(id, k + 1); if (k) id += '-' + (k + 1); const [c, m] = x.origine === '111' ? classer(x) : ['', '']; L.push([id, x.origine, x.livre, x.ref, x.f, x.par, x.place, x.lon, x.empreinte || x.h, x.versets, x.classe, x.nature, c, m, x.risque || 'non classé', x.protege, ...A[n], ...D[n], 'non établi']); });
writeFileSync(process.argv[2], L.map(l => l.map(c => /[",\n]/.test(c) ? `"${String(c).replace(/"/g, '""')}"` : c).join(',')).join('\n') + '\n');
const T = {}; for (const l of L.slice(1)) { const o = T[l[1]] ||= { n: 0 }; o.n++; for (const [k, i] of [['envoi minimale', 16], ['affichage minimale', 17], ['envoi hybride', 18], ['affichage hybride', 19], ['risque', 14], ['rangement', 12]]) { (o[k] ||= {})[l[i]] = (o[k]?.[l[i]] || 0) + 1; } } console.log(JSON.stringify(T, null, 1)); process.exit();
