// Scène d'accueil : la lumière traverse un moucharabieh et se dépose sur une surface mate.
// Une image n'est calculée que lorsque la perspective change : aucune boucle permanente.
import {
  BoxGeometry, CanvasTexture, DirectionalLight, ExtrudeGeometry, HemisphereLight, InstancedMesh,
  Matrix4, Mesh, MeshStandardMaterial, NoToneMapping, Path, PCFShadowMap, PerspectiveCamera, PlaneGeometry,
  RepeatWrapping, Scene, Shape, SphereGeometry, SRGBColorSpace, Vector2, Vector3, WebGLRenderer, MathUtils
} from 'three';

const R = 0.34;                  // rayon d'une étoile ; une maille mesure 2R
const COLS = 21, ROWS = 9;

// Cadrages de référence. La caméra recadre comme « object-fit: cover » : l'image fixe et la 3D se superposent.
export const FRAMES = {
  portrait:  { aspect: 4 / 5, fov: 40, from: [-1.75, 2.4, 6.0], at: [0.05, 0.12, 0.5], to: [1.45, 2.95, 5.6], atTo: [0.0, 0.3, 0.5] },
  landscape: { aspect: 2.2,   fov: 27, from: [-2.6, 2.6, 8.4],   at: [0.1, 0.16, 0.6],  to: [1.7, 3.2, 8.0],   atTo: [0.0, 0.3, 0.6] }
};

// ── Géométrie : étoiles à huit branches et croix ────────────────
const star = (r, cx = 0, cy = 0) => {
  const inner = r * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8), pts = [];
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8, k = i % 2 ? inner : r;
    pts.push(new Vector2(cx + Math.cos(a) * k, cy + Math.sin(a) * k));
  }
  return pts;
};
// La croix est l'espace laissé entre quatre étoiles voisines
const cross = (cx, cy) => {
  const pts = [], inner = R * Math.cos(Math.PI / 4) / Math.cos(Math.PI / 8);
  for (let q = 0; q < 4; q++) {
    const t = Math.PI / 4 + q * Math.PI / 2;
    const ox = cx + Math.SQRT2 * R * Math.cos(t), oy = cy + Math.SQRT2 * R * Math.sin(t);
    for (let i = -2; i < 2; i++) {                      // le côté de l'étoile tourné vers la croix
      const a = t + Math.PI - i * Math.PI / 8, k = i % 2 ? inner : R;
      pts.push(new Vector2(ox + Math.cos(a) * k, oy + Math.sin(a) * k));
    }
  }
  return pts;
};
// Rétrécit un polygone d'une distance constante : c'est la demi-largeur des baguettes
function inset(pts, d) {
  const area = pts.reduce((s, p, i) => { const n = pts[(i + 1) % pts.length]; return s + p.x * n.y - n.x * p.y; }, 0);
  const sgn = Math.sign(area);
  return pts.map((p, i) => {
    const a = pts[(i - 1 + pts.length) % pts.length], b = pts[(i + 1) % pts.length];
    const u = p.clone().sub(a).normalize(), v = b.clone().sub(p).normalize();
    const n1 = new Vector2(-u.y, u.x).multiplyScalar(sgn), n2 = new Vector2(-v.y, v.x).multiplyScalar(sgn);
    const m = n1.clone().add(n2).normalize();
    return p.clone().addScaledVector(m, d / Math.max(0.35, m.dot(n1)));
  });
}
function lattice(half, depth, bevel) {
  const w = COLS * R, h = ROWS * 2 * R;
  const s = new Shape([new Vector2(-w, 0), new Vector2(w, 0), new Vector2(w, h), new Vector2(-w, h)]);
  for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) {
    const cx = -w + R + i * 2 * R, cy = R + j * 2 * R;
    s.holes.push(new Path(inset(star(R, cx, cy), half)));
    if (i < COLS - 1 && j < ROWS - 1) s.holes.push(new Path(inset(cross(cx + R, cy + R), half)));
  }
  return new ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelOffset: -bevel * 0.8, bevelSegments: 2, curveSegments: 1 });
}
function rosette() {
  const s = new Shape(star(0.125));
  s.holes.push(new Path(star(0.092)));
  return new ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: true, bevelThickness: 0.009, bevelSize: 0.006, bevelSegments: 1 });
}

// Veinage calculé : pas d'image à télécharger
function grain() {
  const c = document.createElement('canvas'); c.width = 256; c.height = 512;
  const g = c.getContext('2d'); let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.fillStyle = '#c9a584'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 420; i++) {
    const x = rnd() * 256, a = 0.04 + rnd() * 0.13, sway = rnd() * 9;
    g.strokeStyle = rnd() > 0.42 ? `rgba(70,36,14,${a})` : `rgba(255,226,186,${a})`;
    g.lineWidth = 0.4 + rnd() * 1.8; g.beginPath();
    for (let y = 0; y <= 512; y += 32) g.lineTo(x + Math.sin(y / 512 * Math.PI * 2 + i) * sway, y);
    g.stroke();
  }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(0.55, 0.28); t.anisotropy = 4;
  return t;
}

// Clarté du jour derrière les baguettes
function glow() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'), r = g.createRadialGradient(176, 40, 4, 150, 90, 250);
  r.addColorStop(0, '#fffdf6'); r.addColorStop(0.4, '#fbf1dd'); r.addColorStop(1, '#e9d3ae');
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export function createScene(canvas, { pixelRatio = 1, shadow = 2048, preserve = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !preserve, preserveDrawingBuffer: preserve });
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  const sky = glow(); scene.background = sky;
  const camera = new PerspectiveCamera(40, 1, 0.1, 60);

  const map = grain();
  const wood = new MeshStandardMaterial({ color: 0xe0a873, map, roughness: 0.62, bumpMap: map, bumpScale: 0.6 });
  const woodDeep = new MeshStandardMaterial({ color: 0xc08a58, map, roughness: 0.7 });
  const add = (geo, mat, x = 0, y = 0, z = 0) => { const m = new Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m; };

  const BASE = 0.22, W = COLS * R, H = ROWS * 2 * R;
  add(lattice(0.034, 0.13, 0.015), wood, 0, BASE, -0.065);            // corps épais
  add(lattice(0.015, 0.026, 0.01), woodDeep, 0, BASE, 0.082);      // moulure fine posée devant
  add(new BoxGeometry(W * 2 + 0.6, BASE, 0.32), wood, 0, BASE / 2, 0);
  add(new BoxGeometry(W * 2 + 0.6, 0.04, 0.4), woodDeep, 0, BASE - 0.02, 0);

  // Rosace et perle tournée au cœur de chaque étoile, tenues par de fines baguettes
  const n = COLS * ROWS, ros = new InstancedMesh(rosette(), woodDeep, n), pearl = new InstancedMesh(new SphereGeometry(0.042, 16, 12), wood, n);
  const bar = new InstancedMesh(new BoxGeometry(R * 2 - 0.05, 0.013, 0.02), woodDeep, n * 2);
  const m = new Matrix4(), turn = new Matrix4().makeRotationZ(Math.PI / 2);
  let k = 0;
  for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++, k++) {
    const x = -W + R + i * 2 * R, y = BASE + R + j * 2 * R;
    ros.setMatrixAt(k, m.makeTranslation(x, y, -0.018));
    pearl.setMatrixAt(k, m.makeTranslation(x, y, 0));
    bar.setMatrixAt(k * 2, m.makeTranslation(x, y, 0));
    bar.setMatrixAt(k * 2 + 1, m.makeTranslation(x, y, 0).multiply(turn));
  }
  for (const o of [ros, pearl, bar]) { o.castShadow = o.receiveShadow = true; scene.add(o); }

  const floor = new Mesh(new PlaneGeometry(40, 14), new MeshStandardMaterial({ color: 0xf4eee6, roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.position.z = 6.9; floor.receiveShadow = true; scene.add(floor);

  const sun = new DirectionalLight(0xfff3e2, 2.85);
  sun.castShadow = true; sun.shadow.mapSize.set(shadow, shadow);
  Object.assign(sun.shadow.camera, { left: -7.6, right: 7.6, top: 5.5, bottom: -5.5, near: 1, far: 24 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.012; sun.shadow.radius = 2.2; sun.shadow.intensity = 0.9;
  sun.target.position.set(0, 1.6, 1);
  const front = new DirectionalLight(0xffefda, 0.75); front.position.set(-4, 5, 8);
  scene.add(sun, sun.target, front, new HemisphereLight(0xfff3e2, 0xd9b48c, 1.5));

  const a = new Vector3(), b = new Vector3(), look = new Vector3();
  let frame = FRAMES.portrait;

  function resize(w, h, wide) {
    frame = wide ? FRAMES.landscape : FRAMES.portrait;
    const aspect = w / h, half = Math.tan(MathUtils.degToRad(frame.fov / 2));
    camera.fov = MathUtils.radToDeg(2 * Math.atan(aspect > frame.aspect ? half * frame.aspect / aspect : half));
    camera.aspect = aspect; camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  }
  // p : 0 à l'ouverture, 1 quand la scène a quitté l'écran
  function render(p) {
    camera.position.lerpVectors(a.fromArray(frame.from), b.fromArray(frame.to), p);
    look.lerpVectors(a.fromArray(frame.at), b.fromArray(frame.atTo), p); camera.lookAt(look);
    sun.position.set(MathUtils.lerp(4.6, 2.2, p), MathUtils.lerp(7.6, 8.8, p), -7.2);
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); map.dispose(); sky.dispose(); wood.dispose(); woodDeep.dispose(); floor.material.dispose(); sun.shadow.dispose(); renderer.dispose(); }
  return { render, resize, dispose, renderer };
}
