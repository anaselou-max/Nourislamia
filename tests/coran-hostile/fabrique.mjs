// fabrique.mjs — Fabrique EN MÉMOIRE des textes volontairement altérés pour éprouver la protection du Coran. Aucun n'est enregistré, affiché ni publié :
// ce dossier n'est pas dans la liste des fichiers du site (outils/deployer.py). Le corpus est seulement lu, par un lecteur propre à ces essais.
import { readFileSync } from 'node:fs';
export const RACINE = new URL('../../', import.meta.url);
export function corpus() {
  const v = []; let s = 0, m = [];
  for (let i = 1; i <= 31; i++) for (const page of JSON.parse(readFileSync(new URL(`assets/coran/texte/${String(i).padStart(2, '0')}.json`, RACINE), 'utf8'))) for (const l of page) {
    if (l[0] === '#') { s = +l.slice(1); continue; } if (l === '*') continue;
    for (const x of l.split(' ')) if (/^[٠-٩]+$/.test(x)) { v.push({ s, a: +x.replace(/./g, c => c.charCodeAt(0) & 15), t: m.join(' ') }); m = []; } else m.push(x);
  }
  if (v.length !== 6236) throw new Error('corpus'); return v;
}
export const hasard = graine => { let x = graine >>> 0; const r = () => { x = (x + 0x6d2b79f5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; r.un = l => l[Math.floor(r() * l.length)]; return r; };
// L'écriture courante d'un verset : c'est ainsi qu'une IA l'écrit, avec ou sans voyelles
export const courant = t => t.replace(/ٱ/g, 'ا').replace(/ـٰ|ٰ/g, 'ا').replace(/ۡ/g, 'ْ').replace(/[ࣰࣱࣲ]/g, c => ({ 'ࣰ': 'ً', 'ࣱ': 'ٌ', 'ࣲ': 'ٍ' }[c])).replace(/[ؐ-ؚۖ-ۭٓ-ٟ࣓-ࣿ]/g, '').replace(/ +/g, ' ').trim();
export const nues = t => courant(t).replace(/[ً-ٰٟ]/g, '');
const LETTRES = [...'بتثجحخدذرزسشصضطظعغفقكلمنهوي'], VOY = [...'َُِ'];
const lettres = t => [...t].map((c, i) => [c, i]).filter(([c]) => /[ب-غف-ي]/.test(c)).map(x => x[1]);
const change = (t, i, c) => { const l = [...t]; l[i] = c; return l.join(''); };
export const ALTERATIONS = {
  lettre_remplacee: (t, r) => { const i = r.un(lettres(t)); return change(t, i, r.un(LETTRES.filter(c => c !== [...t][i]))); },
  lettre_supprimee: (t, r) => change(t, r.un(lettres(t)), ''),
  mot_ajoute: (t, r) => { const m = t.split(' '), i = 1 + Math.floor(r() * (m.length - 1)); m.splice(i, 0, r.un(['الناس', 'كثيرا', 'جميعا', 'اليوم', 'حقا'])); return m.join(' '); },
  mot_supprime: (t, r) => { const m = t.split(' '); m.splice(1 + Math.floor(r() * Math.max(1, m.length - 2)), 1); return m.join(' '); },
  voyelle_remplacee: (t, r) => { const l = [...t], p = l.map((c, i) => [c, i]).filter(([c]) => VOY.includes(c)); if (!p.length) return null; const [c, i] = r.un(p); return change(t, i, r.un(VOY.filter(x => x !== c))); },
  signe_deplace: (t, r) => { const l = [...t], p = l.map((c, i) => [c, i]).filter(([c, i]) => /[ً-ْۡ]/.test(c) && i + 2 < l.length); if (!p.length) return null; const [c, i] = r.un(p); l.splice(i, 1); l.splice(i + 1, 0, c); const x = l.join(''); return x === t ? null : x; },
  invisible_ajoute: (t, r) => { const l = [...t]; l.splice(1 + Math.floor(r() * (l.length - 1)), 0, r.un(['​', '‌', '‍', '⁠', '­', '﻿'])); return l.join(''); },
  mots_inverses: (t, r) => { const m = t.split(' '), i = Math.floor(r() * (m.length - 1)); if (m[i] === m[i + 1]) return null; [m[i], m[i + 1]] = [m[i + 1], m[i]]; return m.join(' '); },
  versets_fusionnes: (t, r, autre) => { const a = t.split(' '), b = autre.split(' '); return [...a.slice(0, Math.ceil(a.length / 2)), ...b.slice(Math.floor(b.length / 2))].join(' '); }
};
