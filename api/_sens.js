// api/_sens.js — Chercher par le sens avec BGE-M3, dans nos livres seulement. EXPÉRIMENTAL : éteint, relié à rien en production, à éteindre aussitôt en retirant NOUR_SENS.
// Le modèle ne tourne pas ici : un petit service sur la même machine (outils/recherche/service-sens.py) rend les vecteurs. Aucun texte ne part chez un fournisseur.
// Une proximité dit « ces textes parlent peut-être de la même chose ». Elle ne dit jamais « ce texte prouve ». Le texte montré vient toujours du livre, jamais de l'index.
import { createHash } from 'node:crypto';
import { readFile, writeFile, rename, stat, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { phase2 } from './_niveaux.js';
import { fiche } from './_corpus.js';

export const allume = () => phase2() && process.env.NOUR_SENS === '1';
// Changer un seul de ces points rend tous les vecteurs périmés : l'index est alors refusé, puis refait
export const REGLAGE = Object.freeze({ version: 1, modele: 'BAAI/bge-m3', licence: 'MIT', revision: '5617a9f61b028005a4858fdac845db406aefb181', copie: 'Xenova/bge-m3@4de13258303883538bd53b696b452bf8099f0858 sentence_transformers_int8.onnx', fichier: 'e5b42096865cef734247dd8c7a44e35d305b70ba0c3736758065e1cad50f6453', dimensions: 1024, jetons: 384, morceau: 900, reprise: 100, nombres: 'int8' });
const DOSSIER = () => process.env.NOUR_SENS_DOSSIER || '', D = REGLAGE.dimensions, HARAKAT = /[\u064b-\u065f\u0670\u0640]/g, memes = r => JSON.stringify(r) === JSON.stringify(REGLAGE);
export const exclus = () => (process.env.NOUR_SENS_EXCLURE || '').split(',').map(x => x.trim()).filter(Boolean);
export async function admis(id) { const f = await fiche(id); return !!f && f.droits?.utilisation === 'oui' && f.droits?.indexation === 'oui'; }

// Ce que le modèle lit : le titre court et le texte sans voyelles, coupé s'il est long. Le livre, lui, ne change pas.
export function morceaux(u, L = REGLAGE.morceau) {
  const titre = u.titre.split(' ← ').at(-1).replace(HARAKAT, '').slice(0, 90), r = []; let t = u.t.replace(HARAKAT, '');
  while (t.length > L * 1.3) { let k = t.lastIndexOf(' ', L - 1); if (k <= 0) k = L; r.push(t.slice(0, k)); t = t.slice(k > 200 ? k - REGLAGE.reprise : k); } r.push(t); return r.map(x => (titre ? titre + ' : ' : '') + x);
}
export const empreinte = u => createHash('sha256').update(JSON.stringify([u.ref, u.titre, u.t])).digest('hex').slice(0, 24);
// Un vecteur tient en 1 024 octets et une échelle ; la perte est mesurée dans docs/science/phase-3c/
export function serrer(v) { let m = 0; for (const x of v) m = Math.max(m, Math.abs(x)); const e = (m || 1) / 127, o = new Int8Array(v.length); for (let i = 0; i < v.length; i++) o[i] = Math.round(v[i] / e); return { e, o }; }

const ouverts = new Map(); export const oublier = () => ouverts.clear();
async function ouvrir(id, dossier) {
  const p = join(dossier, id + '.json'), s = await stat(p), c = `${p}|${s.mtimeMs}|${s.size}`; if (ouverts.get(id)?.c === c) return ouverts.get(id).x;
  const j = JSON.parse(await readFile(p)); if (!memes(j.reglage)) throw new Error('index d’un autre modèle ou d’un autre réglage'); const b = await readFile(join(dossier, id + '.vec')), n = j.echelles.length;
  if (b.length !== n * D || createHash('sha256').update(b).digest('hex') !== j.vecteurs) throw new Error('index abîmé'); const x = { ...j, V: new Int8Array(b.buffer, b.byteOffset, b.length) }; ouverts.set(id, { c, x }); return x;
}
// Refait seulement les passages nouveaux ou changés. Rien n'est remplacé avant que tout soit prêt.
export async function indexer(id, U, { dossier = DOSSIER(), plonger, lot = 16 } = {}) {
  if (!dossier) throw new Error('dossier de l’index absent'); let vieux = null; try { vieux = await ouvrir(id, dossier); } catch (e) { /* premier passage, autre modèle ou index abîmé : tout est refait */ }
  const deja = new Map((vieux?.unites || []).map(u => [u[1], u])), unites = [], P = [], afaire = []; let gardes = 0;
  for (const u of U) { const h = empreinte(u), v = deja.get(h), a = P.length; if (v) { for (let k = 0; k < v[3]; k++) P.push({ e: vieux.echelles[v[2] + k], o: vieux.V.slice((v[2] + k) * D, (v[2] + k + 1) * D) }); gardes++; unites.push([u.ref, h, a, v[3]]); } else { const m = morceaux(u); for (const t of m) { afaire.push([P.length, t]); P.push(null); } unites.push([u.ref, h, a, m.length]); } }
  for (let i = 0; i < afaire.length; i += lot) { const l = afaire.slice(i, i + lot), v = await plonger(l.map(x => x[1])); if (v.length !== l.length || v.some(x => x.length !== D)) throw new Error('le modèle n’a pas rendu ce qui était demandé'); l.forEach(([k], j) => { P[k] = serrer(v[j]); }); }
  const b = new Int8Array(P.length * D); P.forEach((p, i) => b.set(p.o, i * D)); const vec = Buffer.from(b.buffer), maintenant = new Set(unites.map(u => u[1])), j = { reglage: REGLAGE, livre: id, unites, echelles: P.map(p => p.e), vecteurs: createHash('sha256').update(vec).digest('hex') };
  await mkdir(dossier, { recursive: true }); for (const [f, x] of [['.vec', vec], ['.json', JSON.stringify(j)]]) { await writeFile(join(dossier, id + f + '.neuf'), x); } for (const f of ['.vec', '.json']) await rename(join(dossier, id + f + '.neuf'), join(dossier, id + f)); ouverts.delete(id);
  return { livre: id, unites: U.length, morceaux: P.length, gardes, refaits: U.length - gardes, retires: [...deja.keys()].filter(h => !maintenant.has(h)).length };
}
// q : le vecteur d'une question. Rend des repères de passages et leur proximité, le plus proche d'abord. Un livre sans index valable est nommé dans « absents », les autres répondent.
export async function chercher(q, { livres, dossier = DOSSIER(), exclus: sans = exclus(), max = 40 } = {}) {
  const T = new Map(), absents = []; for (const id of livres) { if (sans.includes(id)) continue; let x; try { x = await ouvrir(id, dossier); } catch (e) { absents.push(id); continue; }
    for (const [ref, , a, n] of x.unites) for (let k = a; k < a + n; k++) { let s = 0; for (let d = 0, o = k * D; d < D; d++) s += q[d] * x.V[o + d]; s *= x.echelles[k]; const c = `${id}/${ref}`; if (!(T.get(c) >= s)) T.set(c, s); } }
  return Object.assign([...T].sort((a, b) => b[1] - a[1]).slice(0, max).map(([cle, proximite]) => ({ cle, proximite })), { absents });
}
// Le service qui fait tourner le modèle, sur cette machine et nulle part ailleurs
export const serviceLocal = (adresse = process.env.NOUR_SENS_ADRESSE || '') => async textes => {
  if (!/^http:\/\/(?:127\.0\.0\.1|localhost):\d{2,5}$/.test(adresse)) throw new Error('le modèle doit tourner sur cette machine'); const r = await fetch(adresse + '/vecteurs', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ textes }), signal: AbortSignal.timeout(120000) });
  if (!r.ok) throw new Error('service du sens : ' + r.status); const j = await r.json(); if (j.fichier !== REGLAGE.fichier) throw new Error('le service utilise un autre modèle'); return j.vecteurs.map(v => Float32Array.from(v));
};
