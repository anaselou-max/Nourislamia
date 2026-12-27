// Tire les deux images fixes du livre de l'accueil depuis la scène en 3D, sur fond transparent : même cadrage, même lumière.
// À relancer après tout changement de creerAccueil ou de la couverture : NODE_PATH=<playwright> node outils/coran/accueil.mjs
import http from 'node:http'; import { readFile, writeFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { extname, join } from 'node:path';
const racine = new URL('../..', import.meta.url).pathname, { chromium } = createRequire(import.meta.url)('playwright');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.ttf': 'font/ttf', '.json': 'application/json' };
const serveur = http.createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  try { const b = p === '/' ? '<!DOCTYPE html><meta charset="utf-8"><style>body{margin:0}canvas{width:100%;height:100%;display:block}</style><body><div></div>' : await readFile(join(racine, p)); r.writeHead(200, { 'content-type': p === '/' ? 'text/html' : types[extname(p)] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => serveur.listen(0, ok));
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await nav.newPage({ viewport: { width: 1400, height: 700 } });
page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
await page.goto(`http://localhost:${serveur.address().port}/`);
for (const [nom, l, h, k, q] of [['accueil', 400, 230, 2.6, .80], ['accueil-large', 1200, 460, 1.7, .80]]) {
  const u = await page.evaluate(async ([l, h, k, q]) => {
    const d = document.querySelector('div'); d.style.cssText = `width:${l}px;height:${h}px`; localStorage.clear();
    const v = await (await import('/coran.js')).accueil(d, { conserver: true, pixels: k, murale: l < 600 }); v.dalle(await v.nette()); const u = v.toile.toDataURL('image/webp', q); v.dispose(); v.toile.remove(); return u;
  }, [l, h, k, q]);
  const o = Buffer.from(u.split(',')[1], 'base64'); await writeFile(join(racine, `assets/livre/${nom}.webp`), o); console.log(nom, Math.round(o.length / 1024), 'Ko');
}
await nav.close(); serveur.close();
