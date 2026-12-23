// La maquette des lieux saints : La Mecque, Mina, Muzdalifa et Arafat taillés dans un calcaire clair, en couches, comme une maquette d'architecte.
// Un fil d'or trace le parcours. La lumière donne l'heure du rite : matin, après-midi, coucher du soleil, nuit.
// Schématique et sans échelle. Une image n'est calculée que lorsque quelque chose bouge.
// Repère : x va vers l'est, z vers le sud, y monte. L'unité est à peu près un côté de la Kaaba.
import {
  AdditiveBlending, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DirectionalLight,
  ExtrudeGeometry, Fog, Group, HemisphereLight, InstancedMesh, LatheGeometry, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoToneMapping, Path, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, PMREMGenerator, Quaternion, RepeatWrapping, RingGeometry, Scene, Shape, ShapeUtils, SphereGeometry, SpotLight, SRGBColorSpace,
  TorusGeometry, TubeGeometry, Vector2, Vector3, WebGLRenderer
} from 'three';

const PI = Math.PI, borne = (x, a, b) => Math.min(b, Math.max(a, x)), mel = (a, b, t) => a + (b - a) * t;
const lisse = (a, b, x) => { const t = borne((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, douce = t => (t = borne(t, 0, 1), t * t * t * (t * (6 * t - 15) + 10));
const deg = PI / 180, V = (x, y, z) => new Vector3(x, y, z);

// ── LIEUX ─────────────────────────────────────────
const MARWA = [4.05, -3.15], SAFA = [4.05, 3.15], AQABA = [8, .1], WUSTA = [9.25, .05], SUGHRA = [10.5, 0], MACHAR = [21.2, .5], NAMIRA = [27.1, 3.4], RAHMA = [32.8, 2.2];
// Les cinq miqats : direction réelle depuis La Mecque, distance rapprochée
const MIQATS = { hulayfa: [355, 10.6], juhfa: [326, 8.6], irq: [44, 8.4], qarn: [73, 7.4], yalamlam: [184, 7.6] };
const versMiqat = ([cap, r]) => [Math.sin(cap * deg) * r, -Math.cos(cap * deg) * r];
// Vallées : [x, z, demi-largeur]. Partout ailleurs la montagne monte.
const VALLEE = [[-3, .4, 2.6], [.7, 0, 4.55], [6, .3, 2], [9.2, .4, 2.5], [14.5, 0, 2.5], [18.6, .3, 1.15], [21.3, .5, 2.6], [24.6, 1.6, 1.4], [31, 3.2, 5.4], [38, 4, 5.2]];

// ── RELIEF ────────────────────────────────────────
const alea = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
function bruit(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = lisse(0, 1, x - i), v = lisse(0, 1, y - j);
  return mel(mel(alea(i, j), alea(i + 1, j), u), mel(alea(i, j + 1), alea(i + 1, j + 1), u), v);
}
const crete = (x, y) => 1 - Math.abs(2 * bruit(x, y) - 1);
function versSegment(x, z, a, b) {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = borne(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz), 0, 1);
  return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) - mel(a[2], b[2], t);
}
const chemins = Object.values(MIQATS).map(m => { const [x, z] = versMiqat(m); return [[x * .42, z * .42, .75], [x, z, .34], [x * 1.6, z * 1.6, .34]]; });
function hauteur(x, z) {
  let d = 99; for (let i = 1; i < VALLEE.length; i++) d = Math.min(d, versSegment(x, z, VALLEE[i - 1], VALLEE[i]));
  let c = 99; for (const [a, b, e] of chemins) c = Math.min(c, versSegment(x, z, a, b), versSegment(x, z, b, e));
  const w = bruit(x * .55 + 4, z * .55) * 1.1 - .55; d += w;
  const pente = lisse(-.05, 3.4, d) * lisse(-.1, 1.5, c + w * .25) * lisse(0, 3.2, Math.min(x + 13, 46 - x, z + 13.5, 14.5 - z)) * (1 - .8 * lisse(5.2, 10.5, d));
  return pente * (.35 + 1.85 * (.7 * crete(x * .2 + 3.1, z * .2 + 1.7) + .24 * crete(x * .46, z * .46 + 7) + .06 * bruit(x * 1.3, z * 1.3)));
}
// Courbe de niveau : les bords fermés de la zone plus haute que « seuil »
function niveaux(H, nx, nz, x0, z0, pas, seuil) {
  const suite = new Map(), au = (i, j) => H[j * nx + i] >= seuil, val = (i, j) => H[j * nx + i];
  const point = k => { const o = k & 1, n = k >> 1, i = n % nx, j = (n / nx) | 0, a = val(i, j), b = o ? val(i, j + 1) : val(i + 1, j), t = borne((seuil - a) / (b - a), .02, .98); return [x0 + (i + (o ? 0 : t)) * pas, z0 + (j + (o ? t : 0)) * pas]; };
  for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const c = au(i, j) | au(i + 1, j) << 1 | au(i + 1, j + 1) << 2 | au(i, j + 1) << 3; if (!c || c === 15) continue;
    const e = [(j * nx + i) * 2, (j * nx + i + 1) * 2 + 1, ((j + 1) * nx + i) * 2, (j * nx + i) * 2 + 1], plein = (val(i, j) + val(i + 1, j) + val(i, j + 1) + val(i + 1, j + 1)) / 4 >= seuil;
    const s = { 1: [3, 0], 2: [0, 1], 3: [3, 1], 4: [1, 2], 6: [0, 2], 7: [3, 2], 8: [2, 3], 9: [2, 0], 11: [2, 1], 12: [1, 3], 13: [1, 0], 14: [0, 3], 5: plein ? [1, 0, 3, 2] : [3, 0, 1, 2], 10: plein ? [0, 3, 2, 1] : [0, 1, 2, 3] }[c];
    for (let k = 0; k < s.length; k += 2) suite.set(e[s[k]], e[s[k + 1]]);
  }
  const boucles = [], doux = l => l.map((p, i) => { const a = l[(i + l.length - 1) % l.length], q = l[(i + 1) % l.length]; return [p[0] * .5 + (a[0] + q[0]) * .25, p[1] * .5 + (a[1] + q[1]) * .25]; });
  while (suite.size) {
    const debut = suite.keys().next().value; let k = debut, l = [];
    do { l.push(point(k)); const s = suite.get(k); suite.delete(k); k = s; } while (k !== undefined && k !== debut);
    if (k === undefined || l.length < 8) continue;
    // Points régulièrement espacés, puis adoucis : pas de pointe là où la courbe frôle un coin de la grille
    l = doux(doux(l)); const c = [0]; l.forEach((p, i) => { const q = l[(i + 1) % l.length]; c.push(c[i] + Math.hypot(q[0] - p[0], q[1] - p[1])); });
    const n = Math.max(8, Math.round(c.at(-1) / (pas * .95))), m = []; for (let i = 0, j = 0; i < n; i++) { const d = c.at(-1) * i / n; while (c[j + 1] < d) j++; const t = (d - c[j]) / (c[j + 1] - c[j] || 1), p = l[j], q = l[(j + 1) % l.length]; m.push([mel(p[0], q[0], t), mel(p[1], q[1], t)]); }
    l = doux(doux(m)); const aire = l.reduce((s, p, i) => { const q = l[(i + 1) % n]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) / 2; if (Math.abs(aire) < pas * pas * 12) continue;
    boucles.push({ aire, p: l.map((q, i) => { const a = l[(i + n - 1) % n], b = l[(i + 1) % n], x = b[0] - a[0], z = b[1] - a[1], d = Math.hypot(x, z) || 1; return { x: q[0], z: q[1], nx: -z / d, nz: x / d }; }) });
  }
  return boucles;
}
const dedans = (o, l) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i].z > o.z) !== (l[j].z > o.z) && o.x < (l[j].x - l[i].x) * (o.z - l[i].z) / (l[j].z - l[i].z) + l[i].x) r = !r; return r; };
// Empile les couches : chant vertical, arête à peine cassée, ombre au pied. Les dessus penchent un peu dans le sens de la pente : la montagne garde son volume.
function strates(f, x0, z0, l, p, pas, e, arete = .016, base = 0, sol = 1, penche = .34) {
  const nx = Math.round(l / pas) + 1, nz = Math.round(p / pas) + 1, H = new Float32Array(nx * nz); let max = 0;
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const h = !i || !j || i === nx - 1 || j === nz - 1 ? -1 : f(x0 + i * pas, z0 + j * pas); H[j * nx + i] = h; if (h > max) max = h; }
  const P = [], N = [], C = [], I = [], etages = [], teinte = k => k < 0 ? sol : sol * (.95 + .08 * Math.min(1, k * e / 1.6));
  const mettre = (x, y, z, a, b, c, t) => { P.push(x, y, z); N.push(a, b, c); C.push(t, t, t); return P.length / 3 - 1; };
  for (let k = 0; (k + .5) * e < max; k++) etages.push(niveaux(H, nx, nz, x0, z0, pas, (k + .5) * e)); etages.push([]);
  for (let k = 0; k < etages.length - 1; k++) {
    const y0 = base + k * e, y1 = y0 + e, ton = teinte(k), ici = etages[k], plus = etages[k + 1];
    for (const { p } of ici) {
      const n = p.length, rang = [[0, y0, 1, 0, .7 * ton], [0, y1 - arete, 1, 0, ton], [0, y1 - arete, .7, .7, ton], [-arete, y1, .5, .8, ton], [e * .6, y0 + .002, .3, .95, teinte(k - 1)], [0, y0 + .002, .3, .95, .72 * teinte(k - 1)]].map(([d, y, h, v, c]) => p.map(q => mettre(q.x + q.nx * d, y, q.z + q.nz * d, q.nx * h, v, q.nz * h, c)));
      for (const [s, t] of [[0, 1], [2, 3], [4, 5]]) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = rang[s][i], c = rang[s][j], d = rang[t][i], g = rang[t][j]; I.push(a, d, c, c, d, g); }
    }
    const bords = [...ici.filter(b => b.aire < 0).map(b => [b, arete]), ...plus.filter(b => b.aire > 0).map(b => [b, 0])], trous = [...ici.filter(b => b.aire > 0).map(b => [b, arete]), ...plus.filter(b => b.aire < 0).map(b => [b, 0])];
    const liste = bords.map(b => ({ b, t: [], s: Math.abs(b[0].aire) })).sort((a, b) => a.s - b.s); for (const t of trous) liste.find(q => q.s > Math.abs(t[0].aire) && dedans(t[0].p[0], q.b[0].p))?.t.push(t);
    for (const { b, t } of liste) {
      const pts = [b, ...t].map(([q, d]) => q.p.map(v => new Vector2(v.x - v.nx * d, v.z - v.nz * d))), ids = [b, ...t].flatMap(([q], i) => q.p.map((v, j) => mettre(pts[i][j].x, y1, pts[i][j].y, v.nx * penche, .94, v.nz * penche, ton)));
      for (const [a, c, d] of ShapeUtils.triangulateShape(pts[0], pts.slice(1))) { const A = ids[a], B = ids[c], D = ids[d], s = (P[B * 3] - P[A * 3]) * (P[D * 3 + 2] - P[A * 3 + 2]) - (P[D * 3] - P[A * 3]) * (P[B * 3 + 2] - P[A * 3 + 2]); s > 0 ? I.push(A, D, B) : I.push(A, B, D); }
    }
  }
  const g = new BufferGeometry(), uv = new Float32Array(P.length / 3 * 2); for (let i = 0; i < uv.length / 2; i++) { uv[i * 2] = P[i * 3] * .8 + P[i * 3 + 1] * .3; uv[i * 2 + 1] = P[i * 3 + 2] * .8 + P[i * 3 + 1] * .5; }
  g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(C), 3)); g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(I);
  return g;
}
const colline = (cx, cz, r, h, graine) => (x, z) => { const d = Math.hypot(x - cx, z - cz) / r; return h * (1 - Math.pow(d, 1.35)) + (bruit(x * 3.1 / r + graine, z * 3.1 / r) - .5) * h * .55 - .02; };

// ── MATIÈRES ──────────────────────────────────────
function dessin(l, h, tracer, couleur) {
  const c = document.createElement('canvas'); c.width = l; c.height = h; tracer(c.getContext('2d'), l, h);
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; if (couleur) t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t;
}
const grain = () => dessin(256, 256, g => {
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = 200 + rnd() * 40; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  for (let i = 0; i < 150; i++) { g.fillStyle = `rgba(90,90,90,${.1 + rnd() * .25})`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, .6 + rnd() * 1.8, .5 + rnd(), rnd() * 3, 0, 7); g.fill(); }
});
// Ceinture d'or de la Kaaba : entrelacs géométriques seulement, aucune fausse écriture
const ceinture = () => dessin(1024, 96, (g, l, h) => {
  g.fillStyle = '#b98a34'; g.fillRect(0, 0, l, h); g.fillStyle = '#1b1712'; g.fillRect(0, 13, l, h - 26); g.strokeStyle = '#d9ae58'; g.lineWidth = 5;
  for (let x = 0; x < l; x += 64) { const c = x + 32, m = h / 2; for (const r of [0, PI / 4]) { g.beginPath(); for (let i = 0; i < 4; i++) { const a = r + i * PI / 2 + PI / 4; g[i ? 'lineTo' : 'moveTo'](c + Math.cos(a) * 25, m + Math.sin(a) * 25); } g.closePath(); g.stroke(); } g.beginPath(); g.moveTo(x, m); g.lineTo(x + 8, m); g.moveTo(x + 56, m); g.lineTo(x + 64, m); g.stroke(); g.fillStyle = '#d9ae58'; g.beginPath(); g.arc(c, m, 5, 0, 7); g.fill(); }
}, true);

const arche = (l, h, ouverture, naissance, sommet) => {
  const s = new Shape([new Vector2(-l / 2, 0), new Vector2(-ouverture / 2, 0), new Vector2(-ouverture / 2, naissance)]), o = ouverture / 2;
  s.bezierCurveTo(-o, naissance + (sommet - naissance) * .55, -o * .45, sommet - (sommet - naissance) * .2, 0, sommet); s.bezierCurveTo(o * .45, sommet - (sommet - naissance) * .2, o, naissance + (sommet - naissance) * .55, o, naissance);
  s.lineTo(o, 0); s.lineTo(l / 2, 0); s.lineTo(l / 2, h); s.lineTo(-l / 2, h); s.closePath(); return s;
};
const amande = (s, a, b) => { s.moveTo(-a, 0); s.bezierCurveTo(-a * .62, -b * 1.32, a * .62, -b * 1.32, a, 0); s.bezierCurveTo(a * .62, b * 1.32, -a * .62, b * 1.32, -a, 0); return s; };
const anneau = (r1, r2, e, a = 0, b = PI * 2) => { const s = new Shape(); s.absarc(0, 0, r2, a, b, false); if (b - a > 6.28) { if (r1) { const t = new Path(); t.absarc(0, 0, r1, 0, PI * 2, true); s.holes.push(t); } } else s.absarc(0, 0, r1, b, a, true); return new ExtrudeGeometry(s, { depth: e, bevelEnabled: false, curveSegments: 72 }).rotateX(-PI / 2); };

// ── HEURES ────────────────────────────────────────  fond, soleil (direction, couleur, force), ciel (haut, bas, force), lampes
const HEURES = {
  matin: { fond: 0xD5DCD5, soleil: [6, 3.6, 3.2], teinte: 0xfff1d8, force: 3.5, haut: 0xfdfeff, bas: 0xdfe6df, ciel: 1.6, lampes: 0, or: 1 },
  jour: { fond: 0xD5DCD5, soleil: [-3.4, 5.6, 4.2], teinte: 0xfffaf0, force: 2.75, haut: 0xffffff, bas: 0xe4eae4, ciel: 1.4, lampes: 0, or: 1 },
  soir: { fond: 0xEFDDBB, soleil: [-7, 2.5, -2.7], teinte: 0xffc87c, force: 4.9, haut: 0xe8ecec, bas: 0xd6ccb8, ciel: 1.36, lampes: 0, or: 1.05 },
  nuit: { fond: 0x14232A, soleil: [2.4, 6, -4.2], teinte: 0xa9c4dc, force: .72, haut: 0x7a9cb4, bas: 0x1c2a30, ciel: .4, lampes: 1, or: .6 },
  bleue: { fond: 0x24393F, soleil: [-6, 3, -3.6], teinte: 0xffc08c, force: .55, haut: 0x8db0c0, bas: 0x2c3f45, ciel: .72, lampes: 1, or: .8 }
};

// ── VUES ──────────────────────────────────────────  centre, rayon cadré, azimut (0 = depuis l'est, 90 = depuis le sud), hauteur de l'œil, heure
export const VUES = {
  aube: { c: [.05, .42, .1], r: 2.5, az: -52, el: 15, h: 'bleue', fil: 0 },
  seuil: { c: [.05, .42, .1], r: 2.35, az: -14, el: 27, h: 'matin', fil: 0 },
  seuilhajj: { c: [15, 0, 1.2], r: 13, az: 172, el: 30, h: 'matin', fil: 7, route: 1 },
  miqat: { c: [.2, 0, -.9], r: 9.6, az: 90, el: 62, h: 'matin', fil: 0, lieux: ['hulayfa', 'juhfa', 'irq', 'qarn', 'yalamlam'] },
  etoffes: { c: [0, .2, 60], r: 1.24, az: 62, el: 30, h: 'matin', fil: 0, studio: 1 },
  approche: { c: [1.1, .3, .3], r: 5.4, az: 118, el: 33, h: 'jour', fil: 0, lieux: ['kaaba'] },
  arrivee: { c: [.4, .3, .1], r: 3.6, az: 24, el: 30, h: 'matin', fil: 0, lieux: ['kaaba', 'safa'] },
  tawaf: { c: [0, .1, 0], r: 2.72, az: 8, el: 50, h: 'matin', fil: 0, lieux: ['pierre', 'yemenite', 'hijr', 'porte'] },
  maqam: { c: [.75, .28, -.55], r: 1.5, az: -22, el: 27, h: 'matin', fil: 0, lieux: ['maqamlieu', 'zamzam', 'pierre'] },
  say: { c: [3, .1, 0], r: 3.6, az: 4, el: 40, h: 'jour', fil: 0, lieux: ['safa', 'marwa', 'reperes'] },
  fin: { c: [1.1, .2, 0], r: 4.3, az: 30, el: 40, h: 'soir', fil: 0 },
  depart: { c: [15.6, 0, 1.2], r: 14.5, az: 158, el: 44, h: 'matin', fil: 7, route: 1, lieux: ['mecque', 'mina', 'muzdalifa', 'arafat'] },
  mina: { c: [14.2, 0, 0], r: 3.6, az: 128, el: 30, h: 'matin', fil: 1, lieux: ['tentes'] },
  arafat: { c: [31.4, .2, 3], r: 4.7, az: 116, el: 28, h: 'soir', fil: 2, lieux: ['rahma', 'namira', 'limites'] },
  muzdalifa: { c: [21.2, .15, .6], r: 2.7, az: 112, el: 30, h: 'nuit', fil: 3, lieux: ['machar'] },
  aqaba: { c: [8, .28, .62], r: 1.3, az: 82, el: 26, h: 'matin', fil: 4, lieux: ['aqaba', 'verslamecque', 'versmina'] },
  offrande: { c: [13.2, .1, .2], r: 4.4, az: 60, el: 36, h: 'jour', fil: 4, lieux: ['tentes'] },
  ifada: { c: [1.2, .1, 0], r: 4.4, az: 16, el: 46, h: 'jour', fil: 5, lieux: ['kaaba', 'safa', 'marwa'] },
  jamarat: { c: [9.25, .2, .5], r: 2.15, az: 82, el: 33, h: 'jour', fil: 6, lieux: ['sughra', 'wusta', 'aqaba'] },
  adieu: { c: [.05, .4, .1], r: 2.9, az: 6, el: 34, h: 'bleue', fil: 7, lieux: [] }
};
// Points d'ancrage des noms posés sur la maquette
const k45 = Math.SQRT1_2, local = (x, y, z) => [(x + z) * k45, y, (z - x) * k45];       // du repère de la Kaaba (x : côté porte, z : côté Pierre noire) au repère de la maquette
export const LIEUX = {
  kaaba: [0, 1.36, 0], pierre: local(.54, .2, .63), yemenite: local(-.5, .3, .59), hijr: local(0, .2, -1.36), porte: local(.5, .42, .3), maqamlieu: local(1.32, .36, .05), zamzam: local(1.45, .03, .95),
  safa: [SAFA[0], .42, SAFA[1] + .1], marwa: [MARWA[0], .42, MARWA[1] - .1], reperes: [4.05, .3, .95], mecque: [0, 1.3, 0], mina: [14, .3, 0], muzdalifa: [21.2, .3, .5], arafat: [31.5, .5, 3], tentes: [14.4, .25, .3],
  rahma: [RAHMA[0], 1.55, RAHMA[1]], namira: [NAMIRA[0], .95, NAMIRA[1]], limites: [30, .1, 7.4], machar: [MACHAR[0], .9, MACHAR[1]], aqaba: [AQABA[0], .78, AQABA[1]], wusta: [WUSTA[0], .78, WUSTA[1]], sughra: [SUGHRA[0], .78, SUGHRA[1]],
  verslamecque: [6.5, .05, 1.1], versmina: [9.5, .05, 1.1], ...Object.fromEntries(Object.entries(MIQATS).map(([k, m]) => { const [x, z] = versMiqat(m); return [k, [x, .3, z]]; }))
};

// ── PARCOURS ──────────────────────────────────────
const SPIRALE = t => { const a = t * 2 * PI, r = 2.63 - .148 * t; return V(Math.cos(a) * r, 0, -Math.sin(a) * r); };                                  // sept tours, la Kaaba à gauche
const COULOIR = (() => { const p = []; for (let i = 0; i < 7; i++) { const x = 3.66 + i * .13, s = i % 2 ? -1 : 1; for (const z of [2.62, 1.6, .6, -.6, -1.6, -2.62]) p.push(V(x, 0, z * s)); } return new CatmullRomCurve3(p, false, 'catmullrom', .12); })();
const ROUTES = [                                           // le chemin du Hajj, étape par étape
  [[4.9, -.4], [6.4, -.75], [8.4, -.95], [11, -.62], [14.1, -.1]], [[14.1, -.1], [18.6, .1], [21.4, -.5], [24.4, 1.2], [27.6, 2.2], [31.6, 3.4]], [[31.6, 3.4], [27.8, 2.75], [24.5, 1.95], [21.2, 1.35]],
  [[21.2, 1.35], [18.6, .62], [14.3, .42], [11.2, .82], [8, 1.05]], [[8, 1.05], [6.5, .75], [5, .55]], [[5, .75], [6.4, 1.05], [8, 1.4], [10.5, 1.2], [13.2, .75]], [[13.2, .95], [10.8, 1.5], [8, 1.75], [6.2, 1.35], [4.9, .95]]
].map(p => new CatmullRomCurve3(p.map(([x, z]) => V(x, 0, z)), false, 'catmullrom', .5));

// ── SCÈNE ─────────────────────────────────────────
export function creerMaquette(toile, { pixels = 1, calme = false, essai = false, surImage = () => {} } = {}) {
  const rendu = new WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !essai, preserveDrawingBuffer: essai });
  rendu.toneMapping = NoToneMapping; rendu.shadowMap.enabled = true; rendu.shadowMap.type = PCFShadowMap; rendu.shadowMap.autoUpdate = false;
  const scene = new Scene(), camera = new PerspectiveCamera(24, 1, .1, 400); scene.background = new Color(); scene.fog = new Fog(0, 20, 60);
  const soleil = new DirectionalLight(), ciel = new HemisphereLight(), phare = new SpotLight(0xffe3b8, 0, 16, .46, .55, 1.2); phare.position.set(0, 8, 0);
  soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); soleil.shadow.bias = -.0004; soleil.shadow.normalBias = .012; soleil.shadow.radius = 3.5; soleil.shadow.intensity = .86;
  scene.add(soleil, soleil.target, ciel, phare, phare.target);

  // Une petite pièce claire à refléter : l'or n'existe que par ce qu'il renvoie
  const piece = new Scene(), pmrem = new PMREMGenerator(rendu); piece.background = new Color(0x8a7f6c);
  for (const [x, y, z, l, h, c] of [[0, 6, 0, 9, 9, 0xffffff], [6, 2, 2, 5, 6, 0xfff0d2], [-6, 1.5, -2, 4, 5, 0xcfd8d6], [0, -5, 0, 14, 14, 0x5b4a30]]) { const m = new Mesh(new PlaneGeometry(l, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(c === 0xffffff ? 2.6 : 1.5), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); piece.add(m); }
  const reflets = pmrem.fromScene(piece, .03).texture; pmrem.dispose(); piece.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });

  const tKiswa = dessin(256, 256, (g, l) => { g.fillStyle = '#131418'; g.fillRect(0, 0, l, l); g.lineJoin = 'miter'; for (let y = -32; y < 288; y += 32) for (const [d, c, e] of [[0, '#22242a', 9], [11, '#1b1c21', 3]]) { g.strokeStyle = c; g.lineWidth = e; g.beginPath(); for (let x = -32; x <= 288; x += 32) g[x < 0 ? 'moveTo' : 'lineTo'](x, y + d + (x / 32 % 2 ? 16 : 0)); g.stroke(); } }, true); tKiswa.repeat.set(9, 11);
  const tAppareil = dessin(128, 128, (g, l) => { g.fillStyle = '#d0c8b6'; g.fillRect(0, 0, l, l); [[2, 2, 124, 60, '#ece6d8'], [-62, 66, 124, 60, '#e6dfcf'], [66, 66, 124, 60, '#efeade']].forEach(([x, y, a, b, c]) => { g.fillStyle = c; g.fillRect(x, y, a, b); }); }, true); tAppareil.repeat.set(6.2, 7.2);
  const tHalo = dessin(64, 64, (g, l) => { const d = g.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgb(150,150,150)'); d.addColorStop(.35, 'rgb(46,46,46)'); d.addColorStop(1, 'rgb(0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, l, l); }, true);
  const tGrain = grain(), tCeinture = ceinture(); tCeinture.repeat.set(1, 1);
  const M = {
    pierre: new MeshStandardMaterial({ color: 0xDDE3DE, roughness: .96, bumpMap: tGrain, bumpScale: .3 }), relief: new MeshStandardMaterial({ color: 0xDDE3DE, roughness: .96, vertexColors: true, bumpMap: tGrain, bumpScale: .3 }),
    marbre: new MeshStandardMaterial({ color: 0xF4F5F1, roughness: .42 }), blanc: new MeshStandardMaterial({ color: 0xF2F2EC, roughness: .8 }), etoffe: new MeshStandardMaterial({ color: 0xF7F6F1, roughness: 1, bumpMap: tGrain, bumpScale: .5 }),
    kiswa: new MeshStandardMaterial({ map: tKiswa, roughness: .72 }), or: new MeshStandardMaterial({ color: 0xE2B45C, roughness: .26, metalness: 1, envMap: reflets, envMapIntensity: 1.15 }),
    bande: new MeshStandardMaterial({ map: tCeinture, roughness: .34, metalness: .72, envMap: reflets, envMapIntensity: 1 }), pierrenoire: new MeshStandardMaterial({ color: 0x120D0C, roughness: .3 }), arbre: new MeshStandardMaterial({ color: 0xAFC1AE, roughness: 1 }), argent: new MeshStandardMaterial({ color: 0xDADDDC, roughness: .25, metalness: 1, envMap: reflets }),
    fil: new MeshStandardMaterial({ color: 0xD6A544, roughness: .42, metalness: .9, envMap: reflets, envMapIntensity: .85, emissive: 0xA2741C, emissiveIntensity: .2 }), sillon: new MeshStandardMaterial({ color: 0xB9C1BB, roughness: 1 }),
    vert: new MeshStandardMaterial({ color: 0x2E7D69, roughness: .5, emissive: 0x2E9C7E, emissiveIntensity: .25 }), lueur: new MeshStandardMaterial({ color: 0x9FAAA4, roughness: 1, emissive: 0xffc983, emissiveIntensity: 0 }), lampe: new MeshStandardMaterial({ color: 0xE9E4D6, roughness: 1, emissive: 0xffc070, emissiveIntensity: 0 }),
    halo: new MeshBasicMaterial({ color: 0xffb45e, map: tHalo, transparent: true, blending: AdditiveBlending, depthWrite: false, opacity: 0, fog: false }), stele: new MeshStandardMaterial({ map: tAppareil, roughness: .88 }), trait: new MeshStandardMaterial({ color: 0xC99B3F, roughness: .7 }), socle: new MeshStandardMaterial({ color: 0xA9B8AF, roughness: .95, bumpMap: tGrain, bumpScale: .4 }),
    perle: new MeshStandardMaterial({ color: 0xF1C466, roughness: .18, metalness: 1, envMap: reflets, envMapIntensity: 1.6, emissive: 0xE0A030, emissiveIntensity: .55 })
  };
  const poser = (g, m, x = 0, y = 0, z = 0, o = {}) => { const q = new Mesh(g, m); q.position.set(x, y, z); if (o.r) q.rotation.set(...o.r); q.castShadow = o.ombre !== false; q.receiveShadow = true; (o.dans || scene).add(q); return q; };
  const tapis = (g, m, places, ombre = true, dans = scene) => { const q = new InstancedMesh(g, m, places.length), u = new Matrix4(), s = new Quaternion(), haut = V(0, 1, 0); places.forEach(([x, y, z, a = 0, e = 1, ey = e, ez = e], i) => q.setMatrixAt(i, u.compose(V(x, y, z), s.setFromAxisAngle(haut, a), V(e, ey, ez)))); q.castShadow = ombre; q.receiveShadow = true; q.frustumCulled = false; dans.add(q); return q; };

  // Terrain
  poser(new PlaneGeometry(240, 240).rotateX(-PI / 2), M.pierre, 12, 0, 12, { ombre: false }); { const u = scene.children.at(-1).geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 190, u.getY(i) * 190); }
  poser(strates(hauteur, -13, -14.5, 59.2, 29.2, .2, .17), M.relief);

  // La Mosquée sacrée
  const haram = new Group(); scene.add(haram); const ici = { dans: haram };
  poser(anneau(0, 3.02, .02), M.marbre, 0, 0, 0, ici);
  const N = 60, corde = 2 * PI * 3.06 / N, gArche = new ExtrudeGeometry(arche(1, .4, .66, .2, .345), { depth: .05, bevelEnabled: false, curveSegments: 5 }).translate(0, 0, -.025), arcs = [];
  for (const [r, n] of [[3.06, N], [3.42, N]]) for (let i = 0; i < n; i++) { const a = (i + .5) * 2 * PI / n; arcs.push([Math.cos(a) * r, .02, -Math.sin(a) * r, a + PI / 2, 2 * PI * r / n * 1.015, 1, 1]); }
  for (const x of [3.56, 4.54]) for (let i = 0; i < 18; i++) if (Math.hypot(x, -2.72 + i * .32) > 3.5) arcs.push([x, .02, -2.72 + i * .32, PI / 2, .325, x > 4 ? .5 : .8, 1]);
  tapis(gArche, M.blanc, arcs, true, haram);
  poser(anneau(3.03, 3.47, .035), M.blanc, 0, .42, 0, ici); poser(anneau(3.2, 3.26, .38), M.lueur, 0, .02, 0, { ...ici, ombre: false });
  poser(new BoxGeometry(1.0, .022, 5.7), M.marbre, 4.05, .011, 0, ici);
  const profil = [[.115, 0], [.115, .5], [.1, .52], [.1, .95], [.15, .99], [.15, 1.03], [.075, 1.05], [.075, 1.5], [.115, 1.53], [.115, 1.57], [.05, 1.59], [.05, 1.74], [.062, 1.76], [0, 2.02]].map(p => new Vector2(...p)), gMinaret = new LatheGeometry(profil, 14), minarets = [[96, 3.72], [124, 3.72], [196, 3.72], [224, 3.72]].map(([a, r]) => [Math.cos(a * deg) * r, 0, -Math.sin(a * deg) * r]);
  tapis(gMinaret, M.blanc, minarets, true, haram); tapis(new ConeGeometry(.018, .16, 8).translate(0, 2.08, 0), M.or, minarets, false, haram);

  // La Kaaba : ses angles sont aux points cardinaux, la Pierre noire à l'est
  const kaaba = new Group(); kaaba.rotation.y = PI / 4; haram.add(kaaba); const la = { dans: kaaba }, hx = .5, hz = .59, haut = 1.3;
  poser(new BoxGeometry(hx * 2, haut, hz * 2), M.kiswa, 0, .02 + haut / 2, 0, la);
  { const s = new Shape([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => new Vector2(a * (hx + .075), b * (hz + .075)))); poser(new ExtrudeGeometry(s, { depth: .02, bevelEnabled: true, bevelThickness: .05, bevelSize: .06, bevelOffset: -.06, bevelSegments: 1 }).rotateX(-PI / 2), M.marbre, 0, .02, 0, la); }
  poser(new BoxGeometry(hx * 2 - .1, .01, hz * 2 - .1), M.marbre, 0, .02 + haut + .004, 0, { ...la, ombre: false });
  for (const [l, x, z, r] of [[hx * 2, 0, hz, 0], [hx * 2, 0, -hz, PI], [hz * 2, hx, 0, PI / 2], [hz * 2, -hx, 0, -PI / 2]]) {
    const g = new PlaneGeometry(l, .115), u = g.attributes.uv; for (let i = 0; i < 4; i++) u.setX(i, u.getX(i) * Math.round(l * 13) / 16);
    poser(g, M.bande, x + Math.sign(x) * .004, .92, z + Math.sign(z) * .004, { ...la, r: [0, r, 0], ombre: false });
  }
  { const s = arche(.27, .42, .19, .34, .355); s.holes = []; const cadre = new ExtrudeGeometry(new Shape([[-.135, 0], [.135, 0], [.135, .4], [-.135, .4]].map(p => new Vector2(...p))), { depth: .014, bevelEnabled: true, bevelThickness: .008, bevelSize: .008, bevelSegments: 2 }).rotateY(PI / 2);
    poser(cadre, M.or, hx, .24, .27, la); for (const z of [.205, .335]) poser(new BoxGeometry(.012, .33, .105), M.or, hx + .024, .44, z, la); }
  poser(new BoxGeometry(.075, .05, .16), M.or, 0, haut - .01, -hz - .07, la);                                     // la gouttière, au-dessus du Hijr
  { const c = new Group(); c.position.set(hx, .2, hz); c.rotation.y = -PI / 4; kaaba.add(c); poser(new SphereGeometry(1, 28, 18).scale(.03, .078, .062), M.argent, 0, 0, 0, { dans: c }); poser(new SphereGeometry(1, 24, 14).scale(.04, .05, .038), M.pierrenoire, 0, 0, 0, { dans: c }); }
  poser(anneau(.80, .92, .13, 12 * deg, 168 * deg), M.marbre, 0, .02, -hz, la);                                   // le Hijr
  // Maqam Ibrahim
  { const q = new Group(); q.position.set(1.32, .02, .05); kaaba.add(q); const o = { dans: q }; poser(new CylinderGeometry(.1, .115, .05, 8), M.marbre, 0, .025, 0, o); poser(new CylinderGeometry(.062, .062, .14, 24), M.or, 0, .12, 0, o); for (let i = 0; i < 8; i++) poser(new CylinderGeometry(.006, .006, .15, 6), M.or, Math.cos(i * PI / 4) * .085, .125, Math.sin(i * PI / 4) * .085, o); poser(new CylinderGeometry(.095, .095, .016, 24), M.or, 0, .205, 0, o); poser(new SphereGeometry(.082, 24, 12, 0, 7, 0, PI / 2), M.or, 0, .212, 0, o); poser(new ConeGeometry(.01, .07, 8), M.or, 0, .32, 0, o); }
  poser(new RingGeometry(.075, .1, 40).rotateX(-PI / 2), M.trait, ...local(1.45, .024, .95), { ...ici, ombre: false });
  poser(new PlaneGeometry(1.98, .02).rotateX(-PI / 2), M.trait, 1.9, .0235, 0, { ...ici, ombre: false });              // départ de chaque tour, en face de la Pierre noire

  // As-Safa, al-Marwa et les repères verts
  for (const [[x, z], g] of [[SAFA, 2], [MARWA, 9]]) poser(strates(colline(x, z, .78, .56, g), x - 1, z - 1, 2, 2, .05, .062, .008, 0, .93, .12), M.relief, 0, 0, 0, ici);
  const verts = new Group(); haram.add(verts);
  for (const z of [1.5, .4]) { poser(new BoxGeometry(.94, .006, .03), M.vert, 4.05, .024, z, { dans: verts, ombre: false }); for (const x of [3.56, 4.54]) poser(new CylinderGeometry(.022, .022, .34, 10), M.vert, x, .19, z, { dans: verts }); }

  // Mina : les tentes
  const pente = [[.5, 0], [.5, .1], [.36, .26], [.2, .5], [.07, .82], [0, 1]].map(([r, y]) => new Vector2(r * Math.SQRT2, y)), gTente = new LatheGeometry(pente, 4).toNonIndexed(); gTente.rotateY(PI / 4); gTente.computeVertexNormals();
  const tentes = []; for (let i = 0; i < 21; i++) for (let j = 0; j < 15; j++) { const x = 11.35 + i * .295 + (i > 10 ? .3 : 0), z = -2.25 + j * .3; if (Math.abs(z) < .1 || (Math.abs(z - .45) < .17 && x < 14) || hauteur(x, z) > .02 || hauteur(x + .2, z + .2) > .02 || hauteur(x - .2, z - .2) > .02) continue; tentes.push([x, 0, z, 0, .235, .215, .235]); }
  tapis(gTente, M.blanc, tentes);
  // Les trois stèles
  const steles = new Group(); scene.add(steles);
  for (const [x, z] of [AQABA, WUSTA, SUGHRA]) {
    const s = amande(new Shape(), .36, .034); poser(new ExtrudeGeometry(s, { depth: .62, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelOffset: -.012, bevelSegments: 2, curveSegments: 20 }).rotateX(-PI / 2), M.stele, x, 0, z, { dans: steles });
    const b = amande(new Shape(), .61, .33), t = amande(new Path(), .55, .28); b.holes.push(t); poser(new ExtrudeGeometry(b, { depth: .045, bevelEnabled: false, curveSegments: 40 }).rotateX(-PI / 2), M.marbre, x, 0, z, { dans: steles });
  }
  // Muzdalifa : la mosquée d'al-Mach'ar al-Haram et les lampes de la nuit
  const mosquee = (x, z, l, p, h, coupoles, tours) => {
    poser(new BoxGeometry(l, h, p), M.blanc, x, h / 2, z); const n = Math.round(l / .13), m = Math.round(p / .13), a = [];
    for (let i = 0; i < n; i++) a.push([x - l / 2 + (i + .5) * l / n, .01, z + p / 2 + .02, 0, l / n * .98, h * 2.2, 1]); for (let i = 0; i < m; i++) a.push([x - l / 2 - .02, .01, z - p / 2 + (i + .5) * p / m, PI / 2, p / m * .98, h * 2.2, 1], [x + l / 2 + .02, .01, z - p / 2 + (i + .5) * p / m, PI / 2, p / m * .98, h * 2.2, 1]);
    tapis(gArche, M.blanc, a); poser(new BoxGeometry(l + .01, h * .8, p + .01), M.lueur, x, h * .4, z, { ombre: false });
    tapis(new SphereGeometry(1, 20, 10, 0, 7, 0, PI / 2), M.blanc, coupoles.map(([a, b, r]) => [x + a, h, z + b, 0, r])); tapis(gMinaret, M.blanc, tours.map(([a, b, e]) => [x + a, 0, z + b, 0, e])); tapis(new ConeGeometry(.018, .16, 8).translate(0, 2.08, 0), M.or, tours.map(([a, b, e]) => [x + a, 0, z + b, 0, e]), false);
  };
  mosquee(MACHAR[0], MACHAR[1], 1.15, .62, .24, [[0, 0, .15]], [[-.62, -.36, .44], [.62, -.36, .44]]);
  mosquee(NAMIRA[0], NAMIRA[1], 1.5, .9, .26, [[-.42, 0, .13], [0, 0, .17], [.42, 0, .13]], [[-.8, -.5, .5], [.8, -.5, .5], [-.8, .5, .5], [.8, .5, .5]]);
  const lampes = []; for (let i = 0; i < 230; i++) { const x = 18.8 + alea(i, 1) * 5.4, z = -2.3 + alea(i, 2) * 5.6; if (hauteur(x, z) > .02 || Math.abs(x - MACHAR[0]) < .85 && Math.abs(z - MACHAR[1]) < .6) continue; lampes.push([x, .03, z, 0, .018 + .012 * alea(i, 5)]); }
  tapis(new SphereGeometry(1, 8, 6), M.lampe, lampes, false); const halos = tapis(new PlaneGeometry(1, 1).rotateX(-PI / 2), M.halo, lampes.map(([x, , z, , e]) => [x, .012, z, 0, e * 26, 1, e * 26]), false); halos.receiveShadow = false; halos.renderOrder = 2;
  // Arafat : la montagne, ses limites, les arbres
  poser(strates(colline(...RAHMA, 1.45, 1.2, 5), RAHMA[0] - 2, RAHMA[1] - 2, 4, 4, .08, .085, .01, 0, 1, .12), M.relief); poser(new BoxGeometry(.085, .5, .085), M.blanc, RAHMA[0], 1.3, RAHMA[1]);
  const contour = new CatmullRomCurve3([[27.9, .4], [30, -1], [33, -1.3], [35.4, .6], [36, 3.6], [34.4, 6.6], [31, 7.6], [28.6, 6.4], [27.9, 4.4], [28.05, 2.2]].map(([x, z]) => V(x, 0, z)), true, 'catmullrom', .5);
  tapis(new CylinderGeometry(.03, .04, .34, 10).translate(0, .17, 0), M.trait, contour.getSpacedPoints(34).slice(0, -1).map(p => [p.x, 0, p.z]));
  const arbres = []; for (let i = 0; i < 15; i++) for (let j = 0; j < 14; j++) { const x = 28.5 + i * .5 + (j % 2) * .25, z = -.6 + j * .56; if (alea(i, j) < .34 || Math.hypot(x - RAHMA[0], z - RAHMA[1]) < 1.75 || hauteur(x, z) > .02) continue; if (contour.getPoints(40).some(p => Math.hypot(p.x - x, p.z - z) < .3)) continue; arbres.push([x, .09, z, 0, .06 + .035 * alea(j, i)]); }
  tapis(new SphereGeometry(1, 12, 8), M.arbre, arbres);
  // Les cinq miqats
  const bornes = Object.values(MIQATS).map(m => { const [x, z] = versMiqat(m); return [x, 0, z]; });
  const reperes = [tapis(new CylinderGeometry(.09, .12, .5, 24).translate(0, .25, 0), M.blanc, bornes), tapis(new SphereGeometry(.12, 20, 12).translate(0, .56, 0), M.or, bornes), tapis(new TorusGeometry(.3, .025, 10, 48).rotateX(PI / 2).translate(0, .02, 0), M.or, bornes)];

  // Les deux étoffes de l'ihram, pliées, posées sur une pierre
  {
    const g = new Group(); g.position.set(0, 0, 60); scene.add(g); const d = { dans: g };
    const pli = (l, h, p, r) => { const s = new Shape(), a = l / 2 - r, b = p / 2 - r; s.absarc(a, b, r, 0, PI / 2); s.absarc(-a, b, r, PI / 2, PI); s.absarc(-a, -b, r, PI, 1.5 * PI); s.absarc(a, -b, r, 1.5 * PI, 2 * PI); return new ExtrudeGeometry(s, { depth: h - .05, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelOffset: -.025, bevelSegments: 5, curveSegments: 8 }).translate(0, 0, .025).rotateX(-PI / 2); };
    poser(pli(2.5, .16, 1.75, .05), M.socle, 0, 0, 0, d);
    [[-.52, .16, .02, .06], [.56, .16, -.05, -.09]].forEach(([x, y, z, r], n) => { for (let i = 0; i < 5; i++) poser(pli(.92 - i * .012, .066, 1.16 - i * .016, .06), M.etoffe, x + (alea(i, n) - .5) * .02, y + i * .062, z + (alea(n, i) - .5) * .02, { ...d, r: [0, r + (alea(i + 3, n) - .5) * .02, 0] }); });
  }

  // ── Fil d'or ──
  const tube = (c, n, r, m, y = .008) => { const g = new TubeGeometry(c, n, r, 8, false); g.scale(1, .55, 1).translate(0, y, 0); const f = poser(g, m, 0, 0, 0, { ombre: false }); f.total = g.index.count; return f; };
  const montrer = (f, a, b) => { const n = f.total / 3, p = Math.round(borne(a, 0, 1) * n), q = Math.round(borne(b, 0, 1) * n); f.geometry.setDrawRange(p * 3, Math.max(0, q - p) * 3); f.visible = q > p; };
  class Spirale extends CatmullRomCurve3 { getPoint(t, o = V()) { return o.copy(SPIRALE(t * 7)); } getUtoTmapping(u) { return u; } }
  const tours = new Spirale([V(0, 0, 0), V(1, 0, 0)]);
  const filTours = tube(tours, 560, .021, M.fil, .027), sillonTours = tube(tours, 560, .009, M.sillon, .021), filSay = tube(COULOIR, 420, .021, M.fil, .029), sillonSay = tube(COULOIR, 420, .009, M.sillon, .023);
  const route = ROUTES.map(c => tube(c, 90, .042, M.fil)), venues = Object.values(MIQATS).map(m => { const [x, z] = versMiqat(m), n = Math.hypot(x, z); const c = new CatmullRomCurve3([V(x, 0, z), V(x * .8 + z * .03, 0, z * .8 - x * .03), V(x * .6, 0, z * .6), V(x / n * 3.7, 0, z / n * 3.7)]), q = tube(c, 60, .052, M.fil); q.courbe = c; return q; });
  const perle = poser(new SphereGeometry(.075, 24, 16), M.perle, 0, .1, 0); perle.visible = false;
  // Cailloux : un pour chaque lancer, puis ils restent au pied de la stèle
  const cailloux = [AQABA, WUSTA, SUGHRA].map(([x, z]) => Array.from({ length: 7 }, (_, i) => { const c = poser(new SphereGeometry(.038, 12, 8).scale(1, .8, .9), M.or, x, 0, z); c.visible = false; c.pose = V(x + (i - 3) * .098, .032, z + .15 + (i % 2) * .035); c.depart = V(x + (i - 3) * .03, .28, z + 1.55); return c; }));
  const pieds = [AQABA, WUSTA, SUGHRA].map(([x, z]) => { const q = poser(new TorusGeometry(.13, .014, 8, 40).rotateX(PI / 2), M.or, x, .015, z + 1.55, { ombre: false }); return q; });

  // ── ÉTAT ──
  const plein = Math.min(pixels, 2); let l = 1, h = 1, cadre = { x: 0, y: 0, l: 1, h: 1, vu: 1 }, vue = null, part = null, trame = 0, fini = false, dernier = 0, tirage = { a: 0, e: 0, va: 0, ve: 0, tenu: false }, ratio = plein, montre = plein, net = 0, lentes = 0, lent = false, passe = 0, temps = 0, suivie = false;      // temps : l'horloge des trajets, qui n'avance que d'image en image
  const actuel = { c: V(0, 0, 0), r: 3, az: 0, el: 30, cadre: { ...cadre }, heure: null, fil: 0 }, comptes = { tours: 0, say: 0, aqaba: 0, wusta: 0, sughra: 0 }, traces = [];
  const heure = n => { const q = HEURES[n]; return { fond: new Color(q.fond), soleil: V(...q.soleil).normalize(), teinte: new Color(q.teinte), force: q.force, haut: new Color(q.haut), bas: new Color(q.bas), ciel: q.ciel, lampes: q.lampes, or: q.or }; };
  const melerHeure = (a, b, t) => ({ fond: a.fond.clone().lerp(b.fond, t), soleil: a.soleil.clone().lerp(b.soleil, t).normalize(), teinte: a.teinte.clone().lerp(b.teinte, t), force: mel(a.force, b.force, t), haut: a.haut.clone().lerp(b.haut, t), bas: a.bas.clone().lerp(b.bas, t), ciel: mel(a.ciel, b.ciel, t), lampes: mel(a.lampes, b.lampes, t), or: mel(a.or, b.or, t) });

  function eclairer(q) {
    scene.background.copy(q.fond); scene.fog.color.copy(q.fond); soleil.color.copy(q.teinte); soleil.intensity = q.force; ciel.color.copy(q.haut); ciel.groundColor.copy(q.bas); ciel.intensity = q.ciel;
    M.lueur.emissiveIntensity = q.lampes * 1.15; M.lampe.emissiveIntensity = q.lampes * 2.4; phare.intensity = q.lampes * 36; M.halo.opacity = q.lampes; M.fil.emissiveIntensity = .22 + q.lampes * .75; for (const m of [M.or, M.fil, M.bande, M.argent, M.perle]) m.envMapIntensity = q.or * (m === M.fil ? .85 : 1.05);
  }
  function cadrer() {
    const a = (actuel.az + tirage.a) * deg, e = borne(actuel.el + tirage.e, 10, 84) * deg, q = actuel.cadre, moitie = Math.tan(12 * deg), d = actuel.r / Math.sin(12 * deg);
    camera.position.set(actuel.c.x + Math.cos(a) * Math.cos(e) * d, actuel.c.y + Math.sin(e) * d, actuel.c.z + Math.sin(a) * Math.cos(e) * d); camera.lookAt(actuel.c);
    camera.fov = 2 * Math.atan(moitie * h / Math.min(q.l, q.h)) / deg; camera.aspect = l / h; camera.near = Math.max(.1, d * .12); camera.far = d * 6 + 40; camera.setViewOffset(l, h, l / 2 - (q.x + q.l / 2), h / 2 - (q.y + q.h / 2), l, h);
    scene.fog.near = d * 1.12; scene.fog.far = d * 2.15 + 5;
    const t = actuel.r * 1.75 + .6, s = soleil.shadow.camera; soleil.target.position.copy(actuel.c); soleil.position.copy(actuel.c).addScaledVector(actuel.heure.soleil, t * 2.6 + 6); s.left = s.bottom = -t; s.right = s.top = t; s.near = .5; s.far = t * 5.2 + 14; s.updateProjectionMatrix(); soleil.shadow.radius = borne(9 / t, 1.4, 4); camera.updateMatrixWorld();
  }
  const finesse = x => { if (x !== montre) rendu.setPixelRatio(montre = x); };
  function dessiner() {
    const vu = Math.min(h, Math.max(actuel.cadre.vu, cadre.vu)); rendu.setScissorTest(vu < h); if (vu < h) rendu.setScissor(0, h - vu, l, vu);      // rien n'est calculé sous la feuille de texte
    rendu.render(scene, camera);
  }
  function image(t) {
    trame = 0; if (fini) return; clearTimeout(net); const ecart = suivie ? borne(t - dernier, 1, 120) : 16, dt = Math.min(.05, ecart / 1000); dernier = t; t = temps += ecart; let encore = false, ombres = false, arrivee;
    // Appareil lent : après quelques images trop longues dans un même trajet, moins de points à calculer et des ombres refaites une image sur trois
    if (part) { lentes = ecart > 55 ? lentes + 1 : 0; if (lentes > 5) { lentes = 0; lent = true; ratio = Math.max(Math.min(1, plein), ratio * .7); } }
    if (part) {
      const u = calme ? 1 : borne((t - part.t) / part.d, 0, 1), k = douce(u), a = part.a, b = part.b, bosse = Math.sin(PI * k) * part.saut;
      actuel.c.lerpVectors(a.c, b.c, k); actuel.r = Math.exp(mel(Math.log(a.r), Math.log(b.r), k)) + bosse; actuel.az = mel(a.az, b.az, k); actuel.el = mel(a.el, b.el, k) + bosse * .6; actuel.heure = melerHeure(a.heure, b.heure, k); actuel.fil = mel(a.fil, b.fil, lisse(.15, 1, k));
      for (const c in b.cadre) actuel.cadre[c] = mel(a.cadre[c], b.cadre[c], k); tirage.a *= 1 - k; tirage.e *= 1 - k; eclairer(actuel.heure); chemin(); ombres = true; if (u < 1) encore = true; else { arrivee = part.fin; part = null; }
    }
    if (!part && !tirage.tenu && Math.abs(tirage.va) + Math.abs(tirage.ve) > .4) { tirage.a = borne(tirage.a + tirage.va * dt, -75, 75); tirage.e = borne(tirage.e + tirage.ve * dt, -22, 34); const f = Math.exp(-dt * 4.2); tirage.va *= f; tirage.ve *= f; encore = true; }
    for (let i = traces.length - 1; i >= 0; i--) { const q = traces[i], u = calme ? 1 : borne((t - (q.t ??= t)) / q.d, 0, 1); if (q.pas(u)) ombres = true; if (u < 1) encore = true; else { traces.splice(i, 1); q.fin?.(); } }
    cadrer(); if (ombres && (!lent || !encore || ++passe % 3 === 0)) rendu.shadowMap.needsUpdate = true;
    finesse(ratio); dessiner(); surImage(actuel); suivie = encore; if (encore) demander(); else if (ratio < plein) net = setTimeout(() => { if (!trame && !fini) { finesse(plein); dessiner(); } }, 220);      // à l'arrêt, une image nette
    arrivee?.();
  }
  const demander = () => { if (!trame && !fini && l > 1) trame = requestAnimationFrame(image); };

  function chemin() {
    const f = actuel.fil, m = vue?.nom === 'miqat' || vue?.nom === 'approche'; route.forEach((q, i) => montrer(q, 0, vue?.route || i >= Math.ceil(f) - 1 ? f - i : 0)); venues.forEach(q => montrer(q, 0, m ? 1 : 0)); reperes.forEach(q => { q.visible = m; });
    const st = ['aqaba', 'jamarat'].includes(vue?.nom); pieds.forEach((p, i) => { p.visible = st && (vue.nom === 'jamarat' || !i); }); steles.visible = vue?.nom !== 'say';
  }
  function fils() {
    const n = vue?.nom, t = ['tawaf', 'ifada', 'adieu', 'fin', 'maqam', 'say', 'seuil'].includes(n), s = ['say', 'ifada', 'fin'].includes(n); verts.visible = s;
    montrer(filTours, 0, t ? (n === 'seuil' || n === 'fin' || n === 'say' || n === 'maqam' ? 1 : comptes.tours / 7) : 0); montrer(sillonTours, 0, t && n !== 'seuil' ? 1 : 0); montrer(filSay, 0, s ? (n === 'fin' ? 1 : comptes.say / 7) : 0); montrer(sillonSay, 0, s ? 1 : 0);
    [['aqaba', 0], ['wusta', 1], ['sughra', 2]].forEach(([c, i]) => cailloux[i].forEach((q, k) => { q.visible = k < comptes[c]; q.position.copy(q.pose); }));
  }

  const etat = () => ({ c: actuel.c.clone(), r: actuel.r, az: actuel.az + tirage.a, el: actuel.el + tirage.e, heure: actuel.heure, fil: actuel.fil, cadre: { ...actuel.cadre } });
  return {
    // Va vers une vue. saut : sans trajet, à la première image ou après un fondu ; tracer : le fil d'or se dessine en chemin
    vue(nom, { saut = false, fin, duree, tracer } = {}) {
      const q = VUES[nom], b = { c: V(...q.c), r: q.r, az: q.az, el: q.el, heure: heure(q.h), fil: q.fil, cadre: { ...cadre } }; vue = { nom, ...q }; traces.length = 0; perle.visible = false; fils();
      if (saut || !actuel.heure || calme) { Object.assign(actuel, b); tirage.a = tirage.e = tirage.va = tirage.ve = 0; part = null; eclairer(actuel.heure); chemin(); rendu.shadowMap.needsUpdate = true; cadrer(); demander(); fin?.(); return; }
      const a = etat(); tirage.a = tirage.e = tirage.va = tirage.ve = 0; while (b.az - a.az > 180) a.az += 360; while (b.az - a.az < -180) a.az -= 360;
      const loin = a.c.distanceTo(b.c); part = { a, b, t: temps, d: duree || 1500 + Math.min(1500, loin * 75), saut: borne(loin * .16 - .3, 0, 5), fin }; Object.assign(actuel, { az: a.az, el: a.el });
      if (tracer) { montrer(filTours, 0, 0); traces.push({ d: part.d, pas(u) { montrer(filTours, 0, douce(u)); return true; } }); } demander();
    },
    redimensionner(a, b, c, anime = false) {
      const neuf = a !== l || b !== h; l = a; h = b; cadre = c = { vu: h, ...c }; if (neuf) { rendu.setPixelRatio(montre = ratio); rendu.setSize(l, h, false); }
      if (part) part.b.cadre = { ...c }; else if (anime && !calme && actuel.heure) { const e = etat(); part = { a: e, b: { ...etat(), cadre: { ...c } }, t: temps, d: 520, saut: 0 }; tirage.a = tirage.e = 0; actuel.az = e.az; actuel.el = e.el; } else actuel.cadre = { ...c };
      if (!actuel.heure) return; if (!neuf) return demander(); if (trame) { cancelAnimationFrame(trame); trame = 0; } image(performance.now());      // une toile redimensionnée est vide : on la redessine tout de suite
    },
    saisir() { tirage.tenu = true; tirage.va = tirage.ve = 0; }, tourner(dx, dy, dt = 16) { if (part) return; const a = -dx * .32, e = dy * .24; tirage.a = borne(tirage.a + a, -75, 75); tirage.e = borne(tirage.e + e, -22, 34); const f = 1000 / Math.max(8, dt); tirage.va = mel(tirage.va, a * f, .4); tirage.ve = mel(tirage.ve, e * f, .4); demander(); }, lacher() { tirage.tenu = false; demander(); },
    // Compteurs : la lumière parcourt le tour, le trajet ou le jet qui vient d'être compté
    compter(quoi, n, anime = true) {
      const avantN = comptes[quoi]; comptes[quoi] = n; const jet = { aqaba: 0, wusta: 1, sughra: 2 }[quoi];
      if (!anime || n !== avantN + 1) { fils(); rendu.shadowMap.needsUpdate = true; demander(); return; }
      if (jet !== undefined) { const c = cailloux[jet][n - 1], choc = V(c.pose.x * .4 + [AQABA, WUSTA, SUGHRA][jet][0] * .6, .36, [AQABA, WUSTA, SUGHRA][jet][1] + .12); c.visible = true; traces.push({ d: 760, pas(u) { if (u < .62) { const t = u / .62; c.position.lerpVectors(c.depart, choc, t); c.position.y += Math.sin(t * PI) * .34; } else { const t = (u - .62) / .38; c.position.lerpVectors(choc, c.pose, t); c.position.y = mel(choc.y, c.pose.y, t * t) + Math.sin(t * PI) * .03; } return true; } }); return demander(); }
      const [fil, courbeN] = quoi === 'tours' ? [filTours, tours] : [filSay, COULOIR]; perle.visible = true; perle.scale.setScalar(1);
      traces.push({ d: quoi === 'tours' ? 2300 : 1700, pas(u) { const k = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u), x = (n - 1 + k) / 7; montrer(fil, 0, x); courbeN.getPointAt(borne(x, 0, 1), perle.position); perle.position.y = .085; return true; }, fin() { if (n >= 7) perle.visible = false; } }); demander();
    },
    // Le miqat choisi : son chemin vers La Mecque se trace, les autres s'effacent
    venir(k, anime = true) {
      const q = venues[Object.keys(MIQATS).indexOf(k)]; if (!q) return; traces.length = 0; venues.forEach(v => { v.material = v === q ? M.fil : M.sillon; montrer(v, 0, reperes[0].visible ? 1 : 0); }); if (!anime || calme || !reperes[0].visible) return demander();
      perle.visible = true; perle.scale.setScalar(2.4); traces.push({ d: 1800, pas(u) { const x = douce(u); montrer(q, 0, x); q.courbe.getPointAt(x, perle.position); perle.position.y = .16; return true; }, fin() { perle.visible = false; } }); demander();
    },
    point(nom) { const p = V(...LIEUX[nom]).project(camera); return { x: (p.x + 1) / 2 * l, y: (1 - p.y) / 2 * h, devant: p.z < 1 }; },
    get lieux() { return vue?.lieux || []; }, get nuit() { return !!HEURES[vue?.h]?.lampes; }, get occupe() { return !!part; }, dessiner: demander, rendu, scene, camera, actuel,
    dispose() { fini = true; cancelAnimationFrame(trame); clearTimeout(net); scene.traverse(o => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); for (const m of Object.values(M)) m.dispose(); tGrain.dispose(); tCeinture.dispose(); tHalo.dispose(); tKiswa.dispose(); tAppareil.dispose(); reflets.dispose(); soleil.shadow.dispose(); rendu.dispose(); }
  };
}
