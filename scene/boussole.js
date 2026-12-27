// La boussole de la Qibla en volume : une boussole de poche en laiton champagne, posée sur une dalle de travertin.
// Anneau, col, boîtier, lunette, couronne, cadran, Kaaba, aiguille, pivot et verre sont des pièces séparées.
// Pendant le guidage la vue est fixe ; en exploration, le doigt la déplace de quelques degrés et elle revient d'elle-même.
// Une image n'est calculée que lorsqu'il se passe quelque chose ; au repos, rien ne tourne.
import {
  AddEquation, BufferGeometry, CanvasTexture, CircleGeometry, Color, CustomBlending, DataTexture, DirectionalLight, DoubleSide, EquirectangularReflectionMapping, ExtrudeGeometry,
  Float32BufferAttribute, FloatType, Group, LatheGeometry, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, MeshPhysicalMaterial, MeshStandardMaterial, MirroredRepeatWrapping,
  NeutralToneMapping, NoBlending, OneFactor, OrthographicCamera, Path, PCFShadowMap, PerspectiveCamera, PlaneGeometry, RepeatWrapping, RGBAFormat, RingGeometry, Scene, ShaderMaterial, Shape,
  SRGBColorSpace, TextureLoader, TorusGeometry, Vector2, Vector3, WebGLRenderer, WebGLRenderTarget
} from 'three';

const RAD = Math.PI / 180, SOL = -.48, HAUT = .16;                      // la pierre, et le sommet de la lunette
const JOUR = new Vector3(-.44, .46, .80).normalize();                   // une grande fenêtre voilée, en haut à gauche
const BAGUE = .985, IVOIRE = .80;                                       // couronne émeraude, puis cadran
const borne = (x, a, b) => Math.min(b, Math.max(a, x)), doux = (x, a, b) => { x = borne((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };

// ── LUMIÈRE ───────────────────────────────────────
// Ce que reflète le métal : une pièce claire, la fenêtre en haut à gauche, l'ombre du côté opposé
function decor() {
  const w = 256, h = 128, d = new Float32Array(w * h * 4), v = new Vector3(), fen = new Vector3(-.60, .50, .62).normalize();
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = ((i + .5) / w - .5) * 2 * Math.PI, t = ((j + .5) / h - .5) * Math.PI; v.set(Math.cos(t) * Math.cos(p), Math.sin(t), Math.cos(t) * Math.sin(p));
    const cote = v.x * -.66 + v.y * .75;                                // vers la fenêtre : clair ; à l'opposé : bronze
    let l = .20 + .20 * doux(v.z, -.1, .95) + .50 * doux(cote, -.1, .9) - .10 * doux(-cote, .05, .75);
    l += 4.6 * doux(v.dot(fen), .84, .97) + .55 * doux(v.x * .8 - v.y * .5 + v.z * .3, .86, .98); l += .55 * Math.max(0, Math.cos(2 * (Math.atan2(v.y, v.x) - 2.55))) ** 5 * doux(Math.hypot(v.x, v.y), .25, .7) * doux(v.z, .1, .5);   // le satiné prend la lumière en éventail
    if (v.z < .06) l = Math.max(l, .30 + .55 * doux(v.z, -.8, .02) * (1 - .35 * doux(v.x * .7 - v.y * .5, .1, .9)));                       // la pierre éclairée se reflète dans la tranche
    d.set([l * 1.03, l, l * .97, 1], (j * w + i) * 4);
  }
  const t = new DataTexture(d, w, h, RGBAFormat, FloatType); t.mapping = EquirectangularReflectionMapping; t.colorSpace = LinearSRGBColorSpace; t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}

// ── GRAVURES ──────────────────────────────────────
const toile = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const hasard = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const etoile = (g, x, y, r, k = .765, n = 8, a0 = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, d = i % 2 ? r * k : r; g.lineTo(x + Math.sin(a) * d, y - Math.cos(a) * d); } g.closePath(); };
// Étoile à huit branches tracée d'un seul fil (8/3) : c'est l'entrelacs des bois et des laitons gravés
const fil = (g, x, y, r, a0 = 0) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = a0 + i * 3 * Math.PI / 4; g.lineTo(x + Math.sin(a) * r, y - Math.cos(a) * r); } g.closePath(); };
function brossage() {                                                   // des rayures très fines, longues dans le sens du tour
  const w = 64, h = 256, d = new Uint8Array(w * h * 4), alea = hasard(11);
  for (let j = 0; j < h; j++) { let v = 165 + alea() * 90; for (let i = 0; i < w; i++) { if (alea() < .04) v = 165 + alea() * 90; d.set([v, v, v, 255], (j * w + i) * 4); } }
  const t = new DataTexture(d, w, h, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(5, 1); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
// Fond creusé et granuleux, motif en relief : clair = haut
function creuser(g, w, h, seme) { const a = hasard(seme); g.fillStyle = '#4a4a4a'; g.fillRect(0, 0, w, h); for (let i = 0; i < w * h / 26; i++) { g.fillStyle = a() < .5 ? '#5e5e5e' : '#383838'; g.fillRect(a() * w, a() * h, 2, 2); } }
function tresse() {                                                     // l'anneau : deux brins croisés, un losange à chaque croisement
  const W = 384, H = 768, [c, g] = toile(W, H), haut = H * .585, bas = H * .915, m = (haut + bas) / 2, a = (bas - haut) / 2 - 20;
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(0, haut, W, bas - haut); g.clip(); creuser(g, W, H, 5);
  for (const [l, k] of [[34, '#808080'], [26, '#f4f4f4']]) for (const s of [1, -1]) { g.strokeStyle = k; g.lineWidth = l; g.beginPath(); for (let x = -20; x <= W + 20; x += 4) g.lineTo(x, m + s * a * .84 * Math.sin((x / W) * Math.PI * 2)); g.stroke(); }
  for (const x of [0, W / 2, W]) { g.save(); g.translate(x, m); g.rotate(Math.PI / 4); for (const [r, k] of [[52, '#fff'], [33, '#555'], [20, '#eee']]) { g.fillStyle = k; g.fillRect(-r, -r, 2 * r, 2 * r); } g.restore(); }
  for (const x of [W / 4, W * 3 / 4]) { for (const [rx, ry, k] of [[46, 32, '#e6e6e6'], [32, 20, '#4c4c4c'], [15, 11, '#fff']]) { g.fillStyle = k; g.beginPath(); g.ellipse(x, m, rx, ry, 0, 0, 7); g.fill(); } }
  g.fillStyle = '#eee'; for (const x of [0, W / 2, W]) for (const s of [-1, 1]) { g.beginPath(); g.arc(x, m + s * a * .93, 12, 0, 7); g.fill(); }
  g.restore(); g.fillStyle = '#3a3a3a'; for (const y of [haut - 5, bas - 5]) g.fillRect(0, y, W, 10); return c;
}
function rosaces() {                                                    // le col : un panneau d'entrelacs, encadré
  const W = 512, H = 384, [c, g] = toile(W, H); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.save(); g.beginPath(); g.rect(26, 30, W - 52, H - 60); g.clip(); creuser(g, W, H, 9); g.lineJoin = 'miter';
  for (const [l, k] of [[26, '#8a8a8a'], [17, '#fafafa']]) { g.strokeStyle = k; g.lineWidth = l; for (const [x, y, r, a] of [[256, 192, 176, Math.PI / 8], [36, 192, 176, Math.PI / 8], [476, 192, 176, Math.PI / 8], [146, 20, 108, 0], [366, 20, 108, 0], [146, 364, 108, 0], [366, 364, 108, 0]]) { fil(g, x, y, r, a); g.stroke(); } }
  g.restore(); g.strokeStyle = '#333'; g.lineWidth = 9; g.strokeRect(24, 28, W - 48, H - 56); return c;
}
// Une gravure donne deux images : le relief, et la patine restée au fond des creux
function patine(c, clair, creux) {
  const [p, g] = toile(c.width, c.height), a = new Color(clair), b = new Color(creux), src = c.getContext('2d').getImageData(0, 0, c.width, c.height), o = g.createImageData(c.width, c.height), A = [a.r, a.g, a.b], B = [b.r, b.g, b.b], srgb = x => (x <= .0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - .055) * 255;
  const tab = Array.from({ length: 256 }, (_, v) => { const t = doux(v / 255, .2, .85); return [0, 1, 2].map(k => srgb(B[k] + (A[k] - B[k]) * t)); });
  for (let i = 0; i < src.data.length; i += 4) { const q = tab[src.data[i]]; o.data[i] = q[0]; o.data[i + 1] = q[1]; o.data[i + 2] = q[2]; o.data[i + 3] = 255; } g.putImageData(o, 0, 0); return p;
}

// La couronne : cartouches d'entrelacs dorés, étoiles, et le mot « القبلة » (la Qibla) aux quatre angles
function couronne(n) {
  const faire = (fond, or, orFonce) => {
    const [c, g] = toile(n), R = n / 2; g.translate(R, R); g.scale(R / BAGUE, R / BAGUE); g.fillStyle = fond; g.fillRect(-1, -1, 2, 2); g.strokeStyle = or; g.fillStyle = or; g.lineJoin = 'round';
    const m = (IVOIRE + BAGUE) / 2 + .002; g.lineWidth = .0065; for (const r of [IVOIRE + .010, BAGUE - .014]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); } g.lineWidth = .003; for (const r of [IVOIRE + .021, BAGUE - .025]) { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
    for (let q = 0; q < 4; q++) {
      g.save(); g.rotate(q * 90 * RAD);
      for (const [r, l] of [[.074, .0085], [.05, .0045]]) { g.lineWidth = l; etoile(g, 0, -m, r); g.stroke(); }
      for (const s of [-1, 1]) {
        const a1 = s * 5.4 * RAD, a2 = s * 25.5 * RAD, r1 = IVOIRE + .032, r2 = BAGUE - .036, P = (a, r) => [Math.sin(a) * r, -Math.cos(a) * r], t = 2.6 * RAD * s, contour = () => { g.beginPath(); g.moveTo(...P(a1, m)); g.lineTo(...P(a1 + t, r2)); g.arc(0, 0, r2, a1 + t - Math.PI / 2, a2 - t - Math.PI / 2, s < 0); g.lineTo(...P(a2, m)); g.lineTo(...P(a2 - t, r1)); g.arc(0, 0, r1, a2 - t - Math.PI / 2, a1 + t - Math.PI / 2, s > 0); g.closePath(); };
        g.save(); contour(); g.clip(); g.lineWidth = .0048;
        for (let k = 0; k < 3; k++) { const a = a1 + (a2 - a1) * (k + .5) / 3; g.save(); g.rotate(a); fil(g, 0, -m, .096, Math.PI / 8); g.stroke(); etoile(g, 0, -m, .037); g.stroke(); g.restore(); }
        for (let k = 0; k <= 3; k++) { const a = a1 + (a2 - a1) * k / 3; g.save(); g.rotate(a); for (const y of [r1, r2]) { fil(g, 0, -y, .055, Math.PI / 8); g.stroke(); } g.restore(); }
        g.restore(); contour(); g.lineWidth = .008; g.stroke();
        g.save(); g.rotate(s * 30.2 * RAD); etoile(g, 0, -m, .03, .7); g.fill(); g.lineWidth = .004; g.beginPath(); g.moveTo(0, -m - .03); g.lineTo(0, -BAGUE + .014); g.moveTo(0, -m + .03); g.lineTo(0, -IVOIRE - .010); g.stroke(); g.restore();
      }
      g.save(); g.rotate(45 * RAD); g.translate(0, -m); if (q === 1 || q === 2) g.rotate(Math.PI); g.scale(.001, .001); g.font = "700 124px 'Naskh'"; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = 'rtl';
      const b = g.measureText('القبلة'); g.fillText('القبلة', 0, (b.actualBoundingBoxAscent - b.actualBoundingBoxDescent) / 2); g.restore(); g.restore();
    }
    return c;
  };
  return { image: faire('#07392B', '#BFA570'), metal: faire('#006000', '#0058E0'), relief: faire('#555', '#fff') };                                       // metal : vert = rugosité, bleu = métal
}

// La Kaaba : drap noir, ceinture d'or à motifs géométriques, porte, assise de pierre. Aucune inscription n'est imitée.
function pan(cote) {
  const n = 512, [c, g] = toile(n), or = '#BC9857', sombre = '#8A6A30', a = hasard(cote ? 21 : 22); g.fillStyle = '#12110F'; g.fillRect(0, 0, n, n);
  for (let i = 0; i < 2600; i++) { g.fillStyle = a() < .5 ? '#1a1917' : '#0b0a09'; g.fillRect(a() * n, a() * n, 3, 9); }
  g.fillStyle = or; g.fillRect(0, 108, n, 62); g.fillStyle = '#1c1812'; g.fillRect(0, 115, n, 48); g.strokeStyle = or; g.lineWidth = 5; for (let i = 0; i < 12; i++) { const x = (i + .5) * n / 12; g.save(); g.translate(x, 139); fil(g, 0, 0, 25, Math.PI / 8); g.stroke(); g.restore(); }
  g.fillStyle = or; for (const x of cote ? [90, 250, 410] : [70, 420]) { etoile(g, x, 208, 20); g.fill(); }
  g.fillStyle = '#B8955A'; g.fillRect(0, 436, n, 76); g.strokeStyle = '#2a2115'; g.lineWidth = 6; for (const y of [438, 474, 510]) { g.beginPath(); g.moveTo(0, y); g.lineTo(n, y); g.stroke(); } for (let i = 0; i < 7; i++) for (const k of [0, 1]) { const x = (i + k / 2) * n / 6; g.beginPath(); g.moveTo(x, 438 + k * 36); g.lineTo(x, 474 + k * 36); g.stroke(); }
  if (!cote) { g.fillStyle = or; g.fillRect(180, 196, 178, 240); g.fillStyle = sombre; g.fillRect(192, 208, 154, 228); g.fillStyle = or; g.fillRect(200, 216, 66, 220); g.fillRect(272, 216, 66, 220); g.strokeStyle = sombre; g.lineWidth = 4; for (const x of [233, 305]) for (const y of [252, 312, 372]) { fil(g, x, y, 25, Math.PI / 8); g.stroke(); } }
  return c;
}

const image = (c, n) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = n; return t; }, donnees = (c, n) => { const t = new CanvasTexture(c); t.anisotropy = n; return t; };
const contour = (pts, z, e) => { const g = new ExtrudeGeometry(new Shape(pts.map(([x, y]) => new Vector2(x, y))), { depth: e, bevelEnabled: false }); g.translate(0, 0, z); return g; };
// Un versant d'aiguille : l'arête centrale est haute, le bord est au ras. profil : [y, demi-largeur]…
function versant(profil, pente, cote, sens) {
  const p = [], tri = (a, b, c) => (cote * sens < 0 ? p.push(...a, ...b, ...c) : p.push(...a, ...c, ...b));
  for (let i = 0; i < profil.length - 1; i++) { const [y1, w1] = profil[i], [y2, w2] = profil[i + 1], a = [0, y1, w1 * pente], b = [0, y2, w2 * pente], A = [cote * w1, y1, 0], B = [cote * w2, y2, 0]; if (w1 > 0) tri(a, B, A); if (w2 > 0) tri(a, b, B); }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
function facade(A, B, C, D) {                                           // un pan de la Kaaba entre quatre coins : haut gauche, haut droit, bas droit, bas gauche
  const n = 6, p = [], u = [], ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const s = i / n, t = j / n; for (let k = 0; k < 3; k++) p.push((A[k] * (1 - s) + B[k] * s) * (1 - t) + (D[k] * (1 - s) + C[k] * s) * t); u.push(s, 1 - t); if (i < n && j < n) { const o = j * (n + 1) + i; ix.push(o, o + n + 1, o + 1, o + 1, o + n + 1, o + n + 2); } }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.setAttribute('uv', new Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

// vue : la prise de vue, définie dans boussole.js pour que la version photographique tombe exactement au même endroit
export function creer(canvas, { cadran, goutte: larme, pierre, vue: { fov: FOV, pente: VUE, hauteur, largeur, centre: CENTRE }, calme = false, conserver = false, bercer = null, echec }) {
  const rendu = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !conserver, preserveDrawingBuffer: conserver });
  rendu.setClearColor(0, 0); rendu.toneMapping = NeutralToneMapping; rendu.toneMappingExposure = .86; rendu.shadowMap.enabled = true; rendu.shadowMap.type = PCFShadowMap;
  const fin = Math.min(8, rendu.capabilities.getMaxAnisotropy()), scene = new Scene(), cam = new PerspectiveCamera(FOV, 1, 1, 30), jetables = [], poses = [];
  const garder = x => (jetables.push(x), x), ciel = garder(decor()); scene.environment = ciel; const brosse = garder(brossage());

  // ── Matières ──
  const LAITON = 0xCBBA9A;
  const satine = garder(new MeshPhysicalMaterial({ color: LAITON, metalness: 1, roughness: .37, roughnessMap: brosse, bumpMap: brosse, bumpScale: .25, anisotropy: .65 }));
  const flanc = garder(new MeshPhysicalMaterial({ color: 0xCDB389, metalness: 1, roughness: .40, roughnessMap: brosse, anisotropy: .5 }));
  const poli = garder(new MeshStandardMaterial({ color: 0xE0CDA6, metalness: 1, roughness: .15 }));
  const creux = garder(new MeshStandardMaterial({ color: 0x3E2E16, metalness: 1, roughness: .5 }));
  const grave = (c, ru, dec) => { const t = garder(image(patine(c, 0xD6C095, 0x8E7348), fin)), r = garder(donnees(c, fin)); for (const x of [t, r]) { x.wrapS = RepeatWrapping; x.repeat.set(ru, 1); x.offset.set(dec, 0); } return garder(new MeshStandardMaterial({ map: t, bumpMap: r, bumpScale: 2, metalness: 1, roughness: .34 })); };
  const mAnneau = grave(tresse(), 6, .25), mCol = grave(rosaces(), 3, .5);
  const email = garder(new MeshPhysicalMaterial({ map: garder(image(cadran.image, fin)), bumpMap: garder(donnees(cadran.relief, fin)), bumpScale: .8, roughness: .62, specularIntensity: .4, envMap: ciel, envMapIntensity: .30 }));
  const cour = couronne(1536), mCour = garder(new MeshPhysicalMaterial({ map: garder(image(cour.image, fin)), bumpMap: garder(donnees(cour.relief, fin)), bumpScale: 1.6, metalnessMap: garder(donnees(cour.metal, fin)), metalness: .75, roughnessMap: null, roughness: .4, clearcoat: .12, clearcoatRoughness: .3, specularIntensity: .5, envMap: ciel, envMapIntensity: .7 }));
  const emeraude = [garder(new MeshPhysicalMaterial({ color: 0x0A5640, metalness: .1, roughness: .42, specularIntensity: .5, envMap: ciel, envMapIntensity: .6, clearcoat: .22, clearcoatRoughness: .12, flatShading: true })), garder(new MeshPhysicalMaterial({ color: 0x063426, metalness: .1, roughness: .42, envMap: ciel, envMapIntensity: .7, clearcoat: .3, clearcoatRoughness: .2, flatShading: true }))];
  const dore = [garder(new MeshStandardMaterial({ color: 0xF7DC9C, metalness: .6, roughness: .24, flatShading: true })), garder(new MeshStandardMaterial({ color: 0xC79C52, metalness: .6, roughness: .36, flatShading: true }))];

  const pose = (g, m, parent = scene, { porte = false, recoit = false, sol = false } = {}) => { const o = new Mesh(garder(g), m); o.castShadow = porte; o.receiveShadow = recoit; parent.add(o); if (sol) poses.push(o); return o; };
  const tour = (pts, m, o, seg = 256) => { const x = pose(new LatheGeometry(pts.map(([r, z]) => new Vector2(r, z)), seg), m, scene, o); x.rotation.x = Math.PI / 2; return x; };
  const S = z => SOL + z;

  // ── Boîtier : un fond en retrait, une gorge, le flanc galbé, un filet poli, la large lunette satinée, le filet intérieur, la chute vers le cadran ──
  tour([[1.10, S(0)], [1.150, S(.006)], [1.172, S(.024)], [1.178, S(.06)], [1.178, S(.10)], [1.172, S(.112)]], flanc, { sol: true });
  tour([[1.172, S(.112)], [1.150, S(.116)], [1.150, S(.130)], [1.180, S(.134)]], creux);
  tour([[1.180, S(.134)], [1.190, S(.140)], [1.196, S(.155)], [1.200, S(.20)], [1.2, S(.30)], [1.2, .012]], flanc, { sol: true }); tour([[1.2, .012], [1.186, .016], [1.186, .028], [1.2, .032]], creux); tour([[1.2, .032], [1.2, .045]], flanc);
  tour([[1.198, .045], [1.204, .052], [1.204, .062], [1.197, .072]], poli, { sol: true });
  tour([[1.197, .072], [1.168, .108]], poli, { sol: true }); tour([[1.168, .108], [1.044, .150]], satine, { porte: true, sol: true });
  tour([[1.044, .150], [1.040, .160], [1.034, HAUT + .004], [1.022, HAUT + .004], [1.012, .15], [1.008, .138]], poli, { porte: true });
  tour([[1.008, .138], [1.0, .128], [.992, .07], [.986, .012]], satine, { recoit: true });

  // ── Col et anneau de suspension ──
  const Z = -.085, YC = .075, col = new Group(); col.position.set(0, YC, Z); scene.add(col);
  const colonne = (pts, m, seg = 96) => pose(new LatheGeometry(pts.map(([r, y]) => new Vector2(r, y)), seg), m, col, { sol: true });
  colonne([[.150, 1.06], [.156, 1.12], [.156, 1.172], [.150, 1.188], [.138, 1.197], [.118, 1.205], [.108, 1.216], [.112, 1.228], [.134, 1.24], [.146, 1.25]], poli);
  colonne([[.146, 1.25], [.158, 1.256], [.158, 1.268]], satine); colonne([[.156, 1.268], [.156, 1.445]], mCol);
  colonne([[.158, 1.445], [.161, 1.456], [.155, 1.47], [.128, 1.482], [.09, 1.488], [0, 1.49]], poli);
  const anneau = pose(new TorusGeometry(.322, .060, 40, 220, 316 * RAD), mAnneau, col, { sol: true }); anneau.position.set(0, 1.635, 0); anneau.rotation.set(-5 * RAD, 0, -68 * RAD); anneau.scale.z = .86;

  // ── Cadran : la couronne est fixe, l'émail tourne ; la Kaaba reste droite, au centre ──
  const disque = new RingGeometry(IVOIRE - .004, BAGUE + .004, 160, 1), uv = disque.attributes.uv, pos = disque.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / BAGUE / 2 + .5, pos.getY(i) / BAGUE / 2 + .5);
  pose(disque, mCour, scene, { recoit: true }).position.z = .012; tour([[IVOIRE - .007, 0], [IVOIRE - .006, .017], [IVOIRE + .003, .019], [IVOIRE + .006, .012]], poli, { recoit: true });
  const mobile = new Group(); scene.add(mobile); const emailMesh = pose(new CircleGeometry(IVOIRE, 128), email, mobile, { recoit: true });

  const kaaba = new Group(); scene.add(kaaba); const mPan = c => garder(new MeshPhysicalMaterial({ map: garder(image(pan(c), fin)), roughness: .6, metalness: .1, envMap: ciel, envMapIntensity: .5 }));
  const x = .225, z0 = .028, z1 = .062, hc = .238, hs = .190, bs = -.150, bc = -.196, e = .010;
  pose(contour([[-x - e, hs + e * .6], [0, hc + e], [x + e, hs + e * .6], [x + e, bs - e * .6], [0, bc - e], [-x - e, bs - e * .6]], .001, .026), poli, kaaba, { porte: true, recoit: true });
  pose(facade([-x, hs, z0], [0, hc, z1], [0, bc, z1], [-x, bs, z0]), mPan(0), kaaba, { porte: true, recoit: true }); pose(facade([0, hc, z1], [x, hs, z0], [x, bs, z0], [0, bc, z1]), mPan(1), kaaba, { porte: true, recoit: true });

  // ── Repère de la Qibla : une goutte dorée ajourée, portée juste sous l'aiguille, gravée dans son croissant ──
  const repere = new Group(); mobile.add(repere);
  if (larme) {
    const [dehors, dedans] = larme.map(c => c.map(([x, y]) => new Vector2(x, y))), forme = new Shape(dehors); forme.holes.push(new Path(dedans));
    const g = new ExtrudeGeometry(forme, { depth: .012, bevelEnabled: true, bevelThickness: .006, bevelSize: .004, bevelOffset: -.004, bevelSegments: 3 }), [c, d] = toile(512); d.fillStyle = '#fff'; d.fillRect(0, 0, 512, 512); d.lineWidth = 9; d.strokeStyle = '#444';
    // la gravure suit le croissant : des perles et des volutes, plus petites vers la pointe
    d.setTransform(1200, 0, 0, -1200, 256, 512 + 1200 * .32 - 20); d.lineWidth = .0055; for (let i = -5; i <= 5; i++) { const a = Math.PI + i * .27, r = .1225 - Math.abs(i) * .0014, t = .0205 - Math.abs(i) * .0022, y = .512 + Math.cos(a) * r; d.beginPath(); d.arc(Math.sin(a) * r, y, t, 0, 7); d.stroke(); d.beginPath(); d.arc(Math.sin(a) * r, y, t * .3, 0, 7); d.fillStyle = '#444'; d.fill(); }
    const q = g.attributes.uv, w = g.attributes.position; for (let i = 0; i < q.count; i++) q.setXY(i, (w.getX(i) * 1200 + 256) / 512, (w.getY(i) * 1200 - 1200 * .32 + 20) / 512);
    pose(g, garder(new MeshStandardMaterial({ map: garder(image(patine(c, 0xDCC08A, 0x7A5A2B), fin)), bumpMap: garder(donnees(c, fin)), bumpScale: 1.5, metalness: .8, roughness: .28 })), repere, { porte: true, recoit: true }).position.z = .084;
  }

  // ── Aiguille : longue, taillée en deux versants, portée par le pivot bien au-dessus du cadran ──
  const aiguille = new Group(), PENTE = .5, HA = .118; aiguille.position.z = HA; mobile.add(aiguille);
  const avant = [[0, .056], [.13, .061], [.42, .037]], pointe = [[.42, .037], [.725, 0]], arriere = [[0, .056], [-.13, .061], [-.69, 0]];
  for (const c of [-1, 1]) for (const [pr, m, s] of [[avant, emeraude, 1], [pointe, dore, 1], [arriere, emeraude, -1]]) pose(versant(pr, PENTE, c, s), m[c > 0 ? 1 : 0], aiguille, { porte: true });
  const lame = [[0, .725], [.037, .42], [.061, .13], [.056, 0], [.061, -.13], [0, -.69]], dessous = garder(new MeshStandardMaterial({ color: 0x072A21, roughness: .6 }));
  pose(contour([...lame, ...lame.slice(1, -1).reverse().map(([a, b]) => [-a, b])], -.012, .012), dessous, aiguille, { porte: true });
  const pivot = pose(new LatheGeometry([[.052, 0], [.052, .118], [.078, .120], [.081, .128], [.081, .150], [.076, .158], [.066, .161], [.062, .156], [.057, .156], [.053, .165], [.044, .169], [.040, .165], [.035, .165], [.031, .172], [.018, .176], [0, .177]].map(([a, b]) => new Vector2(a, b)), 72), garder(new MeshStandardMaterial({ color: 0xD9BE88, metalness: 1, roughness: .24 })), scene, { porte: true }); pivot.rotation.x = Math.PI / 2; pivot.position.z = .006;

  // Au cœur de l'étoile de midi, sous l'anneau : une goutte d'émail qui s'éclaire à l'alignement
  const temoin = garder(new MeshPhysicalMaterial({ color: 0x0E5A45, roughness: .25, clearcoat: 1, emissive: new Color(0x35E0A8), emissiveIntensity: 0 })); const goutte = pose(new CircleGeometry(.028, 32), temoin); goutte.position.set(0, (IVOIRE + BAGUE) / 2 + .002, .016);

  // ── Verre bombé : la fenêtre s'y reflète sur le pourtour, et glisse quand on bouge ──
  const bombe = .10, uVerre = { fen: { value: new Vector3() }, brille: { value: 1 } };
  const verre = pose(new LatheGeometry(Array.from({ length: 25 }, (_, i) => { const a = i / 24; return new Vector2(1.012 * a, .148 + bombe * (1 - a * a)); }), 128), garder(new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, uniforms: uVerre,
    vertexShader: 'varying vec3 P, M; varying float r; void main(){ vec4 w = modelMatrix * vec4(position, 1.); P = w.xyz; r = length(position.xz) / 1.012; M = vec3(w.xy * ' + (2 * bombe / 1.012 / 1.012).toFixed(4) + ', 1.); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform vec3 fen; uniform float brille; varying vec3 P, M; varying float r; void main(){ vec3 V = normalize(P - cameraPosition), N = normalize(M), Q = reflect(V, N);
      vec3 u = normalize(cross(fen, vec3(.66, .75, .0))), v = cross(u, fen); vec2 d = vec2(dot(Q, u), dot(Q, v)); float devant = step(0., dot(Q, fen));
      float f = (1. - smoothstep(.16, .46, abs(d.x))) * (1. - smoothstep(.02, .135, abs(d.y))) * devant;
      float bord = smoothstep(.56, .80, r) * (1. - smoothstep(.985, 1., r)); float a = f * bord * .58;
      a += smoothstep(.955, .985, r) * (.10 + .25 * smoothstep(.1, 1., dot(normalize(P.xy), vec2(-.66, .75)))) * (1. - smoothstep(.992, 1., r)) + smoothstep(.93, .975, r) * .10 * smoothstep(.5, 1., dot(normalize(P.xy), vec2(.66, -.75)));
      gl_FragColor = vec4(.97, .985, 1., a * brille); }`
  }))); verre.rotation.x = Math.PI / 2; verre.renderOrder = 5;

  // ── Travertin et ombre portée ──
  const roche = garder(new MeshStandardMaterial({ color: 0xEEF3FA, vertexColors: true, roughness: .9, envMap: ciel, envMapIntensity: .6 })), sol = new PlaneGeometry(16.8, 16.8, 48, 48), teinte = [], dalle = pose(sol, roche); { const q = sol.attributes.position; for (let i = 0; i < q.count; i++) { const k = 1.13 - .26 * doux(q.getX(i) * .62 - q.getY(i) * .5, -1.6, 2.2); teinte.push(k, k * .99, k * .97); } sol.setAttribute('color', new Float32BufferAttribute(teinte, 3)); } dalle.position.z = SOL - .001; dalle.renderOrder = -2;
  const charger = u => new TextureLoader().loadAsync(u).then(t => { if (mort) return t.dispose(); garder(t); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = MirroredRepeatWrapping; t.repeat.set(4, 3); t.offset.set(.5, 0); t.anisotropy = fin; const r = t.clone(); r.colorSpace = LinearSRGBColorSpace; garder(r); roche.map = t; roche.bumpMap = r; roche.bumpScale = 1.4; roche.needsUpdate = true; });
  // L'ombre d'une grande source : la silhouette, projetée depuis de nombreux points de la fenêtre puis du ciel, additionnée. Nette au contact, elle s'adoucit en s'éloignant.
  const ETENDUE = 2.6, OY = .25;
  function ombrer() {
    const n = 640, brut = new WebGLRenderTarget(n, n, { depthBuffer: false }), somme = garder(new WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: false })), plat = new OrthographicCamera(-1, 1, 1, -1, 0, 1), atelier = new Scene(), feuille = new Scene();
    const noir = new ShaderMaterial({ side: DoubleSide, depthTest: false, depthWrite: false, blending: NoBlending, uniforms: { pente: { value: new Vector2() } }, vertexShader: `uniform vec2 pente; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vec2 p = w.xy - pente * max(0., w.z - (${SOL.toFixed(3)})); gl_Position = vec4(p.x / ${ETENDUE.toFixed(2)}, (p.y - ${OY.toFixed(2)}) / ${ETENDUE.toFixed(2)}, 0., 1.); }`, fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }' });
    const ajout = new ShaderMaterial({ depthTest: false, depthWrite: false, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor, transparent: true, uniforms: { t: { value: brut.texture } }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: 'uniform sampler2D t; varying vec2 q; void main(){ gl_FragColor = vec4(texture2D(t, q).r * 4. / 255.); }' });
    const g = new PlaneGeometry(2, 2), m = new Mesh(g, ajout); m.frustumCulled = false; feuille.add(m); scene.updateMatrixWorld(true);
    const silhouettes = poses.map(o => { const s = new Mesh(o.geometry, noir); s.matrixAutoUpdate = false; s.matrix.copy(o.matrixWorld); s.matrixWorld.copy(o.matrixWorld); s.matrixWorldAutoUpdate = false; s.frustumCulled = false; atelier.add(s); return s; });
    const fond = pose(new CircleGeometry(1.19, 96), noir, atelier); fond.position.z = -.2; fond.updateMatrixWorld(); fond.frustumCulled = false;
    rendu.autoClear = false; rendu.setRenderTarget(somme); rendu.clear(); const sx = JOUR.x / JOUR.z, sy = JOUR.y / JOUR.z;
    for (let i = 0; i < 63; i++) { const soleil = i < 41, k = soleil ? i / 41 : (i - 41) / 22, r = Math.sqrt(k + .012) * (soleil ? .20 : 1.15), a = i * 2.39996; noir.uniforms.pente.value.set((soleil ? sx : sx * .25) + Math.cos(a) * r, (soleil ? sy : sy * .25) + Math.sin(a) * r); rendu.setRenderTarget(brut); rendu.clear(); rendu.render(atelier, plat); rendu.setRenderTarget(somme); rendu.render(feuille, plat); }
    rendu.setRenderTarget(null); rendu.autoClear = true; brut.dispose(); noir.dispose(); ajout.dispose(); g.dispose(); return somme.texture;
  }
  const voile = pose(new PlaneGeometry(ETENDUE * 2, ETENDUE * 2), garder(new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: null } }, vertexShader: 'varying vec2 q; void main(){ q = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D t; varying vec2 q; void main(){ vec2 e = vec2(${(1.5 / 640).toFixed(5)}, 0.); float a = (texture2D(t, q).r * 2. + texture2D(t, q + e.xy).r + texture2D(t, q - e.xy).r + texture2D(t, q + e.yx).r + texture2D(t, q - e.yx).r) / 6.; gl_FragColor = vec4(.135, .098, .055, a * .92); }` }))); voile.position.set(0, OY, SOL + .001); voile.renderOrder = -1;
  voile.material.uniforms.t.value = ombrer();

  const soleil = new DirectionalLight(0xFFFCF6, 3.3); soleil.position.copy(JOUR).multiplyScalar(5); soleil.castShadow = true;
  Object.assign(soleil.shadow.camera, { left: -1.25, right: 1.25, top: 1.25, bottom: -1.25, near: 3, far: 7 }); soleil.shadow.mapSize.set(1024, 1024); soleil.shadow.radius = 3; soleil.shadow.normalBias = .01; soleil.shadow.bias = -.0006; scene.add(soleil);

  if (bercer) { roche.visible = false; rendu.shadowMap.autoUpdate = false; rendu.shadowMap.needsUpdate = true; }      // sur l'accueil : l'objet seul, posé sur la page avec son ombre

  // ── Vue ──
  let mort = false, raf = 0, entree = null, lx = 0, ly = 0, bx = 0, by = 0, ok = 0, okVoulu = 0, lentes = 0, dernier = 0, az = 0, el = 0, vaz = 0, vel = 0, azVoulu = 0, elVoulu = 0, tenu = false;
  const viseur = new Vector3(0, CENTRE, 0), recul = hauteur / 2 / Math.tan(FOV / 2 * RAD), placer = (a, b) => { const d = recul, u = (VUE + b) * RAD, w = a * RAD; cam.position.set(Math.sin(w) * Math.cos(u) * d, CENTRE - Math.sin(u) * d, Math.cos(w) * Math.cos(u) * d); cam.up.set(0, 1, 0); cam.lookAt(viseur); cam.updateMatrixWorld(); };
  { // La fenêtre se place pour se refléter, au repos, en haut à gauche du verre
    placer(0, 0); const p = new Vector3(-.56, .60, 0); p.z = .148 + bombe * (1 - p.lengthSq()); const n = new Vector3(p.x, p.y, 0).multiplyScalar(2 * bombe / 1.024).setZ(1).normalize(), v = p.clone().sub(cam.position).normalize(); uVerre.fen.value.copy(v.reflect(n)).normalize(); }
  const demander = () => { if (!raf && !mort) raf = requestAnimationFrame(peindre); };
  function peindre(t) {
    raf = 0; if (mort) return; if (bercer) return balancer(t); let encore = false; const dt = borne((t - (dernier || t - 16)) / 1000, .001, .05); let a = 0, b = 0;
    if (entree !== null) {                                              // à l'ouverture, un léger balancement montre le volume, puis la vue se pose
      if (entree === 0) entree = t; const k = Math.min(1, (t - entree) / 2100), s = Math.sin(k * Math.PI) ** 2; a = -9 * s; b = 5 * s; if (k < 1) encore = true; else entree = null;
      if (dernier && t - dernier > 90) lentes++; if (lentes > 7) { echec?.(); return; }                                                                  // l'appareil peine : la photographie prend le relais
    }
    // Un ressort amorti : la vue suit le doigt, puis revient doucement
    const R = tenu ? 170 : 42, A = tenu ? 26 : 12.5; vaz += ((azVoulu - az) * R - vaz * A) * dt; vel += ((elVoulu - el) * R - vel * A) * dt; az += vaz * dt; el += vel * dt; if (Math.abs(azVoulu - az) + Math.abs(elVoulu - el) + Math.abs(vaz) * .1 + Math.abs(vel) * .1 > .02) encore = true; else { az = azVoulu; el = elVoulu; vaz = vel = 0; }
    dernier = t; bx += (lx - bx) * .12; by += (ly - by) * .12; ok += (okVoulu - ok) * .14; if (Math.abs(lx - bx) + Math.abs(ly - by) > .004 || Math.abs(okVoulu - ok) > .01) encore = true;
    placer(az + a, el + b); scene.environmentRotation.set(by * .14, bx * .14, 0); temoin.emissiveIntensity = ok * 1.1; rendu.render(scene, cam); if (encore) demander(); else dernier = 0;
  }
  // Sur l'accueil, un balancement lent de gauche à droite, tant que l'objet est regardé ; l'appareil qui peine garde l'image
  let temps = 0, precedent = 0, lents = 0, vu = false;
  function balancer(t) {
    if (!canvas.isConnected) return; if (!vu || !bercer()) { precedent = 0; return; }
    const dt = precedent ? (t - precedent) / 1000 : 0; precedent = t; temps += Math.min(.05, dt); if (dt > .07 && dt < .5) { if (++lents > 40) return echec?.(); } else if (lents) lents--;
    const a = Math.sin(temps / 8 * 2 * Math.PI); placer(21 * a, 0); scene.environmentRotation.set(0, .12 * a, 0); rendu.render(scene, cam); demander();
  }
  const guet = bercer && new IntersectionObserver(l => { vu = l.at(-1).isIntersecting; if (vu) demander(); }); guet?.observe(canvas);
  function mesurer() { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; rendu.setPixelRatio(conserver ? devicePixelRatio : Math.min(devicePixelRatio || 1, bercer ? 3 : 2.5)); rendu.setSize(w, h, false); cam.aspect = w / h; cam.fov = 2 * Math.atan(Math.max(hauteur, largeur / cam.aspect) / 2 / recul) / RAD; cam.updateProjectionMatrix(); demander(); }
  const veille = new ResizeObserver(mesurer); veille.observe(canvas); const perdu = ev => { ev.preventDefault(); echec?.(); }; canvas.addEventListener('webglcontextlost', perdu); mesurer();
  return {
    pret: pierre ? charger(pierre) : Promise.resolve(), reveiller: demander,
    tourner(cap) { mobile.rotation.z = cap * RAD; demander(); },
    viser(qibla) { aiguille.rotation.z = repere.rotation.z = -qibla * RAD; if (bercer) rendu.shadowMap.needsUpdate = true; demander(); },
    graver(c) { email.map.image = c.image; email.bumpMap.image = c.relief; email.map.needsUpdate = email.bumpMap.needsUpdate = true; demander(); },
    aligner(oui) { okVoulu = oui ? 1 : 0; demander(); },
    incliner(x, y) { lx = borne(x, -1, 1); ly = borne(y, -1, 1); if (Math.abs(lx - bx) + Math.abs(ly - by) > .02) demander(); },
    explorer(dx, dy) { if (entree !== null) entree = null; tenu = true; azVoulu = borne(-dx * 26, -24, 24); elVoulu = borne(-dy * 18, -13, 16); demander(); },
    reposer(net = false) { tenu = false; azVoulu = elVoulu = 0; if (net) entree = null; demander(); },
    entrer() { if (calme) return; const o = new IntersectionObserver(l => { if (l.some(k => k.isIntersecting)) { o.disconnect(); if (!mort && !tenu) { entree = 0; demander(); } } }, { threshold: .5 }); o.observe(canvas); },
    dispose() { if (mort) return; mort = true; cancelAnimationFrame(raf); veille.disconnect(); guet?.disconnect(); canvas.removeEventListener('webglcontextlost', perdu); for (const k of jetables) k.dispose(); soleil.shadow.dispose(); rendu.dispose(); rendu.forceContextLoss(); },
    // Pour outils/boussole/photo.mjs, qui tire la version photographique depuis cette même scène
    ...(conserver && { camera: cam, reombrer() { rendu.shadowMap.needsUpdate = true; }, pieces: { mobile, kaaba, pivot, verre, goutte }, scene, dessiner() { placer(0, 0); rendu.render(scene, cam); }, vue(a, b) { azVoulu = az = a; elVoulu = el = b; vaz = vel = 0; tenu = true; entree = null; demander(); } })
  };
}
