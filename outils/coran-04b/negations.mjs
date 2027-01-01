// negations.mjs — CORAN 04B, PROTOTYPE, branché à rien. Une phrase a été transformée : a-t-elle perdu une négation, une condition, une exception, une restriction, sa portée ou son auteur ?
// Sans IA. Rend change, garde ou incertain. « garde » veut dire : rien de connu n'a disparu. Ce n'est jamais une preuve que le sens est juste.
import { O } from './mots.mjs';
const L = '[\\p{L}\\p{M}]', HAN = l => /^zh/.test(l);
export const net = t => t.normalize('NFC').replace(/[\u064b-\u065f\u0670\u0640\u2066-\u2069\u200b\u200e\u200f]/g, '').replace(/\u200c/g, '').replace(/['‘`]/g, '’').toLowerCase().replace(/i̇/g, 'i').replace(/\*\*|[_`]/g, '');
const C = {}, motif = (l, k) => (C[l + k] ||= new RegExp(HAN(l) ? `(?:${O[l][k].split('|').sort((a, b) => b.length - a.length).join('|')})` : `(?<!${L})(?:${O[l][k]})(?!${L})`, 'gu'));
const GENRES = { n: 'négation', x: 'interdiction ou refus', c: 'condition', e: 'exception', r: 'restriction', q: 'portée réduite', u: 'portée générale', t: 'parole attribuée' };
/** Opérateurs trouvés : { n: [...], c: [...] … } ; une négation dite en deux mots compte une fois. */
export function operateurs(t, lang = 'fr') {
  const l = O[lang] ? lang : 'fr', s = net(t), R = {};
  for (const k of Object.keys(GENRES)) R[k] = [...s.matchAll(motif(l, k))].map(m => ({ mot: m[0], ou: m.index }));
  // « aucun … ne », « jamais aucun », « no … nunca » : une seule négation dans la même proposition
  const uni = []; for (const m of R.n) { const p = uni.at(-1); if (p && !/[,;:.!?،؛。，；]/.test(s.slice(p.ou, m.ou)) && m.ou - p.ou < (HAN(l) ? 4 : 40) && !['fr', 'ar', 'id', 'ms'].includes(l) || p && ['fr'].includes(l) && m.ou - p.ou < 30 && /^(?:aucun|jamais|rien|personne|nul|ni|pas|point)/.test(p.mot) && /^(?:aucun|jamais|rien|personne|nul|ni)/.test(m.mot)) continue; uni.push(m); } R.n = uni;
  return R;
}
const seg = {}, mots = (t, l) => { const s = net(t); return HAN(l) ? [...(seg[l] ||= new Intl.Segmenter(l, { granularity: 'word' })).segment(s)].filter(x => x.isWordLike).map(x => x.segment) : s.match(/[\p{L}\p{M}]+|\d+/gu) || []; };
// Plus longue suite commune de mots : ce qui reste est retiré (a) ou ajouté (b)
function diff(a, b) { const n = a.length, m = b.length, T = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) T[i][j] = a[i] === b[j] ? T[i + 1][j + 1] + 1 : Math.max(T[i + 1][j], T[i][j + 1]); const r = [], p = []; let i = 0, j = 0; while (i < n || j < m) if (i < n && j < m && a[i] === b[j]) { i++; j++; } else if (j >= m || (i < n && T[i + 1][j] >= T[i][j + 1])) r.push([a[i], i++]); else p.push([b[j], j++]); return [r, p]; }
const NOMBRE = /^(?:\d+|[a-zא-ת]|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|one|two|three|four|five|six|seven)$/;
const sansNotes = t => t.replace(/\([^)]*\)|（[^）]*）|\[[^\]]*\]/g, ' ');      // une note entre parenthèses est accessoire, sauf si elle porte une limite
/** avant, apres : la même phrase, avant et après une intervention. */
export function perte(avant, apres, lang = 'fr') {
  const l = O[lang] ? lang : 'fr', A = operateurs(avant, l), B = operateurs(apres, l), P = [], n = k => [A[k].length, B[k].length], note = (k, d) => P.push({ genre: GENRES[k] || k, detail: d });
  const signe = R => (R.n.length + R.x.length) % 2; if (signe(A) !== signe(B)) note(n('n')[0] !== n('n')[1] ? 'n' : 'x', 'le nombre de négations et de refus a changé de parité');
  else if (A.n.length + A.x.length > B.n.length + B.x.length) note('n', 'plusieurs négations ou refus ont disparu ensemble');      // peut être une double négation : compté comme un doute plus bas
  const lim = R => R.c.length + R.e.length + R.r.length; for (const k of ['c', 'e', 'r']) if (n(k)[1] < n(k)[0] && lim(B) < lim(A)) note(k, 'une limite a disparu');
  if (B.q.length < A.q.length) note('q', 'une portée réduite a disparu'); if (B.u.length > A.u.length) note('u', 'une portée générale est apparue');
  if (B.t.length < A.t.length) note('t', 'la parole n’est plus attribuée');
  const [r, p] = diff(mots(sansNotes(avant), l), mots(sansNotes(apres), l));
  // Un nom ou un nombre remplacé par un autre : autre auteur, autre école, autre situation
  const noms = t => new Set([...sansNotes(t).matchAll(/(?<![.!?:«"“]\s*|^)\p{Lu}[\p{L}\p{M}’-]*/gu)].map(m => net(m[0]))), nA = noms(avant), nB = noms(apres), chg = [...nB].filter(x => !nA.has(x)).concat([...nA].filter(x => !nB.has(x) && !/^(?:allah|dieu|god)$/.test(x)));
  if (!['de'].includes(l) && chg.length) note('auteur ou nom', 'un nom a disparu ou changé'); else if (r.some(([w]) => NOMBRE.test(w) && !/^[a-z]$/.test(w)) !== p.some(([w]) => NOMBRE.test(w) && !/^[a-z]$/.test(w)) || (r.some(([w]) => /^(?:\d+|[a-z])$/.test(w)) && p.some(([w]) => /^(?:\d+|[a-z])$/.test(w)))) note('nombre', 'un nombre ou une lettre a changé');
  if (/\?|؟|？/.test(avant) !== /\?|؟|？/.test(apres)) note('question', 'une question est devenue une affirmation, ou l’inverse');
  const plein = x => x.filter(([w]) => w.length > (HAN(l) ? 1 : 3)).length;
  if (P.length === 1 && P[0].detail.startsWith('plusieurs') && A.n.length + A.x.length === 2 && !B.n.length && !B.x.length && A.x.length) return { verdict: 'incertain', pertes: P, retires: r.length, ajoutes: p.length };
  if (P.length) return { verdict: 'change', pertes: P, retires: r.length, ajoutes: p.length };
  return { verdict: plein(r) >= 3 && plein(r) > plein(p) + 1 || (plein(r) && plein(p) && !HAN(l) && plein(r) + plein(p) > 4) ? 'incertain' : 'garde', pertes: [], retires: r.length, ajoutes: p.length };
}
