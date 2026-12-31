// attributions-hadith.js — À qui revient un degré ? Le même contrôle sert au lecteur, au serveur et à l'IA.
// La base importée (quranlab, copie de hadith-api) met sous le nom de l'éditeur d'un livre des jugements d'al-Albani que Shamela a ajoutés à son édition,
// et sous le nom de Bashar Awad Maarouf la phrase d'at-Tirmidhi lui-même. Preuves : docs/science/biblio-01b1/README.md.
// Ce qui n'est pas démontré n'est ni affiché, ni distribué ; l'original du fournisseur reste entier dans outils/bibliotheque/sources/. Un nom absent de cette table n'attribue jamais rien.
import { CONTRAIRES, ABSENTS, RESERVES, PROBABLES, DOUBLES } from './attributions-donnees.js';
// A documentée · B probable · C non démontrée · D contradictoire · E démontrée incorrecte
const SOURCES = new Map(Object.entries({
  abudawud: { 'Al-Albani': 'A', 'Shuaib Al Arnaut': 'A', 'Zubair Ali Zai': 'C', 'Muhammad Muhyi Al-Din Abdul Hamid': 'E' },
  tirmidhi: { 'Al-Albani': 'A', 'Zubair Ali Zai': 'B', 'Ahmad Muhammad Shakir': 'E', 'Bashar Awad Maarouf': 'E' },
  nasai: { 'Al-Albani': 'A', 'Zubair Ali Zai': 'B', 'Abu Ghuddah': 'E' },
  ibnmajah: { 'Al-Albani': 'A', 'Shuaib Al Arnaut': 'A', 'Zubair Ali Zai': 'B', 'Muhammad Fouad Abd al-Baqi': 'E' }
}).map(([b, o]) => [b, new Map(Object.entries(o))]));
const ranger = s => new Set(String(s || '').split(' ').filter(Boolean)), prets = new Map();
const liste = (T, b, nom) => { const k = `${T === CONTRAIRES ? 'c' : T === ABSENTS ? 'a' : T === PROBABLES ? 'p' : T === DOUBLES ? 'd' : 'r'}/${b}/${nom}`; if (!prets.has(k)) prets.set(k, ranger(T[b]?.[nom])); return prets.get(k); };
const lire = ref => { const m = /^([a-z]+):(\d+)(~\d+)?/.exec(typeof ref === 'string' ? ref : ''); return m && SOURCES.has(m[1]) ? [m[1], m[2], m[2] + (m[3] || '')] : null; };
export function statut(ref, nom) {
  const r = lire(ref); if (!r) return 'C'; const [b, n, i] = r, s = SOURCES.get(b).get(nom) || 'C'; if (s !== 'A' && s !== 'B') return s; if (liste(DOUBLES, b, nom).has(i)) return 'C';      // i : le récit lui-même, quand deux portent ce numéro
  return liste(CONTRAIRES, b, nom).has(n) ? 'D' : liste(ABSENTS, b, nom).has(n) ? 'C' : liste(PROBABLES, b, nom).has(n) ? 'B' : s;
}
// Le verdict imprimé ne vaut pas pour tout le texte, et la base a perdu cette précision
export const reserve = (ref, nom = 'Al-Albani') => { const r = lire(ref); return !!r && liste(RESERVES, r[0], nom).has(r[1]); };
export const famille = d => (/da.?if|weak|munkar|mawdu|maudu|shadh|batil|maalul/i.test(d) ? 'faible' : /sahih|hasan/i.test(d) ? 'accepte' : '');
// degres : [[nom, degré], …] tels que la base les donne, ou déjà triés par outils/bibliotheque/publier-degres.mjs ; caches : [avis retirés du fichier, l'un allait dans un autre sens]. « consensus » reste vide : plusieurs avis ne font jamais un accord général.
export function jugements(ref, degres, caches) {
  const l = (Array.isArray(degres) ? degres : []).filter(x => Array.isArray(x) && typeof x[0] === 'string' && x[0] && typeof x[1] === 'string' && /[a-z]/i.test(x[1])), avis = [], vus = new Set(), doutes = [];
  for (const [nom, degre] of l) { const s = statut(ref, nom); if (s === 'C' || s === 'D') doutes.push(famille(degre)); if ((s !== 'A' && s !== 'B') || vus.has(nom)) continue; vus.add(nom); avis.push({ nom, degre, probable: s === 'B', reserve: reserve(ref, nom) }); }
  const montres = new Set(avis.map(x => famille(x.degre)).filter(Boolean));      // un avis caché qui allait dans l'autre sens est signalé : son absence ne doit pas ressembler à un accord
  return { avis, contraire: !!caches?.[1] || doutes.some(f => f && montres.size && !montres.has(f)), ecartes: (caches?.[0] || 0) + new Set(l.map(x => x[0])).size - avis.length, temoins: avis.length, divergence: new Set(avis.map(x => famille(x.degre)).filter(Boolean)).size > 1, reserve: avis.some(x => x.reserve), consensus: null };
}
// Où relire le jugement complet : un lien vers l'édition, jamais une copie de son texte
const EDITIONS = { 'Al-Albani': { abudawud: 1726, tirmidhi: 1435, nasai: 829, ibnmajah: 1198 }, 'Shuaib Al Arnaut': { abudawud: 117359, ibnmajah: 98138 } };
// Ce que le lecteur voit sous un hadith. u : textes de la langue ; reserves : jugements arabes complets que nous pouvons montrer, { 'abudawud:73': '…' }.
// Un degré à réserve ne s'écrit jamais sans elle ; une attribution probable le dit avant le degré ; sans avis établi, l'app ne laisse entendre ni force ni faiblesse.
export function bloc(ref, degres, { caches, u, esc, deuxPoints = ' : ', virgule = ', ', reserves = {}, chiffres = String }) {
  const J = jugements(ref, degres, caches), r = lire(ref), detail = a => {
    const ar = a.nom === 'Al-Albani' && r && reserves[r[0] + ':' + r[1]], e = r && EDITIONS[a.nom]?.[r[0]];
    return `<details class="lv-reserve"><summary>${esc(u.lireReserve)}</summary>${ar ? `<p class="ar" lang="ar" dir="rtl">${esc(ar)}</p><p>${esc(u.arabeSeul)}</p>` : `<p>${esc(u.avisReserve)}</p>`}${e ? `<p><a href="https://shamela.ws/book/${e}" target="_blank" rel="noopener noreferrer">${esc(u.consulter.replace('{n}', chiffres(r[1])))}</a></p>` : ''}</details>`;
  };
  const avis = J.avis.map(a => `<li><bdi>${esc(a.nom)}</bdi>${a.probable ? ` <small>(${esc(u.avisProbable)})</small>` : ''}${deuxPoints}<bdi>${esc(a.degre)}</bdi>${a.reserve ? `${virgule}${esc(u.avecReserve)}${detail(a)}` : ''}</li>`).join('');
  return `<div class="lv-degres">${avis ? `<strong>${esc(u.degres)}${J.divergence ? ` · ${esc(u.avisDifferents)}` : ''}</strong><ul>${avis}</ul>` : `<p>${esc(u.nonEtabli)}</p>`}${avis && J.ecartes ? `<p>${esc(u.avisEcartes)}${J.contraire ? ` ${esc(u.avisContraire)}` : ''}</p>` : ''}</div>`;
}
// Une réponse gardée sur l'appareil avant la correction : seule la ligne du degré est revue, à l'affichage ; la copie d'origine reste telle quelle. u : textes de l'Espace Imam.
export const revoir = (texte, u) => String(texte || '').replace(/^(- \*\*[^\n]*?\*\* )([^\n]*)(\n- [^\n]*\(sunnah\.com\/([a-z]+:\w+)\))/gm, (tout, tete, degre, suite, ref) => {
  const r = lire(ref); if (!r) return tout; const s = statut(ref, 'Al-Albani'); if (s !== 'A' && s !== 'B') return tete + u.degreInconnu + suite;
  const notes = [s === 'B' && u.probable, reserve(ref) && u.reserve].filter(x => x && !degre.includes(x)); return tete + degre + (notes.length ? ` (${notes.join(' ; ')})` : '') + suite;
});
