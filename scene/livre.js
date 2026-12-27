// Le Coran en volume : un livre relié qui s'ouvre et dont chaque page se courbe et se tourne comme du papier.
// Une image n'est calculée que lorsqu'il se passe quelque chose ; au repos, rien ne tourne.
import {
  BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, ClampToEdgeWrapping, Color, DataTexture, Group, HalfFloatType, DataUtils,
  LinearFilter, LinearMipmapLinearFilter, Mesh, NoToneMapping, PerspectiveCamera, PlaneGeometry, BoxGeometry,
  MirroredRepeatWrapping, RGFormat, Texture, Scene, ShaderMaterial, SRGBColorSpace, Vector2, Vector3, Vector4, WebGLRenderer
} from 'three';

const NX = 46, NY = 30;                                    // mailles d'une feuille
const CREUX = .026, LAMBDA = .045;                         // les pages plongent dans la reliure
const EPAIS = .17, PLAT = .022, DEBORD = .015;             // épaisseur du livre, des plats, et leur débord
const PI = Math.PI, borne = (x, a, b) => Math.min(b, Math.max(a, x)), mel = (a, b, t) => a + (b - a) * t;
const lisse = t => (t = borne(t, 0, 1), t * t * (3 - 2 * t)), douce = t => (t = borne(t, 0, 1), t * t * t * (t * (6 * t - 15) + 10));
const LUMIERE = new Vector3(-.66, .34, 1).normalize();    // une grande fenêtre voilée, sur le côté gauche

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

// Le coin part en premier : il s'enroule sur un cylindre dont l'axe, d'abord en biais, se redresse à mesure que la feuille tourne.
// Enrouler ne change aucune longueur ; la courbe de la reliure vient ensuite, un peu en retard sur le coin.
function pli(b, H, coin, main) {
  const u = b / PI, haut = main < 0 ? -1 : 1, axe = mel(mel(.34, .86, Math.min(1, Math.abs(main))), .06, lisse(u / .46));
  const angle = 2.25 * lisse(u / .15) * (1 - lisse((u - .20) / .40)) * coin, c = Math.cos(axe), s = Math.sin(axe) * haut, bout = c + H / 2 * Math.abs(s);
  return { b: mel(b, b * mel(.06, 1, lisse(u / .52)), Math.min(1, coin * 1.6)), angle, c, s, debut: bout - Math.min(bout - H / 2 * Math.abs(s) - .05, .03 + 2.5 * u), rayon: mel(.075, .21, lisse(u / .36)) };
}
const POINT = [0, 0, 0];
function enrouler(q, s, y) {                               // (s, y) à plat → (s, y, hauteur) une fois le coin roulé
  const d = q.angle > .002 ? s * q.c + y * q.s - q.debut : 0;
  if (d <= 0) { POINT[0] = s; POINT[1] = y; POINT[2] = 0; return POINT; }
  const a = Math.min(d / q.rayon, q.angle), reste = d - a * q.rayon, dt = q.rayon * Math.sin(a) + reste * Math.cos(a) - d;
  POINT[0] = s + dt * q.c; POINT[1] = y + dt * q.s; POINT[2] = q.rayon * (1 - Math.cos(a)) + reste * Math.sin(a); return POINT;
}
function surLaCourbe(R, p, o, k, dz) {                     // pose ce point sur la courbe de la feuille
  const i = borne(NX * Math.pow(borne(p[0], 0, 1), 1 / 1.28), 0, NX - .0001), a = i | 0, f = i - a, m = a * 3, phi = mel(R[m + 2], R[m + 5], f);
  o[k] = mel(R[m], R[m + 3], f) + Math.sin(phi) * p[2]; o[k + 1] = p[1]; o[k + 2] = mel(R[m + 1], R[m + 4], f) + Math.cos(phi) * p[2] + dz;
}
const tordre = (b, torsion, t) => borne(b + torsion * Math.sin(borne(b, 0, PI)) * t * (.6 + .4 * Math.abs(t)), 0, PI);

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
    this.objet = new Mesh(g, materiau); this.objet.frustumCulled = false; this.rang = new Float32Array((NX + 1) * 3);
  }
  // coin : part du mouvement donnée au coin ; main : hauteur du doigt, de -1 (bas) à 1 (haut) ; miroir : la feuille part de la droite
  poser(b, courbe, torsion, H, dz = 0, coin = 0, main = -.7, miroir = false) {
    const P = this.points = this.geometrie.attributes.position.array, N = this.geometrie.attributes.normal.array, R = this.rang, W = (NX + 1) * 3;
    if (miroir) { b = PI - b; courbe = -courbe; torsion = -torsion; }
    const q = pli(b, H, coin, main);
    for (let j = 0, k = 0; j <= NY; j++) {
      const v = j / NY - .5; profil(tordre(q.b, torsion, v * 2), courbe, R);
      for (let i = 0; i <= NX; i++, k += 3) { surLaCourbe(R, enrouler(q, S[i], v * H), P, k, dz); if (miroir) P[k] = -P[k]; }
    }
    for (let j = 0, k = 0; j <= NY; j++) for (let i = 0; i <= NX; i++, k += 3) {
      const g = i ? k - 3 : k, d = i < NX ? k + 3 : k, h = j ? k - W : k, u = j < NY ? k + W : k;
      const ax = P[d] - P[g], ay = P[d + 1] - P[g + 1], az = P[d + 2] - P[g + 2], bx = P[u] - P[h], by = P[u + 1] - P[h + 1], bz = P[u + 2] - P[h + 2];
      const x = az * by - ay * bz, y = ax * bz - az * bx, z = ay * bx - ax * by, l = 1 / (Math.hypot(x, y, z) || 1);
      N[k] = x * l; N[k + 1] = y * l; N[k + 2] = z * l;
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
    const f = P.length / 3; P.push(0, y * ht / 2, 0); N.push(0, y, 0); U.push(0, .5);
    for (let k = 0; k <= M; k++) { const a = k / M * PI; P.push(bombe * Math.sin(a), y * ht / 2, Math.cos(a) * e / 2); N.push(0, y, 0); U.push(bombe * Math.sin(a), .5 + Math.cos(a) * e / 2 / ht); }
    for (let k = 1; k <= M; k++) I.push(f, y > 0 ? f + k : f + k + 1, y > 0 ? f + k + 1 : f + k);
  }
  return maillage(P, N, U, I);
}

// Le signet de soie : il sort du bloc à la hauteur de la page gardée, passe au large du plat, retombe et se pose sur la pierre
const SIGNET = { x: -.30, l: .036, bout: .20 };
function signet(ht, part) {                                // part : 0 à la première page, 1 à la dernière
  const y = -ht / 2, z = -EPAIS * borne(part, .05, .93), sol = -EPAIS - PLAT + .0035, bas = y - DEBORD, chute = Math.max(.02, z - sol);
  const c = new CatmullRomCurve3([[0, y + .10, z], [0, y - .004, z], [.001, bas - .018, z - .12 * chute], [.004, bas - .036, z - .52 * chute], [.009, bas - .058, sol + .16 * chute], [.017, bas - .090, sol + .026 * chute], [.026, bas - .132, sol + .002], [.032, bas - .170, sol + .005], [.034, bas - SIGNET.bout, sol]].map(p => new Vector3(...p)), false, 'centripetal');
  const P = [], N = [], U = [], I = [], n = 48, t = new Vector3();
  for (let k = 0; k <= n; k++) {
    const p = c.getPoint(k / n); c.getTangent(k / n, t); const q = Math.hypot(t.y, t.z) || 1;
    for (const d of [-1, 1]) { P.push(SIGNET.x + p.x + d * SIGNET.l / 2, p.y - (k === n ? (d + 1) * .013 : 0), p.z); N.push(0, t.z / q * -1, t.y / q * -1); U.push(d / 2 + .5, k / n); }
    if (k) { const a = 2 * k; I.push(a - 2, a, a - 1, a - 1, a, a + 1); }
  }
  for (let i = 0; i < N.length; i += 3) if (N[i + 2] < 0) { N[i + 1] *= -1; N[i + 2] *= -1; }
  return maillage(P, N, U, I);
}
const ombreSignet = ht => new Vector4(SIGNET.x + .024, -ht / 2 - DEBORD - (SIGNET.bout + .04) / 2, SIGNET.l / 2, (SIGNET.bout - .08) / 2);

// ── MATIÈRES ──────────────────────────────────────
const SOMMET = /* glsl */`
  varying vec2 vUv; varying vec3 vN, vP;
  #ifdef VITRINE
  varying vec3 vL;
  #endif
  void main() {
    #ifdef VITRINE
    vL = position;
    #endif
    vUv = uv; vN = mat3(modelMatrix) * normal; vec4 p = modelMatrix * vec4(position, 1.); vP = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`;
const COMMUN = /* glsl */`
  uniform vec3 lumiere, soir; uniform vec2 reflet; varying vec2 vUv; varying vec3 vN, vP;
  float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float bruit(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
  #define SORTIE(c) gl_FragColor = linearToOutputTexel(vec4((c) * soir, 1.));`;

const PAPIER = /* glsl */`
  uniform sampler2D recto, verso, ombre; uniform float double2, base, garde, largeur, dore, vif; uniform vec4 clair[3]; uniform float eclat; uniform vec3 revers, lueur;
  float estOr(vec3 c) { return smoothstep(.72, .84, (c.r - c.b) / max(c.r, .01)) * smoothstep(.10, .24, c.r); }
  void main() {
    bool face = gl_FrontFacing; vec3 N = normalize(vN) * (face ? 1. : -1.);
    float s = vUv.x, x = face ? 1. - s : s;
    vec3 c;
    if (face) c = texture2D(recto, vec2(x, vUv.y), -.6).rgb;
    else if (double2 > .5) c = texture2D(verso, vec2(x, vUv.y), -.6).rgb;
    else c = revers * (.985 + .03 * bruit(vec2(s, vUv.y * largeur) * 210.));                     // revers : un papier nu, jamais un texte à l'envers
    if (eclat > 0. && (face || double2 > .5)) for (int i = 0; i < 3; i++) {
      vec4 q = clair[i]; if (q.z <= q.x) continue;
      vec2 d = abs(vec2(x, vUv.y) - (q.xy + q.zw) * .5) - (q.zw - q.xy) * .5; d.y *= largeur; d += .008;
      float r = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .008;
      float k = (1. - smoothstep(-.0012, .0012, r)) * eclat; c *= mix(vec3(1.), vec3(.955, .83, .5), k); c += lueur * k;
    }
    vec3 V = normalize(cameraPosition - vP);
    float direct = max(dot(N, lumiere), 0.) / lumiere.z, dos = max(-dot(N, lumiere), 0.) / lumiere.z;
    float o = estOr(c) * dore, E = .52 + .13 * N.z + .35 * min(direct, 1.15);
    if (!face) E *= .80 + .22 * smoothstep(-.35, .75, dot(N, normalize(vec3(-.8, .25, .55))));                      // le revers se modèle davantage : c'est lui qui montre la courbe
    E *= 1. - .30 * exp(-s / .032) - .10 * exp(-s / .12);                                                          // creux de la reliure
    vec2 omb = texture2D(ombre, vec2((vP.x + 1.2) / 2.4, vUv.y)).rg; E *= 1. - (base > .5 ? omb.r : omb.g * garde * (1. - smoothstep(.0, .07, vP.z)));   // r : tout ce qui est levé ; g : ce qui surplombe la feuille elle-même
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
  uniform sampler2D relief, peau, feuille; uniform vec2 taille; uniform float orne; uniform mat4 modelMatrix;
  vec3 photo(vec2 p) { return pow(texture2D(peau, p, -.4).rgb, vec3(2.2)); }
  void main() {
    vec3 N = normalize(vN), V = normalize(cameraPosition - vP);
    vec3 T = normalize((modelMatrix * vec4(1., 0., 0., 0.)).xyz), B = vec3(0., 1., 0.);
    vec2 u = vUv, m = u * taille, q = orne > .5 ? vec2(u.x * .97 + .015, u.y * .97 + .015) : vec2(m.x * .7 + .42, m.y * .7);
    vec3 p = photo(q); float clarte = dot(p, vec3(.3, .6, .1)), moyenne = dot(pow(texture2D(peau, q, 5.).rgb, vec3(2.2)), vec3(.3, .6, .1)), g0 = clamp(clarte / max(moyenne, .002) - 1., -.7, 1.4);
    // Le fer chaud a enfoncé le dessin : r porte l'or, g tout ce qui est pressé, même sans or
    vec2 e = vec2(.0019) / taille; float o = 0., hx = 0., hy = 0., fond = 0., bord = 0.;
    if (orne > .5) {
      vec2 f = texture2D(relief, u, -.6).rg; o = smoothstep(.34, .66, f.r); fond = smoothstep(.2, .8, texture2D(relief, u, .3).g);
      hx = texture2D(relief, u + vec2(e.x, 0.), .8).g - texture2D(relief, u - vec2(e.x, 0.), .8).g; hy = texture2D(relief, u + vec2(0., e.y), .8).g - texture2D(relief, u - vec2(0., e.y), .8).g;
      bord = texture2D(relief, u, 3.2).g;
    }
    // Le mors : la gorge où le plat s'articule sur le dos
    float d = (1. - u.x) * taille.x, x = (d - .052) / .019, gorge = orne > .5 ? exp(-x * x) : 0.;
    vec3 n = normalize(N + (T * hx + B * hy) * .85 - T * x * gorge * 1.25), H = normalize(lumiere + V);
    float L = max(dot(n, lumiere), 0.) / lumiere.z, h = max(dot(n, H), 0.);
    vec3 cuir = p * vec3(.92, 1.02, 1.) * (.16 + .84 * L);
    cuir += vec3(.60, .74, .68) * (pow(h, 26.) * .020 + pow(max(dot(n, normalize(lumiere * vec3(1.6, 1., .7) + V)), 0.), 60.) * .05) * (1. + 1.1 * g0);      // le lustre de la peau
    cuir *= (1. - .50 * gorge) * (1. - .34 * fond * (1. - o)) * (1. - .30 * bord * (1. - fond));                                                               // l'ombre se loge dans les creux
    // L'or : une feuille mince ; certains traits accrochent la fenêtre, d'autres restent doux
    float mince = texture2D(feuille, m * 1.7).r * 2.; vec3 r = reflect(-V, normalize(n + vec3(reflet * .5, 0.) + vec3(0., 0., .12) * (mince - 1.)));
    float fenetre = max(dot(r, normalize(vec3(-.52, .42, .80))), 0.), touche = smoothstep(.36, .72, bruit(m * 2.6 + 3.7) * .7 + bruit(m * 9.) * .3 + (.5 - u.x) * .30);
    vec3 orr = vec3(.560, .388, .158) * mix(.66, 1.34, mince * .5) * (.40 + .60 * L) + vec3(1., .84, .56) * pow(fenetre, 7.) * mix(.06, .85, touche) * mince;
    orr *= 1. - .55 * clamp(-(hx * -.8 + hy * .5) * 1.4, 0., 1.);                                                                                             // le flanc du creux, à l'opposé de la fenêtre
    SORTIE(mix(cuir, orr, o * (.94 + .06 * mince)))
  }`;

// La tranche : 604 pages de papier ivoire, serrées l'une contre l'autre
const TRANCHE = /* glsl */`
  uniform sampler2D papiers;
  #ifdef VITRINE
  varying vec3 vL;
  #define vP vL
  #endif
  void main() {
    vec3 N = normalize(vN); float long2 = abs(N.x) > abs(N.y) ? vP.y : vP.x;
    vec3 c = pow(texture2D(papiers, vec2(long2 * 1.1, vP.z / ${EPAIS.toFixed(3)} * .86), -.7).rgb, vec3(2.2)) * vec3(1.42, 1.38, 1.30);
    float L = max(dot(normalize(N + vec3(0., 0., .16)), lumiere), 0.);
    c *= .58 + .56 * L; c *= mix(vec3(.86, .80, .72), vec3(1.), smoothstep(.0, .5, L));
    c *= mix(.22, 1., smoothstep(-.004, .034, -vP.z)) * mix(.48, 1., smoothstep(0., .026, vP.z + ${EPAIS.toFixed(3)}));                            // l'ombre des plats
    SORTIE(c)
  }`;
// Une soie tissée serré : le reflet suit la courbure du ruban, jamais un vernis
const SOIE = /* glsl */`
  void main() {
    vec3 N = normalize(vN), V = normalize(cameraPosition - vP); if (dot(N, V) < 0.) N = -N;
    float L = max(dot(N, lumiere), 0.) / lumiere.z, bord = smoothstep(0., .10, vUv.x) * smoothstep(0., .10, 1. - vUv.x), fil = .94 + .06 * sin(vUv.x * 150.) * (.6 + .4 * bruit(vUv * vec2(4., 60.)));
    vec3 T = normalize(cross(N, vec3(1., 0., 0.))), H = normalize(lumiere + V); float lustre = pow(max(1. - pow(dot(T, H), 2.), 0.), 14.);
    vec3 c = vec3(.026, .118, .092) * (.42 + .72 * L) * mix(.72, 1., bord) * fil + vec3(.20, .34, .28) * lustre * .16 * L;
    SORTIE(c)
  }`;
// Bord des pages encore à lire, visible autour de la page ouverte
const LISERE = /* glsl */`
  void main() {
    float t = vUv.x, l = bruit(vec2(t * 26., vP.y * 1.5)) * .65 + bruit(vec2(t * 60., vP.y * 4.)) * .35;
    SORTIE(mix(vec3(.72, .66, .54), vec3(.90, .85, .74), l) * mix(.94, .58, t) * (.88 + .12 * l))
  }`;

// La dalle : un travertin photographié, fixe, à l'échelle du livre (la photographie couvre 45 cm de pierre pour un livre de 20).
// Son ombre suit ce qui est réellement au-dessus d'elle : le livre posé, la couverture qui pivote, la feuille en l'air.
const DALLE = 2.25, ELAN = new Vector2(-LUMIERE.x / LUMIERE.z, -LUMIERE.y / LUMIERE.z);
const PIERRE = /* glsl */`
  uniform vec4 emprise, volets[3]; uniform float demis[3]; uniform sampler2D roche; uniform vec2 elan; uniform vec4 ruban;
  float boite(vec2 p, vec2 m, vec2 t) { vec2 v = abs(p - m) - t; return length(max(v, 0.)) + min(max(v.x, v.y), 0.); }
  vec3 pan(vec2 u, float i, vec2 gx, vec2 gy) { return textureGrad(roche, vec2(u.x - .86 * i, u.y + .2 * mod(i, 2.)), gx, gy).rgb; }
  vec3 dalle(vec2 u) {                                     // plus large que la photographie : deux pans décalés se fondent l'un dans l'autre, sans symétrie ni raccord visible
    float i = floor(u.x / .86), b = 1. - smoothstep(0., .14, u.x - .86 * i); vec2 gx = dFdx(u), gy = dFdy(u);
    vec3 c = pan(u, i, gx, gy); if (b > 0.) c = mix(c, pan(u, i - 1., gx, gy), b);
    return pow(c, vec3(2.2));
  }
  float volet(vec2 p, vec4 q, float demi) {                // q : charnière et bord libre (x), puis leur hauteur au-dessus de la pierre
    float a = q.x + elan.x * q.z, b = q.y + elan.x * q.w, s = abs(b - a) < .001 ? .5 : clamp((p.x - a) / (b - a), 0., 1.), z = mix(q.z, q.w, s), flou = .010 + .24 * z;
    float x = smoothstep(min(a, b) - flou, min(a, b) + flou, p.x) * (1. - smoothstep(max(a, b) - flou, max(a, b) + flou, p.x));
    return x * (1. - smoothstep(demi - flou, demi + flou, abs(p.y - elan.y * z))) * mix(.66, .34, clamp(z, 0., 1.));
  }
  void main() {
    vec2 p = vP.xy;
    #ifdef ETAGERE
    vec3 N = normalize(vN); float dessus = smoothstep(.05, .95, N.z), arete = 4. * dessus * (1. - dessus);
    vec3 c = dalle(vUv) * vec3(1.07, 1.075, 1.085) * mix(vec3(.60, .555, .495), vec3(1.), dessus) + vec3(.10, .095, .085) * arete;      // le chant reçoit la lumière renvoyée par la pièce ; l'arête adoucie accroche la fenêtre
    #else
    vec3 c = dalle(vec2(p.x + 1.60, (p.y + 1.22) * .75) / ${DALLE.toFixed(2)}) * vec3(1.07, 1.075, 1.085);
    #endif
    c *= 1.07 - .17 * smoothstep(-1.7, 1.9, dot(p - vec2(-.5, 0.), vec2(.66, -.60)));                              // la lumière vient du haut à gauche et faiblit doucement
    vec2 m = (emprise.xy + emprise.zw) * .5, t = (emprise.zw - emprise.xy) * .5; float clair = 1.;
    // Du contact au sommet du livre : l'ombre part fine et dense, puis s'étale vers la droite
    for (int i = 0; i < 6; i++) { float z = (float(i) + .5) / 6. * 1.55 * ${(EPAIS + PLAT).toFixed(3)}, flou = .007 + .30 * z; clair *= 1. - .33 * (1. - .08 * float(i)) * (1. - smoothstep(-flou, flou, boite(p, m + elan * z, t))); }
    float d = max(boite(p, m, t), 0.), abri = smoothstep(-.9, .5, dot(normalize(p - clamp(p, emprise.xy, emprise.zw) + vec2(1e-5)), normalize(elan)));
    clair *= 1. - mix(.45, .88, abri) * exp(-d / .013);
    for (int i = 0; i < 3; i++) if (demis[i] > 0.) clair *= 1. - volet(p, volets[i], demis[i]);
    if (ruban.z > 0.) clair *= (1. - .34 * (1. - smoothstep(-.004, .022, boite(p, ruban.xy + elan * .012, ruban.zw)))) * (1. - .42 * (1. - smoothstep(-.002, .005, boite(p, ruban.xy + elan * .003, ruban.zw))));
    #ifdef ETAGERE
    clair = mix(1., clair, dessus);
    #endif
    c *= mix(vec3(.135, .100, .072), vec3(1.), clamp(clair, 0., 1.));
    SORTIE(c)
  }`;

export function creerLivre(toile, { peindre, H, HC = H, matieres = {}, page: premiere = 1, signet: avecSignet = false, double = false, pixels = 2, conserver = false, surChange = () => {}, surRepos = () => {} }) {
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
  const commun = { lumiere: { value: LUMIERE }, reflet: { value: new Vector2() }, vif: { value: .3 }, soir: { value: new Vector3(1, 1, 1) } };
  // La nuit, la pièce s'assombrit ; les pages, déjà dessinées sombres, gardent toute leur lumière
  const plein = { value: new Vector3(1, 1, 1) }, revers = { value: new Vector3(.925, .885, .785) }, lueur = { value: new Vector3() };
  const NO = 96, NR = 14, donnees = new Uint16Array(NO * NR * 2), ombre = new DataTexture(donnees, NO, NR, RGFormat, HalfFloatType);
  ombre.magFilter = ombre.minFilter = LinearFilter;
  const vide = image('garde');
  function motif(img, gris) {                              // une matière photographiée ; tant qu'elle manque, sa couleur moyenne
    const t = img ? new Texture(img) : new DataTexture(new Uint8Array([...gris, 255]), 1, 1);
    Object.assign(t, { wrapS: MirroredRepeatWrapping, wrapT: MirroredRepeatWrapping, anisotropy: aniso, magFilter: LinearFilter, minFilter: img ? LinearMipmapLinearFilter : LinearFilter, generateMipmaps: !!img }); t.needsUpdate = true; return t;
  }
  const peau = motif(matieres.plat, [38, 56, 45]), roche = motif(matieres.travertin, [222, 211, 196]), feuille = motif(matieres.or, [128, 128, 128]), papiers = motif(matieres.tranche, [204, 190, 168]);
  const matiere = (fragment, uniforms, plus) => new ShaderMaterial({ vertexShader: SOMMET, fragmentShader: COMMUN + fragment, uniforms: { ...commun, ...uniforms }, ...plus });
  const papier = base => matiere(PAPIER, {
    recto: { value: vide }, verso: { value: vide }, ombre: { value: ombre }, double2: { value: 0 }, base: { value: base }, garde: { value: 0 }, largeur: { value: H / 1000 }, dore: { value: 1 },
    clair: { value: [new Vector4(), new Vector4(), new Vector4()] }, eclat: { value: 0 }, soir: plein, revers, lueur
  }, { side: 2 });
  const h = H / 1000, livre = new Group(); scene.add(livre);

  const uPierre = { emprise: { value: new Vector4(-1, -h / 2, 0, h / 2) }, roche: { value: roche }, elan: { value: ELAN }, volets: { value: [new Vector4(), new Vector4(), new Vector4()] }, demis: { value: [0, 0, 0] }, ruban: { value: ombreSignet(h) } }, OMBRE = ombreSignet(h); if (!avecSignet) uPierre.ruban.value.z = 0;
  const table = new Mesh(new PlaneGeometry(40, 40), matiere(PIERRE, uPierre)); table.position.z = -EPAIS - PLAT - .001; scene.add(table);

  const fixeG = new Feuille(papier(1)), fixeD = new Feuille(papier(1));
  livre.add(fixeG.objet); const volet = new Group(); livre.add(volet); volet.add(fixeD.objet);
  const vols = Array.from({ length: 7 }, () => { const f = new Feuille(papier(0)); f.objet.visible = false; livre.add(f.objet); return f; });

  const tranche = matiere(TRANCHE, { papiers: { value: papiers } }), L = 1 + DEBORD, HT = h + 2 * DEBORD;
  const cuir = (orne, l) => matiere(CUIR, { relief: { value: orne ? image('relief', true) : vide }, peau: { value: peau }, feuille: { value: feuille }, taille: { value: new Vector2(l, HT) }, orne: { value: orne } });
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
  const dos = new Mesh(dosRond(HT - .004, EPAIS + 2 * PLAT + .012, .062), cuir(0, 1)); dos.position.set(-.006, 0, -EPAIS / 2); livre.add(dos);
  const ruban = new Mesh(signet(h, (premiere - 1) / 603), matiere(SOIE, {}, { side: 2 })); ruban.visible = avecSignet; livre.add(ruban);      // le signet ne se voit que lorsque le livre vient de l'accueil
  const couverture = new Group(); livre.add(couverture);
  const platAvant = new Mesh(arriere.geometry, cuir(1, L)); platAvant.position.set(-L / 2, 0, PLAT / 2 + .001); couverture.add(platAvant);
  const envers = new Mesh(new PlaneGeometry(L - .036, HT - .036), new ShaderMaterial({ vertexShader: SOMMET, uniforms: { ...commun, soir: plein, image: { value: vide } }, fragmentShader: COMMUN + /* glsl */`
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
    libre.objet.visible = true; u.garde.value = 1;
    return { i, sens, v: libre, b: sens > 0 ? 0 : double ? PI : 2.3, w: 0, c: 0, t: 0, ordre: 0, tenu: false, main: -.7, coin: 1, miroir: sens < 0 && double, ...options };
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
  const bout = [0, 0, 0];
  function bordEcran(f, b) {                               // où se voit, à l'écran, le bord de la feuille à la hauteur du doigt
    const m = f.miroir, v = borne(f.main / 2.4 * hauteurVue / echelleVue / h, -.5, .5), q = pli(m ? PI - b : b, h, f.coin, f.main);
    profil(tordre(q.b, m ? -f.t : f.t, v * 2), m ? -f.c : f.c, ligne); surLaCourbe(ligne, enrouler(q, 1, v * h), bout, 0, 0);
    v3.set(m ? -bout[0] : bout[0], bout[1], bout[2]).project(camera); return v3.x;
  }
  function suivre(f, cible) {                              // l'angle qui amène le bord de la page sous le doigt
    let a = 0, z = PI;
    for (let k = 0; k < 16; k++) { const m = (a + z) / 2; bordEcran(f, m) < cible ? a = m : z = m; }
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
      const avant = f.b; f.b = vers(f.b, .24, dt, 15); f.w = (f.b - avant) / dt; f.c = vers(f.c, .9, dt, 18); return;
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
  const FENETRE = Math.atan2(-LUMIERE.x, LUMIERE.z), DEMI = .42, valeurs = new Float32Array(NO * NR * 2), rangees = Array.from({ length: NR }, () => []);
  let ombree = false;
  function porter(voie) {                                  // les points de chaque rangée cachent un secteur du ciel : on le mesure pour chaque bande de la page
    for (let r = 0; r < NR; r++) {
      const Q = rangees[r]; if (Q.length < 4) continue;
      for (let n = 0; n < NO; n++) {
        const x = -1.2 + 2.4 * (n + .5) / NO; let lo = 1e9, hi = -1e9;
        for (let i = 0; i < Q.length; i += 2) { const a = (x - Q[i]) * Q[i + 1]; if (a < lo) lo = a; if (a > hi) hi = a; } lo = Math.atan(lo); hi = Math.atan(hi);   // 0 : à la verticale ; positif : vers la gauche
        const direct = borne((Math.min(hi, FENETRE + DEMI) - Math.max(lo, FENETRE - DEMI)) / (2 * DEMI), 0, 1), ciel = borne((Math.sin(hi) - Math.sin(lo)) / 2, 0, 1);
        const o = 1 - (1 - .44 * lisse(direct)) * (1 - .52 * ciel) ** 2.2, k = (r * NO + n) * 2 + voie; if (o > valeurs[k]) valeurs[k] = o;
      }
    }
  }
  function ombrer() {
    const a = couverture.rotation.y, couvre = ouvert < 1 && a < PI - .003, actives = air.filter(f => f.b > .003 && f.b < PI - .003);
    if (!actives.length && !couvre && !ombree) return;
    ombree = actives.length > 0 || couvre; valeurs.fill(0);
    if (couvre) { for (const Q of rangees) { Q.length = 0; for (let i = 0; i <= NX; i += 2) Q.push(-Math.cos(a) * S[i] * L, 1 / Math.max(.0004, Math.sin(a) * S[i] * L + .002)); } porter(0); porter(1); }
    for (const f of actives) for (const voie of couvre ? [0] : [0, 1]) {
      for (const Q of rangees) Q.length = 0;
      const P = f.v.points, pas = actives.length > 2 ? 3 : 2;
      for (let j = 0; j <= NY; j += 2) for (let i = voie ? NX : 0; i >= 0 && i <= NX; i += voie ? -pas : pas) {
        const k = (j * (NX + 1) + i) * 3; if (voie && P[k + 2] < .045) continue;
        rangees[borne(Math.floor((P[k + 1] / h + .5) * NR), 0, NR - 1)].push(P[k], 1 / Math.max(.0004, P[k + 2] + .002));
      }
      porter(voie);
    }
    for (let k = 0; k < valeurs.length; k++) donnees[k] = DataUtils.toHalfFloat(valeurs[k]);
    ombre.needsUpdate = true;
  }

  // ── Vue ──
  const REPOS = { tour: 0, ox: 0, oy: 0, zoom: 1 }, POSE = ['x', 'y', 'dist', 'tangage', 'lacet', ...Object.keys(REPOS)];      // tour : le livre vu de trois quarts ; ox, oy, zoom : la place exacte qu'il occupait sur l'accueil
  const pose = { x: 0, y: 0, dist: 4, tangage: 0, lacet: 0, ...REPOS }, TAN = Math.tan(camera.fov * PI / 360);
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
    const c = cadrer(1.17, HC / 1000 * 1.06);
    return { x: -.476 + c.dx, y: -.02 + c.dy, dist: c.dist, tangage: .43, lacet: -.085 };
  }
  function viser(p) {
    const clos = 1 - ouvert, t = p.tangage + incline * (double ? .16 : .21) - pointeur.y * .06 * clos, y = p.lacet + pointeur.x * .09 * clos, r = p.dist * (1 + incline * (double ? .05 : .09));
    const cx = p.x + incline * (double ? 0 : .12), cy = p.y - decale;
    placer(camera, cx, cy, r, t, y, p.tour);
    if (p.ox || p.oy || p.zoom !== 1) { camera.zoom = p.zoom; camera.setViewOffset(largeurVue, hauteurVue, -p.ox, -p.oy, largeurVue, hauteurVue); } else if (camera.view?.enabled) { camera.zoom = 1; camera.clearViewOffset(); }
  }
  function calculer() {
    viser(pose); camera.updateMatrixWorld();
    // À gauche, la prochaine feuille à tourner est sur le dessus ; à droite, c'est la dernière tournée
    air.forEach((f, k) => f.v.poser(f.b, f.c, f.t, h, .0016 * mel(air.length - k, 1 + k, lisse(f.b / PI)), f.coin, f.main, f.miroir));
    ombrer();
    fixeG.objet.material.uniforms.eclat.value = fixeD.objet.material.uniforms.eclat.value = eclat;
    commun.reflet.value.set(pointeur.x * .30 + incline * .16 + (scenario?.reflet || 0), pointeur.y * .22);
    commun.vif.value = .3 + .7 * incline;
    const o = lisse(ouvert), y = livre.scale.y = mel(HC / H, 1, douce(ouvert));                                    // fermé, le livre a les proportions du mushaf ; ouvert, la page prend toute la hauteur
    uPierre.emprise.value.set(-L, -HT / 2 * y, mel(.07, double ? L : .07, o), HT / 2 * y);
    uPierre.ruban.value.y = OMBRE.y * y; uPierre.ruban.value.w = OMBRE.w * y;
    const { volets, demis } = uPierre, a = couverture.rotation.y, sol = EPAIS + PLAT, leves = air.filter(f => f.b > .02 && f.v.points).sort((a, b) => Math.sin(b.b) - Math.sin(a.b));
    demis.value[0] = a > .002 ? HT / 2 * y : 0; volets.value[0].set(0, -Math.cos(a) * L, sol, sol + Math.sin(a) * L);
    for (let i = 0; i < 2; i++) {
      const f = leves[i]; demis.value[i + 1] = f ? h / 2 * y : 0; if (!f) continue;
      const P = f.v.points, k = ((NY >> 1) * (NX + 1) + NX) * 3; volets.value[i + 1].set(0, P[k], sol, sol + Math.max(0, P[k + 2]));
    }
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
  const caler = () => { Object.assign(pose, REPOS, ouvert >= 1 ? lecture() : ferme()); decale = decaleCible = borne(decaleCible, -debord, 9); };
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
  function amorcer(p, depart, DUREE = .86) {
    if (scenario?.ouverture) return scenario;
    g = d = feuilleDe(p); annonce = 0; decor();
    const debut = { ...pose, reflet: scenario?.reflet || 0, ...depart }; let finir;
    const f = envoler(g, 1, { page: 0, dos: droite(g), repos: true, arrivee: g, main: -.6, coin: 0 }), u = f.v.objet.material.uniforms; air = [f];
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
        for (const c of POSE) if (c !== 'dist') pose[c] = mel(debut[c], but[c] ?? REPOS[c], k);
        pose.dist = mel(debut.dist, but.dist, k) * (1 + .07 * Math.sin(PI * k)); this.reflet = debut.reflet * (1 - k);
        if (this.droite !== x > .9) { this.droite = x > .9; decor(); }
        if (t >= DUREE && this.mode !== 'recule') { u.garde.value = 0; f.v.objet.visible = false; air = []; g = d = feuilleDe(p); poserOuvert(); finir(true); }
      }
    };
    return s;
  }
  // depart : la place du livre sur l'accueil ; il s'ouvre depuis là, et y revient quand on le referme
  function refermer(depart, duree) {
    if (scenario?.ouverture) { scenario.mode = 'recule'; reveiller(); return scenario.fin; }
    ruban.geometry.dispose(); ruban.geometry = signet(h, (position() - 1) / 603); montrer(position()); const s = amorcer(position(), depart, duree); s.t = duree; s.mode = 'recule'; s.avance(0); reveiller(); return s.fin;
  }
  function achever() { if (scenario?.ouverture && scenario.mode === 'avance') { scenario.t = 9; reveiller(); } }      // un second geste termine l'ouverture
  function ouvrir(p, depart, duree) { const s = amorcer(p, depart, duree); if (depart) s.avance(0); s.mode = 'avance'; reveiller(); return s.fin; }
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
      const f = envoler(k, sens, { page: gauche(x), dos: droite(x + 1), vif: 1.15, coin: .55, main: k % 2 ? .5 : -.5, attente: k * .1, ordre: k, arrivee: i }); if (!f) return;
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
      geste.f = f; f.tenu = true; f.origine = sens; if (f.b < .3 || f.b > PI - .9) f.main = -borne((geste.y / hauteurVue - .5) * 2.4, -1, 1);
      geste.depart = bordEcran(f, f.b);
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
    arriver, ouvrir, refermer, achever, entrouvrir, relacher, effleurer, reposer, montrer, tourner, aller, inviter, saisir, glisser, lacher, point, eclairer, redimensionner,
    regarder(x, y) { pointeurCible.set(x, y); reveiller(); },
    // Décale la page vers le haut, en pixels. libre : le panneau du bas peut recouvrir la page
    decaler(px, libre) { decaleCible = borne(px / echelleVue, -debord, libre ? h : debord); reveiller(); },
    repeindre() { for (const [k, i] of images) if (typeof k === 'number') i.pret = false; decor(); preparer(); reveiller(); },
    nuit(oui) {
      oui ? (commun.soir.value.set(.20, .18, .16), revers.value.set(.016, .015, .012), lueur.value.set(.085, .060, .014)) : (commun.soir.value.set(1, 1, 1), revers.value.set(.925, .885, .785), lueur.value.set(0, 0, 0));
      for (const [k, i] of images) if (k !== 'relief') i.pret = false; image('garde'); decor(); preparer(); reveiller();
    },
    pages: () => (double ? [droite(position()), gauche(position())] : [position()]).filter(n => n >= 1 && n <= 604),
    dalle(img) {                                           // la pierre en haute définition remplace son aperçu dès que le livre est au repos
      if (mort) return; if (scenario || air.length || raf) return void setTimeout(() => this.dalle(img), 250);
      const avant = uPierre.roche.value, t = motif(img); rendu.initTexture(t); uPierre.roche.value = t; avant.dispose(); if (!manuel) dessinerImage();
    },
    get occupe() { return !!(scenario || air.some(f => !f.frole)); }, get ouvert() { return ouvert >= 1; }, get echelle() { return echelleVue; }, get debord() { return debord * echelleVue; }, get decalage() { return decale * echelleVue; },
    // Essais : avance image par image
    manuel(v = true) { manuel = v; }, pas(dt, image = true) { let b = false; for (let r = dt; r > 1e-5; r -= 1 / 120) b = avancer(Math.min(r, 1 / 120)) || b; if (image) dessinerImage(); return b; }, rendu,
    dispose() { mort = true; cancelAnimationFrame(raf); clearTimeout(attente); for (const i of images.values()) i.t.dispose(); ombre.dispose(); for (const t of [peau, uPierre.roche.value, feuille, papiers]) t.dispose(); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); rendu.dispose(); rendu.forceContextLoss(); }
  };
}

// La caméra tourne autour du point visé : tangage vers le lecteur, lacet de côté, tour dans le plan de la pierre
function placer(camera, x, y, r, tangage, lacet, tour) {
  const a = Math.sin(lacet) * Math.cos(tangage) * r, b = -Math.sin(tangage) * r, c = Math.cos(tour), s = Math.sin(tour);
  camera.position.set(x + a * c - b * s, y + a * s + b * c, Math.cos(tangage) * Math.cos(lacet) * r); camera.up.set(-s, c, 0); camera.lookAt(x, y, 0);
}

// ── VITRINE ───────────────────────────────────────
// Le même livre fermé, dans la fiche « Coran & Tafsir » : même cuir, même lumière, même point de vue que dans le lecteur. Il pivote lentement de gauche à droite.
// Fond transparent. Rien n'est calculé quand il n'est pas à l'écran ; retiré de la page, il rend sa mémoire.
export function creerVitrine(toile, { relief, matieres = {}, HC, pixels = 2, conserver = false, vu = () => true, echec = () => {} }) {
  const rendu = new WebGLRenderer({ canvas: toile, antialias: true, alpha: true, failIfMajorPerformanceCaveat: !conserver, preserveDrawingBuffer: conserver });
  rendu.toneMapping = NoToneMapping; rendu.setClearColor(0, 0); rendu.setPixelRatio(pixels);
  const scene = new Scene(), camera = new PerspectiveCamera(30, 1, .1, 30), aniso = Math.min(8, rendu.capabilities.getMaxAnisotropy()), textures = [];
  const motif = (img, gris) => {
    const t = img ? new Texture(img) : new DataTexture(new Uint8Array([...gris, 255]), 1, 1); textures.push(t);
    Object.assign(t, { wrapS: MirroredRepeatWrapping, wrapT: MirroredRepeatWrapping, anisotropy: aniso, magFilter: LinearFilter, minFilter: img ? LinearMipmapLinearFilter : LinearFilter, generateMipmaps: !!img }); t.needsUpdate = true; return t;
  };
  const commun = { lumiere: { value: LUMIERE }, reflet: { value: new Vector2() }, soir: { value: new Vector3(1, 1, 1) } }, h = HC / 1000, L = 1 + DEBORD, HT = h + 2 * DEBORD;
  const peau = motif(matieres.plat, [38, 56, 45]), or = motif(matieres.or, [128, 128, 128]), papiers = motif(matieres.tranche, [204, 190, 168]), dessin = motif(relief);
  const matiere = (fragment, uniforms) => new ShaderMaterial({ defines: { VITRINE: 1 }, vertexShader: SOMMET, fragmentShader: COMMUN + fragment, uniforms: { ...commun, ...uniforms } });
  const cuir = (orne, l) => matiere(CUIR, { relief: { value: dessin }, peau: { value: peau }, feuille: { value: or }, taille: { value: new Vector2(l, HT) }, orne: { value: orne } });
  const pivot = new Group(), livre = new Group(); scene.add(pivot); pivot.add(livre); livre.position.set(L / 2 - .02, 0, EPAIS / 2);
  const poser = (g, m, x, z) => { const o = new Mesh(g, m); o.position.set(x, 0, z); livre.add(o); return o; };
  const plat = plaque(L, HT, PLAT, .026, .007), pages = new BoxGeometry(.984, h - .010, EPAIS); pages.translate(-.493, 0, -EPAIS / 2);
  poser(pages, matiere(TRANCHE, { papiers: { value: papiers } }), 0, 0);
  poser(plat, cuir(0, L), -L / 2, -EPAIS - PLAT / 2); poser(plat, cuir(1, L), -L / 2, PLAT / 2 + .001); const reliure = cuir(0, 1); reliure.side = 2; poser(dosRond(HT - .006, EPAIS + 2 * PLAT - .006, .062), reliure, -.008, -EPAIS / 2);      // vu aussi de l'intérieur : aucun jour au coin du dos

  const DUREE = 9, ANGLE = .36, TANGAGE = .43, LACET = -.085, TAN = Math.tan(camera.fov * PI / 360);
  let raf = 0, mort = false, visible = false, temps = 0, avant = 0, lents = 0;
  function dessiner() {
    pivot.rotation.y = ANGLE * Math.sin(temps / DUREE * 2 * PI); commun.reflet.value.set(.35 * Math.sin(temps / DUREE * 2 * PI), 0); rendu.render(scene, camera);
  }
  function mesurer() {
    const l = toile.clientWidth, ht = toile.clientHeight; if (!l || !ht || mort) return;
    camera.aspect = l / ht; const r = Math.max(HT * 1.22 / 2 / TAN, 1.36 / 2 / TAN / camera.aspect); camera.position.set(Math.sin(LACET) * Math.cos(TANGAGE) * r, -Math.sin(TANGAGE) * r, Math.cos(TANGAGE) * Math.cos(LACET) * r); camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix(); rendu.setSize(l, ht, false); dessiner();
  }
  function boucle(t) {
    raf = 0; if (mort) return; if (!toile.isConnected) return dispose(); if (!visible) { avant = 0; return; }
    if (vu()) {
      const dt = avant ? (t - avant) / 1000 : 0; avant = t; temps += Math.min(.05, dt);
      if (dt > .07 && dt < .5) { if (++lents > 40 && !conserver) { dispose(); return echec(); } } else if (lents) lents--;                                   // l'appareil peine : l'image reste seule
      dessiner();
    } else avant = 0;
    raf = requestAnimationFrame(boucle);
  }
  const garde = new ResizeObserver(() => { if (!toile.isConnected) dispose(); else mesurer(); }), oeil = new IntersectionObserver(l => { visible = l[l.length - 1].isIntersecting; if (!toile.isConnected) dispose(); else if (visible && !raf) raf = requestAnimationFrame(boucle); });
  const perdu = e => { e.preventDefault(); dispose(); echec(); }; toile.addEventListener('webglcontextlost', perdu);
  function dispose() {
    if (mort) return; mort = true; cancelAnimationFrame(raf); garde.disconnect(); oeil.disconnect(); toile.removeEventListener('webglcontextlost', perdu);
    for (const t of textures) t.dispose(); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); rendu.dispose(); rendu.forceContextLoss();
  }
  mesurer(); garde.observe(toile); if (!conserver) oeil.observe(toile);
  return { dispose, instant(t) { temps = t * DUREE; dessiner(); } };
}

// ── ACCUEIL ───────────────────────────────────────
// Le même Coran, fermé, posé de trois quarts sur une étagère de travertin scellée dans le mur de l'app. Le mur reste celui de la page : la toile est transparente.
// murale : sur téléphone, l'étagère traverse tout l'écran ; ailleurs, on voit ses deux bouts. Rien n'est calculé au repos. La vue suit à peine le doigt, puis revient.
const ETAGERE = { tour: -.46, x: -.52, y: -.22, tangage: 1.02, haut: 1.84, large: 2.05, cx: -.42, cy: -.06, fond: .98, devant: -1.00, epais: .15, demi: 1.06, rayon: .030 };
export function creerAccueil(toile, { relief, matieres = {}, HC, part = 0, murale = false, pixels = 2, conserver = false, echec = () => {} }) {
  const rendu = new WebGLRenderer({ canvas: toile, antialias: true, alpha: true, failIfMajorPerformanceCaveat: !conserver, preserveDrawingBuffer: conserver });
  rendu.toneMapping = NoToneMapping; rendu.setClearColor(0, 0); rendu.setPixelRatio(pixels);
  const K = { ...ETAGERE, demi: murale ? 4 : ETAGERE.demi }, scene = new Scene(), camera = new PerspectiveCamera(30, 1, .1, 30), aniso = Math.min(8, rendu.capabilities.getMaxAnisotropy()), textures = [];
  const motif = (img, gris) => {
    const t = img ? new Texture(img) : new DataTexture(new Uint8Array([...gris, 255]), 1, 1); textures.push(t);
    Object.assign(t, { wrapS: MirroredRepeatWrapping, wrapT: MirroredRepeatWrapping, anisotropy: aniso, magFilter: LinearFilter, minFilter: img ? LinearMipmapLinearFilter : LinearFilter, generateMipmaps: !!img }); t.needsUpdate = true; return t;
  };
  const commun = { lumiere: { value: LUMIERE }, reflet: { value: new Vector2() }, soir: { value: new Vector3(1, 1, 1) } }, h = HC / 1000, L = 1 + DEBORD, HT = h + 2 * DEBORD, SOL = -EPAIS - PLAT - .001;
  const peau = motif(matieres.plat, [38, 56, 45]), or = motif(matieres.or, [128, 128, 128]), papiers = motif(matieres.tranche, [204, 190, 168]), roche = motif(matieres.travertin, [214, 203, 184]), dessin = motif(relief);
  const matiere = (fragment, uniforms, plus) => new ShaderMaterial({ vertexShader: SOMMET, fragmentShader: COMMUN + fragment, uniforms: { ...commun, ...uniforms }, ...plus });
  const cuir = (orne, l) => matiere(CUIR, { relief: { value: dessin }, peau: { value: peau }, feuille: { value: or }, taille: { value: new Vector2(l, HT) }, orne: { value: orne } });
  const poser = (g, m, x, z, dans = scene) => { const o = new Mesh(g, m); o.position.set(x, 0, z); dans.add(o); return o; };
  // Le livre : les mêmes pièces, aux mêmes places que dans le lecteur
  const plat = plaque(L, HT, PLAT, .026, .007), pages = new BoxGeometry(.986, h - .010, EPAIS); pages.translate(-.493, 0, -EPAIS / 2);
  poser(pages, matiere(TRANCHE, { papiers: { value: papiers } }), 0, 0); poser(plat, cuir(0, L), -L / 2, -EPAIS - PLAT / 2); poser(plat, cuir(1, L), -L / 2, PLAT / 2 + .001);
  const reliure = cuir(0, 1); reliure.side = 2; poser(dosRond(HT - .004, EPAIS + 2 * PLAT - .004, .062), reliure, -.006, -EPAIS / 2);
  const ruban = poser(signet(h, part), matiere(SOIE, {}, { side: 2 }), 0, 0);
  // L'étagère : une seule tranche de pierre, arêtes adoucies ; ses veines passent du dessus au chant
  const socle = new Group(); socle.position.set(K.cx, K.cy, SOL); socle.rotation.z = K.tour; scene.add(socle);
  const profil = [[K.fond, 0, 0, 1]], M = 10; for (const [a0, cz] of [[0, -K.rayon], [1, -K.epais + K.rayon]]) for (let k = 0; k <= M; k++) { const a = (a0 + k / M) * PI / 2; profil.push([K.devant + K.rayon - Math.sin(a) * K.rayon, cz + Math.cos(a) * K.rayon, -Math.sin(a), Math.cos(a)]); }
  const P = [], N = [], U = [], I = []; let s = K.fond;
  profil.forEach(([y, z, ny, nz], i) => { if (i) s -= Math.hypot(y - profil[i - 1][0], z - profil[i - 1][1]); for (const x of [-K.demi, K.demi]) { P.push(x, y, z); N.push(0, ny, nz); U.push((x + 1.98) / DALLE, (s + 1.52) * .75 / DALLE); } if (i) { const a = 2 * i; I.push(a - 2, a, a - 1, a - 1, a, a + 1); } });
  const pierre = { emprise: { value: new Vector4(-L, -HT / 2, .056, HT / 2) }, roche: { value: roche }, elan: { value: ELAN }, volets: { value: [new Vector4(), new Vector4(), new Vector4()] }, demis: { value: [0, 0, 0] }, ruban: { value: ombreSignet(h) } };
  poser(maillage(P, N, U, I), matiere(PIERRE, pierre, { defines: { ETAGERE: 1 } }), 0, 0, socle);
  for (const c of [-1, 1]) { const b = new Mesh(new PlaneGeometry(K.fond - K.devant - .02, K.epais - .01), matiere(PIERRE, pierre, { defines: { ETAGERE: 1 }, side: 2 })); b.geometry.rotateX(PI / 2); b.geometry.rotateZ(c * PI / 2); b.position.set(c * (K.demi - .001), (K.fond + K.devant) / 2, -K.epais / 2); socle.add(b); }
  // Le mur de la page reçoit seulement deux ombres : le joint au-dessus, l'étagère au-dessous
  const mur = new Mesh(new PlaneGeometry(12, 3), new ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main() { q = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `varying vec2 q; void main() {
    float bord = 1. - smoothstep(${(K.demi - .10).toFixed(2)}, ${(K.demi + .16).toFixed(2)}, abs(q.x - max(0., -q.y) * .25)), o = q.y > 0. ? .30 * exp(-q.y / .035) + .13 * exp(-q.y / .22) : .26 * exp(-max(0., -q.y - .9) / .55);
    gl_FragColor = vec4(.20, .165, .125, o * bord); }` })); mur.geometry.rotateX(PI / 2); mur.position.y = K.fond; socle.add(mur);

  const TAN = Math.tan(camera.fov * PI / 360), doigt = new Vector2(), cible = new Vector2(); let raf = 0, avant = 0, mort = false, dist = 5, lueur = 1;
  const pose = () => ({ x: K.x, y: K.y, dist, tangage: K.tangage - doigt.y * .05, lacet: 0, tour: K.tour + doigt.x * .04 });
  function dessiner() { const p = pose(); placer(camera, p.x, p.y, p.dist, p.tangage, p.lacet, p.tour); commun.reflet.value.set(doigt.x * .55 - .9 * lueur, doigt.y * .25); rendu.render(scene, camera); }
  function mesurer() {
    const l = toile.clientWidth, ht = toile.clientHeight; if (!l || !ht || mort) return;
    camera.aspect = l / ht; dist = Math.max(K.haut / 2 / TAN, K.large / 2 / TAN / camera.aspect); camera.updateProjectionMatrix(); rendu.setSize(l, ht, false); dessiner();
  }
  function boucle(t) {
    raf = 0; if (mort) return; const dt = avant ? Math.min(.05, (t - avant) / 1000) : 1 / 60; avant = t;
    doigt.lerp(cible, 1 - Math.exp(-7 * dt)); lueur *= Math.exp(-2.6 * dt); if (lueur < .004) lueur = 0;
    const repos = doigt.distanceTo(cible) < .002 && !lueur; if (repos) doigt.copy(cible); dessiner(); if (repos) avant = 0; else raf = requestAnimationFrame(boucle);
  }
  const reveiller = () => { if (!raf && !mort && !conserver) raf = requestAnimationFrame(boucle); };
  const garde = new ResizeObserver(() => { if (!toile.isConnected) dispose(); else mesurer(); }), perdu = e => { e.preventDefault(); dispose(); echec(); }; toile.addEventListener('webglcontextlost', perdu);
  function dispose() {
    if (mort) return; mort = true; cancelAnimationFrame(raf); garde.disconnect(); toile.removeEventListener('webglcontextlost', perdu);
    for (const t of textures) t.dispose(); scene.traverse(o => { o.geometry?.dispose(); o.material?.dispose?.(); }); rendu.dispose(); rendu.forceContextLoss();
  }
  if (conserver) lueur = 0; mesurer(); garde.observe(toile); reveiller();
  return {
    dispose, regarder(x, y) { cible.set(borne(x, -1, 1), borne(y, -1, 1)); reveiller(); },
    marquer(p) { if (mort || p === part) return; part = p; ruban.geometry.dispose(); ruban.geometry = signet(h, p); dessiner(); },
    get images() { return rendu.info.render.frame; },
    dalle(img) { if (mort || !img) return; const t = motif(img); rendu.initTexture(t); pierre.roche.value = t; dessiner(); },      // la pierre nette remplace son aperçu
    // La place du livre à l'écran, pour que le lecteur l'ouvre exactement là
    depart(L, H) { doigt.set(0, 0); cible.set(0, 0); lueur = 0; dessiner(); const r = toile.getBoundingClientRect(); return { ...pose(), reflet: 0, zoom: r.height / H, ox: r.left + r.width / 2 - L / 2, oy: r.top + r.height / 2 - H / 2 }; }
  };
}
