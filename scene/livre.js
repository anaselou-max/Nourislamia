// Le Coran en volume : un livre relié qui s'ouvre et dont chaque page se courbe et se tourne comme du papier.
// Une image n'est calculée que lorsqu'il se passe quelque chose ; au repos, rien ne tourne.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, ClampToEdgeWrapping, Color, DataTexture, Group, HalfFloatType, DataUtils,
  LinearFilter, LinearMipmapLinearFilter, Mesh, NoToneMapping, PerspectiveCamera, PlaneGeometry, BoxGeometry,
  RedFormat, Scene, ShaderMaterial, SRGBColorSpace, Vector2, Vector3, Vector4, WebGLRenderer
} from 'three';

const NX = 46, NY = 10;                                    // mailles d'une feuille
const CREUX = .026, LAMBDA = .045;                         // les pages plongent dans la reliure
const EPAIS = .15, PLAT = .022, DEBORD = .024;             // épaisseur du livre, des plats, et leur débord
const PI = Math.PI, borne = (x, a, b) => Math.min(b, Math.max(a, x)), mel = (a, b, t) => a + (b - a) * t;
const lisse = t => (t = borne(t, 0, 1), t * t * (3 - 2 * t)), douce = t => (t = borne(t, 0, 1), t * t * t * (t * (6 * t - 15) + 10));
const LUMIERE = new Vector3(.46, .50, 1).normalize();     // elle vient de la droite : l'ombre de la feuille glisse sur la page découverte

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

// ── MATIÈRES ──────────────────────────────────────
const SOMMET = /* glsl */`
  varying vec2 vUv; varying vec3 vN, vP;
  void main() { vUv = uv; vN = mat3(modelMatrix) * normal; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;
const COMMUN = /* glsl */`
  uniform vec3 lumiere; uniform vec2 reflet; varying vec2 vUv; varying vec3 vN, vP;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
  // Ce que l'or reflète : une grande fenêtre claire en haut à gauche, une seconde plus étroite, et la pièce, plus sombre
  vec3 piece(vec3 r) {
    r = normalize(r + vec3(reflet, 0.));
    float grande = smoothstep(.62, .98, dot(r, normalize(vec3(-.34, .60, .72)))), etroite = smoothstep(.9, .995, dot(r, normalize(vec3(-.62, -.12, .78))));
    float ciel = .5 + .5 * r.y;
    return vec3(1., .94, .84) * (.40 + .34 * ciel + 1.35 * grande + .9 * etroite);
  }
  const vec3 METAL = vec3(.86, .56, .19);
  #define SORTIE(c) gl_FragColor = linearToOutputTexel(vec4(c, 1.));`;

const PAPIER = /* glsl */`
  uniform sampler2D recto, verso, ombre; uniform float double2, base, largeur, dore, vif; uniform vec4 clair[3]; uniform float eclat;
  float estOr(vec3 c) { return smoothstep(.72, .84, (c.r - c.b) / max(c.r, .01)) * smoothstep(.10, .24, c.r); }
  void main() {
    bool face = gl_FrontFacing; vec3 N = normalize(vN) * (face ? 1. : -1.);
    float s = vUv.x, x = face ? 1. - s : s;
    vec3 c;
    if (face) c = texture2D(recto, vec2(x, vUv.y), -.6).rgb;
    else if (double2 > .5) c = texture2D(verso, vec2(x, vUv.y), -.6).rgb;
    else { vec3 t = texture2D(recto, vec2(1. - s, vUv.y), 1.6).rgb; c = mix(vec3(.965, .922, .81), t, .085); }     // dos : le texte transparaît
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
    if (base > .5) E *= 1. - texture2D(ombre, vec2((vP.x + 1.2) / 2.4, vUv.y)).r;
    vec3 lum = mix(vec3(.80, .745, .66), vec3(1.), clamp((E - .35) / .65, 0., 1.)) * E;                            // une ombre chaude, jamais grise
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
  uniform sampler2D dessus, relief; uniform float largeur, dedans; uniform mat4 modelMatrix;
  void main() {
    vec3 N = normalize(vN), V = normalize(cameraPosition - vP); if (dot(N, V) < 0.) N = -N;
    vec3 T = normalize((modelMatrix * vec4(1., 0., 0., 0.)).xyz), B = vec3(0., 1., 0.);
    vec2 e = vec2(1. / 1100., 1. / (1100. * largeur)), u = vUv;
    float hx = texture2D(relief, u + vec2(e.x, 0.)).r - texture2D(relief, u - vec2(e.x, 0.)).r, hy = texture2D(relief, u + vec2(0., e.y)).r - texture2D(relief, u - vec2(0., e.y)).r;
    vec2 g = u * vec2(230., 230. * largeur);
    float gx = bruit(g + vec2(.6, 0.)) - bruit(g - vec2(.6, 0.)), gy = bruit(g + vec2(0., .6)) - bruit(g - vec2(0., .6));
    vec3 c = texture2D(dessus, u, -.4).rgb; float o = smoothstep(.10, .30, c.r - c.b);
    vec3 n = normalize(N + (T * hx + B * hy) * .55 * (1. - dedans) + (T * gx + B * gy) * mix(.16, .035, o) * (1. - .7 * dedans));
    float L = max(dot(n, lumiere), 0.), h = max(dot(n, normalize(lumiere + V)), 0.);
    vec3 cuir = c * (.36 + .86 * L) + vec3(.40, .72, .58) * (pow(h, 30.) * .046 + pow(h, 5.) * .006);
    vec2 bord = min(u, 1. - u) * vec2(1., largeur); float d = min(bord.x, bord.y);
    cuir *= mix(.62, 1., smoothstep(0., .02, d)); cuir += vec3(.05, .08, .07) * (1. - smoothstep(.004, .012, abs(d - .008)));      // arête arrondie
    vec3 orr = METAL * piece(reflect(-V, n)) * (.60 + .42 * L) * (.9 + .25 * bruit(u * vec2(900., 900. * largeur)));
    SORTIE(mix(cuir, orr, o))
  }`;

// Tranche dorée : l'épaisseur des 604 pages
const TRANCHE = /* glsl */`
  uniform float matiere;
  void main() {
    vec3 N = normalize(vN), V = normalize(cameraPosition - vP);
    float ligne = abs(N.z) > .5 ? 0. : bruit(vec2(vP.z * 900., (vP.x + vP.y) * 3.)) * .6 + bruit(vec2(vP.z * 2100., (vP.x - vP.y) * 9.)) * .4;
    if (matiere > .5) { SORTIE(vec3(.010, .034, .027) * (.7 + .9 * max(dot(N, lumiere), 0.) + .5 * pow(max(dot(N, normalize(lumiere + V)), 0.), 8.))) return; }
    vec3 n = normalize(N + vec3(0., 0., (ligne - .5) * 1.1));
    vec3 c = METAL * piece(reflect(-V, n)) * mix(.55, 1.05, ligne);
    c *= mix(.55, 1., smoothstep(0., .03, -vP.z));                                                                 // ombre du plat
    SORTIE(c)
  }`;
// Bord des pages encore à lire, visible autour de la page ouverte
const LISERE = /* glsl */`
  void main() {
    float t = vUv.x, l = bruit(vec2(t * 26., vP.y * 1.5)) * .65 + bruit(vec2(t * 60., vP.y * 4.)) * .35;
    SORTIE(mix(vec3(.80, .70, .50), vec3(.93, .87, .74), l) * mix(.92, .5, t) * (.86 + .14 * l))
  }`;

const PIERRE = /* glsl */`
  uniform vec4 emprise; uniform float force, H; uniform vec2 soleil;
  float etoile(vec2 p) { p = abs(p); return min(max(p.x, p.y), (p.x + p.y) * .70711) - .335; }
  void main() {
    vec2 p = vP.xy; float a = .32; vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * (p * vec2(1., .92) + soleil) / .46;
    float d = etoile(fract(q) - .5);
    float flou = .075, jour = smoothstep(flou, -flou, d);
    float g = bruit(p * 46.) * .5 + bruit(p * 170.) * .3 + bruit(p * 420.) * .2;
    vec3 c = vec3(.700, .760, .715) * (.965 + .06 * g);
    c = mix(c * vec3(.80, .835, .84), c * vec3(1.17, 1.125, 1.02), jour * force + (1. - force) * .55);
    vec2 m = (emprise.xy + emprise.zw) * .5, t = (emprise.zw - emprise.xy) * .5, v = abs(p - m - vec2(-.05, -.06)) - t + .03;
    float o = length(max(v, 0.)) + min(max(v.x, v.y), 0.);
    c *= 1. - .50 * exp(-max(o, 0.) / .085) - .20 * exp(-max(o, 0.) / .32);
    c *= 1. - .10 * smoothstep(1.1, 3.2, length(p - m));
    SORTIE(c)
  }`;

export function creerLivre(toile, { peindre, H, page: premiere = 1, double = false, pixels = 2, conserver = false, surChange = () => {}, surRepos = () => {} }) {
  const rendu = new WebGLRenderer({ canvas: toile, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !conserver, preserveDrawingBuffer: conserver });
  rendu.toneMapping = NoToneMapping;
  rendu.setPixelRatio(pixels);
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, .1, 60), aniso = Math.min(8, rendu.capabilities.getMaxAnisotropy());
  scene.background = new Color(0xDDE3DE);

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
      const k = typeof cle === 'number' ? echelle : Math.min(1.1, Math.max(.8, echelle)), l = Math.round(1000 * k), h = Math.round(H * k);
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
  const NO = 96, donnees = new Uint16Array(NO * 3), ombre = new DataTexture(donnees, NO, 3, RedFormat, HalfFloatType);
  ombre.magFilter = ombre.minFilter = LinearFilter;
  const vide = image('garde');
  const matiere = (fragment, uniforms, plus) => new ShaderMaterial({ vertexShader: SOMMET, fragmentShader: COMMUN + fragment, uniforms: { ...commun, ...uniforms }, ...plus });
  const papier = base => matiere(PAPIER, {
    recto: { value: vide }, verso: { value: vide }, ombre: { value: ombre }, double2: { value: 0 }, base: { value: base }, largeur: { value: H / 1000 }, dore: { value: 1 },
    clair: { value: [new Vector4(), new Vector4(), new Vector4()] }, eclat: { value: 0 }
  }, { side: 2 });
  const h = H / 1000, livre = new Group(); scene.add(livre);

  const uPierre = { emprise: { value: new Vector4(-1, -h / 2, 0, h / 2) }, force: { value: 1 }, H: { value: h }, soleil: { value: new Vector2(.13, .21) } };
  const table = new Mesh(new PlaneGeometry(14, 14), matiere(PIERRE, uPierre)); table.position.z = -EPAIS - PLAT - .001; scene.add(table);

  const fixeG = new Feuille(papier(1)), fixeD = new Feuille(papier(1));
  livre.add(fixeG.objet); const volet = new Group(); livre.add(volet); volet.add(fixeD.objet);
  const vols = Array.from({ length: 7 }, () => { const f = new Feuille(papier(0)); f.objet.visible = false; livre.add(f.objet); return f; });

  const tranche = matiere(TRANCHE, { matiere: { value: 0 } }), cuirNu = matiere(TRANCHE, { matiere: { value: 1 } });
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
  const cuir = (dessus, dedans) => matiere(CUIR, { dessus: { value: dessus }, relief: { value: dedans ? vide : image('relief', true) }, largeur: { value: h }, dedans: { value: dedans } });
  const plat = new BoxGeometry(1 + DEBORD, h + 2 * DEBORD, PLAT);
  const arriere = new Mesh(plat, cuirNu); arriere.position.set(-(1 + DEBORD) / 2, 0, -EPAIS - PLAT / 2); livre.add(arriere);
  const dos = new Mesh(new BoxGeometry(PLAT, h + 2 * DEBORD, EPAIS + 2 * PLAT), cuirNu); dos.position.set(PLAT / 2, 0, -EPAIS / 2); livre.add(dos);
  const couverture = new Group(); livre.add(couverture);
  const platAvant = new Mesh(plat, cuirNu); platAvant.position.set(-(1 + DEBORD) / 2, 0, PLAT / 2 + .001); couverture.add(platAvant);
  const face = new Mesh(new PlaneGeometry(1 + DEBORD, h + 2 * DEBORD), cuir(image('couverture'), 0)); face.position.set(-(1 + DEBORD) / 2, 0, PLAT + .0016); couverture.add(face);
  const envers = new Mesh(new PlaneGeometry(1 + DEBORD, h + 2 * DEBORD), cuir(image('garde'), 1)); envers.rotation.y = PI; envers.position.set(-(1 + DEBORD) / 2, 0, .0004); couverture.add(envers);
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
    fixeD.objet.visible = ouvert >= 1 || !!scenario?.droite; blocD.visible = bordD.visible = ouvert >= 1;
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
    if (r) { r.sens = sens; r.invite = null; return r; }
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
    if (f.tenu) {
      const but = borne(suivre(f, f.doigt), .004, PI - .004), avant = f.b;
      f.b = vers(f.b, but, dt, 34); f.w = mel(f.w, (f.b - avant) / dt, .35);
      f.c = vers(f.c, f.origine * (.95 - .25 * Math.abs(Math.cos(f.b))), dt, 11); f.t = vers(f.t, f.main * f.origine * .30, dt, 9);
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
    const leve = air.reduce((m, f) => Math.max(m, Math.sin(f.b)), 0);
    vitesseIncline += (26 * (leve - incline) - 9.5 * vitesseIncline) * dt; incline += vitesseIncline * dt;
    if (Math.abs(leve - incline) + Math.abs(vitesseIncline) > .0008) bouge = true; else { incline = leve; vitesseIncline = 0; }
    const glisse = (x, but, k, seuil) => { if (Math.abs(but - x) <= seuil) return but; bouge = true; return vers(x, but, dt, k); };
    pointeur.x = glisse(pointeur.x, pointeurCible.x, 5, .002); pointeur.y = glisse(pointeur.y, pointeurCible.y, 5, .002);
    decale = glisse(decale, decaleCible, 10, .0004); eclat = glisse(eclat, eclatCible, 12, .004);
    if (!scenario) { const but = ouvert >= 1 ? lecture() : ferme(); for (const k of ['x', 'y', 'dist', 'tangage', 'lacet']) pose[k] = glisse(pose[k], but[k], 9, .0004); }
    return bouge;
  }

  // Ombre portée par les feuilles levées : part du ciel et de la fenêtre qu'elles cachent, calculée pour chaque bande de la page
  const FENETRE = Math.atan2(-LUMIERE.x, LUMIERE.z), DEMI = .30;
  let ombree = false;
  function ombrer() {
    const actives = air.filter(f => f.b > .003 && f.b < PI - .003);
    if (!actives.length && !ombree) return;
    ombree = actives.length > 0; donnees.fill(0);
    for (const f of actives) for (let r = 0; r < 3; r++) {
      const L = f.v.rangs[Math.round(r * NY / 2)];
      for (let n = 0; n < NO; n++) {
        const x = -1.2 + 2.4 * (n + .5) / NO; let lo = PI, hi = -PI;
        for (let i = 1; i <= NX; i += 2) { const a = Math.atan2(x - L[i * 3], Math.max(.0004, L[i * 3 + 1] + .002)); if (a < lo) lo = a; if (a > hi) hi = a; }   // 0 : à la verticale ; positif : vers la gauche
        const direct = borne((Math.min(hi, FENETRE + DEMI) - Math.max(lo, FENETRE - DEMI)) / (2 * DEMI), 0, 1), ciel = borne((Math.sin(borne(hi, -1.57, 1.57)) - Math.sin(borne(lo, -1.57, 1.57))) / 2, 0, 1);
        const o = 1 - (1 - .40 * lisse(direct)) * (1 - .55 * ciel), k = r * NO + n;
        donnees[k] = Math.max(donnees[k], DataUtils.toHalfFloat(o));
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
    const c = cadrer(double ? 2.12 : 1.03, h + (double ? .07 : .012), marges.mini);
    echelleVue = c.u; debord = c.debord;
    return { x: (double ? 0 : -.504) + c.dx, y: c.dy, dist: c.dist, tangage: 0, lacet: 0 };
  }
  function ferme() {
    const c = cadrer(1.44, h * 1.2);
    return { x: -.49 + c.dx, y: -.03 + c.dy, dist: c.dist, tangage: .60, lacet: -.30 };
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
    const o = lisse(ouvert); uPierre.emprise.value.set(-1 - DEBORD, -h / 2 - DEBORD, mel(PLAT, 1 + DEBORD, o), h / 2 + DEBORD); uPierre.force.value = mel(1, .45, o);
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
    const liste = ouvert >= 1 ? (double ? [gauche(p + 1), droite(p + 1), droite(p - 1), gauche(p - 1)] : [p + 1, p - 1, p + 2]) : avant(p).flatMap(i => (double ? [gauche(i), droite(i)] : [i])).concat(double ? droite(p) : []);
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
      t += dt; const k = 1 - (1 - borne(t / 1.6, 0, 1)) ** 3; this.reflet = -1.1 * (1 - k);
      Object.assign(pose, { x: but.x, y: but.y, dist: but.dist * mel(1.32, 1, k), tangage: mel(.30, but.tangage, k), lacet: mel(-.62, but.lacet, k) });
      if (t >= 1.6) { scenario = null; preparer(); }
    } };
    scenario.avance(0); reveiller();
  }
  // Ouverture : la couverture bascule, la page de garde et les pages précédentes suivent, la vue descend sur la page
  function amorcer(p) {
    if (scenario?.ouverture) return scenario;
    g = d = feuilleDe(p); annonce = 0; decor();
    const debut = { ...pose, reflet: scenario?.reflet || 0 }, DUREE = 2.5, mur = Math.asin(borne(EPAIS + PLAT, 0, 1)); let finir;
    const prete = (n, sinon) => (images.get(n)?.pret ? n : sinon), suivent = avant(g), feuilles = [{ page: 0, dos: prete(droite(suivent[0] || g), droite(g)) }, ...suivent.map(i => ({ page: prete(gauche(i), gauche(g)), dos: prete(droite(i + 1), droite(g)) }))].map((x, n, l) => envoler(g, 1, { ...x, repos: true, i: g - l.length + n, ordre: n, arrivee: g, vif: 1, main: n % 2 ? .5 : -.6 })).filter(Boolean);
    for (const f of air) f.v.objet.visible = false; air = [...feuilles];                   // elles attendent sous la couverture
    const s = scenario = {
      ouverture: true, t: 0, mode: 'avance', cible: 0, reflet: 0, droite: false, fin: new Promise(r => { finir = r; }),
      avance(dt) {
        if (this.mode === 'doigt') this.t = vers(this.t, this.cible, dt, 14); else this.t += this.mode === 'avance' ? dt : -dt * 1.5;
        const t = Math.max(0, this.t);
        if (this.mode === 'recule' && t <= 0) { scenario = null; ouvert = 0; couvrir(0); for (const f of air) f.v.objet.visible = false; air = []; finir(false); return; }
        const but = lecture(), k = douce((t - .15) / (DUREE - .25)), q = lisse((t - .05) / 1.25);
        couvrir(mel(0, PI + mur * (1 - douce((t - 1.3) / 1.1)), q * q * (3 - 2 * q) * .35 + q * .65), .034 * lisse((t - 1.2) / .8));
        volet.rotation.y = Math.max(0, couverture.rotation.y - PI);
        ouvert = borne((t - .1) / (DUREE - .3), 0, .999);
        pose.x = mel(debut.x, but.x, k); pose.y = mel(debut.y, but.y, k); pose.dist = mel(debut.dist, but.dist, k) * (1 + .10 * Math.sin(PI * k));
        pose.tangage = mel(debut.tangage, 0, k); pose.lacet = mel(debut.lacet, 0, k); this.reflet = (debut.reflet + .5 * Math.sin(t * 1.4)) * (1 - k);
        feuilles.forEach((f, n) => { if (f.repos && t > .62 + n * .15) { f.repos = false; f.w = 1.2; } });
        if (!this.droite && !air.includes(feuilles[0])) { this.droite = true; decor(); }
        if (t >= DUREE && !air.length) { poserOuvert(); finir(true); }
      }
    };
    return s;
  }
  function ouvrir(p) { const s = amorcer(p); s.mode = 'avance'; reveiller(); return s.fin; }
  function entrouvrir(p, x) { const s = amorcer(p); if (s.mode === 'avance' && s.t > 0) return; s.mode = 'doigt'; s.cible = borne(x, 0, 1) * .60; reveiller(); }
  function relacher(vite) { if (!scenario?.ouverture || scenario.mode !== 'doigt') return false; const va = vite || scenario.t > .20; scenario.mode = va ? 'avance' : 'recule'; reveiller(); return va && scenario.fin; }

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
  function saisir(x, y) { if (!scenario && ouvert >= 1) geste = { x0: x, y, f: null }; }
  function glisser(x) {
    if (!geste) return;
    if (!geste.f) {
      const sens = x > geste.x0 ? 1 : -1, f = lever(sens); if (!f) { geste = null; return; }
      geste.f = f; f.tenu = true; f.origine = sens; geste.depart = bordEcran(f.b, f.c); geste.x0 = x; geste.gain = double ? 1.25 : sens > 0 ? 1.18 : 1.9;
      f.main = -borne((geste.y / hauteurVue - .5) * 2.4, -1, 1);
    }
    geste.f.doigt = geste.depart + (x - geste.x0) / largeurVue * 2 * geste.gain; reveiller();
  }
  function lacher(vx = 0) {                                // vx : vitesse du doigt, en pixels par seconde
    if (!geste) return; const f = geste.f; geste = null; if (!f) return;
    f.tenu = false; const v = vx / largeurVue, part = f.b / PI, va = v > .35 ? 1 : v < -.35 ? -1 : (part > (f.origine > 0 ? .30 : .70) ? 1 : -1);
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
    arriver, ouvrir, entrouvrir, relacher, montrer, tourner, aller, inviter, saisir, glisser, lacher, point, eclairer, redimensionner,
    regarder(x, y) { pointeurCible.set(x, y); reveiller(); },
    // Décale la page vers le haut, en pixels. libre : le panneau du bas peut recouvrir la page
    decaler(px, libre) { decaleCible = borne(px / echelleVue, -debord, libre ? h : debord); reveiller(); },
    repeindre() { for (const [k, i] of images) if (typeof k === 'number') i.pret = false; decor(); preparer(); reveiller(); },
    pages: () => (double ? [droite(position()), gauche(position())] : [position()]).filter(n => n >= 1 && n <= 604),
    get occupe() { return !!(scenario || air.length); }, get ouvert() { return ouvert >= 1; }, get echelle() { return echelleVue; }, get debord() { return debord * echelleVue; }, get decalage() { return decale * echelleVue; },
    // Essais : avance image par image
    manuel(v = true) { manuel = v; }, pas(dt, image = true) { let b = false; for (let r = dt; r > 1e-5; r -= 1 / 120) b = avancer(Math.min(r, 1 / 120)) || b; if (image) dessinerImage(); return b; }, rendu,
    dispose() { mort = true; cancelAnimationFrame(raf); clearTimeout(attente); for (const i of images.values()) i.t.dispose(); ombre.dispose(); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); rendu.dispose(); rendu.forceContextLoss(); }
  };
}
