// Tire les deux images fixes de l'accueil depuis la scène en 3D : même cadrage, même lumière.
// À relancer après tout changement de scene/moucharabieh.js : NODE_PATH=<playwright> node outils/matiere/moucharabieh.mjs
import http from 'node:http'; import { readFile, writeFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), racine = new URL('../..', import.meta.url).pathname;
const serveur = http.createServer(async (q, r) => { const p = new URL(q.url, 'http://x').pathname; if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!DOCTYPE html><canvas></canvas>'); }
  try { const b = await readFile(join(racine, p)); r.writeHead(200, { 'content-type': 'text/javascript' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => serveur.listen(0, ok));
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await nav.newPage(); page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
await page.goto(`http://localhost:${serveur.address().port}/`);
for (const [nom, l, h, large] of [['moucharabieh', 1260, 720, false], ['moucharabieh-large', 2400, 600, true]]) {
  const u = await page.evaluate(async ([l, h, large]) => { const { createScene } = await import('/assets/moucharabieh.js'), c = document.createElement('canvas'), v = createScene(c, { preserve: true }); v.resize(l, h, large); v.render(0); const u = c.toDataURL('image/webp', .86); v.dispose(); return u; }, [l, h, large]);
  const o = Buffer.from(u.split(',')[1], 'base64'); await writeFile(join(racine, `assets/${nom}.webp`), o); console.log(nom, Math.round(o.length / 1024), 'Ko');
}
await nav.close(); serveur.close();
