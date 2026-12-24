// Le Coran en volume : un livre relié qui s'ouvre et dont chaque page se courbe et se tourne comme du papier.
// Une image n'est calculée que lorsqu'il se passe quelque chose ; au repos, rien ne tourne.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, ClampToEdgeWrapping, Color, DataTexture, Group, HalfFloatType, DataUtils,
  LinearFilter, LinearMipmapLinearFilter, Mesh, NoToneMapping, PerspectiveCamera, PlaneGeometry, BoxGeometry,
  RepeatWrapping, RGFormat, Texture, Scene, ShaderMaterial, SRGBColorSpace, Vector2, Vector3, Vector4, WebGLRenderer
} from 'three';

const NX = 46, NY = 10;                                    // mailles d'une feuille
const CREUX = .026, LAMBDA = .045;                         // les pages plongent dans la reliure
const EPAIS = .17, PLAT = .022, DEBORD = .015;             // épaisseur du livre, des plats, et leur débord
const PI = Math.PI, borne = (x, a, b) => Math.min(b, Math.max(a, x)), mel = (a, b, t) => a + (b - a) * t;
const lisse = t => (t = borne(t, 0, 1), t * t * (3 - 2 * t)), douce = t => (t = borne(t, 0, 1), t * t * t * (t * (6 * t - 15) + 10));
const LUMIERE = new Vector3(-.44, .56, 1).normalize();    // une fenêtre voilée, en haut à gauche

// ── FEUILLE ───────────────────────────────────────
// Le papier ne s'étire pas : la feuille est la courbe obtenue en suivant l'angle phi(s) de la reliure vers le bord.
const S = Array.from({ length: NX + 1 }, (_, i) => Math.pow(i / NX, 1.28));
const FORME = S.map(s => mel(lisse(s), s, .35)), PLI = S.map(s => CREUX / LAMBDA * Math.exp(-s / LAMBDA));

function profil(b, courbe, sortie) {                       // b : angle du bord ; courbe : écart entre le bord et la reliure
  const a = borne(b - courbe * Math.sin(b), 0, PI), c = Math.cos(a);
  let x = 0, z = -CREUX, avant = a + PLI[0] * c;
  sortie[0] = x; sortie[1] = z; sortie[2] = avant;
  for (let i = 1; i <= NX; i++) {
    const phi = a + (b - a) * FORME[i] + PLI[i] * c, m = (phi + avant) / 2, ds = S[i] - S[i - 1];
    x -= Math.cos(m) * ds; z += Math.sin(m) * ds; avant = phi;
    sortie[i * 3] = x; sortie[i * 3 + 1] = z; sortie[i * 3 + 2] = phi;
  }
  return sortie;
}

class Feuille {
  constructor(materiau) {
    const n = (NX + 1) * (NY + 1), g = this.geometrie = new BufferGeometry(), uv = new Float32Array(n * 2), ix = [];
    for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k++) {
      uv[k * 2] = S[i]; uv[k * 2 + 1] = j / NY;
      if (i < NX && j < NY) { const a = k, b = k + 1, c = k + NX + 1, d = c + 1; ix.push(a, c, b, b, c, d); }
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3).setUsage(35048));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(n * 3), 3).setUsage(35048));
    g.setAttribute('uv', new BufferAttribute(uv, 2)); g.setIndex(ix);
    this.objet = new Mesh(g, materiau); this.objet.frustumCulled = false;
    this.rangs = Array.from({ length: NY + 1 }, () => new Float32Array((NX + 1) * 3));
  }
  poser(b, courbe, torsion, H, dz = 0) {
    const P = this.geometrie.attributes.position.array, N = this.geometrie.attributes.normal.array, R = this.rangs;
    const vif = Math.sin(borne(b, 0, PI));
    for (let j = 0; j <= NY; j++) { const t = (j / NY - .5) * 2; profil(borne(b + torsion * vif * t * (.6 + .4 * Math.abs(t)), 0, PI), courbe, R[j]); }
    for (let j = 0, k = 0; j <= NY; j++) {
      const r = R[j], h = R[Math.max(0, j - 1)], u = R[Math.min(NY, j + 1)], dv = H / NY * (j && j < NY ? 2 : 1), y = (j / NY - .5) * H;
      for (let i = 0; i <= NX; i++, k += 3) {
        const q = i * 3, s = Math.sin(r[q + 2]), c = Math.cos(r[q + 2]), dx = (u[q] - h[q]) / dv, dzv = (u[q + 1] - h[q + 1]) / dv;
        P[k] = r[q]; P[k + 1] = y; P[k + 2] = r[q + 1] + dz;
        const nx = s, ny = -(s * dx + c * dzv), nz = c, l = 1 / Math.hypot(nx, ny, nz);
        N[k] = nx * l; N[k + 1] = ny * l; N[k + 2] = nz * l;
      }
    }
    this.geometrie.attributes.position.needsUpdate = this.geometrie.attributes.normal.needsUpdate = true;
  }
}

// ── RELIURE ───────────────────────────────────────
function maillage(P, N, U, I) {
  const g = new BufferGeometry();
  for (const [n, d, k] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2]]) g.setAttribute(n, new BufferAttribute(new Float32Array(d), k));
  g.setIndex(I); return g;
}
// Un plat : carton gainé de cuir, arêtes adoucies, coins légèrement arrondis du côté qui s'ouvre
function plaque(l, ht, e, coin, arete) {
  const P = [], N = [], U = [], I = [], bord = [], SEG = 7, ajouter = (x, y, z, a, b, c) => { P.push(x, y, z); N.push(a, b, c); U.push(x / l + .5, y / ht + .5); };
  for (const [sx, sy, a0] of [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]]) {
    const R = sx < 0 ? coin : arete + .001;
    for (let k = 0; k <= SEG; k++) { const a = (a0 + k / SEG) * PI / 2; bord.push([sx * (l / 2 - R), sy * (ht / 2 - R), Math.cos(a), Math.sin(a), R]); }
  }
  const n = bord.length, coupe = [];
  for (let k = 0; k <= 5; k++) { const a = PI / 2 * (1 - k / 5); coupe.push([arete * (1 - Math.cos(a)), e / 2 - arete * (1 - Math.sin(a)), Math.cos(a), Math.sin(a)]); }
  for (const c of [...coupe].reverse()) coupe.push([c[0], -c[1], c[2], -c[3]]);
  for (const [retrait, z, c, s] of coupe) for (const [x, y, dx, dy, R] of bord) ajouter(x + dx * (R - retrait), y + dy * (R - retrait), z, dx * c, dy * c, s);
  for (let k = 0; k + 1 < coupe.length; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = k * n + i, b = k * n + j, c = a + n, d = b + n; I.push(a, c, d, a, d, b); }
  const f = P.length / 3; ajouter(0, 0, e / 2, 0, 0, 1); ajouter(0, 0, -e / 2, 0, 0, -1); const d = (coupe.length - 1) * n;
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; I.push(f, i, j, f + 1, d + j, d + i); }
  return maillage(P, N, U, I);
}
// Le dos : une peau bombée, d'un plat à l'autre
function dosRond(ht, e, bombe) {
  const P = [], N = [], U = [], I = [], M = 18;
  for (const y of [-1, 1]) for (let k = 0; k <= M; k++) {
    const a = k / M * PI, s = Math.sin(a), c = Math.cos(a), q = Math.hypot(s * e / 2, c * bombe);
    P.push(bombe * s, y * ht / 2, c * e / 2); N.push(s * e / 2 / q, 0, c * bombe / q); U.push(k / M * .2, y / 2 + .5);
  }
  for (let k = 0; k < M; k++) { const a = k, b = k + 1, c = a + M + 1, d = b + M + 1; I.push(a, b, d, a, d, c); }
  for (const y of [-1, 1]) {                               // les coiffes, en tête et en queue
    const f = P.length / 3; P.push(0, y * ht / 2, 0); N.push(0, y, 0); U.push(.1, .5);
    for (let k = 0; k <= M; k++) { const a = k / M * PI; P.push(bombe * Math.sin(a), y * ht / 2, Math.cos(a) * e / 2); N.push(0, y, 0); U.push(k / M * .2, .5); }
    for (let k = 1; k <= M; k++) I.push(f, y > 0 ? f + k : f + k + 1, y > 0 ? f + k + 1 : f + k);
  }
  return maillage(P, N, U, I);
}

// ── MATIÈRES ──────────────────────────────────────
const SOMMET = /* glsl */`
  varying vec2 vUv; varying vec3 vN, vP;
  void main() { vUv = uv; vN = mat3(modelMatrix) * normal; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;
const COMMUN = /* glsl */`
  uniform vec3 lumiere; uniform vec2 reflet; varying vec2 vUv; varying vec3 vN, vP;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
  #define SORTIE(c) gl_FragColor = linearToOutputTexel(vec4(c, 1.));`;

const PAPIER = /* glsl */`
  uniform sampler2D recto, verso, ombre; uniform float double2, base, garde, largeur, dore, vif; uniform vec4 clair[3]; uniform float eclat;
  float estOr(vec3 c) { return smoothstep(.72, .84, (c.r - c.b) / max(c.r, .01)) * smoothstep(.10, .24, c.r); }
  void main() {
    bool face = gl_FrontFacing; vec3 N = normalize(vN) * (face ? 1. : -1.);
    float s = vUv.x, x = face ? 1. - s : s;
    vec3 c;
    if (face) c = texture2D(recto, vec2(x, vUv.y), -.6).rgb;
    else if (double2 > .5) c = texture2D(verso, vec2(x, vUv.y), -.6).rgb;
    else c = vec3(.925, .885, .785) * (.985 + .03 * bruit(vec2(s, vUv.y * largeur) * 210.));                     // revers : un papier nu, jamais un texte à l'envers
    if (eclat > 0. && (face || double2 > .5)) for (int i = 0; i < 3; i++) {
      vec4 q = clair[i]; if (q.z <= q.x) continue;
      vec2 d = abs(vec2(x, vUv.y) - (q.xy + q.zw) * .5) - (q.zw - q.xy) * .5; d.y *= largeur; d += .008;
      float r = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .008;
      c *= mix(vec3(1.), vec3(.955, .83, .5), (1. - smoothstep(-.0012, .0012, r)) * eclat);
    }
    vec3 V = normalize(cameraPosition - vP);
    float direct = max(dot(N, lumiere), 0.) / lumiere.z, dos = max(-dot(N, lumiere), 0.) / lumiere.z;
    float o = estOr(c) * dore, E = .52 + .13 * N.z + .35 * min(direct, 1.15);
    E *= 1. - .30 * exp(-s / .032) - .10 * exp(-s / .12);                                                          // creux de la reliure
    vec2 omb = texture2D(ombre, vec2((vP.x + 1.2) / 2.4, vUv.y)).rg; E *= 1. - (base > .5 ? omb.r : omb.g * garde);   // r : tout ce qui est levé ; g : la couverture seule
    vec3 lum = mix(vec3(.84, .775, .68), vec3(1.), clamp((E - .35) / .65, 0., 1.)) * E;                            // une ombre chaude, jamais grise
    lum += vec3(.36, .27, .14) * dos * (1. - .75 * smoothstep(.0, .5, .75 - c.r));                                 // le papier laisse passer un peu de lumière
    c *= lum;
    if (o > .01) {                                                                                                // l'or garde sa teinte et prend un reflet qui se déplace
      vec3 n = normalize(N + .035 * vec3(bruit(vUv * 240.) - .5, bruit(vUv * 240. + 9.) - .5, 0.)), r = normalize(reflect(-V, n) + vec3(reflet, 0.));
      float bande = r.x * .9 + r.y * .6 + (vUv.x - .5) * .22 - (vUv.y - .5) * largeur * .30;
      float g = exp(-pow((bande - .12) / .085, 2.)) + .55 * exp(-pow((bande + .30) / .05, 2.));
      c = mix(c, c * (1. + .8 * g * vif) + vec3(.42, .30, .12) * g * vif, o);
    }
    SORTIE(c)
  }`;

const CUIR = /* glsl */`
  uniform sampler2D relief, peau; uniform vec2 taille; uniform float orne; uniform mat4 modelMatrix;
  float grain(vec2 p) { return texture2D(peau, p * .92 + .11).r; }
  void main() {
    vec3 N = normalize(vN), V = normalize(cameraPosition - vP);
    vec3 T = normalize((modelMatrix * vec4(1., 0., 0., 0.)).xyz), B = vec3(0., 1., 0.);
    vec2 u = vUv, m = u * taille; float k = .0016;
    float g0 = grain(m), gx = grain(m + vec2(k, 0.)) - g0, gy = grain(m + vec2(0., k)) - g0;
    // Le fer chaud a enfoncé l'or : la pente du creux vient du même dessin, un peu flouté
    vec2 e = vec2(.0022, .0022) / taille; float o = 0., hx = 0., hy = 0., creuse = 0.;
    if (orne > .5) {
      o = smoothstep(.30, .70, texture2D(relief, u, -.5).r);
      hx = texture2D(relief, u + vec2(e.x, 0.), 1.2).r - texture2D(relief, u - vec2(e.x, 0.), 1.2).r; hy = texture2D(relief, u + vec2(0., e.y), 1.2).r - texture2D(relief, u - vec2(0., e.y), 1.2).r;
      creuse = o * (1. - texture2D(relief, u + vec2(-e.x, e.y) * 1.15, .6).r);
    }
    // Le mors : la gorge où le plat s'articule sur le dos
    float d = (1. - u.x) * taille.x, gorge = orne > .5 ? exp(-pow((d - .050) / .015, 2.)) : 0., pente = (d - .050) / .015 * gorge;
    vec3 n = normalize(N + (T * hx + B * hy) * .50 - (T * gx + B * gy) * mix(1.15, .22, o) - T * pente * .62);
    float L = max(dot(n, lumiere), 0.), h = max(dot(n, normalize(lumiere + V)), 0.);
    float ton = .82 + .36 * g0 + .10 * (bruit(m * 5.) - .5);
    vec3 cuir = vec3(.0050, .0420, .0318) * ton * (.30 + .92 * L) + vec3(.62, .80, .72) * (pow(h, 34.) * .044 + pow(h, 7.) * .006) * (.55 + .75 * g0);
    cuir *= 1. - .42 * gorge; cuir *= 1. - .30 * (1. - o) * smoothstep(.05, .5, abs(hx) + abs(hy));
    vec3 r = normalize(n + vec3(reflet * .55, 0.)); float hr = max(dot(r, normalize(lumiere + V)), 0.);
    vec3 orr = vec3(.560, .385, .150) * (.42 + .62 * L) + vec3(1., .86, .60) * (pow(hr, 9.) * .16 + pow(hr, 60.) * .16);           // satiné : un reflet large, jamais un miroir
    orr *= (.93 + .14 * bruit(m * 420.)) * (1. - .58 * creuse) * (.90 + .16 * g0);
    SORTIE(mix(cuir, orr, o))
  }`;

// La tranche : 604 pages de papier ivoire, serrées l'une contre l'autre
const TRANCHE = /* glsl */`
  void main() {
    vec3 N = normalize(vN); float long2 = abs(N.x) > abs(N.y) ? vP.y : vP.x, z = vP.z + .0009 * (bruit(vec2(long2 * 5., vP.z * 40.)) - .5);
    float loin = clamp(fwidth(vP.z) * 420., 0., 1.);                                                               // de loin, les feuillets se fondent
    float fines = bruit(vec2(z * 1500., long2 * 2.2)), moyennes = bruit(vec2(z * 520. + 7., long2 * 1.1)), cahiers = bruit(vec2(z * 95., long2 * .6));
    float t = mix((fines - .5) * .20 + (moyennes - .5) * .16, 0., loin * .75) + (cahiers - .5) * .10;
    float trait2 = smoothstep(.80, .95, bruit(vec2(z * 700. + 31., long2 * .8))) * (1. - loin * .7);
    vec3 c = vec3(.880, .815, .670) * (1. + t) * (1. - .22 * trait2);
    float L = max(dot(normalize(N + vec3(0., 0., .12)), lumiere), 0.);
    c *= .50 + .62 * L; c *= mix(vec3(.80, .74, .66), vec3(1.), smoothstep(.0, .5, L));
    c *= mix(.42, 1., smoothstep(0., .020, -vP.z)) * mix(.62, 1., smoothstep(0., .022, vP.z + ${EPAIS.toFixed(3)}));                            // l'ombre des plats
    SORTIE(c)
  }`;
// Bord des pages encore à lire, visible autour de la page ouverte
const LISERE = /* glsl */`
  void main() {
    float t = vUv.x, l = bruit(vec2(t * 26., vP.y * 1.5)) * .65 + bruit(vec2(t * 60., vP.y * 4.)) * .35;
    SORTIE(mix(vec3(.72, .66, .54), vec3(.90, .85, .74), l) * mix(.94, .58, t) * (.88 + .12 * l))
  }`;

// La table : une pierre calcaire mate. L'ombre est dense au contact, près du dos, puis se dissout.
const PIERRE = /* glsl */`
  uniform vec4 emprise; uniform sampler2D roche; uniform float leve;
  float boite(vec2 p, vec2 m, vec2 t) { vec2 v = abs(p - m) - t; return length(max(v, 0.)) + min(max(v.x, v.y), 0.); }
  void main() {
    vec2 p = vP.xy; float g = texture2D(roche, p * .42).r - .5, fin = bruit(p * 330.) - .5;
    vec3 c = vec3(.815, .775, .693) * (1. + g * .16 + fin * .022);
    vec2 m = (emprise.xy + emprise.zw) * .5, t = (emprise.zw - emprise.xy) * .5; float dos = smoothstep(emprise.x, emprise.z, p.x);
    float contact = max(boite(p, m + vec2(.012, -.012), t - .012), 0.), proche = max(boite(p, m + vec2(.045, -.050), t - .03), 0.), ample = max(boite(p, m + vec2(.13, -.15), t - .06), 0.);
    float o = mix(.34, .62, dos) * exp(-contact / mix(.014, .024, dos)) + mix(.20, .34, dos) * exp(-proche / .075) + .20 * exp(-ample / .30);
    c *= mix(vec3(1.), vec3(.20, .165, .135), clamp(o, 0., .92));
    c *= 1.035 - .075 * smoothstep(-1.6, 1.8, dot(p - m, vec2(.62, -.78)));                                        // la lumière faiblit doucement vers le bas, à droite
    SORTIE(c)
  }`;

export function creerLivre(toile, { peindre, H, HC = H, matieres = {}, page: premiere = 1, double = false, pixels = 2, conserver = false, surChange = () => {}, surRepos = () => {} }) {
  const rendu = new WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !conserver, preserveDrawingBuffer: conserver });
  rendu.toneMapping = NoToneMapping;
  rendu.setPixelRatio(pixels);
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, .1, 60), aniso = Math.min(8, rendu.capabilities.getMaxAnisotropy());
  scene.background = new Color(0xE9E4D9);

  // ── Images des pages : une seule toile de dessin, envoyée aussitôt à la carte graphique ──
  const atelier = document.createElement('canvas'), ctx = atelier.getContext('2d', { alpha: false });
  const images = new Map(); let echelle = 1, tour = 0;
  function image(cle, gris) {
    let i = images.get(cle);
    if (!i) {
      i = { t: new CanvasTexture(atelier), pret: false };
      Object.assign(i.t, { colorSpace: gris ? '' : SRGBColorSpace, anisotropy: aniso, minFilter: LinearMipmapLinearFilter, magFilter: LinearFilter, wrapS: ClampToEdgeWrapping, wrapT: ClampToEdgeWrapping });
      images.set(cle, i);
    }
    i.vu = ++tour;
    if (!i.pret) {
      const k = typeof cle === 'number' ? echelle : cle === 'relief' ? 1.4 : Math.min(1.1, Math.max(.8, echelle)), l = Math.round(1000 * k), h = Math.round((cle === 'relief' ? HC : H) * k);
      if (atelier.width !== l || atelier.height !== h) { atelier.width = l; atelier.height = h; }
      i.pret = peindre(ctx, cle, k) !== false;
      i.t.dispose(); i.t.needsUpdate = true; rendu.initTexture(i.t);
    }
    return i.t;
  }
  function trier() {                                       // on ne garde que les pages voisines
    const p = [...images].filter(([k]) => typeof k === 'number').sort((a, b) => b[1].vu - a[1].vu);
    for (const [k, i] of p.slice(double ? 8 : 5)) { i.t.dispose(); images.delete(k); }
  }
  const page = n => (n >= 1 && n <= 604 ? image(n) : image('garde'));
  const gauche = i => (double ? 2 * i : i), droite = i => (double ? 2 * i - 1 : i - 1);          // Mushaf : pages impaires à droite
  const derniere = double ? 302 : 604, feuilleDe = p => borne(double ? Math.ceil(p / 2) : p, 1, derniere);
  const avant = i => [i - 3, i - 2, i - 1].filter(x => x > 0);                                 // les vraies feuilles qui précèdent : elles défilent à l'ouverture et dans les sauts

  // ── Matières et objets ──
  const commun = { lumiere: { value: LUMIERE }, reflet: { value: new Vector2() }, vif: { value: .3 } };
  const NO = 96, donnees = new Uint16Array(NO * 6), ombre = new DataTexture(donnees, NO, 3, RGFormat, HalfFloatType);
  ombre.magFilter = ombre.minFilter = LinearFilter;
  const vide = image('garde');
  function motif(img) {                                    // une matière qui se répète ; sans elle, un gris uni
    const t = img ? new Texture(img) : new DataTexture(new Uint8Array([128, 128, 128, 255]), 1, 1);
    Object.assign(t, { wrapS: RepeatWrapping, wrapT: RepeatWrapping, anisotropy: aniso, magFilter: LinearFilter, minFilter: img ? LinearMipmapLinearFilter : LinearFilter, generateMipmaps: !!img }); t.needsUpdate = true; return t;
  }
  const peau = motif(matieres.cuir), roche = motif(matieres.pierre);
  const matiere = (fragment, uniforms, plus) => new ShaderMaterial({ vertexShader: SOMMET, fragmentShader: COMMUN + fragment, uniforms: { ...commun, ...uniforms }, ...plus });
  const papier = base => matiere(PAPIER, {
    recto: { value: vide }, verso: { value: vide }, ombre: { value: ombre }, double2: { value: 0 }, base: { value: base }, garde: { value: 0 }, largeur: { value: H / 1000 }, dore: { value: 1 },
    clair: { value: [new Vector4(), new Vector4(), new Vector4()] }, eclat: { value: 0 }
  }, { side: 2 });
  const h = H / 1000, livre = new Group(); scene.add(livre);

  const uPierre = { emprise: { value: new Vector4(-1, -h / 2, 0, h / 2) }, roche: { value: roche } };
  const table = new Mesh(new PlaneGeometry(14, 14), matiere(PIERRE, uPierre)); table.position.z = -EPAIS - PLAT - .001; scene.add(table);

  const fixeG = new Feuille(papier(1)), fixeD = new Feuille(papier(1));
  livre.add(fixeG.objet); const volet = new Group(); livre.add(volet); volet.add(fixeD.objet);
  const vols = Array.from({ length: 7 }, () => { const f = new Feuille(papier(0)); f.objet.visible = false; livre.add(f.objet); return f; });

  const tranche = matiere(TRANCHE, {}), L = 1 + DEBORD, HT = h + 2 * DEBORD;
  const cuir = (orne, l) => matiere(CUIR, { relief: { value: orne ? image('relief', true) : vide }, peau: { value: peau }, taille: { value: new Vector2(l, HT) }, orne: { value: orne } });
  const cuirNu = cuir(0, L);
  // Le bloc des pages épouse la page posée dessus, y compris dans le creux de la reliure
  const creux = x => -CREUX * Math.exp(-x / (LAMBDA * .8));
  const bloc = c => { const m = new Mesh(new BoxGeometry(1, 1, 1, 28, 1, 1), tranche); m.userData = { c, base: m.geometry.attributes.position.array.slice() }; m.frustumCulled = false; return m; };
  function epaissir(m, ep) {
    const P = m.geometry.attributes.position, B = m.userData.base;
    for (let i = 0; i < P.count; i++) { const x = Math.pow(B[i * 3] + .5, 1.7) * .986, haut = B[i * 3 + 2] > 0; P.setXYZ(i, m.userData.c * x, B[i * 3 + 1] * (h - .010), haut ? creux(x) - .0035 : Math.min(creux(x) - .006, -ep)); }
    P.needsUpdate = true;
    if (m.userData.c < 0 && !m.userData.vu) { const x = m.geometry.index.array; for (let i = 0; i < x.length; i += 3) { const t = x[i]; x[i] = x[i + 1]; x[i + 1] = t; } m.geometry.index.needsUpdate = m.userData.vu = true; }
  }
  const blocG = bloc(-1), blocD = bloc(1); livre.add(blocG); volet.add(blocD);
  const arriere = new Mesh(plaque(L, HT, PLAT, .026, .007), cuirNu); arriere.position.set(-L / 2, 0, -EPAIS - PLAT / 2); livre.add(arriere);
  const dos = new Mesh(dosRond(HT - .004, EPAIS + 2 * PLAT - .004, .042), cuir(0, 1)); dos.position.set(-.003, 0, -EPAIS / 2); livre.add(dos);
  const couverture = new Group(); livre.add(couverture);
  const platAvant = new Mesh(arriere.geometry, cuir(1, L)); platAvant.position.set(-L / 2, 0, PLAT / 2 + .001); couverture.add(platAvant);
  const envers = new Mesh(new PlaneGeometry(L - .036, HT - .036), new ShaderMaterial({ vertexShader: SOMMET, uniforms: { ...commun, image: { value: vide } }, fragmentShader: COMMUN + /* glsl */`
    uniform sampler2D image; void main() { SORTIE(texture2D(image, vUv).rgb * (.70 + .34 * abs(dot(normalize(vN), lumiere)))) }` }));      // la contregarde, collée au carton
  envers.rotation.y = PI; envers.position.set(-L / 2 + .004, 0, .0002); couverture.add(envers);
  const lisere = matiere(LISERE, {}, { side: 2 }), bordG = new Mesh(new PlaneGeometry(1, h - .004), lisere), bordD = new Mesh(new PlaneGeometry(1, h - .004), lisere);
  bordG.rotation.y = 0; livre.add(bordG); volet.add(bordD);

  // ── État ──
  // Feuilles entre « d » (dernière posée à droite) et « g » (première posée à gauche) : celles qui sont en l'air
  let g = feuilleDe(premiere), d = g, air = [], ouvert = 0, geste = null, scenario = null, incline = 0, vitesseIncline = 0;
  let largeurVue = 1, hauteurVue = 1, marges = { haut: 0, bas: 0, gauche: 0, droite: 0, mini: 0 }, decale = 0, decaleCible = 0, eclat = 0, eclatCible = 0;
  const pointeur = new Vector2(), pointeurCible = new Vector2();
  function position() {                                    // la page qui sera lue une fois les feuilles posées ; un lot de feuilles qui défilent n'a qu'une arrivée
    const lot = air.find(f => f.sens > 0 && f.arrivee), seules = air.filter(f => f.sens > 0 && !f.arrivee).length;
    return (lot ? lot.arrivee : d) + seules;
  }
  let annonce = 0;
  const dire = () => { const p = position(); if (p !== annonce) { annonce = p; surChange(p); } };

  function decor() {
    const m = fixeG.objet.material.uniforms, q = fixeD.objet.material.uniforms;
    m.recto.value = page(gauche(g)); m.double2.value = 0;
    q.verso.value = double ? page(droite(d)) : image('garde'); q.recto.value = double || d < 2 ? q.verso.value : page(d - 1); q.double2.value = double ? 1 : 0;
    fixeD.objet.visible = ouvert >= 1 || !!scenario?.droite; dos.visible = ouvert < 1; blocD.visible = bordD.visible = ouvert >= 1;
    const lu = (gauche(g) - 1) / 604, mo = ouvert < 1 ? 1 : 1 - lu;
    epaissir(blocG, ouvert < 1 ? EPAIS : Math.max(.012, EPAIS * mo)); epaissir(blocD, Math.max(.012, EPAIS * lu));
    if (ouvert >= 1) couvrir(PI, Math.max(.034, EPAIS * lu + .008));
    const lg = .004 + .021 * mo, ld = .004 + .021 * (1 - mo);
    bordG.scale.x = -lg; bordG.position.set(-1 - lg / 2 + .001, 0, -.004); bordD.scale.x = ld; bordD.position.set(1 + ld / 2 - .001, 0, -.004);
    bordG.visible = ouvert >= 1;
  }
  function envoler(i, sens, options = {}) {
    const libre = vols.find(v => !v.objet.visible); if (!libre) return null;
    const u = libre.objet.material.uniforms;
    u.recto.value = page(options.page ?? gauche(i)); u.double2.value = double ? 1 : 0; if (double) u.verso.value = page(options.dos ?? droite(i + 1));
    libre.objet.visible = true;
    return { i, sens, v: libre, b: sens > 0 ? 0 : double ? PI : 2.3, w: 0, c: 0, t: 0, ordre: 0, tenu: false, main: -.7, ...options };
  }
  // Une feuille part vers la droite (page suivante) ou revient ; si une autre est encore en l'air, c'est elle qui fait demi-tour
  function lever(sens, options) {
    const r = air.filter(f => f.sens === -sens).sort((a, b) => sens * (a.i - b.i))[0];
    if (r) { r.sens = sens; r.invite = null; r.frole = false; return r; }
    if (sens > 0 ? g >= derniere : d <= 1) return null;
    const f = envoler(sens > 0 ? g : d - 1, sens, options); if (!f) return null;
    air.push(f); sens > 0 ? g++ : d--;
    decor(); return f;
  }
  function atterrir(f) {
    f.v.objet.visible = false; air.splice(air.indexOf(f), 1);
    if (f.sens > 0) d = f.arrivee ?? f.i + 1; else g = f.arrivee ?? f.i;
    if (!air.length && g !== d) g = d = f.sens > 0 ? Math.max(g, d) : Math.min(g, d);
    decor(); dire();
    if (!air.length) preparer();
  }

  // ── Mouvement ──
  const ligne = new Float32Array((NX + 1) * 3), v3 = new Vector3();
  function bordEcran(b, courbe) { profil(b, courbe, ligne); const q = NX * 3; v3.set(ligne[q], 0, ligne[q + 1]).project(camera); return v3.x; }
  function suivre(f, cible) {                              // l'angle qui amène le bord de la page sous le doigt
    let a = 0, z = PI;
    for (let k = 0; k < 16; k++) { const m = (a + z) / 2; bordEcran(m, f.c) < cible ? a = m : z = m; }
    return (a + z) / 2;
  }
  const vers = (x, but, dt, k) => x + (but - x) * (1 - Math.exp(-dt * k));
  function avancerFeuille(f, dt) {
    if (f.repos) return;
    if (f.attente > 0) { f.attente -= dt; return; }
    if (f.invite != null) {                                // la page se soulève d'elle-même, puis retombe : elle montre qu'elle se tourne
      const t = (f.invite += dt) / 1.7; if (t >= 1) { f.invite = null; f.w = 0; return; }
      const but = .78 * Math.sin(PI * t) ** 2; f.w = (but - f.b) / dt; f.b = but; f.c = .85 * Math.sin(PI * t) ** 2; f.t = -.26 * Math.sin(PI * t) ** 2; return;
    }
    if (f.frole) {                                         // le doigt vient de se poser : le bord de la feuille se décolle, la reliure ne bouge pas
      const avant = f.b; f.b = vers(f.b, .17, dt, 15); f.w = (f.b - avant) / dt; f.c = vers(f.c, .98, dt, 18); f.t = vers(f.t, f.main * .22, dt, 12); return;
    }
    if (f.tenu) {
      const but = borne(suivre(f, f.doigt), .004, PI - .004), avant = f.b;
      f.b = vers(f.b, but, dt, 34); f.w = mel(f.w, (f.b - avant) / dt, .35);
      f.c = vers(f.c, f.origine * (.98 + .16 * Math.sin(f.b)), dt, 12); f.t = vers(f.t, f.main * f.origine * .30, dt, 9);
      return;
    }
    const s = f.sens, reste = s > 0 ? PI - f.b : f.b, v = f.vif || .80;
    // Une main qui accompagne, la pesanteur qui prend le relais après la verticale, puis l'air qui amortit
    const force = s * 30 * v * v - 17 * v * v * Math.cos(f.b), frein = 5.2 * v + 9 * v * Math.exp(-reste / .16);
    f.w += (force - frein * f.w) * dt; f.b += f.w * dt;
    f.c = vers(f.c, borne(-f.w * .16 / v, -1.15, 1.15) * (1 - Math.exp(-reste / .35)), dt, 13 * v);
    f.t = vers(f.t, f.main * borne(f.w * .03, -.3, .3), dt, 8 * v);
  }
  function avancer(dt) {
    let bouge = false;
    if (scenario) { bouge = scenario.avance(dt) !== false; }
    for (const f of air) avancerFeuille(f, dt);
    air.sort((a, b) => a.i - b.i || a.ordre - b.ordre);
    for (let k = 1; k < air.length; k++) if (air[k].b > air[k - 1].b - .05 && !(air[k - 1].attente > 0) && !air[k - 1].repos) { air[k].b = Math.max(0, air[k - 1].b - .05); air[k].w = Math.min(air[k].w, air[k - 1].w); }
    for (const f of [...air]) {
      f.b = borne(f.b, 0, PI);
      if (!f.tenu && f.invite == null && ((f.sens > 0 && f.b > PI - .012 && air[0] === f) || (f.sens < 0 && f.b < .012 && air[air.length - 1] === f))) atterrir(f);
    }
    bouge = bouge || air.length > 0;
    // La vue s'incline quand la feuille se dresse : on sent le volume, puis tout revient à plat pour lire
    const leve = scenario ? 0 : air.reduce((m, f) => Math.max(m, Math.sin(f.b)), 0);
    vitesseIncline += (26 * (leve - incline) - 10.4 * vitesseIncline) * dt; incline += vitesseIncline * dt;
    if (Math.abs(leve - incline) + Math.abs(vitesseIncline) > .0008) bouge = true; else { incline = leve; vitesseIncline = 0; }
    const glisse = (x, but, k, seuil) => { if (Math.abs(but - x) <= seuil) return but; bouge = true; return vers(x, but, dt, k); };
    pointeur.x = glisse(pointeur.x, pointeurCible.x, 5, .002); pointeur.y = glisse(pointeur.y, pointeurCible.y, 5, .002);
    decale = glisse(decale, decaleCible, 10, .0004); eclat = glisse(eclat, eclatCible, 12, .004);
    if (!scenario) { const but = ouvert >= 1 ? lecture() : ferme(); for (const k of ['x', 'y', 'dist', 'tangage', 'lacet']) pose[k] = glisse(pose[k], but[k], 9, .0004); }
    return bouge;
  }

  // Ombre douce sous ce qui est levé : la part du ciel et de la fenêtre que la feuille cache, calculée pour chaque bande de la page
  const FENETRE = Math.atan2(-LUMIERE.x, LUMIERE.z), DEMI = .42, planche = new Float32Array((NX + 1) * 3);
  let ombree = false;
  function ombrer() {
    const a = couverture.rotation.y, couvre = ouvert < 1 && a < PI - .003, actives = air.filter(f => f.b > .003 && f.b < PI - .003);
    if (!actives.length && !couvre && !ombree) return;
    ombree = actives.length > 0 || couvre; donnees.fill(0);
    if (couvre) for (let i = 0; i <= NX; i++) { planche[i * 3] = -Math.cos(a) * S[i] * L; planche[i * 3 + 1] = Math.sin(a) * S[i] * L; }
    for (const f of couvre ? [null, ...actives] : actives) for (let r = 0; r < 3; r++) {
      const Q = f ? f.v.rangs[Math.round(r * NY / 2)] : planche;
      for (let n = 0; n < NO; n++) {
        const x = -1.2 + 2.4 * (n + .5) / NO; let lo = PI, hi = -PI;
        for (let i = 1; i <= NX; i += 2) { const a = Math.atan2(x - Q[i * 3], Math.max(.0004, Q[i * 3 + 1] + .002)); if (a < lo) lo = a; if (a > hi) hi = a; }   // 0 : à la verticale ; positif : vers la gauche
        const direct = borne((Math.min(hi, FENETRE + DEMI) - Math.max(lo, FENETRE - DEMI)) / (2 * DEMI), 0, 1), ciel = borne((Math.sin(borne(hi, -1.57, 1.57)) - Math.sin(borne(lo, -1.57, 1.57))) / 2, 0, 1);
        const o = 1 - (1 - .40 * lisse(direct)) * (1 - .55 * ciel) ** 2.2, k = (r * NO + n) * 2, v = DataUtils.toHalfFloat(o);
        donnees[k] = Math.max(donnees[k], v); if (!f) donnees[k + 1] = v;
      }
    }
    ombre.needsUpdate = true;
  }

  // ── Vue ──
  const pose = { x: 0, y: 0, dist: 4, tangage: 0, lacet: 0 }, TAN = Math.tan(camera.fov * PI / 360);
  let echelleVue = 1, debord = 0;
  function cadrer(l, ht, mini = 0) {                       // place un rectangle (unités du livre) dans l'espace laissé libre par les barres
    const L = largeurVue - marges.gauche - marges.droite, libre = Math.max(80, hauteurVue - marges.haut - marges.bas);
    const u = Math.max(Math.min(L / l, libre / ht), Math.min(L / l, mini));                                       // pixels par unité
    return { u, dx: (marges.droite - marges.gauche) / 2 / u, dy: (marges.haut - marges.bas) / 2 / u, dist: hauteurVue / u / 2 / TAN, debord: Math.max(0, ht - libre / u) / 2 };
  }
  function lecture() {
    const c = cadrer(double ? 2.12 : 1.016, h + (double ? .07 : .012), marges.mini);
    echelleVue = c.u; debord = c.debord;
    return { x: (double ? 0 : -.503) + c.dx, y: c.dy, dist: c.dist, tangage: 0, lacet: 0 };
  }
  function ferme() {
    const c = cadrer(1.25, HC / 1000 * 1.10);
    return { x: -.485 + c.dx, y: -.015 + c.dy, dist: c.dist, tangage: .35, lacet: -.17 };
  }
  function viser(p) {
    const clos = 1 - ouvert, t = p.tangage + incline * (double ? .16 : .21) - pointeur.y * .06 * clos, y = p.lacet + pointeur.x * .09 * clos, r = p.dist * (1 + incline * (double ? .05 : .09));
    const cx = p.x + incline * (double ? 0 : .12), cy = p.y - decale;
    camera.position.set(cx + Math.sin(y) * Math.cos(t) * r, cy - Math.sin(t) * r, Math.cos(t) * Math.cos(y) * r);
    camera.up.set(0, 1, 0); camera.lookAt(cx, cy, 0);
  }
  function calculer() {
    viser(pose); camera.updateMatrixWorld();
    // À gauche, la prochaine feuille à tourner est sur le dessus ; à droite, c'est la dernière tournée
    air.forEach((f, k) => f.v.poser(f.b, f.c, f.t, h, .0016 * mel(air.length - k, 1 + k, lisse(f.b / PI))));
    ombrer();
    fixeG.objet.material.uniforms.eclat.value = fixeD.objet.material.uniforms.eclat.value = eclat;
    commun.reflet.value.set(pointeur.x * .30 + incline * .16 + (scenario?.reflet || 0), pointeur.y * .22);
    commun.vif.value = .3 + .7 * incline;
    const o = lisse(ouvert), y = livre.scale.y = mel(HC / H, 1, douce(ouvert));                                    // fermé, le livre a les proportions du mushaf ; ouvert, la page prend toute la hauteur
    uPierre.emprise.value.set(-L, -HT / 2 * y, mel(.036, double ? L : .1, o), HT / 2 * y);
  }
  fixeG.poser(0, 0, 0, h, 0); fixeD.poser(PI, 0, 0, h, 0);

  // Au repos : toute la finesse de l'écran. En mouvement : ce que l'appareil peut suivre sans saccade.
  let derniereMesure = 0, raf = 0, lent = 0, mort = false, manuel = false, finesse = Math.min(pixels, 2);
  const definir = r => { if (rendu.getPixelRatio() !== r) { rendu.setPixelRatio(r); rendu.setSize(largeurVue, hauteurVue, false); } };
  function dessinerImage() { calculer(); rendu.render(scene, camera); }
  function boucle(t) {
    raf = 0; if (mort) return;
    const dt = derniereMesure ? Math.min(.05, (t - derniereMesure) / 1000) : 1 / 60; derniereMesure = t;
    let bouge = false; for (let r = dt; r > 1e-5; r -= 1 / 120) bouge = avancer(Math.min(r, 1 / 120)) || bouge;
    if (bouge) {
      if (dt > .028) { if (++lent > 9 && finesse > 1) { finesse = Math.max(1, finesse * .75); lent = 0; } } else if (lent) lent--;
      definir(finesse); dessinerImage(); raf = requestAnimationFrame(boucle);
    } else { derniereMesure = 0; definir(pixels); dessinerImage(); surRepos(); }
  }
  const reveiller = () => { if (!raf && !mort && !manuel) raf = requestAnimationFrame(boucle); };

  // Les pages voisines sont dessinées quand le livre est au repos, jamais pendant un mouvement
  let attente = 0;
  function preparer() {
    clearTimeout(attente); const p = position();
    const liste = ouvert >= 1 ? (double ? [gauche(p + 1), droite(p + 1), droite(p - 1), gauche(p - 1)] : [p + 1, p - 1, p + 2]) : double ? [droite(p), gauche(p + 1), droite(p + 1)] : [p + 1, p - 1];
    const suite = () => { if (mort || air.length || scenario) return; const n = liste.find(n => n >= 1 && n <= 604 && !images.get(n)?.pret); if (n) { image(n); if (images.get(n).pret) attente = setTimeout(suite, 60); } else trier(); };
    attente = setTimeout(suite, 90);
  }

  // ── Commandes ──
  const caler = () => { Object.assign(pose, ouvert >= 1 ? lecture() : ferme()); decale = decaleCible = borne(decaleCible, -debord, 9); };
  function redimensionner(l, ht, m = {}, doux = false) {
    largeurVue = l; hauteurVue = ht; marges = { haut: 0, bas: 0, gauche: 0, droite: 0, mini: 0, ...m }; camera.aspect = l / ht;
    camera.updateProjectionMatrix(); rendu.setSize(l, ht, false);
    lecture(); const k = borne(echelleVue * pixels / 1000 * (pixels < 2 ? 1.7 : 1.12), .7, 1.75);
    if (Math.abs(k - echelle) > .06) { echelle = k; for (const [c, i] of images) if (typeof c === 'number') i.pret = false; }
    if (!scenario && !doux) caler();
    decor(); if (!manuel) dessinerImage(); reveiller();
  }
  function couvrir(a, sous = 0) { couverture.rotation.y = a; couverture.position.z = -sous; dos.position.z = -EPAIS / 2 - sous * 2; }       // 0 : fermé ; pi : ouvert, sous les pages de droite
  function poserOuvert() { ouvert = 1; scenario = null; volet.rotation.y = 0; decor(); caler(); dire(); preparer(); reveiller(); }
  function montrer(p) { for (const f of air) f.v.objet.visible = false; air = []; g = d = feuilleDe(p); annonce = 0; poserOuvert(); }     // sans animation

  // Arrivée du livre fermé : la vue se pose et la lumière glisse une fois sur l'or
  function arriver() {
    const but = ferme(); let t = 0;
    scenario = { reflet: 0, avance(dt) {
      t += dt; const k = 1 - (1 - borne(t / 1.2, 0, 1)) ** 3; this.reflet = -1.1 * (1 - k);
      Object.assign(pose, { x: but.x, y: but.y, dist: but.dist * mel(1.10, 1, k), tangage: mel(.12, but.tangage, k), lacet: mel(-.40, but.lacet, k) });
      if (t >= 1.2) { scenario = null; preparer(); }
    } };
    scenario.avance(0); reveiller();
  }
  // Ouverture, d'un seul geste : la couverture pivote autour du dos, la feuille de garde la suit, la vue se redresse sur la page
  function amorcer(p) {
    if (scenario?.ouverture) return scenario;
    g = d = feuilleDe(p); annonce = 0; decor();
    const debut = { ...pose, reflet: scenario?.reflet || 0 }, DUREE = .86; let finir;
    const f = envoler(g, 1, { page: 0, dos: droite(g), repos: true, arrivee: g, main: -.6 }), u = f.v.objet.material.uniforms; air = [f];
    const s = scenario = {
      ouverture: true, t: 0, mode: 'avance', cible: 0, reflet: 0, droite: false, fin: new Promise(r => { finir = r; }),
      avance(dt) {
        if (this.mode === 'doigt') this.t = vers(this.t, this.cible, dt, 16); else this.t += this.mode === 'avance' ? dt : -dt * 1.2;
        const t = Math.max(0, this.t);
        if (this.mode === 'recule' && t <= 0) { scenario = null; ouvert = 0; couvrir(0); f.v.objet.visible = false; u.garde.value = 0; air = []; finir(false); return; }
        const but = lecture(), k = douce(t / DUREE), va = x => (x = borne(x, 0, 1), x * x * (3 - 2 * x) * .6 + (1 - (1 - x) ** 3) * x * .4);
        const a = PI * va(t / (DUREE * .90)); couvrir(a, .034 * lisse((t - DUREE * .6) / (DUREE * .4)));
        const x = borne((t - DUREE * .20) / (DUREE * .78), 0, 1); f.b = Math.min(PI * va(x), a - .02 * Math.sin(a)); if (f.b < 0) f.b = 0; f.c = .95 * Math.sin(PI * x) * (1 - .5 * x); f.t = -.16 * Math.sin(PI * x);
        u.garde.value = 1 - lisse(f.b / .7);
        ouvert = borne(t / DUREE, 0, .999);
        for (const c of ['x', 'y', 'tangage', 'lacet']) pose[c] = mel(debut[c], but[c], k);
        pose.dist = mel(debut.dist, but.dist, k) * (1 + .07 * Math.sin(PI * k)); this.reflet = debut.reflet * (1 - k);
        if (!this.droite && x > .9) { this.droite = true; decor(); }
        if (t >= DUREE) { u.garde.value = 0; f.v.objet.visible = false; air = []; g = d = feuilleDe(p); poserOuvert(); finir(true); }
      }
    };
    return s;
  }
  function ouvrir(p) { const s = amorcer(p); s.mode = 'avance'; reveiller(); return s.fin; }
  function entrouvrir(p, x) { const s = amorcer(p); if (s.mode === 'avance' && s.t > 0) return; s.mode = 'doigt'; s.cible = borne(x, 0, 1) * .46; reveiller(); }
  function relacher(vite) { if (!scenario?.ouverture || scenario.mode !== 'doigt') return false; const va = vite || scenario.t > .17; scenario.mode = va ? 'avance' : 'recule'; reveiller(); return va && scenario.fin; }

  // Saut depuis l'index : quelques feuilles filent, puis le livre s'arrête à la bonne page
  function aller(p) {
    const i = feuilleDe(p), ici = position(); if (i === ici || scenario || ouvert < 1) return;
    for (const f of air) f.v.objet.visible = false; air = []; g = d = ici;
    const sens = i > ici ? 1 : -1, lot = [];
    if (Math.abs(i - ici) === 1) { tourner(sens); return; }
    // En avant : la page lue, puis celles qui précèdent l'arrivée. En arrière : celles qui la suivent, puis elle.
    const feuilles = sens > 0 ? [ici, ...avant(i).filter(x => x > ici)] : [i + 3, i + 2, i + 1, i].filter(x => x < ici);
    feuilles.forEach((x, k) => {
      const f = envoler(k, sens, { page: gauche(x), dos: droite(x + 1), vif: 1.15, main: k % 2 ? .5 : -.5, attente: k * .1, ordre: k, arrivee: i }); if (!f) return;
      f.i = sens > 0 ? k : -k; lot.push(f);
    });
    air = lot; if (sens > 0) g = i; else d = i;
    decor(); annonce = i; surChange(i); reveiller();
  }
  function tourner(sens) {
    if (scenario || ouvert < 1) return false;
    const f = lever(sens); if (!f) return false;
    f.tenu = false; if (f.w * sens < 1.5) f.w = sens * 1.5; dire(); reveiller(); return true;
  }
  function inviter() {
    if (scenario || ouvert < 1 || air.length || g >= derniere) return false;
    const f = lever(1); if (!f) return false; f.sens = -1; f.invite = 0; reveiller(); return true;
  }
  // Le doigt : x et y en pixels dans la toile
  const ndc = x => x / largeurVue * 2 - 1;
  // Dès le contact, sur la moitié du bord libre : la feuille se décolle sous le doigt
  function effleurer(x, y) {
    if (scenario || ouvert < 1 || air.length || ndc(x) > 0) return;
    const f = lever(1); if (!f) return; f.sens = -1; f.frole = true; f.main = -borne((y / hauteurVue - .5) * 2.4, -1, 1); reveiller();
  }
  function reposer() { for (const f of [...air]) if (f.frole) { f.frole = false; f.sens = -1; f.b = 0; atterrir(f); } reveiller(); }
  function saisir(x, y) { if (!scenario && ouvert >= 1) geste = { x0: x, y, f: null }; }
  function glisser(x) {
    if (!geste) return; geste.x = x;
    if (!geste.f) {
      const sens = x > geste.x0 ? 1 : -1; if (sens < 0) reposer();
      const f = lever(sens); if (!f) { geste = null; return; }
      geste.f = f; f.tenu = true; f.origine = sens; geste.depart = bordEcran(f.b, f.c);
      f.main = -borne((geste.y / hauteurVue - .5) * 2.4, -1, 1);
    }
    // Le bord rejoint le doigt dans les premiers centimètres, puis ne le quitte plus
    const k = lisse(Math.abs(x - geste.x0) / (largeurVue * (double ? .22 : .38)));
    geste.f.doigt = ndc(x) + (geste.depart - ndc(geste.x0)) * (1 - k); reveiller();
  }
  function lacher(vx = 0) {                                // vx : vitesse du doigt, en pixels par seconde
    if (!geste) return; const f = geste.f, trajet = (geste.x - geste.x0) * (f?.origine || 1) / echelleVue; geste = null; if (!f) return;
    f.tenu = false; const v = vx / echelleVue, va = v > .6 ? 1 : v < -.6 ? -1 : trajet > .36 ? f.origine : -f.origine;       // rapide, ou plus du tiers de la page : elle se tourne
    f.sens = va; f.w = borne(f.w + v * 1.6, -9, 9); if (f.w * va < 1.2) f.w = va * 1.2; dire(); reveiller();
  }
  function point(x, y) {                                   // où, sur quelle page, tombe ce pixel ?
    v3.set(ndc(x), 1 - y / hauteurVue * 2, .5).unproject(camera).sub(camera.position); const t = -camera.position.z / v3.z, X = camera.position.x + v3.x * t, Y = camera.position.y + v3.y * t;
    if (Math.abs(Y) > h / 2 || X < -1 || X > (double ? 1 : 0)) return null;
    return X < 0 ? { page: gauche(position()), x: (1 + X) * 1000, y: (h / 2 - Y) * 1000 } : { page: droite(position()), x: X * 1000, y: (h / 2 - Y) * 1000 };
  }
  function eclairer(n, bandes) {                           // bandes : zones de la page n, en unités de page
    if (bandes) for (const [f, q] of [[fixeG, gauche(position())], [fixeD, droite(position())]]) f.objet.material.uniforms.clair.value.forEach((c, i) => { const r = q === n && bandes[i]; r ? c.set(r.g / 1000, 1 - r.b / H, r.d / 1000, 1 - r.h / H) : c.set(0, 0, 0, 0); });
    eclatCible = bandes ? 1 : 0; reveiller();
  }
  return {
    arriver, ouvrir, entrouvrir, relacher, effleurer, reposer, montrer, tourner, aller, inviter, saisir, glisser, lacher, point, eclairer, redimensionner,
    regarder(x, y) { pointeurCible.set(x, y); reveiller(); },
    // Décale la page vers le haut, en pixels. libre : le panneau du bas peut recouvrir la page
    decaler(px, libre) { decaleCible = borne(px / echelleVue, -debord, libre ? h : debord); reveiller(); },
    repeindre() { for (const [k, i] of images) if (typeof k === 'number') i.pret = false; decor(); preparer(); reveiller(); },
    pages: () => (double ? [droite(position()), gauche(position())] : [position()]).filter(n => n >= 1 && n <= 604),
    get occupe() { return !!(scenario || air.some(f => !f.frole)); }, get ouvert() { return ouvert >= 1; }, get echelle() { return echelleVue; }, get debord() { return debord * echelleVue; }, get decalage() { return decale * echelleVue; },
    // Essais : avance image par image
    manuel(v = true) { manuel = v; }, pas(dt, image = true) { let b = false; for (let r = dt; r > 1e-5; r -= 1 / 120) b = avancer(Math.min(r, 1 / 120)) || b; if (image) dessinerImage(); return b; }, rendu,
    dispose() { mort = true; cancelAnimationFrame(raf); clearTimeout(attente); for (const i of images.values()) i.t.dispose(); ombre.dispose(); peau.dispose(); roche.dispose(); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); rendu.dispose(); rendu.forceContextLoss(); }
  };
}
