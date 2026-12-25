// Tire la miniature du livre fermé (fiche « Coran & Tafsir ») depuis la vraie scène en 3D, sans sa dalle, sur fond transparent.
// À relancer après tout changement de la couverture : NODE_PATH=<playwright> node outils/coran/miniature.mjs
import http from 'node:http'; import { readFile, writeFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { extname, join } from 'node:path';
const racine = new URL('../..', import.meta.url).pathname, { chromium } = createRequire(import.meta.url)('playwright'), { build } = createRequire(join(racine, 'scene/package.json'))('esbuild');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2', '.json': 'application/json', '.svg': 'image/svg+xml' };
let source = await readFile(join(racine, 'scene/livre.js'), 'utf8');
for (const [a, b] of [['scene.add(table);', ''], ['scene.background = new Color(0xE9E4D9);', ''], ['antialias: true,', 'antialias: true, alpha: true,'], ['preserveDrawingBuffer: conserver', 'preserveDrawingBuffer: true'], ['failIfMajorPerformanceCaveat: !conserver', 'failIfMajorPerformanceCaveat: false']]) { if (!source.includes(a)) throw new Error('scène changée : ' + a); source = source.replace(a, b); }
const livre = (await build({ stdin: { contents: source, resolveDir: join(racine, 'scene') }, bundle: true, format: 'esm', minify: true, write: false })).outputFiles[0].contents;
const serveur = http.createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  try { const b = p === '/assets/livre.js' ? livre : p === '/' ? '<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="theme.css"><body>' : await readFile(join(racine, p)); r.writeHead(200, { 'content-type': p === '/' ? 'text/html' : types[extname(p)] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => serveur.listen(0, ok));
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await nav.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
await page.goto(`http://localhost:${serveur.address().port}/`);
const L = JSON.parse(await readFile(join(racine, 'langues/fr.json'), 'utf8'));
await page.evaluate(async L => { (await import('/coran.js')).ouvrirCoran({ langue: 'fr', L }); }, L);
await page.waitForSelector('.cr-scene canvas', { timeout: 30000 }); await page.waitForTimeout(9000);
const u = await page.evaluate(() => {
  const s = document.querySelector('.cr-scene canvas'), t = document.createElement('canvas'), g = t.getContext('2d'); t.width = s.width; t.height = s.height; g.drawImage(s, 0, 0);
  const d = g.getImageData(0, 0, t.width, t.height).data; let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
  for (let y = 0; y < t.height; y++) for (let x = 0; x < t.width; x++) if (d[(y * t.width + x) * 4 + 3] > 8) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const l = x1 - x0 + 1, h = y1 - y0 + 1, H = 420, c = document.createElement('canvas'); c.height = H; c.width = Math.round(l / h * H);
  const k = c.getContext('2d'); k.imageSmoothingQuality = 'high'; k.drawImage(t, x0, y0, l, h, 0, 0, c.width, H); return { l: c.width, u: c.toDataURL('image/webp', .9) };
});
const o = Buffer.from(u.u.split(',')[1], 'base64'); await writeFile(join(racine, 'assets/icones/livre-coran.webp'), o); console.log(u.l, 'x 420,', Math.round(o.length / 1024), 'Ko');
await nav.close(); serveur.close();
