// Images de secours du guide, pour les appareils sans 3D : une par vue de la maquette, avec la place de chaque nom.
// À relancer quand scene/maquette.js change, après « npm run build » : node outils/rites/vues.cjs   (Playwright est nécessaire)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const RACINE = path.join(__dirname, '../..'), SORTIE = path.join(RACINE, 'assets/rites/vues'), L = 1200, H = 1000;
(async () => {
  const plan = JSON.parse(fs.readFileSync(path.join(RACINE, 'assets/rites/plan.json'))), noms = ['seuil', ...new Set(Object.values(plan).flat().map(e => e.vue))];
  const s = http.createServer((q, r) => { const f = path.join(RACINE, path.normalize(q.url.split('?')[0])); fs.readFile(f, (e, x) => { r.writeHead(e ? 404 : 200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : 'text/html' }); r.end(e ? '' : x); }); });
  await new Promise(f => s.listen(0, f)); fs.mkdirSync(SORTIE, { recursive: true });
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); p.on('pageerror', e => { throw e; });
  await p.goto(`http://localhost:${s.address().port}/scene/package.json`);
  const vues = await p.evaluate(async ([noms, L, H]) => {
    const { creerMaquette } = await import('/assets/maquette.js'), toile = document.createElement('canvas'), o = {}, m = creerMaquette(toile, { essai: true, calme: true, pixels: 1.5 });
    m.redimensionner(L, H, { x: L * .08, y: H * .13, l: L * .84, h: H * .77 }); const image = () => new Promise(f => requestAnimationFrame(() => requestAnimationFrame(f)));
    for (const n of noms) {
      m.vue(n, { saut: true }); m.compter('tours', 7, false); m.compter('say', 7, false); await image(); const c = document.createElement('canvas'); c.width = L; c.height = H; c.getContext('2d').drawImage(toile, 0, 0, L, H);
      o[n] = { fond: '#' + m.actuel.heure.fond.getHexString(), nuit: m.nuit, lieux: Object.fromEntries(m.lieux.map(k => { const q = m.point(k); return [k, [+(q.x / L).toFixed(4), +(q.y / H).toFixed(4)]]; })), image: c.toDataURL('image/webp', .8).split(',')[1] };
    }
    return o;
  }, [noms, L, H]);
  let poids = 0; for (const [n, v] of Object.entries(vues)) { const x = Buffer.from(v.image, 'base64'); delete v.image; poids += x.length; fs.writeFileSync(path.join(SORTIE, n + '.webp'), x); }
  fs.writeFileSync(path.join(SORTIE, 'reperes.json'), JSON.stringify({ taille: [L, H], vues }) + '\n'); console.log(noms.length, 'vues,', Math.round(poids / 1024), 'Ko'); await b.close(); s.close();
})().catch(e => { console.error(e.message); process.exit(1); });
