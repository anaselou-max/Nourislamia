// Tire les deux images de la petite boussole de l'accueil depuis la scène en 3D : l'objet, puis son aiguille, qui tourne selon la ville.
// À relancer après tout changement de scene/boussole.js : NODE_PATH=<playwright> node outils/boussole/mini.mjs
import http from 'node:http'; import { readFile, writeFile } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { extname, join } from 'node:path';
const { chromium } = createRequire(import.meta.url)('playwright'), racine = new URL('../..', import.meta.url).pathname, types = { '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const serveur = http.createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p === '/') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end('<!DOCTYPE html><link rel="stylesheet" href="theme.css"><canvas id="c"></canvas>'); }
  try { const b = await readFile(join(racine, p)); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => serveur.listen(0, ok));
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await nav.newPage({ viewport: { width: 400, height: 400 } }); page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
await page.goto(`http://localhost:${serveur.address().port}/`);
const images = await page.evaluate(async () => {
  const b = await import('/boussole.js'), m = await import('/assets/boussole.js'), c = document.querySelector('#c'); c.style.cssText = 'display:block;width:432px;height:464px';
  const police = await b.polices(document.body, '0123456789'), v = m.creer(c, { cadran: b.dessinerCadran(1536, { points: ['', '', '', '', '', '', '', ''], chiffres: String, police, langue: 'ar' }), goutte: b.GOUTTE, vue: b.VUE_MINI, calme: true, conserver: true, bercer: () => false }); await new Promise(r => setTimeout(r, 600));
  const P = v.pieces, repere = P.mobile.children.filter(o => o.isGroup), sortie = {}, tirer = (nom, q) => { v.dessiner(); sortie[nom] = c.toDataURL('image/webp', q); };
  for (const o of repere) o.visible = false; v.reombrer(); tirer('mini', .88);
  const autres = []; v.scene.traverse(o => { if (o.isMesh && !repere.some(g => { let p = o; while (p) { if (p === g) return true; p = p.parent; } })) { autres.push(o); o.visible = false; } }); P.pivot.visible = true; for (const o of repere) o.visible = true; tirer('mini-aiguille', .9);
  const p = P.pivot.position.clone().project(v.camera); return { ...sortie, axe: ((1 - p.y) / 2 * 100).toFixed(1) };
});
console.log('axe', images.axe, '% (transform-origin de .mini-aiguille, theme.css)'); delete images.axe;
for (const [nom, u] of Object.entries(images)) { const o = Buffer.from(u.split(',')[1], 'base64'); await writeFile(join(racine, `assets/boussole/${nom}.webp`), o); console.log(nom, Math.round(o.length / 1024), 'Ko'); }
await nav.close(); serveur.close();
