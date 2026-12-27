// livres-donnees.js — Lire les livres de la bibliothèque (assets/livres/) : sommaire, passages, recherche. Le même code sert à la page et au serveur.
// Un livre est une suite de passages, chacun avec un identifiant stable (« 14:7 », « 2551 »). Les textes sont en blocs compressés, chargés au besoin.
// Rien n'est corrigé ici : la recherche compare des copies sans voyelles, le lecteur reçoit toujours le texte exact.
export const REF_LIVRE = /^([a-z]+)(?:\/([\w:~,-]{1,24}))?$/;

const SIGNE = /[\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u0300-\u036f\u200b-\u200f\u2066-\u2069]/, EGAUX = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي' };
const lettre = c => { if (SIGNE.test(c)) return ''; c = EGAUX[c] || c; if (c > '\u007f' && c < '\u0250') c = c.normalize('NFD')[0]; c = c.toLowerCase(); return /[\p{L}\p{N}\p{M}]/u.test(c) ? c : ' '; };
export const plier = s => { let r = ''; for (const c of s) { const x = lettre(c); if (x !== ' ' || (r && r.at(-1) !== ' ')) r += x; } return r.trim(); };
// Pour un titre ou un nom propre : « Boukhari », « Bukhârî » et « al-Bukhari » se valent ; « Saadi » et « as-Sa'di » aussi
export const sonne = s => plier(s.replace(/['’‘ʿʾ`]/g, '')).replace(/ou|oo/g, 'u').replace(/ee/g, 'i').replace(/dh/g, 'd').replace(/z/g, 'd').replace(/([a-z])\1/g, '$1');
// Le même pliage, avec la place de chaque lettre dans le texte exact
function plierSitue(s) { let r = ''; const p = []; let i = 0; for (const c of s) { const x = lettre(c); if (x && (x !== ' ' || (r && r.at(-1) !== ' '))) { r += x; for (let k = 0; k < x.length; k++) p.push(i); } i += c.length; } return { r, p }; }
// Où se trouvent les mots cherchés : la suite exacte d'abord, sinon chaque mot
export function situer(s, q) {
  const k = plier(q); if (!k) return []; const { r, p } = plierSitue(s), l = [], chercher = m => { const n = l.length; for (let i = r.indexOf(m); i >= 0 && l.length < 40; i = r.indexOf(m, i + m.length)) l.push([p[i], (p[i + m.length - 1] ?? p[i]) + 1]); return l.length > n; };
  if (!chercher(k)) k.split(' ').filter(m => m.length > 1).forEach(chercher); return l.sort((a, b) => a[0] - b[0]);
}
export const textesDe = s => (s[1] === 'h' ? s.slice(2, 5) : s.slice(2)).filter(x => typeof x === 'string' && x);

// ── À TRADUIRE ── un bloc se découpe toujours de la même façon, sur la page comme sur le serveur : une traduction faite sert à tous.
// Un lot est une suite de morceaux [passage du bloc, texte du passage, début, fin] ; un long passage occupe plusieurs lots à lui seul.
const LOT = 3600, PASSAGES = 5;
export const parties = s => (s[1] === 'h' ? [textesDe(s).join(' ')].filter(Boolean) : s[1] === 'r' ? [] : textesDe(s));
function couper(t) {
  const l = []; let a = 0;
  while (t.length - a > LOT) { const z = t.slice(a, a + LOT); let k = 0; for (const m of [/[.؟!؛][»"')\]]*\s(?=[^]{0,1400}$)/, /،\s(?=[^]{0,900}$)/, /\s(?=\S*$)/]) { const x = m.exec(z); if (x) { k = x.index + x[0].length; break; } } l.push([a, a + (k || LOT)]); a += k || LOT; }
  l.push([a, t.length]); return l;
}
export function lots(B) {
  const r = []; let l = [], n = 0, q = 0; const clore = () => { if (l.length) r.push(l); l = []; n = q = 0; };
  B.forEach((s, i) => {
    const P = parties(s), total = P.reduce((x, t) => x + t.length, 0), titre = s[1] === 'k'; if (!total) return;
    if (q && (n + total > LOT || q === PASSAGES)) clore();
    P.forEach((t, k) => couper(t).forEach(([a, b]) => { if (q && n + b - a > LOT) clore(); l.push([i, k, a, b]); n += b - a; if (!titre) q ||= 1; }));
    if (total > LOT) clore(); else if (!titre) q++;
  });
  clore(); return r;
}

export async function degonfler(octets) {
  const flux = new Blob([octets]).stream().pipeThrough(new DecompressionStream('gzip')); return JSON.parse(await new Response(flux).text());
}
// lireOctets(chemin) → octets du fichier ; max : blocs gardés en mémoire
export function creerFonds({ lireOctets, registre, max = 24 }) {
  const index = new Map(), blocs = new Map();
  const garder = (m, k, f) => { if (!m.has(k)) m.set(k, f().catch(e => { m.delete(k); throw e; })); return m.get(k); };
  const edition = id => { const e = Object.hasOwn(registre.editions, id) && registre.editions[id]; if (!e) throw Object.assign(new Error('livre inconnu : ' + id), { code: 'inconnu' }); return e; };
  const sommaire = id => garder(index, id, async () => { const e = edition(id), x = await degonfler(await lireOctets(`${registre.base}${id}/index.json.gz?v=${e.h}`)); x.ids = x.ids.split(' '); x.place = new Map(x.ids.map((k, i) => [k, i])); return x; });
  const numero = (x, i) => { let a = 0, b = x.coupes.length - 1; while (a < b) { const m = (a + b + 1) >> 1; x.coupes[m] <= i ? a = m : b = m - 1; } return a; };
  async function bloc(id, langue, n) {
    const x = await sommaire(id), cle = `${id}/${langue}/${n}`; if (!x.blocs[langue]) throw Object.assign(new Error('langue absente'), { code: 'langue' });
    const p = garder(blocs, cle, async () => degonfler(await lireOctets(`${registre.base}${id}/${langue}/${String(n).padStart(3, '0')}.json.gz?v=${x.blocs[langue][n]}`)));
    blocs.delete(cle); blocs.set(cle, p); while (blocs.size > max) blocs.delete(blocs.keys().next().value); return p;      // les plus anciens partent d'abord
  }
  async function tranche(id, langue, a, b) {
    const x = await sommaire(id), l = []; a = Math.max(0, a); b = Math.min(x.n, b); if (a >= b) return l; const d = numero(x, a), f = numero(x, b - 1), B = await Promise.all(Array.from({ length: f - d + 1 }, (_, i) => bloc(id, langue, d + i)));
    for (let i = a; i < b; i++) { const n = numero(x, i); l.push(B[n - d][i - x.coupes[n]]); } return l;
  }
  // La place d'un passage. Un numéro regroupé avec d'autres (« 5641,5642 ») ou subdivisé (« 8a ») est retrouvé, et le dit ; sinon rien n'est deviné
  async function trouver(id, ref) {
    const x = await sommaire(id); if (!ref) return { i: 0, id: x.ids[0], exact: true }; const p = x.place.get(ref); if (p !== undefined) return { i: p, id: ref, exact: true };
    if (!/^\d+[a-z]*$/.test(ref)) return null; const i = x.ids.findIndex(k => !/^[cli]/.test(k) && (k.split('~')[0].split(',').includes(ref) || k.replace(/[a-z].*$/, '') === ref)); return i < 0 ? null : { i, id: x.ids[i], exact: false };
  }
  // Rend les passages un par un, dans l'ordre du livre
  async function* chercher(id, langue, q, arret) {
    const k = plier(q), mots = k.split(' ').filter(m => m.length > 1), x = await sommaire(id); if (!mots.length) return;
    for (let n = 0; n < x.coupes.length; n++) {
      if (arret?.aborted) return; const B = await degonfler(await lireOctets(`${registre.base}${id}/${langue}/${String(n).padStart(3, '0')}.json.gz?v=${x.blocs[langue][n]}`));      // sans remplir la mémoire
      yield { avance: (n + 1) / x.coupes.length };
      for (let j = 0; j < B.length; j++) { const t = textesDe(B[j]).join(' '), p = plier(t); if (p.includes(k) || (mots.length > 1 && mots.every(m => p.includes(m)))) yield { id, i: x.coupes[n] + j, ref: B[j][0], t }; }
      await new Promise(ok => setTimeout(ok));
    }
  }
  return { registre, edition, sommaire, bloc, tranche, trouver, chercher };
}
// Un extrait autour du premier mot trouvé
export function extrait(t, q, large = 90) {
  const l = situer(t, q), d = l[0]?.[0] ?? 0; let a = Math.max(0, d - large), b = Math.min(t.length, d + large * 1.6); while (a > 0 && !/\s/.test(t[a - 1])) a--; while (b < t.length && !/\s/.test(t[b])) b++; b = Math.round(b);
  return { t: (a ? '… ' : '') + t.slice(a, b) + (b < t.length ? ' …' : ''), l: l.filter(x => x[1] <= b).map(x => [x[0] - a + (a ? 2 : 0), x[1] - a + (a ? 2 : 0)]) };
}
