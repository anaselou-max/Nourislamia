// Tire l'image fixe du livre fermé (fiche « Coran & Tafsir ») depuis la vitrine en 3D, sur fond transparent : même cadrage, même lumière.
// À relancer après tout changement de la couverture : NODE_PATH=<playwright> node outils/coran/miniature.mjs [dossier : une image par position, pour contrôle]
import http from 'node:http'; import { readFile, writeFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { extname, join } from 'node:path';
const racine = new URL('../..', import.meta.url).pathname, { chromium } = createRequire(import.meta.url)('playwright'), dossier = process.argv[2];
const types = { '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.ttf': 'font/ttf', '.json': 'application/json' };
const serveur = http.createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  try { const b = p === '/' ? '<!DOCTYPE html><meta charset="utf-8"><style>canvas{width:480px;height:600px}</style><body><div></div>' : await readFile(join(racine, p)); r.writeHead(200, { 'content-type': p === '/' ? 'text/html' : types[extname(p)] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => serveur.listen(0, ok));
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await nav.newPage({ viewport: { width: 600, height: 700 } });
page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; }); page.on('console', m => m.type() === 'error' && console.error(m.text().slice(0, 1500)));
await page.goto(`http://localhost:${serveur.address().port}/`);
const tirer = t => page.evaluate(async t => { window.v ||= await (await import('/coran.js')).vitrine(document.querySelector('div'), { conserver: true }); v.instant(t); return document.querySelector('canvas').toDataURL('image/webp', .9).split(',')[1]; }, t);
if (dossier) for (const [n, t] of [['gauche', .75], ['face', 0], ['droite', .25]]) await writeFile(join(dossier, `livre-${n}.webp`), Buffer.from(await tirer(t), 'base64'));
else { const o = Buffer.from(await tirer(0), 'base64'); await writeFile(join(racine, 'assets/icones/livre-coran-2.webp'), o); console.log(Math.round(o.length / 1024), 'Ko'); }
await nav.close(); serveur.close();
