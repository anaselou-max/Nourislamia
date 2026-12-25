// Scène d'accueil : un relief géométrique taillé dans l'ivoire du tadelakt, révélé par une lumière rasante.
// Une image n'est calculée que lorsque la perspective change : aucune boucle permanente.
import {
  CanvasTexture, Color, DirectionalLight, ExtrudeGeometry, HemisphereLight, InstancedMesh, Matrix4, Mesh,
  MeshStandardMaterial, NoToneMapping, Path, PCFShadowMap, PerspectiveCamera, PlaneGeometry,
  RepeatWrapping, Scene, Shape, Vector2, Vector3, WebGLRenderer, MathUtils
} from 'three';

const R = 0.34;                  // rayon d'une étoile ; une maille mesure 2R
const COLS = 17, ROWS = 7;
const SINK = 0.125;              // pente de la nappe
const STONE = 0xF4F2EE;          // l'ivoire du tadelakt, comme le mur sur lequel il se fond

// Cadrages de référence. La caméra recadre comme « object-fit: cover » : l'image fixe et la 3D se superposent.
export const FRAMES = {
  portrait:  { aspect: 1.75, fov: 26, from: [-0.5, -0.42, 2.1], at: [0.1, 0.02, 0], to: [0.42, -0.62, 1.98], atTo: [0.16, -0.06, 0] },
  landscape: { aspect: 4,    fov: 20, from: [-0.8, -0.5, 3.0],   at: [0.0, 0.02, 0], to: [0.5, -0.7, 2.85],  atTo: [0.1, -0.06, 0] }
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
// Saillie des étoiles centrales : 1 en haut, 0 une fois fondues dans le mur
const rise = y => MathUtils.smoothstep(y, -0.5, 0.12);

function lattice(half, depth, bevel) {
  const w = COLS * R, h = ROWS * R;
  const s = new Shape([new Vector2(-w, -h), new Vector2(w, -h), new Vector2(w, h), new Vector2(-w, h)]);
  for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++) {
    const cx = -w + R + i * 2 * R, cy = -h + R + j * 2 * R;
    s.holes.push(new Path(inset(star(R, cx, cy), half)));
    if (i < COLS - 1 && j < ROWS - 1) s.holes.push(new Path(inset(cross(cx + R, cy + R), half)));
  }
  const back = 0.2, g = new ExtrudeGeometry(s, { depth: depth + back, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 1 });
  // Toute la nappe penche légèrement : elle s'enfonce dans la pierre vers le bas, sans pli
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - back + SINK * (p.getY(i) - 0.45));
  g.computeVertexNormals();
  return g;
}
// Étoile en creux ou en saillie au cœur de chaque maille
function boss(r, hole, depth, bevel) {
  const s = new Shape(star(r));
  if (hole) s.holes.push(new Path(star(hole)));
  return new ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 2, curveSegments: 1 });
}
// Grain fin de la pierre, calculé : pas d'image à télécharger
function grain() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const d = g.createImageData(256, 256);
  for (let i = 0; i < d.data.length; i += 4) { const v = 200 + rnd() * 40; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(90,90,90,${0.1 + rnd() * 0.25})`; g.beginPath(); g.ellipse(rnd() * 256, rnd() * 256, 0.6 + rnd() * 1.8, 0.5 + rnd(), rnd() * 3, 0, 7); g.fill(); }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; return t;
}

export function createScene(canvas, { pixelRatio = 1, shadow = 2048, preserve = false } = {}) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !preserve, preserveDrawingBuffer: preserve });
  renderer.setPixelRatio(pixelRatio);
  renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  scene.background = new Color(STONE);
  const camera = new PerspectiveCamera(26, 1, 0.1, 30);

  const map = grain();
  const stone = new MeshStandardMaterial({ color: STONE, roughness: 0.42, bumpMap: map, bumpScale: 0.35 });
  const put = o => { o.castShadow = o.receiveShadow = true; scene.add(o); return o; };

  put(new Mesh(new PlaneGeometry(COLS * 2 * R, ROWS * 2 * R), stone));     // fond de la taille
  put(new Mesh(lattice(0.05, 0.085, 0.022), stone));                        // entrelacs principal

  const n = COLS * ROWS, ring = new InstancedMesh(boss(0.185, 0.125, 0.03, 0.012), stone, n), core = new InstancedMesh(boss(0.075, 0, 0.035, 0.018), stone, n);
  const m = new Matrix4();
  let k = 0;
  for (let i = 0; i < COLS; i++) for (let j = 0; j < ROWS; j++, k++) {
    const x = (2 * i + 1 - COLS) * R, y = (2 * j + 1 - ROWS) * R, z = Math.max(0.001, rise(y));
    m.makeScale(1, 1, z).setPosition(x, y, 0);
    ring.setMatrixAt(k, m); core.setMatrixAt(k, m);
  }
  put(ring); put(core);

  // Lumière latérale douce, venue de la gauche ; le ciel débouche les ombres
  const sun = new DirectionalLight(0xfffdf8, 3.3);
  sun.castShadow = true; sun.shadow.mapSize.set(shadow, shadow);
  Object.assign(sun.shadow.camera, { left: -3.6, right: 3.6, top: 1.9, bottom: -1.9, near: 0.5, far: 12 });
  sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.006; sun.shadow.radius = 4; sun.shadow.intensity = 0.8;
  const sky = new HemisphereLight(0xffffff, 0xf3ede2, 2.15);
  scene.add(sun, sun.target, sky);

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
    sun.position.set(MathUtils.lerp(-5, -4.1, p), MathUtils.lerp(2.3, 3.6, p), MathUtils.lerp(2.5, 2.2, p));
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
  }
  function dispose() { scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); map.dispose(); stone.dispose(); sun.shadow.dispose(); renderer.dispose(); }
  return { render, resize, dispose, renderer };
}
