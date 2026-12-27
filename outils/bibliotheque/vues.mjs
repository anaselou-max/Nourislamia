// Tire l'image fixe de chaque livre depuis le relief de l'app : le livre de la liste (fond transparent) et son dos sur le rayon.
// Elles s'affichent pendant que la 3D se prépare, et seules si elle n'est pas possible. À relancer après tout changement de scene/rayons.js ou du catalogue :
// NODE_PATH=<playwright> node outils/bibliotheque/vues.mjs [rayons : seulement les dos et les niches]
import http from 'node:http'; import { readFile, writeFile, mkdir, rm } from 'node:fs/promises'; import { createRequire } from 'node:module'; import { extname, join } from 'node:path';
const racine = new URL('../..', import.meta.url).pathname, { chromium } = createRequire(import.meta.url)('playwright'), sortie = join(racine, 'assets/livres/vues');
const types = { '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.json': 'application/json', '.html': 'text/html', '.svg': 'image/svg+xml' };
const serveur = http.createServer(async (q, r) => { const p = decodeURIComponent(new URL(q.url, 'http://x').pathname); try { const b = await readFile(join(racine, p === '/' ? 'index.html' : p)); r.writeHead(200, { 'content-type': p === '/' ? 'text/html' : types[extname(p)] ?? 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } });
await new Promise(ok => serveur.listen(0, ok)); if (process.argv[2] !== 'rayons') await rm(sortie, { recursive: true, force: true }); await mkdir(sortie, { recursive: true });
const nav = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), page = await nav.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 2 }), url = `http://localhost:${serveur.address().port}/`;
page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
// Le moteur est gardé à portée de main pour l'immobiliser
await page.route('**/assets/rayons.js', r => r.fulfill({ contentType: 'text/javascript', body: `import * as m from '/assets/rayons.js?vrai'; export * from '/assets/rayons.js?vrai'; export const creerRayons = o => globalThis.S = m.creerRayons(o); export const creerVolumes = o => globalThis.V = m.creerVolumes({ ...o, pixels: 1 });` }));
await page.goto(url); await page.waitForFunction(() => typeof menuLivres === 'function'); await page.waitForTimeout(500); await page.evaluate(() => menuLivres()); await page.waitForSelector('.lv-niche.relief', { timeout: 60000 });
let octets = 0, n = 0; const garder = async (nom, b64) => { const b = Buffer.from(b64, 'base64'); octets += b.length; n++; await writeFile(join(sortie, nom + '.webp'), b); };
for (const niche of await page.$$('.lv-niche:not(.lv-seul)')) {
  await niche.scrollIntoViewIfNeeded(); await page.waitForTimeout(1500); if (!await niche.evaluate(e => e.classList.contains('relief'))) throw new Error('niche sans relief');
  for (const [id, b] of await niche.evaluate(e => { const C = e.querySelector('.lv-toile'), r = C.getBoundingClientRect(), k = C.width / r.width; return [...e.querySelectorAll('.lv-tome')].map(t => { const q = t.getBoundingClientRect(), c = document.createElement('canvas'); c.width = q.width * k; c.height = q.height * k; const x = c.getContext('2d'); x.drawImage(C, (q.left - r.left) * k, (q.top - r.top) * k, c.width, c.height, 0, 0, c.width, c.height); { const d = x.getImageData(c.width >> 1, 0, 1, c.height >> 2).data; let y = 0; while (y * 4 < d.length && Math.min(d[y * 4], d[y * 4 + 1], d[y * 4 + 2]) > 120) y++; x.clearRect(0, 0, c.width, y); }      // le mur au-dessus du livre s'efface
 return [t.dataset.id, c.toDataURL('image/webp', .86).split(',')[1]]; }); })) await garder('dos-' + id, b);
}
// Sur un téléphone : les livres présentés seuls, bords fondus, et la niche vide, dont la page étire le milieu
const tel = await nav.newPage({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2 }); await tel.route('**/assets/rayons.js', r => r.fulfill({ contentType: 'text/javascript', body: `import * as m from '/assets/rayons.js?vrai'; export * from '/assets/rayons.js?vrai'; export const creerRayons = o => globalThis.S = m.creerRayons(o);` }));
await tel.goto(url); await tel.waitForFunction(() => typeof menuLivres === 'function'); await tel.waitForTimeout(500); await tel.evaluate(() => menuLivres()); await tel.waitForSelector('.lv-niche.relief', { timeout: 60000 }); await tel.waitForTimeout(1500);
for (const n of await tel.$$('.lv-niche.lv-seul')) { await n.scrollIntoViewIfNeeded(); await tel.waitForTimeout(1200); }
for (const [nom, b] of await tel.evaluate(() => [...document.querySelectorAll('.lv-niche.lv-seul.relief')].map(e => { const C = e.querySelector('.lv-toile'), t = e.querySelector('.lv-tome'), r = C.getBoundingClientRect(), q = t.getBoundingClientRect(), k = C.width / r.width, c = document.createElement('canvas'); B = 14; c.width = (q.width + 2 * B) * k; c.height = (q.height + B) * k; const x = c.getContext('2d'); x.drawImage(C, (q.left - B - r.left) * k, (q.top - r.top) * k, c.width, c.height, 0, 0, c.width, c.height);
  x.globalCompositeOperation = 'destination-in'; for (const [a, b, d, f] of [[0, 0, c.width, 0], [0, 0, 0, c.height]]) { const g = x.createLinearGradient(a, b, d, f), m = d ? .07 : .05; g.addColorStop(0, 'transparent'); g.addColorStop(m, '#000'); g.addColorStop(d ? 1 - m : 1, '#000'); if (d) g.addColorStop(1, 'transparent'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); } return ['dos-' + t.dataset.id, c.toDataURL('image/webp', .88).split(',')[1]]; }))) await garder(nom, b);
for (const [nom, id] of [['niche-seule', 'bulugh'], ['niche', 'sadi']]) await garder(nom, await tel.evaluate(id => { S.essai.vide(id); return document.querySelector(`.lv-tome[data-id="${id}"]`).closest('.lv-planche').querySelector('.lv-toile').toDataURL('image/webp', .86).split(',')[1]; }, id));
await page.evaluate(() => { document.head.insertAdjacentHTML('beforeend', '<style>.lv .lv-cv{width:240px!important;height:300px!important}</style>'); document.querySelector('[data-lv=vue][data-k=liste]').click(); }); await page.waitForSelector('.lv-vol');
if (process.argv[2] === 'rayons') { console.log('rayons seulement'); await nav.close(); serveur.close(); process.exit(); }
const ids = await page.$$eval('.lv-vol', l => [...new Set(l.map(c => c.dataset.id))]);
for (const id of ids) {
  const c = page.locator(`.lv-liste .lv-vol[data-id="${id}"]`).first(); await c.scrollIntoViewIfNeeded(); await page.waitForFunction(i => document.querySelector(`.lv-liste .lv-vol[data-id="${i}"]`).classList.contains('pret'), id, { timeout: 60000 });
  await garder(id, await c.evaluate(e => { V.essai.poser(0); return e.toDataURL('image/webp', .86).split(',')[1]; }));
}
console.log(`${n} images, ${Math.round(octets / 1024)} Ko`); await nav.close(); serveur.close();
