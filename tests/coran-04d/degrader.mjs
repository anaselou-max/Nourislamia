// degrader.mjs — altère exprès, toujours de la même façon, une part p des étiquettes. p est une perturbation d'essai, jamais le taux d'erreur réel d'une IA.
import { lire } from '../../outils/coran-04d/structure.mjs';
export const SORTES = ['oubli', 'invente', 'auteur', 'confusion', 'condition', 'exception', 'oppose', 'conclusion', 'fusion', 'negation', 'contexte'];
const hasard = s => { let g = [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); return () => { g = (g + 0x6d2b79f5) >>> 0; let t = Math.imul(g ^ (g >>> 15), 1 | g); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32; }; };
const decoupe = t => { const [n, nat, ...d] = t.split(' '); return { n: +n, nat, L: d.filter(y => /^\d+[a-z]$/.test(y) && y !== '0'), fin: d.filter(y => /^[@?]/.test(y)) }; }, coller = x => [x.n, x.nat, ...(x.L.length ? x.L : ['0']), ...x.fin].join(' ');
const FAIRE = {
  oubli: (x, h) => { if (!x.L.length) return 0; x.L.splice(Math.floor(h() * x.L.length), 1); return 1; },
  invente: (x, h, N) => { const v = 1 + Math.floor(h() * N); if (v === x.n || x.L.some(y => parseInt(y) === v)) return 0; x.L.push(v + 'crdkp'[Math.floor(h() * 5)]); return 1; },
  auteur: (x, h, N, T) => { const a = T.flatMap(y => y.fin).filter(y => y[0] === '@' && !x.fin.includes(y)), i = x.fin.findIndex(y => y[0] === '@'); if (i < 0 || !a.length) return 0; x.fin[i] = a[Math.floor(h() * a.length)]; return 1; },
  confusion: (x, h, N) => { if (!x.L.length) return 0; const i = Math.floor(h() * x.L.length), v = 1 + Math.floor(h() * N); if (v === x.n || v === parseInt(x.L[i])) return 0; x.L[i] = v + x.L[i].at(-1); return 1; },
  condition: x => { const n = x.L.length; x.L = x.L.filter(y => !/[cr]$/.test(y)); return x.L.length < n; },
  exception: (x, h, N, T) => { if (x.nat !== 'e') return 0; x.nat = 'r'; x.L = []; for (const y of T) y.L = y.L.filter(z => parseInt(z) !== x.n); return 1; },
  oppose: x => { const n = x.L.length; x.L = x.L.filter(y => !/o$/.test(y)); return x.L.length < n; },
  conclusion: x => { if (!'cs'.includes(x.nat)) return 0; x.nat = 'r'; x.L = []; return 1; },
  fusion: (x, h, N, T) => { const i = x.L.findIndex(y => /k$/.test(y)), k = T.filter(y => y.nat === 'k' && i >= 0 && y.n !== parseInt(x.L[i]) && y.n !== x.n); if (!k.length) return 0; x.L[i] = k[0].n + 'k'; return 1; },
  negation: x => { const i = x.L.findIndex(y => /n$/.test(y)); if (i < 0) return 0; x.L[i] = x.L[i].replace('n', 'p'); return 1; },
  contexte: x => { const n = x.L.length; x.L = x.L.filter(y => !/[kd]$/.test(y)); return x.L.length < n; } };
/** p : part des lignes touchées ; sortes : lesquelles. Rend { structure, touchees } */
export function degrader(x, E, p, sortes = SORTES, graine = '') { const h = hasard(x.id + graine), T = E[x.id].map(decoupe), N = T.length, t = new Set();
  for (const y of T) if (h() < p) { const s = [...sortes].sort(() => h() - .5); for (const k of s) if (FAIRE[k](y, h, N, T)) { t.add(y.n); break; } }
  let n = 0; return { structure: lire(x.lignes.map(l => (l.trim() ? `${l} ⟦${coller(T[n++])}⟧` : l)).join('\n')), touchees: t }; }
