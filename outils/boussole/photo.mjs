// Tire la version photographique de la boussole depuis la scène en 3D : même objet, même lumière, même cadrage.
// À relancer après tout changement de scene/boussole.js : NODE_PATH=<playwright> node outils/boussole/photo.mjs
import http from 'node:http'; import { readFile, writeFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { extname, join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), racine = new URL('../..', import.meta.url).pathname, types = { '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const serveur = http.createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!DOCTYPE html><link rel="stylesheet" href="theme.css"><canvas id="c" style="display:block"></canvas>'); }
  try { const b = await readFile(join(racine, p)); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => serveur.listen(0, ok));
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await nav.newPage({ viewport: { width: 1300, height: 1144 } }); page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
await page.goto(`http://localhost:${serveur.address().port}/`);
const images = await page.evaluate(async () => {
  const b = await import('/boussole.js'), m = await import('/assets/boussole.js'), c = document.querySelector('#c'), [L, H] = b.VUE.photo; c.style.cssText = 'display:block;width:1300px;height:1144px';
  await b.polices(document.body, '0'); const vide = document.createElement('canvas'); vide.width = vide.height = 8; const g = vide.getContext('2d'); g.fillStyle = '#F4EDDC'; g.fillRect(0, 0, 8, 8);
  // Même recul, champ élargi : la photographie déborde de la scène sur tous les écrans
  const v = m.creer(c, { cadran: { image: vide, relief: vide }, pierre: 'assets/boussole/travertin-creme.webp', vue: { ...b.VUE, largeur: L }, calme: true, conserver: true }); await v.pret; await new Promise(r => setTimeout(r, 600));
  const P = v.pieces, haut = new Set([P.pivot, P.verre]), avant = P.mobile.children, fond = [...v.scene.children], sortie = {};
  const tirer = (nom, garder, q) => { for (const o of fond) if (!o.isLight) o.visible = garder(o); v.dessiner(); sortie[nom] = c.toDataURL('image/webp', q); };
  for (const o of avant) if (o.isGroup) o.visible = false;
  tirer('photo', o => o !== P.kaaba && !haut.has(o), .82); P.kaaba.traverse(o => { o.receiveShadow = false; }); tirer('kaaba', o => o === P.kaaba, .9); tirer('verre', o => haut.has(o), .9); return sortie;
});
for (const [nom, u] of Object.entries(images)) { const o = Buffer.from(u.split(',')[1], 'base64'); await writeFile(join(racine, `assets/boussole/${nom}.webp`), o); console.log(nom, Math.round(o.length / 1024), 'Ko'); }
await nav.close(); serveur.close();
