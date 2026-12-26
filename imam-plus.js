// imam-plus.js — Espace Imam : la fiche partagée par QR code et l'import d'un prêche déjà écrit. Rien n'est envoyé : tout se fait sur l'appareil.
import { REF_VERSET, REF_HADITH, INVOCATIONS, TOUTES } from './imam-document.js';

// ── LA FICHE ── le lien porte seulement un titre, une date et des références ; ce qui arrive d'un lien est toujours revérifié
const b64 = o => btoa(String.fromCharCode(...o)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), clair = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const net = s => s.replace(/[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim();
// Le titre d'une fiche ne peut porter ni adresse ni numéro : un lien fabriqué ne doit pas servir à demander de l'argent au nom du site
const CONTACT = /https?:|www\.|\S@\S|[\p{L}\d-]\.[a-z]{2,}(?![\p{L}])|\+?\p{Nd}(?:[\s().\/-]{0,3}\p{Nd}){7,}/u;
const couper = (s, n) => [...s].slice(0, n).join('');
export const blocDe = r => (REF_VERSET.test(r) ? { k: 'v', ref: r } : REF_HADITH.test(r) ? { k: 'h', ref: r } : INVOCATIONS.includes(r) ? { k: 'd', ref: r } : null);
export const coderFiche = ({ titre, date, refs }) => b64(new TextEncoder().encode([date, refs.slice(0, 40).join(','), CONTACT.test(net(titre)) ? '—' : couper(net(titre), 90)].join('|')));
export function lireFiche(code) {
  try {
    if (!/^[\w-]{12,2400}$/.test(code)) return null; const [date, liste, ...t] = new TextDecoder('utf-8', { fatal: true }).decode(clair(code)).split('|'), titre = couper(net(t.join('|')), 90), refs = [...new Set(liste.split(','))];
    if (!/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(date) || isNaN(new Date(date)) || !titre || CONTACT.test(titre) || !refs.length || refs.length > 40 || !refs.every(blocDe)) return null; return { titre, date, refs };
  } catch (e) { return null; }
}

// ── L'IMPORT ──
const VIDE = () => Object.fromEntries(TOUTES.map(s => [s, []])), MAX = 5500;
export function paragraphes(t) {
  const lignes = t.normalize('NFC').replace(/\r\n?/g, '\n').replace(/\u00a0/g, ' ').trim().split(/\n\s*\n/), l = (lignes.length > 1 ? lignes : t.replace(/\r\n?/g, '\n').split('\n')).map(x => x.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean), o = [];
  for (let x of l) { while (x.length > MAX) { const i = Math.max(x.lastIndexOf('. ', MAX), x.lastIndexOf('؟ ', MAX), x.lastIndexOf('。', MAX)), n = i > 500 ? i + 1 : MAX; o.push(x.slice(0, n).trim()); x = x.slice(n).trim(); } if (x) o.push(x); }
  return o;
}
// Au plus 55 paragraphes par partie : au-delà, les voisins sont réunis, sans perdre un mot
const serrer = l => { while (l.length > 55) { const o = []; for (let i = 0; i < l.length; i += 2) o.push(l[i + 1] && l[i].length + l[i + 1].length < MAX ? l[i] + ' ' + l[i + 1] : l[i], ...(l[i + 1] && l[i].length + l[i + 1].length >= MAX ? [l[i + 1]] : [])); if (o.length === l.length) break; l = o; } return l; };
export function ranger(un, deux) {
  const c = VIDE(), a = paragraphes(un), b = paragraphes(deux), mettre = (s, l) => { c[s] = serrer(l).map(x => ({ k: 'texte', x })); };
  if (a.length < 3) mettre('preuves', a); else { mettre('intro', a.slice(0, 1)); mettre('preuves', a.slice(1, -1)); mettre('lecons', a.slice(-1)); }
  if (b.length < 3) mettre('conseils', b); else { mettre('rappel', b.slice(0, 1)); mettre('conseils', b.slice(1, -1)); mettre('conclusion', b.slice(-1)); }
  return c;
}
// Un fichier entier : la ligne qui annonce la deuxième khutba sépare les deux champs
const SECONDE = /^\W*(?:(?:deuxi[eè]me|seconde|second|2(?:e|nde?|ème)?)\s+(?:khou?tba\w*|khu[tṭ]ba\w*|pr[êe]che|sermon)|(?:الخطبة|خطبة)\s+(?:الثانية|ثانية))\W*$/iu;
export function separer(t) { const l = t.replace(/\r\n?/g, '\n').split('\n'), i = l.findIndex((x, n) => n > 0 && x.length < 60 && SECONDE.test(x.normalize('NFC').replace(/[\u064b-\u0652]/g, ''))); return i < 0 ? [t.trim(), ''] : [l.slice(0, i).join('\n').trim(), l.slice(i + 1).join('\n').trim()]; }

const LIMITE = 4e6, OUVERT = 12e6;                                  // le fichier, puis ce qu'il devient une fois déplié
async function deplier(o) {
  const r = new Blob([o]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(), l = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > OUVERT) { r.cancel().catch(() => {}); throw new Error('lourd'); } l.push(value); }
  return new Uint8Array(await new Blob(l).arrayBuffer());
}
// Un .docx est une archive zip ; seul word/document.xml est lu, jamais exécuté
export async function texteDocx(tampon) {
  const o = new Uint8Array(tampon), d = new DataView(tampon); let f = o.length - 22; while (f >= 0 && d.getUint32(f, true) !== 0x06054b50) f--; if (f < 0) throw new Error('zip');
  let p = d.getUint32(f + 16, true);
  for (let i = 0, n = d.getUint16(f + 10, true); i < n; i++) {
    if (d.getUint32(p, true) !== 0x02014b50) throw new Error('zip'); const mode = d.getUint16(p + 10, true), taille = d.getUint32(p + 20, true), nom = d.getUint16(p + 28, true), plus = d.getUint16(p + 30, true) + d.getUint16(p + 32, true), ou = d.getUint32(p + 42, true);
    if (new TextDecoder().decode(o.subarray(p + 46, p + 46 + nom)) === 'word/document.xml') {
      const debut = ou + 30 + d.getUint16(ou + 26, true) + d.getUint16(ou + 28, true), brut = o.subarray(debut, debut + taille); if (mode !== 0 && mode !== 8) throw new Error('zip');
      return texteWord(new TextDecoder().decode(mode ? await deplier(brut) : brut));
    }
    p += 46 + nom + plus;
  }
  throw new Error('docx');
}
const ENTITES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }, entites = s => s.replace(/&(?:#x([\da-f]{1,6})|#(\d{1,7})|(\w+));/gi, (t, h, n, e) => { const c = h ? parseInt(h, 16) : +n; return e ? ENTITES[e] ?? t : c < 0x110000 ? String.fromCodePoint(c) : ''; });
// Le texte supprimé en suivi des modifications (w:delText) n'est pas repris
// Lu balise par balise, une seule fois : une zone de texte devient son propre paragraphe, sa copie de secours (mc:Fallback) est ignorée
export function texteWord(x) {
  const o = [], pile = []; let secours = 0;
  for (const m of x.split('<').slice(1)) {
    const f = m.indexOf('>'); if (f < 0) continue; const b = /^(\/?)([\w:]+)/.exec(m); if (!b) continue; const [, fin, nom] = b, seul = m[f - 1] === '/';
    if (nom === 'mc:Fallback') { if (!seul) secours += fin ? -1 : 1; continue; } if (secours > 0) continue;
    if (nom === 'w:p') { if (fin) pile.pop(); else { const p = []; o.push(p); if (!seul) pile.push(p); } }
    else if (nom === 'w:t') { if (!fin && !seul) pile.at(-1)?.push(m.slice(f + 1)); }
    else if (!fin && /^w:(tab|br|cr)$/.test(nom) && seul) pile.at(-1)?.push(nom === 'w:tab' ? ' ' : '\n');
  }
  return o.map(p => entites(p.join(''))).join('\n').trim();
}
export async function lireFichier(f) {
  if (f.size > LIMITE) throw new Error('lourd'); const b = await f.arrayBuffer(), o = new Uint8Array(b);
  if (o[0] === 0x50 && o[1] === 0x4b) return texteDocx(b); if (!/\.txt$/i.test(f.name) && !/^text\/plain/.test(f.type)) throw new Error('type');
  const code = o[0] === 0xff && o[1] === 0xfe ? 'utf-16le' : o[0] === 0xfe && o[1] === 0xff ? 'utf-16be' : 'utf-8'; try { return new TextDecoder(code, { fatal: true }).decode(b); } catch (e) { return new TextDecoder(/[\xc0-\xff]{4}/.test(String.fromCharCode(...o.subarray(0, 4000))) ? 'windows-1256' : 'windows-1252').decode(b); }
}
