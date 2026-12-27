// Les rayonnages de la bibliothèque : une niche de tadelakt, une tablette de noyer, des reliures en cuir de chèvre dorées à chaud.
// Au repos, chaque niche a sa toile, posée exactement sous les boutons de la page : le toucher, le clavier et le lecteur d'écran passent par eux.
// Un livre choisi sort dans une seconde toile, sur toute la page : la caméra l'accompagne jusqu'au travertin, puis tout revient au millimètre.
// Une image n'est calculée que si quelque chose bouge. Unité : un pixel de la page, soit 1,4 mm de livre.
import {
  BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, CylinderGeometry, DataTexture, DirectionalLight, DoubleSide, ExtrudeGeometry, Group, LinearFilter,
  LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, MirroredRepeatWrapping, NeutralToneMapping, NoBlending, PCFShadowMap, Path, PerspectiveCamera, PlaneGeometry,
  PMREMGenerator, Quaternion, RepeatWrapping, Scene, Shape, ShapeGeometry, SphereGeometry, SRGBColorSpace, Texture, Vector2, Vector3, WebGLRenderer
} from 'three';

const LOIN = 640, OEIL = 26, COTE = -120, FOND = 134, HAUT = 168, PROF = 114, PLANCHE = 12, SAILLIE = 15, BORD = 15, DESSUS = 8, SOCLE = 22;      // SOCLE : le travertin aperçu sous la tablette
const PLAT = 2.4, CHASSE = 1.9, MORS = 9, NB = 14, DUREE_OUVRIR = 3.3, SEUIL = .13;                                                                                   // épaisseur des plats, débord sur le papier (2,7 mm), charnière
const borne = (x, a, b) => Math.min(b, Math.max(a, x)), mel = (a, b, t) => a + (b - a) * t, doux = t => (t = borne(t, 0, 1), t * t * t * (t * (6 * t - 15) + 10)), X = new Vector3(1, 0, 0), Y = new Vector3(0, 1, 0);
const hasard = g => () => ((g = Math.imul(g ^ g >>> 15, 1 | g), g ^= g + Math.imul(g ^ g >>> 7, 61 | g), (g ^ g >>> 14) >>> 0) / 4294967296);      // hasard fixe : la même matière à chaque ouverture
const toile = (l, h, f) => { const c = document.createElement('canvas'); c.width = Math.round(l); c.height = Math.round(h); f(c.getContext('2d', { willReadFrequently: true }), c.width, c.height); return c; };
const photos = new Map(), photo = src => { if (!photos.has(src)) photos.set(src, chercher(src).catch(e => { photos.delete(src); throw e; })); return photos.get(src); };      // une photographie n'est lue qu'une fois
const chercher = src => new Promise((ok, non) => { const i = new Image(); i.onload = () => i.decode().catch(() => {}).then(() => ok(i)); i.onerror = non; i.src = src; });

// ── DORURE ── rouge : la feuille d'or ; vert : la profondeur de la frappe. Le titre est écrit par la police de l'app, jamais dans une image.
const MOTIFS = {                                           // un dessin par collection, posé dans une case de côté 1
  coran: c => { for (const [r, p] of [[.46, 1], [.2, 0]]) { c.beginPath(); c.moveTo(.5 - r, .5); c.lineTo(.5, .5 - r); c.lineTo(.5 + r, .5); c.lineTo(.5, .5 + r); c.closePath(); p ? c.stroke() : c.fill(); } for (const y of [.1, .9]) point(c, 0, y, .055); },
  tafsir: c => { for (const a of [0, Math.PI / 4]) { c.save(); c.translate(.5, .5); c.rotate(a); c.strokeRect(-.27, -.27, .54, .54); c.restore(); } point(c, .5, .5, .09); trait(c, 0, .5, .1, .5); trait(c, .9, .5, 1, .5); },
  hadith: c => { c.beginPath(); for (let i = 0; i <= 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; c[i ? 'lineTo' : 'moveTo'](.5 + Math.cos(a) * .44, .5 + Math.sin(a) * .44); } c.stroke(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6; trait(c, .5 + Math.cos(a) * .2, .5 + Math.sin(a) * .2, .5 + Math.cos(a) * .44, .5 + Math.sin(a) * .44); } c.beginPath(); c.arc(.5, .5, .2, 0, 7); c.stroke(); point(c, .5, .5, .07); },
  fiqh: c => { c.strokeRect(.14, .14, .72, .72); c.beginPath(); c.moveTo(.5, .14); c.lineTo(.5, .36); c.moveTo(.5, .64); c.lineTo(.5, .86); c.moveTo(.14, .5); c.lineTo(.36, .5); c.moveTo(.64, .5); c.lineTo(.86, .5); c.stroke(); c.fillRect(.42, .42, .16, .16); },
  sira: c => { for (const r of [.5, .3]) { c.beginPath(); c.arc(.5, .94, r, Math.PI, 0); c.stroke(); } point(c, .5, .84, .07); point(c, 0, .16, .06); },
  ethique: c => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; c.beginPath(); c.ellipse(.5 + Math.cos(a) * .21, .5 + Math.sin(a) * .21, .2, .1, a, 0, 7); c.stroke(); } trait(c, 0, .12, 0, .88); point(c, .5, .5, .06); }
};
function point(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function trait(c, a, b, d, e) { c.beginPath(); c.moveTo(a, b); c.lineTo(d, e); c.stroke(); }
const peauDe = (c, a) => { const t = { h: 0, s: 0, l: 0 }, k = new Color(c); k.getHSL(t); return k.setHSL(t.h + (a() - .5) * .014, t.s * .70, t.l * (1 + (a() - .5) * .20)); };
const FEUILLE = 'rgb(255,190,0)', FROID = 'rgb(0,150,0)';
function lignes(c, texte, large) { const l = []; for (const m of texte.split(' ')) { const e = l.length ? l.at(-1) + ' ' + m : m; if (l.length && c.measureText(e).width <= large) l[l.length - 1] = e; else l.push(m); } return l; }
// Le plus grand corps qui tient dans la place, en gardant les mots entiers
function composer(c, o, l, h, max, min, inter, lig = 6) { for (let t = max; ; t -= .5) { c.font = `${t}px ${o.police}`; const L = lignes(c, o.titre, l); if (t <= min || (L.length <= lig && L.length * t * inter <= h && L.every(x => c.measureText(x).width <= l))) return { t, L }; } }
function ecrire(c, { t, L }, x, y, inter, o) { c.font = `${t}px ${o.police}`; L.forEach((m, i) => c.fillText(m, x, y + (i - (L.length - 1) / 2) * t * inter)); }
function frise(c, motif, x, y, l, h) { const long = Math.max(l, h), e = Math.min(l, h), n = Math.max(1, Math.round(long / e)), p = long / n; for (let i = 0; i < n; i++) { c.save(); if (l >= h) { c.translate(x + i * p, y); c.scale(p, e); } else { c.translate(x + e, y + i * p); c.rotate(Math.PI / 2); c.scale(p, e); } c.lineWidth = .1; motif(c); c.restore(); } }
// Une seule image par livre : le plat à gauche (PROF), le dos à droite (arc)
const NERVURES = [-.425, -.29, .29, .425];
const decor = (o, k) => toile((PROF + o.arc) * k, o.h * k, (c, l, hp) => {
  const H = o.h, M = MOTIFS[o.r] || MOTIFS.tafsir; c.fillStyle = '#000'; c.fillRect(0, 0, l, hp); c.scale(k, k); c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.lineJoin = 'round';
  const cadre = (x, y, w, h, e, f) => { c.strokeStyle = f; c.lineWidth = e; c.strokeRect(x, y, w, h); };
  // Le plat : deux filets, une frise étroite, un filet à froid ; le reste est du cuir
  const x0 = 6.5, x1 = PROF - MORS - 5, w = x1 - x0, b = 5.4; cadre(x0, 6.5, w, H - 13, .75, FEUILLE); cadre(x0 + b + 1.4, 7.9 + b, w - 2 * b - 2.8, H - 15.8 - 2 * b, .55, FEUILLE); cadre(x0 + b + 5.2, 11.7 + b, w - 2 * b - 10.4, H - 23.4 - 2 * b, 1, FROID);
  c.strokeStyle = c.fillStyle = FEUILLE; const a = x0 + .7, d = b, B = 7.2, bas = H - 7.2 - d, dr = x1 - .7 - d;
  frise(c, M, a + d, B, dr - a - d, d); frise(c, M, a + d, bas, dr - a - d, d); frise(c, M, a, B + d, d, bas - B - d); frise(c, M, dr, B + d, d, bas - B - d);
  for (const [x, y] of [[a, B], [dr, B], [a, bas], [dr, bas]]) { c.save(); c.translate(x, y); c.scale(d, d); c.lineWidth = .1; c.strokeRect(.18, .18, .64, .64); point(c, .5, .5, .14); c.restore(); }
  const cx = (x0 + x1) / 2;
  if (o.r === 'coran') {                                   // le médaillon n'appartient qu'au Coran
    const r1 = 30; for (const [r, e] of [[r1, .7], [r1 - 5.4, .55]]) { c.lineWidth = e; c.beginPath(); c.arc(cx, H / 2, r, 0, 7); c.stroke(); } const n = 32; for (let i = 0; i < n; i++) { c.save(); c.translate(cx, H / 2); c.rotate(i * 2 * Math.PI / n); c.translate(-2.6, -r1 + .5); c.scale(5.2, 4.4); c.lineWidth = .11; M(c); c.restore(); }
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(cx, H / 2 + s * 34); c.lineTo(cx + 1.7, H / 2 + s * 37); c.lineTo(cx, H / 2 + s * 40); c.lineTo(cx - 1.7, H / 2 + s * 37); c.fill(); } ecrire(c, composer(c, o, 38, 38, 17, 9, 1.35, 3), cx, H / 2, 1.35, o);
  } else { const T = composer(c, o, w - 2 * b - 20, 62, 21, 8, 1.5, 4); ecrire(c, T, cx, H * .47, 1.5, o); c.lineWidth = .5; const y = H * .47 + T.L.length * T.t * .75 + 9; trait(c, cx - 13, y, cx - 4, y); trait(c, cx + 4, y, cx + 13, y); c.save(); c.translate(cx - 2.8, y - 2.8); c.scale(5.6, 5.6); c.lineWidth = .1; M(c); c.restore(); }
  // Le dos : des filets de part et d'autre des nervures, un ornement en tête et en pied, le titre au calme
  const sx = PROF, s0 = o.arc / 2 + sx, vu = o.l * .9, net = Math.min(o.arc - 2 * o.mors, o.arc); c.save(); c.beginPath(); c.rect(sx + o.mors + .5, 0, net - 1, H); c.clip(); c.strokeStyle = c.fillStyle = FEUILLE;
  for (const n of NERVURES) for (const s of [-1, 1]) { c.lineWidth = .7; const y = H * (.5 - n) + s * 3.5; trait(c, sx, y, sx + o.arc, y); } for (const y of [4.6, H - 4.6]) { c.lineWidth = .7; trait(c, sx, y, sx + o.arc, y); }
  for (const n of [-.357, .357]) { const e = Math.min(11, vu * .42); c.save(); c.translate(s0 - e / 2, H * (.5 - n) - e / 2); c.scale(e, e); c.lineWidth = .075; M(c); c.restore(); }
  const place = H * .58 - 12, droit = composer(c, o, vu * .86, place, 22, 5, 1.42, 4), couche = composer(c, o, place, vu * .86, 25, 7, 1.12, 2);
  if (droit.t >= 12.5 || droit.t >= couche.t * .82) ecrire(c, droit, s0, H / 2, 1.42, o); else { c.translate(s0, H / 2); c.rotate(Math.PI / 2); ecrire(c, couche, 0, -couche.t * .04, 1.12, o); }
  c.restore();
});

// ── RELIURE ── repère du livre fermé, posé à plat : x vers le dos, y vers la tête, z vers le premier plat (le sens arabe : le dos est à droite)
const adopter = (g, uv, deco) => { g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); g.setAttribute('deco', new BufferAttribute(new Float32Array(deco), 2)); return g; };
function grille(nu, nv, f) {                               // surface paramétrée ; f rend [x, y, z, grainU, grainV, decorU, decorV]
  const P = [], U = [], D = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = f(i / nu, j / nv, i, j); P.push(q[0], q[1], q[2]); U.push(q[3] || 0, q[4] || 0); D.push(q[5] ?? -1, q[6] ?? -1); if (i < nu && j < nv) { const a = j * (nu + 1) + i; I.push(a, a + 1, a + nu + 2, a, a + nu + 2, a + nu + 1); } }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); adopter(g, U, D); g.computeVertexNormals(); return g;
}
// Un plat : carton rigide gainé de cuir, coins adoucis, arêtes arrondies
function plaque(h, dos) {
  const l = PROF - MORS + 1.2, r = 3.4, e = .85, s = new Shape(), a = -PROF + e, b = -PROF + l - e, y = h / 2 - e; s.moveTo(a + r, -y); s.lineTo(b, -y); s.lineTo(b, y); s.lineTo(a + r, y); s.quadraticCurveTo(a, y, a, y - r); s.lineTo(a, -y + r); s.quadraticCurveTo(a, -y, a + r, -y);
  const g = new ExtrudeGeometry(s, { depth: PLAT - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelSegments: 4, curveSegments: 8 }); g.translate(0, 0, e - PLAT / 2);
  const p = g.attributes.position, n = g.attributes.normal, U = [], D = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), yy = p.getY(i), z = p.getZ(i), nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i)), nz = Math.abs(n.getZ(i)), dehors = dos ? n.getZ(i) < -.5 : n.getZ(i) > .5; U.push(x + (nx > nz && nx > ny ? z : 0), yy + (ny > nz && ny > nx ? z : 0)); D.push(dehors ? (x + PROF) : -1, yy + h / 2); }
  return lisser(adopter(g, U, D));
}
function lisser(g) {                                       // les arêtes arrondies d'une extrusion ont besoin de normales communes
  const p = g.attributes.position, n = g.attributes.normal, m = new Map(), v = new Vector3(), cle = i => `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`; for (let i = 0; i < p.count; i += 3) { const a = new Vector3().fromBufferAttribute(p, i), b = new Vector3().fromBufferAttribute(p, i + 1).sub(a), c = new Vector3().fromBufferAttribute(p, i + 2).sub(a); b.cross(c); for (let k = 0; k < 3; k++) { const q = cle(i + k); m.set(q, (m.get(q) || new Vector3()).add(b)); } }
  for (let i = 0; i < p.count; i++) { v.copy(m.get(cle(i))).normalize(); n.setXYZ(i, v.x, v.y, v.z); } return g;
}
// Le dos et ses deux mors : un creux de chaque côté, un arrondi, des nervures, des coiffes rabattues en tête et en pied
function profilDos(T) {
  const e = T / 2, bombe = borne(T * .24, 4.6, 10), P = [], creux = x => 2.5 * Math.exp(-(((x + 6) / 1.75) ** 2)), N = 12, A = 30;
  for (let i = 0; i <= N; i++) { const x = mel(-MORS - .4, -2.4, i / N); P.push([x, -e + creux(x), 0]); } for (let i = 1; i < A; i++) { const f = -Math.PI / 2 + Math.PI * i / A; P.push([-2.4 + (bombe + 2.4) * Math.cos(f), e * Math.sin(f), Math.cos(f)]); } for (let i = N; i >= 0; i--) { const x = mel(-MORS - .4, -2.4, i / N); P.push([x, e - creux(x), 0]); }
  let s = 0; P.forEach((p, i) => { if (i) s += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]); p[3] = s; }); return { P, arc: s, bombe, mors: P[N][3] };
}
function dos(o) {
  const { P, arc } = o.profil, H = o.h, R = 2.3, ys = []; for (let i = 0; i <= 5; i++) { const a = Math.PI * .5 * (1 - i / 5); ys.push([-H / 2 + R - R * Math.sin(a), R * (1 - Math.cos(a))]); } ys.unshift([-H / 2 + 1.2, 4.4], [-H / 2 + .25, 3.4]);
  const milieu = new Set(); for (let y = -H / 2 + R + 2; y < H / 2 - R - 1; y += 4) milieu.add(+y.toFixed(2)); for (const n of NERVURES) for (let d = -4.2; d <= 4.2; d += .7) milieu.add(+(n * H + d).toFixed(2)); const haut = ys.map(([y, r]) => [-y, r]).reverse(); for (const y of [...milieu].sort((a, b) => a - b)) ys.push([y, 0]); ys.push(...haut);
  const nor = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; });
  return grille(P.length - 1, ys.length - 1, (_, __, i, j) => { const [x, z, c, s] = P[i], [y, r] = ys[j]; let n = -r * (c > 0 ? 1 : .35); for (const q of NERVURES) n += 2.1 * Math.sqrt(c) * Math.exp(-(((y - q * H) / 1.8) ** 4)); return [x + nor[i][0] * n, y, z + nor[i][1] * n, s, y, PROF + arc - s, y + H / 2]; });
}
// Le bloc des feuillets : la gouttière est légèrement creusée. a, b : hauteurs du bloc entre les plats
function feuillets(H, a, b, gorge = 1) {
  const g = new BoxGeometry(1, 1, 1, 10, 1, 14), p = g.attributes.position, n = g.attributes.normal, U = [], D = [], x0 = -PROF + CHASSE, x1 = -3.2, h = H / 2 - CHASSE;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getZ(i) + .5, z = mel(a, b, v); p.setXYZ(i, mel(x0 + 2.4 * gorge * Math.sin(Math.PI * v), x1, u), p.getY(i) * 2 * h, z); U.push(Math.abs(n.getX(i)) > .5 ? p.getY(i) : p.getX(i), z); D.push(Math.abs(n.getZ(i)) > .5 ? 1 : 0, v); } g.computeVertexNormals(); return adopter(g, U, D);
}

// ── LUMIÈRE ET MATIÈRES ──
// L'abri : ce que les livres, la tablette, la niche et la pierre cachent de la lumière, mesuré à chaque image. Un livre qui sort emporte donc son ombre.
const ABRI = /* glsl */`
  uniform mat4 aM[${NB}]; uniform vec3 aD[${NB}]; uniform int aN; uniform vec2 aNiche; uniform float aSol; uniform int aMoi; varying vec3 vMonde;
  float dist(vec3 p, vec3 n) {
    float d = min(aNiche.x - abs(p.x) + step(0., p.z) * 1e4, min(p.z + aNiche.y, p.y - aSol));
    for (int i = 0; i < ${NB}; i++) { if (i >= aN) break; if (i == aMoi) continue; vec3 q = abs((aM[i] * vec4(p, 1.)).xyz) - aD[i]; d = min(d, length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.)); }
    return d;
  }
  vec2 abri(vec3 p, vec3 n) {
    float f = clamp(1. - dist(p + n * 2.2, n) / 2.2, 0., 1.), m = clamp(1. - dist(p + n * 8., n) / 8., 0., 1.), g = clamp(1. - dist(p + n * 30., n) / 30., 0., 1.);
    return vec2(clamp(1. - .62 * f - .40 * m - .30 * g, .03, 1.), 1. - .72 * f * f);
  }`;
const REPERE = /* glsl */`
  vec3 pencher(vec3 N, vec2 pente, vec2 uv, vec3 vue) {    // incline la normale selon la pente du relief, dans le repère du cuir
    vec3 a = dFdx(vue), b = dFdy(vue); vec2 s = dFdx(uv), t = dFdy(uv); vec3 p = cross(b, N), q = cross(N, a), T = p * s.x + q * t.x, B = p * s.y + q * t.y; float d = max(dot(T, T), dot(B, B));
    return d < 1e-12 ? N : normalize(N - (pente.x * T + pente.y * B) * inversesqrt(d));
  }`;
function tailler(m, abri, moi, { tete = '', couleur = '', rugueux = '', metal = '', normale = '', cire = '', eteint = '', fin = '', uniforms = {} }) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, abri, { aMoi: { value: moi } }, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 deco; varying vec2 vG, vD; varying vec3 vMonde, vNM, vL;').replace('#include <project_vertex>', '#include <project_vertex>\nvG = uv; vD = deco; vL = position; vMonde = (modelMatrix * vec4(transformed, 1.)).xyz; vNM = mat3(modelMatrix) * objectNormal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vG, vD; varying vec3 vNM, vL;' + ABRI + REPERE + tete)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + couleur).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + rugueux).replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n' + metal)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normale)
      .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n' + cire)
      .replace('#include <aomap_fragment>', 'vec2 ab = abri(vMonde, normalize(vNM) * faceDirection); vec3 tiede = mix(vec3(ab.x), pow(vec3(ab.x), vec3(.86, 1., 1.12)), .8); reflectedLight.indirectDiffuse *= tiede; reflectedLight.indirectSpecular *= mix(ab.x * ab.x, ab.x, .75); reflectedLight.directDiffuse *= ab.y; reflectedLight.directSpecular *= ab.y;' + eteint).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + fin);
  };
  m.customProgramCacheKey = () => couleur + rugueux + normale + fin; return m;
}
const CUIR = {
  tete: /* glsl */`
    uniform sampler2D tGrain, tDecor; uniform vec2 dTaille; uniform vec3 alea; float hG, or_, creux_; vec2 pente_;
    void peau() {
      vec2 g = mat2(cos(alea.z), sin(alea.z), -sin(alea.z), cos(alea.z)) * vG / 58. + alea.xy; vec4 a = texture2D(tGrain, g), b = texture2D(tGrain, vec2(-g.y, g.x) * .83 + .31); float m = smoothstep(.38, .62, texture2D(tGrain, g * .045 + .2).b);
      vec2 pa = a.xy * 2. - 1., pb = b.xy * 2. - 1.; pente_ = mix(pa, vec2(pb.y, -pb.x), m); pente_ = mat2(cos(alea.z), -sin(alea.z), sin(alea.z), cos(alea.z)) * pente_; hG = mix(a.b, b.b, m);
      float pli = vD.x > 0. && vD.x < ${PROF}. ? smoothstep(${(PROF - MORS - 7).toFixed(1)}, ${(PROF - MORS + 1).toFixed(1)}, vD.x) : 0.; if (pli > 0.) { vec4 c = texture2D(tGrain, vG / 58. * vec2(.34, 1.5) + alea.yx); pente_ += pli * vec2(0., 1.3) * (c.xy * 2. - 1.).y; }      // quelques plis courts près de la charnière
      or_ = 0.; creux_ = 0.; vec2 frappe = vec2(0.);
      if (vD.x > 0.) { vec2 u = vD / dTaille, e = vec2(.32) / dTaille; vec4 d = texture2D(tDecor, u); or_ = d.r; creux_ = d.g; frappe = vec2(texture2D(tDecor, u + vec2(e.x, 0.)).g - texture2D(tDecor, u - vec2(e.x, 0.)).g, texture2D(tDecor, u + vec2(0., e.y)).g - texture2D(tDecor, u - vec2(0., e.y)).g); if (vD.x > ${PROF}.) frappe.x *= -1.; }
      or_ *= mix(1., smoothstep(.10, .34, hG), .22);                                                              // la feuille prend moins bien au fond des pores
      pente_ = pente_ * mix(1.05, .20, creux_) - frappe * .8;
    }`,
  couleur: 'peau(); { float v = mix(.60, 1.10, smoothstep(.15, .8, hG)); diffuseColor.rgb *= v * (1. - .42 * creux_ * (1. - or_)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.87, .70, .44), or_); }',
  rugueux: 'roughnessFactor = mix(mix(.68, .50, smoothstep(.2, .85, hG)), .31 + .07 * hG, or_);', metal: 'metalnessFactor = or_ * .96;', normale: 'normal = pencher(normal, pente_, vG, -vViewPosition);', cire: 'material.specularColor += .042 * smoothstep(.1, .7, hG); material.specularColorBlended += .042 * smoothstep(.1, .7, hG) * (1. - or_);',
  eteint: 'if (vD.x > 0. && vD.x < 114.) { reflectedLight.directSpecular *= mix(.30, 1., or_); reflectedLight.indirectSpecular *= mix(.55, 1., or_); }'      // un plat est moins ciré que l’arrondi du dos
};
// Le papier : des cahiers de feuillets inégaux ; quelques lignes prennent la lumière
const cahiers = () => { const L = 64, H = 1024, d = new Uint8Array(L * H * 4), a = hasard(23), f = []; let reste = 0, ton = 0, ec = 0; for (let y = 0; y < H; y++) { if (reste-- <= 0) { reste = 18 + a() * 30 | 0; ton = a() * .16; ec = .5 + a() * .5; f.push([.30 + a() * .3, .2]); y && (f[f.length - 1][1] = 1); } else f.push([ec * (.62 + a() * .38), ton]); }
  const phase = Array.from({ length: H }, () => a() * 6.3); for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) { const i = (y * L + x) * 4, [h, t] = f[y], v = h + .16 * Math.sin(x / L * 6.283 + phase[y]) * a(); d[i] = borne(v, 0, 1) * 255; d[i + 1] = borne(1 - t * .5 - (h < .55 ? .28 : 0), 0, 1) * 255; d[i + 3] = 255; }
  const t = new DataTexture(d, L, H); Object.assign(t, { wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 8, needsUpdate: true }); return t; };
const PAPIER = {
  tete: 'uniform sampler2D tCahiers; uniform vec2 pEntre; vec4 cC;', couleur: 'cC = texture2D(tCahiers, vec2(vG.x / 90., vG.y / 150.)); { float bord = min(vD.y, 1. - vD.y) * pEntre.x, plein = vD.x; diffuseColor.rgb *= mix(vec3(mix(.50, 1.08, cC.g)), vec3(1.), plein) * mix(.42 + .58 * smoothstep(0., 3.2, bord), 1., max(plein, pEntre.y)); }',
  eteint: '{ float dos_ = clamp(-dot(normalize(vNM) * faceDirection, vec3(-.72, .46, .52)) + .64, 0., 1.); reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3(1., .95, .86) * dos_ * mix(.7 * pEntre.y, 1., vD.x) * .6; }',      // la lumière traverse une page levée
  normale: 'if (vD.x < .5) { float e = texture2D(tCahiers, vec2(vG.x / 90., vG.y / 150. + .0014)).r - texture2D(tCahiers, vec2(vG.x / 90., vG.y / 150. - .0014)).r; normal = pencher(normal, vec2(0., e * 1.3), vG, -vViewPosition); }'
};
// La page qu'on va lire : le texte de l'app est posé dessous, dans le même plan. Ici ne reste que l'ombre qui passe sur elle.
const PAGE = { ...PAPIER, tete: PAPIER.tete + 'uniform vec2 pPage;', fin: 'if (pPage.x > .5 && vD.x > .5 && vL.z > 0.) { float clair = dot(gl_FragColor.rgb, vec3(.299, .587, .114)); float a = clamp(1. - clair / .84, 0., .75) * pPage.y; gl_FragColor = vec4(vec3(.16, .11, .06) * a, a); }' };
const BOIS = { tete: 'uniform sampler2D tBois;', couleur: '{ vec3 b = texture2D(tBois, vec2(vG.x / 520. + .13, vG.y / 130.)).rgb; diffuseColor.rgb = b * vec3(1.30, 1.34, 1.36); }', rugueux: '{ float b = texture2D(tBois, vec2(vG.x / 520. + .13, vG.y / 130.)).g; roughnessFactor = mix(.50, .36, smoothstep(.04, .16, b)); }' };
const MUR = { tete: 'uniform sampler2D tMur; uniform float mVoile;', couleur: '{ vec3 b = texture2D(tMur, vG / vec2(390., 693.)).rgb; diffuseColor.rgb = b * vec3(1.0, .985, .955) * (1.06 - .12 * smoothstep(-260., 320., vMonde.x)); diffuseColor.a *= mVoile; }' };
const PIERRE = { tete: 'uniform sampler2D tPierre;', couleur: 'diffuseColor.rgb = texture2D(tPierre, vec2(vG.x / 400. + .5, vG.y / 533. + .16)).rgb * vec3(1.02, 1.0, .985);', rugueux: '{ float b = texture2D(tPierre, vec2(vG.x / 400. + .5, vG.y / 533. + .16)).g; roughnessFactor = mix(.75, .44, smoothstep(.35, .75, b)); }' };

// Une cour intérieure : une grande baie voilée à gauche, la pierre qui renvoie un peu de chaleur à droite
function piece(R) {
  const S = new Scene(), m = (c, i) => new MeshBasicMaterial({ color: new Color(c).multiplyScalar(i), side: DoubleSide }), pan = (l, h, x, y, z, ma) => { const e = new Mesh(new PlaneGeometry(l, h), ma); e.position.set(x, y, z); e.lookAt(0, 0, 0); S.add(e); };
  S.add(new Mesh(new SphereGeometry(20, 24, 16), m('#CFC6B6', .27))); pan(5.2, 12, -11, 4.5, 4.6, m('#FFFAF2', 15)); pan(.35, 12, -10.6, 4.4, 4.5, m('#6B5A48', .5)); pan(5, 9, 11, 1, 4, m('#F3E6D2', .95)); pan(26, 26, 0, -9, 4, m('#E6DAC6', .50)); pan(10, 4, 1, 11, 6, m('#FFF8EE', 1.5)); pan(8, 5, -4.5, 9, -7.5, m('#FFF6E8', 3.4));
  const G = new PMREMGenerator(R), e = G.fromScene(S, .015); G.dispose(); S.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); }); return e;
}
function pentes(img, n = 1024) {                           // le relief du grain : pentes en rouge et vert, hauteur en bleu
  const c = toile(n, n, x => x.drawImage(img, 0, 0, n, n)), x = c.getContext('2d'), I = x.getImageData(0, 0, n, n), d = I.data, h = new Uint8Array(n * n); for (let i = 0; i < h.length; i++) h[i] = d[i * 4];
  for (let y = 0; y < n; y++) for (let k = 0; k < n; k++) { const i = y * n + k, gx = h[y * n + (k + 1) % n] - h[y * n + (k + n - 1) % n], gy = h[(y + n - 1) % n * n + k] - h[(y + 1) % n * n + k]; d[i * 4] = borne(128 + gx * 1.5, 0, 255); d[i * 4 + 1] = borne(128 + gy * 1.5, 0, 255); d[i * 4 + 2] = h[i]; }
  return retourner(d, n);
}
// ── L'ATELIER ── une seule carte graphique pour les rayons et pour les livres de la liste : elle reste prête d'une vue à l'autre
const url = f => new URL(f, import.meta.url).href, SOURCES = ['rayons-matieres/grain.webp', 'rayons-matieres/noyer.webp', 'matiere/tadelakt-fin.webp', 'livre/travertin-apercu.webp'];
let atelier = null, relief_ = null;
export const preparer = () => Promise.all(SOURCES.map(f => photo(url(f))));
function ouvrirAtelier() {
  if (atelier) return atelier;
  const R = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' }), A = { R, gens: new Set(), T: null, env: null, tPierre: { value: null }, nette: false }; if (!R.capabilities.isWebGL2) { R.dispose(); throw new Error('WebGL2'); }
  R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap; R.toneMapping = NeutralToneMapping; R.toneMappingExposure = 1; R.setClearColor(0, 0);
  R.domElement.addEventListener('webglcontextlost', () => { if (atelier !== A) return; atelier = null; for (const f of [...A.gens]) f(); });
  A.aniso = Math.min(8, R.capabilities.getMaxAnisotropy()); A.matiere = (img, plus) => Object.assign(new Texture(img), { wrapS: MirroredRepeatWrapping, wrapT: MirroredRepeatWrapping, colorSpace: SRGBColorSpace, anisotropy: A.aniso, needsUpdate: true }, plus);
  A.pret = preparer().then(([g, n, m, p]) => {
    if (atelier !== A) throw new Error('atelier fermé'); const gr = new DataTexture(relief_ ||= pentes(g), 1024, 1024); Object.assign(gr, { wrapS: RepeatWrapping, wrapT: RepeatWrapping, magFilter: LinearFilter, minFilter: LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: A.aniso, needsUpdate: true });
    A.T = { grain: gr, bois: A.matiere(n), mur: A.matiere(m), cahiers: cahiers() }; A.tPierre.value = A.matiere(p); A.env = piece(R);
  }); return atelier = A;
}
export function fermerAtelier() { const A = atelier; if (!A) return; atelier = null; for (const f of [...A.gens]) f(); if (A.T) Object.values(A.T).forEach(t => t.dispose()); A.tPierre.value?.dispose(); A.env?.dispose(); A.R.dispose(); A.R.forceContextLoss?.(); }
function agrandir(R, l, h) { const z = R.domElement; if (z.width < l || z.height < h) R.setSize(Math.max(z.width, l), Math.max(z.height, h), false); }

// Relie un livre : deux plats, un dos à nervures, des feuillets, des tranchefiles, puis la dorure
function relier({ A, garde, N, o, i, id, b, finesse }) {
  const T = A.T; o.profil = profilDos(o.l); Object.assign(o, { arc: o.profil.arc, mors: o.profil.mors }); const e = o.l / 2, G = new Group(), a = hasard(o.g), fin = { tDecor: { value: null }, tGrain: { value: T.grain }, dTaille: { value: new Vector2(PROF + o.arc, o.h) }, alea: { value: new Vector3(a(), a(), (a() - .5) * .8) } };
  const cuir = garde(tailler(new MeshStandardMaterial({ color: peauDe(o.cuir, a), roughness: .55, side: DoubleSide }), N.abri, i, { ...CUIR, uniforms: fin })), entre = { value: new Vector2(o.l - 2 * PLAT, 0) }, papier = garde(tailler(new MeshStandardMaterial({ color: '#EFE8D8', roughness: .92 }), N.abri, i, { ...PAPIER, uniforms: { tCahiers: { value: T.cahiers }, pEntre: entre } }));
  const m = (g, ma, p = G) => { const x = new Mesh(garde(g), ma); x.castShadow = x.receiveShadow = true; p.add(x); return x; }, v = { id, b, G, o, i, t: 0, but: 0, ouvert: 0, page: { value: new Vector2(0, 1) }, cadre: N, fin, entre, papier, m, a: hasard(o.g + 9), boite: { c: new Vector3((o.profil.bombe - PROF) / 2, 0, 0), d: new Vector3((o.profil.bombe + PROF) / 2, o.h / 2, e), a: new Vector3((o.profil.bombe * .35 + PROF) / 2, o.h / 2, e), ca: new Vector3((o.profil.bombe * .35 - PROF) / 2, 0, 0) } };
  const bas = m(plaque(o.h, true), cuir); bas.position.z = -e + PLAT / 2; v.Volet = new Group(); v.Volet.position.set(-6, 0, e - PLAT / 2); G.add(v.Volet); const haut = m(plaque(o.h, false), cuir, v.Volet); haut.position.x = 6;
  v.dos = m(dos(o), cuir); v.bloc = m(feuillets(o.h, -e + PLAT + .05, e - PLAT - .05), papier);
  for (const s of [-1, 1]) { const t = m(new CylinderGeometry(1.05, 1.05, o.l - 2 * PLAT - 1.5, 8, 1), N.fil); (v.fils ||= []).push(t); t.rotation.x = Math.PI / 2; t.position.set(-3.1, s * (o.h / 2 - CHASSE + .1), 0); }
  v.dorer = k => { const t = new CanvasTexture(decor(o, k)); t.anisotropy = A.aniso; t.wrapS = t.wrapT = 1001; fin.tDecor.value?.dispose(); fin.tDecor.value = garde(t); v.finesse = k; }; v.dorer(finesse); N.S.add(G); return v;
}
const abriVide = () => ({ aM: { value: Array.from({ length: NB }, () => new Matrix4()) }, aD: { value: Array.from({ length: NB }, () => new Vector3()) }, aN: { value: 0 }, aNiche: { value: new Vector2(1e4, 1e4) }, aSol: { value: -1e4 } });
const filDe = abri => tailler(new MeshStandardMaterial({ color: '#C8AE78', roughness: .8 }), abri, -1, { tete: '', couleur: 'diffuseColor.rgb = mix(vec3(.55,.42,.22), vec3(.06,.13,.10), step(.5, fract(vMonde.x * .45 + vMonde.z * .45 + vMonde.y * .1)));' });
const graine = id => [...id].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7);

// ── LES LIVRES DE LA LISTE ── chacun pivote doucement de gauche à droite, comme le Coran de sa fiche : même angle, même durée, même point de vue.
// Tous les livres visibles sont tirés sur une seule planche, puis copiés chacun dans sa toile. L'image fixe de la page reste dessous jusqu'à la première.
export function creerVolumes({ pixels, vu = () => true, echec = () => {} }) {
  const A = ouvrirAtelier(), R = A.R, S = new Scene(), abri = abriVide(), fil = filDe(abri), cam = new PerspectiveCamera(30, 1, 10, 3000), lampe = new DirectionalLight('#FFF8EE', 1.9), tout = new Map(), N = { S, abri, fil };
  const DUREE = 9, ANGLE = .36, TANGAGE = .43, LACET = -.085, TAN = Math.tan(Math.PI / 12); let mort = false, raf = 0, avant = 0, lents = 0, fige = false; lampe.position.set(-420, 330, 560); S.add(lampe);
  const oeil = new IntersectionObserver(l => { for (const e of l) { const x = tout.get(e.target); if (!x) continue; if (!e.target.isConnected) { oublier(e.target); continue; } x.vu = e.isIntersecting; if (x.vu) x.neuf = true; } if (!raf && !mort) raf = requestAnimationFrame(pas); }, { rootMargin: '60px' });
  function monter(x) {
    const jeter = [], garde = q => (jeter.push(q), q), c = x.c, d = c.dataset, l = c.clientWidth, h = c.clientHeight; if (!l) return false; c.width = Math.round(l * pixels); c.height = Math.round(h * pixels);
    const g = graine(d.id), o = { r: d.r, l: +d.ep, h: HAUT, cuir: getComputedStyle(c).getPropertyValue('--cuir').trim() || '#123F35', titre: d.titre, police: getComputedStyle(c).fontFamily, g };
    x.v = relier({ A, garde, N, o, i: 0, id: d.id, b: c, finesse: borne(c.height / HAUT * 1.7, 2.4, 6) }); x.v.G.visible = false; x.jeter = jeter; x.pivot = new Group(); S.add(x.pivot); x.pivot.add(x.v.G); x.v.G.position.copy(x.v.boite.c).negate(); x.x = c.getContext('2d'); x.duree = DUREE * (.94 + (hasard(g)() * .12)); x.temps = 0; return true;
  }
  const demonter = x => { if (!x.v) return; S.remove(x.pivot); x.jeter.forEach(q => q.dispose()); x.v = null; };
  function oublier(c) { const x = tout.get(c); if (x) { oeil.unobserve(c); demonter(x); tout.delete(c); } }
  function tirer(l) {
    const W = Math.max(...l.map(x => x.c.width)), H = Math.max(...l.map(x => x.c.height)), n = Math.max(1, Math.min(l.length, Math.floor(2048 / W))), m = Math.ceil(l.length / n), z = R.domElement; agrandir(R, W * n, H * m); R.shadowMap.enabled = false; R.setScissorTest(true); S.environment = A.env.texture;
    l.forEach((x, i) => {
      const { width: w, height: h } = x.c, cx = i % n * W, cy = Math.floor(i / n) * H, B = x.v.boite.d; x.pivot.rotation.y = ANGLE * Math.sin(x.temps / x.duree * 2 * Math.PI); x.v.G.visible = true;
      cam.aspect = w / h; const r = Math.max(B.y * 1.24 / TAN, B.x * 1.36 / TAN / cam.aspect); cam.position.set(Math.sin(LACET) * Math.cos(TANGAGE) * r, -Math.sin(TANGAGE) * r, Math.cos(TANGAGE) * Math.cos(LACET) * r); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
      R.setViewport(cx, cy, w, h); R.setScissor(cx, cy, w, h); R.render(S, cam); x.v.G.visible = false;
    });
    l.forEach((x, i) => { const { width: w, height: h } = x.c, c = x.x; c.clearRect(0, 0, w, h); ombre(c, w, h, x.pivot.rotation.y); c.drawImage(z, i % n * W, z.height - Math.floor(i / n) * H - h, w, h, 0, 0, w, h); if (!x.c.classList.contains('pret')) x.c.classList.add('pret'); x.neuf = false; });
    R.shadowMap.enabled = true;
  }
  // L'ombre du livre sur le tadelakt, vers la droite ; elle s'élargit un peu quand il tourne
  function ombre(c, w, h, a) { c.save(); c.translate(w * (.55 + a * .05), h * .90); c.scale(w * (.44 - Math.abs(a) * .06), h * .075); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, 'rgba(48,34,22,.42)'); g.addColorStop(.55, 'rgba(48,34,22,.16)'); g.addColorStop(1, 'rgba(48,34,22,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }
  function pas(t) {
    raf = 0; if (mort || !A.env) return; const l = [...tout.values()].filter(x => x.vu); if (!l.length) { avant = 0; return; } if (!vu()) { avant = 0; raf = requestAnimationFrame(pas); return; }
    const dt = avant ? (t - avant) / 1000 : 0; avant = t; if (dt > .07 && dt < .5) lents++; else if (lents) lents -= .5; if (lents > 45) fige = true;                              // l'appareil peine : les livres s'arrêtent, tels quels
    let montes = 0; for (const x of l) if (!x.v && montes < 2) { try { if (monter(x)) montes++; } catch (e) { console.warn('[volumes]', e); return dispose(), echec(); } } if (montes) lents = 0;
    const p = l.filter(x => x.v && (!fige || x.neuf)); for (const x of p) if (!fige) x.temps += Math.min(.05, dt); if (p.length) tirer(p);
    const loin = [...tout.values()].filter(x => x.v && !x.vu); if (loin.length > 14) demonter(loin[0]);
    if (!fige || l.some(x => !x.v)) raf = requestAnimationFrame(pas);
  }
  const perdu = () => { dispose(); echec(); }; A.gens.add(perdu); A.pret.then(() => { if (!mort && !raf) raf = requestAnimationFrame(pas); }).catch(perdu);
  function dispose() { if (mort) return; mort = true; A.gens.delete(perdu); cancelAnimationFrame(raf); oeil.disconnect(); for (const x of tout.values()) { demonter(x); x.c.classList.remove('pret'); } tout.clear(); fil.dispose(); }
  return { dispose, suivre(z) { for (const c of tout.keys()) if (!c.isConnected && !c.dataset.garde) oublier(c); for (const c of z.querySelectorAll('canvas.lv-vol')) if (!tout.has(c)) { tout.set(c, { c, vu: false }); oeil.observe(c); } }, essai: { poser(temps) { fige = true; for (const x of tout.values()) x.temps = temps * x.duree; const l = [...tout.values()].filter(x => x.v); if (l.length) tirer(l); }, etat: () => ({ fige, lents, montes: [...tout.values()].filter(x => x.v).length, vus: [...tout.values()].filter(x => x.vu).length }) } };
}
const retourner = (d, n) => { const r = new Uint8Array(d.length), l = n * 4; for (let y = 0; y < n; y++) r.set(d.subarray(y * l, y * l + l), (n - 1 - y) * l); return r; };

export function creerRayons({ zone, defile, pixels, echec, libre = () => 0 }) {
  const A = ouvrirAtelier(), R = A.R, perdu = () => { if (!mort) echec(); }; A.gens.add(perdu);
  const jeter = [], garde = x => (jeter.push(x), x), niches = [], livres = new Map();
  let mort = false, image_ = 0, tire = null, avant = 0, tour = null, T = null, env = null, lent = 0; const vie = new AbortController();
  const { tPierre } = A;
  const charger = async () => { await A.pret; if (mort) return; T = A.T; env = A.env; zone.querySelectorAll('.lv-niche').forEach(n => oeil.observe(n)); };
  const livre = (b, N, o, i) => relier({ A, garde, N, o, i, id: b.dataset.id, b, finesse: 4.5 });

  function batir(sec) {
    const P = sec.querySelector('.lv-planche'), rp = P.getBoundingClientRect(), W = Math.round(rp.width), H = Math.round(rp.height), S = new Scene(), C = document.createElement('canvas'); C.className = 'lv-toile'; C.setAttribute('aria-hidden', 'true'); C.width = Math.round((W + 2 * BORD) * pixels); C.height = Math.round((H + DESSUS + SOCLE) * pixels);
    const bas = -H / 2 + PLANCHE, sol = -H / 2 - .1, abri = { aM: { value: Array.from({ length: NB }, () => new Matrix4()) }, aD: { value: Array.from({ length: NB }, () => new Vector3()) }, aN: { value: 1 }, aNiche: { value: new Vector2(W / 2, FOND) }, aSol: { value: sol } };
    const cam = new PerspectiveCamera(); cam.updateProjectionMatrix = () => {}; S.environment = env.texture; S.environmentIntensity = 1;
    const ma = (couleur, r, d, u, plus) => garde(tailler(new MeshStandardMaterial({ color: couleur, roughness: r, ...plus }), abri, -1, { ...d, uniforms: u })), voile = { value: 1 }, mMur = ma('#fff', .6, MUR, { tMur: { value: T.mur }, mVoile: { value: 1 } }, { side: DoubleSide });
    // La niche : bords arrondis à la taloche, fond qui rejoint les joues sans arête
    const ray = Math.min(W / 2 - 1, H * .55, sec.classList.contains('lv-face') ? 120 : 70), contour = f => { f.moveTo(-W / 2, bas - 2); f.lineTo(-W / 2, H / 2 - ray); f.bezierCurveTo(-W / 2, H / 2 - ray * .42, -W / 2 + ray * .42, H / 2, -W / 2 + ray, H / 2); f.lineTo(W / 2 - ray, H / 2); f.bezierCurveTo(W / 2 - ray * .42, H / 2, W / 2, H / 2 - ray * .42, W / 2, H / 2 - ray); f.lineTo(W / 2, bas - 2); return f; };
    const pts = contour(new Path()).getSpacedPoints(90), nor = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y); return [-(b.y - a.y) / l, (b.x - a.x) / l]; }), cum = [0]; pts.forEach((p, i) => { if (i) cum.push(cum[i - 1] + p.distanceTo(pts[i - 1])); });
    const prof = []; for (let k = 0; k <= 7; k++) { const a = k / 7 * Math.PI / 2; prof.push([6 * (1 - Math.sin(a)), -6 * (1 - Math.cos(a))]); } for (let k = 0; k <= 10; k++) { const a = k / 10 * Math.PI / 2; prof.push([-26 * (1 - Math.cos(a)), -(FOND - 26) - 26 * Math.sin(a)]); }
    const objet = (g, mat, porte = false) => { const x = new Mesh(garde(g), mat); x.receiveShadow = true; x.castShadow = porte; S.add(x); return x; }, plan = (g, f) => { const p = g.attributes.position, U = []; for (let i = 0; i < p.count; i++) U.push(...f(p.getX(i), p.getY(i), p.getZ(i))); return adopter(g, U, U); };
    objet(grille(pts.length - 1, prof.length - 1, (_, __, i, j) => { const [r, z] = prof[j]; return [pts[i].x + nor[i][0] * r, pts[i].y + nor[i][1] * r, z, cum[i], z]; }), mMur); const f = objet(plan(new ShapeGeometry(contour(new Shape()), 24), (x, y) => [x + 200, y + 300]), mMur); f.position.z = -FOND;
    const large = 1500, facade = new Shape(); facade.moveTo(-large, sol); facade.lineTo(large, sol); facade.lineTo(large, large); facade.lineTo(-large, large); facade.closePath(); facade.holes.push(new Path(pts.map((p, i) => new Vector2(p.x + nor[i][0] * 6, p.y + nor[i][1] * 6)).concat(new Vector2(W / 2 + 6, bas - 4), new Vector2(-W / 2 - 6, bas - 4)))); const gF = plan(new ShapeGeometry(facade, 1), (x, y) => [x + 195, y + 420]);
    const mur = objet(gF, mMur, true), trou = objet(gF, garde(new MeshBasicMaterial({ colorWrite: false, side: DoubleSide })), true); trou.renderOrder = -1; trou.receiveShadow = false;      // au repos, le mur est celui de la page : il cache et porte ombre sans être dessiné
    // La tablette de noyer, chants adoucis ; dessous, le travertin
    const ts = new Shape(), lt = W / 2 + 4, pt = FOND + SAILLIE; ts.moveTo(-lt, 0); ts.lineTo(lt, 0); ts.lineTo(lt, pt); ts.lineTo(-lt, pt); ts.closePath(); const gT = new ExtrudeGeometry(ts, { depth: PLANCHE - 2.4, bevelEnabled: true, bevelThickness: 1.2, bevelSize: 1.2, bevelOffset: -1.2, bevelSegments: 3 }); gT.rotateX(Math.PI / 2); gT.translate(0, bas - 1.2, -FOND);
    objet(lisser(plan(gT, (x, y, z) => [x + 300, z * .9 + y])), ma('#fff', .45, BOIS, { tBois: { value: T.bois } }), true); abri.aM.value[0].makeTranslation(0, -(bas - PLANCHE / 2), (FOND - SAILLIE) / 2); abri.aD.value[0].set(lt, PLANCHE / 2, pt / 2);
    const gS = new PlaneGeometry(2 * large, 1100); gS.rotateX(-Math.PI / 2); gS.translate(0, sol, 550.5); objet(plan(gS, (x, y, z) => [x, -z]), ma('#fff', .6, PIERRE, { tPierre }));
    const L = new DirectionalLight('#FFF8EE', 1.9); L.castShadow = true; L.shadow.mapSize.set(2048, 2048); L.shadow.radius = 9; L.shadow.bias = -.0006; L.shadow.normalBias = .55; S.add(L, L.target);
    const N = { sec, P, W, H, S, cam, C, L, facade(oui) { mur.visible = oui; trou.visible = !oui; }, voile, abri, bas, sol, x: C.getContext('2d'), vu: false, sale: true, livres: [], fil: null }; N.fil = garde(filDe(abri));
    const B = [...P.querySelectorAll('.lv-tome')], serie = ['hadith'].includes(sec.dataset.r);
    B.forEach((b, i) => {
      const r = b.getBoundingClientRect(), t = b.querySelector('.lv-ti'), st = getComputedStyle(b), face = sec.classList.contains('lv-seul'), g = graine(b.dataset.id), a = hasard(g), l = face ? epaisseur(b) : r.width + 2.4;      // les tomes voisins se touchent
      const o = { r: sec.dataset.r, l, h: serie || face ? HAUT : HAUT * (.945 + .055 * a()), x: r.left + r.width / 2 - rp.left - W / 2, retrait: 5 + (i % 3 === 1 ? 1.5 + a() * 2.7 : a() * .8), cuir: st.getPropertyValue('--cuir').trim() || '#123F35', titre: t.textContent, police: getComputedStyle(t).fontFamily, g, face };
      const v = livre(b, N, o, i + 1); N.livres.push(v); livres.set(v.id, v); placer(v);
    });
    // Deux serre-livres de laiton satiné tiennent les bouts du rayon
    if (!sec.classList.contains('lv-seul') && B.length) { const lai = ma('#D2B67E', .42, {}, {}, { metalness: .72 }), x0 = N.livres[0].o.x - N.livres[0].o.l / 2, d = N.livres.at(-1), x1 = d.o.x + d.o.l / 2; for (const [x, s] of [[x0, -1], [x1, 1]]) { const p = new Shape(), h = 38, q = 34; p.moveTo(-q, 0); p.lineTo(q, 0); p.lineTo(q, h - 12); p.quadraticCurveTo(q, h, q - 12, h); p.lineTo(-q + 12, h); p.quadraticCurveTo(-q, h, -q, h - 12); p.closePath(); const g = new ExtrudeGeometry(p, { depth: 1.1, bevelEnabled: true, bevelThickness: .3, bevelSize: .3, bevelOffset: -.3, bevelSegments: 2 }); g.rotateY(Math.PI / 2); g.translate(s > 0 ? .35 : -1.75, 0, 0); objet(plan(g, (a, b, c) => [c, b]), lai, true).position.set(x, bas, -56); } }
    abri.aN.value = N.livres.length + 1; eclairer(N, 0); P.prepend(C); niches.push(N); return N;
  }
  const epaisseur = b => parseFloat(getComputedStyle(b).getPropertyValue('--ep')) || 34;
  function eclairer(N, t) { const k = Math.max(N.W, N.H) * .5 + 60 + t * 130, c = N.L.shadow.camera, z = t * 90; N.L.position.set(-620, 400 + N.bas, 470 + z); N.L.target.position.set(0, N.bas + 40 - t * 40, z - 30); N.L.target.updateMatrixWorld(); if (c.right !== k) { Object.assign(c, { left: -k, right: k, top: k, bottom: -k, near: 200, far: 1500 }); c.updateProjectionMatrix(); } }

  // ── LE GESTE ── t : 0 rangé, .42 dégagé dans l'axe de sa profondeur, 1 posé sur le travertin
  const q0 = new Quaternion(), q1 = new Quaternion(), qa = new Quaternion(), p0 = new Vector3(), p1 = new Vector3(), m4 = new Matrix4(), u = new Vector3(1, 1, 1);
  function placer(v) {
    const { o, G, cadre: N, boite: B } = v, s = doux(v.t / .44), r = doux((v.t - .36) / .64), av = doux((v.t - .30) / .50), chute = doux((v.t - .46) / .54);
    if (o.face) { q0.setFromAxisAngle(Y, -.58); p0.copy(B.c).applyQuaternion(q0).negate(); p0.y = N.bas + o.h / 2; p0.z += -60 + s * 108; } else { q0.setFromAxisAngle(Y, -Math.PI / 2); p0.set(o.x, N.bas + o.h / 2, -o.retrait - o.profil.bombe + s * (PROF + 9)); }
    const lacet = mel(.30 + (v.lacet || 0), 0, suivi(v.ouvert / .6)); q1.setFromAxisAngle(X, -Math.PI / 2).premultiply(qa.setFromAxisAngle(Y, lacet)); p1.copy(B.c).applyQuaternion(q1).negate(); p1.y = N.sol + o.l / 2 + .15; p1.z += SAILLIE + o.h / 2 + 62;
    G.quaternion.slerpQuaternions(q0, q1, r); G.position.set(mel(p0.x, p1.x, av), mel(p0.y, p1.y, chute) + 22 * Math.sin(Math.PI * r) * (1 - r * .4), mel(p0.z, p1.z, av)); G.updateMatrixWorld();
    m4.compose(p0.copy(B.ca).applyMatrix4(G.matrixWorld), G.quaternion, u).invert(); N.abri.aM.value[v.i].copy(m4); N.abri.aD.value[v.i].copy(B.a);
    ouvrirPlat(v);
  }
  // L'ouverture : la couverture, puis une seule feuille, tournée sans hâte. Elle part de la couture, se courbe, prend du retard au bord libre et se couche sur la garde.
  // Sous elle, la page à lire. La caméra avance pendant ce temps, sans jamais reculer, jusqu'à ce que cette page soit l'écran.
  const COUVRE = .46, PART = .17, TOURNE = .62, FEUILLES = [.08, .22], FEUILLE = .45;      // la garde, collée au plat et prise dans la couture, puis la feuille qui tourne
  const suivi = t => (t = borne(t, 0, 1), mel(t * t * (3 - 2 * t), doux(t), .55));
  function feuille() { const g = new BoxGeometry(1, 1, 1, 32, 6, 1), n = g.attributes.position.count; g.userData = { b: g.attributes.position.array.slice(), n: g.attributes.normal.array.slice() }; return adopter(g, new Float32Array(n * 2), new Float32Array(n * 2)); }
  const tranche = f => 2.4 * Math.sin(Math.PI * borne(f, 0, 1));      // la gouttière du bloc fermé
  function ouvrirPlat(v) {
    const { o } = v, a = v.ouvert, e = o.l / 2 - PLAT; if (!a && !v.cahiers) return;
    if (!v.cahiers) {
      v.cahiers = FEUILLES.map(() => v.m(feuille(), v.papier));
      v.reste = v.m(feuille(), garde(tailler(new MeshStandardMaterial({ color: '#EFE8D8', roughness: .92, transparent: true, blending: NoBlending }), v.cadre.abri, v.i, { ...PAGE, uniforms: { tCahiers: { value: A.T.cahiers }, pEntre: v.entre, pPage: v.page } })));
    }
    const w = a >= .002; v.bloc.visible = !w; for (const x of [...v.cahiers, v.reste]) x.visible = w; if (!w && !v.large) return; v.large = w; v.entre.value.y = doux(a * 5);
    // En s'ouvrant, le dos s'affaisse du côté du plat : les deux pages se rejoignent à la même hauteur
    const lu = FEUILLE, zc = e - lu, chute = Math.min(PLAT + 2 * lu, 1.85 * e), ecart = 3, fini = Math.PI + .92 * Math.asin(borne((o.l - PLAT - chute) / (PROF - 6), 0, .7)), baisse = q => doux((q - .7) / (fini - .7));
    const an = suivi(a / COUVRE) * fini, bas = baisse(an), creux = 0, H = o.h / 2 - CHASSE;
    v.Volet.rotation.y = an; v.Volet.position.set(-6 + ecart * bas, 0, o.l / 2 - PLAT / 2 - chute * bas); for (const f of v.fils) { f.scale.y = 1 - bas * chute / (2 * e); f.position.z = -bas * chute / 2; }
    // Les pages qui restent
    { const g = v.reste.geometry, P = g.attributes.position, B = g.userData.b, M = g.userData.n; for (let i = 0; i < P.count; i++) { const r = (.5 - B[i * 3]) ** 1.6, f = B[i * 3 + 2] + .5, z = mel(-e, zc, f), L = PROF - CHASSE - 5 - tranche((z + e) / (2 * e)), x = -5 - r * L, y = B[i * 3 + 1] * 2 * H, zz = z - f * creux * Math.exp(-r * L / 8); P.setXYZ(i, x, y, zz); peindreTranche(g, M, i, x, y, z); } achever(g); }
    let d0 = 0; v.cahiers.forEach((m, k) => {
      const d1 = d0 + FEUILLES[k], g = m.geometry, P = g.attributes.position, B = g.userData.b, M = g.userData.n, mou = k ? .95 : 0, coin = k ? .035 : 0, N = 32, lignes = [];
      for (let j = 0; j <= 6; j++) {      // une ligne par hauteur : le coin proche du lecteur part un peu avant
        const q = (k ? suivi((a - PART - coin * j / 6) / TOURNE) : suivi(a / COUVRE)) * fini, retard = mou * Math.sin(Math.PI * q / fini), l = [], L = PROF - CHASSE - 6; let x = 0, z = 0, r0 = 0; for (let n = 0; n <= N; n++) { const r = (n / N) ** 1.6, w = q - retard * ((r + r0) / 2) ** 1.2; if (n) { x -= Math.cos(w) * (r - r0) * L; z += Math.sin(w) * (r - r0) * L; } const t = q - retard * r ** 1.2; l.push([x, z, -Math.sin(t), -Math.cos(t), r * L, Math.cos(t), Math.sin(t)]); r0 = r; } l.bas = baisse(q); l.pli = mel(8, 6, l.bas); l.pente = Math.tan(Math.max(q, 2)) * doux((q - 2) / .8); lignes.push(l);
      }
      for (let i = 0; i < P.count; i++) {
        const n = Math.round((.5 - B[i * 3]) * N), j = Math.round((B[i * 3 + 1] + .5) * 6), d = mel(d1, d0, B[i * 3 + 2] + .5), [x, z, nx, nz, r, tx, tz] = lignes[j][n], h = d + PLAT / 2 + .12, c0 = lignes[j][0], w = Math.exp(-r / lignes[j].pli), bord = n === N || M[i * 3] ? n / N * tranche(1 - d / (2 * e)) : (n / N) ** 6 * tranche(1 - d / (2 * e));
        { const b = lignes[j].bas, X0 = -6 + ecart * b, Z0 = e + PLAT / 2 - chute * b, pied = mel(e - d - creux * d / lu, mel(e - chute + PLAT, zc - creux, d / lu), b); P.setXYZ(i, X0 + x + nx * h + tx * bord + (-5 - X0 - c0[2] * h) * w, B[i * 3 + 1] * 2 * H, Z0 + z + nz * h - tz * bord + (pied - Z0 - c0[3] * h) * w - lignes[j].pente * (-5 - X0 - c0[2] * h) * w * (1 - Math.exp(-r / .8))); } peindreTranche(g, M, i, -6 - r, B[i * 3 + 1] * 2 * H, e - d);
      }
      achever(g); d0 = d1;
    });
    // Le cuir du mors suit la couverture et se replie sous les pages
    { const P = v.dos.geometry.attributes.position, B = v.dos.geometry.userData.b ||= P.array.slice(), n = o.profil.P.length, sous = 2 * doux(an / 2.2), ferme = doux((an - 2) / .8), poser_ = (i, x, y, z) => { const lim = o.l / 2 - chute * bas - .7 - (ferme ? Math.tan(an) * Math.max(0, x + 6 - ecart * bas) : 0); P.setXYZ(i, x, y, z > lim ? mel(z, lim, ferme) : z); }; for (let i = 0; i < P.count; i++) { const [x0, z0, c] = o.profil.P[i % n]; if (c > 0) { const f = doux((z0 / (o.l / 2) + 1) / 2); poser_(i, B[i * 3] + ecart * bas * f, B[i * 3 + 1], B[i * 3 + 2] - (chute * bas + sous) * f); continue; } if (i % n < n / 2) continue; const w = an * doux((-2.2 - x0) / 3.4), x = B[i * 3] + 2.4, z = B[i * 3 + 2] - o.l / 2; poser_(i, -2.4 + ecart * bas + x * Math.cos(w) + z * Math.sin(w), B[i * 3 + 1], o.l / 2 - x * Math.sin(w) * (1 - doux(an / 2.6)) + z * Math.cos(w) - chute * bas - sous); } P.needsUpdate = true; v.dos.geometry.computeVertexNormals(); }
  }
  // Une grande face est du papier nu ; un chant montre les feuillets, à la même place que sur le bloc fermé
  function peindreTranche(g, M, i, x, y, z) { g.attributes.uv.setXY(i, Math.abs(M[i * 3]) > .5 ? y : x, z); g.attributes.deco.setXY(i, Math.abs(M[i * 3 + 2]) > .5 ? 1 : 0, .5); }
  function achever(g) { for (const n of ['position', 'uv', 'deco']) g.attributes[n].needsUpdate = true; g.computeVertexNormals(); }

  // ── IMAGES ──
  function peindre(N, x, l, h) { const z = R.domElement; agrandir(R, l, h); R.setViewport(0, 0, l, h); R.setScissor(0, 0, l, h); R.setScissorTest(true); R.render(N.S, N.cam); x.clearRect(0, 0, l, h); x.drawImage(z, 0, z.height - h, l, h, 0, 0, l, h); }
  function viser(cam, pos, q, D, g, d, b, t) { const n = 30; cam.position.copy(pos); cam.quaternion.copy(q); cam.projectionMatrix.makePerspective(g * n / D, d * n / D, t * n / D, b * n / D, n, 4200, cam.coordinateSystem); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); }
  function dessiner(N) { q0.identity(); viser(N.cam, p0.set(COTE, OEIL, LOIN), q0, LOIN, -N.W / 2 - BORD - COTE, N.W / 2 + BORD - COTE, -N.H / 2 - SOCLE - OEIL, N.H / 2 + DESSUS - OEIL); N.facade(false); eclairer(N, 0); peindre(N, N.x, N.C.width, N.C.height); N.sale = false; }
  // La seconde toile couvre la page. Au départ, elle cadre exactement la niche ; puis la caméra avance et descend vers la pierre.
  const c1 = new Vector3(), qc = new Quaternion(), cible = new Vector3(), mm = new Matrix4();
  function scene2(v) {
    const N = v.cadre, r = defile.getBoundingClientRect(), n = N.P.getBoundingClientRect(), E = document.createElement('canvas'), pr = defile.parentElement.getBoundingClientRect(); E.className = 'lv-sortie'; E.setAttribute('aria-hidden', 'true'); Object.assign(E.style, { left: r.left - pr.left + 'px', top: r.top - pr.top + 'px', width: r.width + 'px', height: r.height + 'px', opacity: 0 }); defile.parentElement.append(E);
    tour = { v, N, E, x: E.getContext('2d'), l: r.width, h: r.height, cx: n.left + n.width / 2 - r.left, cy: n.top + n.height / 2 - r.top, k: pixels }; taille(pixels); if (!A.nette) { A.nette = true; photo(url('livre/travertin.webp')).then(i => { if (mort || atelier !== A) return A.nette = false; tPierre.value?.dispose(); tPierre.value = A.matiere(i); if (tour) { tour.sale = true; reveiller(); } }).catch(() => { A.nette = false; }); } if (v.finesse < 8) requestAnimationFrame(() => { if (!mort) { v.dorer(9); if (tour) tour.sale = true; reveiller(); } });
  }
  const taille = k => { tour.k = k; tour.E.width = Math.round(tour.l * k); tour.E.height = Math.round(tour.h * k); };
  function cadrer(t) {
    const { v, N, l, h, cx, cy } = tour, c = doux((t - .16) / .84), bas = libre(), place = borne((bas || h) - 0, 180, h); if (!v.ouvre && !v.ouvert || !tour.place) tour.place = place;
    const D = 640, k = suivi((v.ouvert - SEUIL) / (.97 - SEUIL)), q = pont?.v === v && k ? pont.vue(l, h) : null; cible.set(0, N.sol + v.o.l * .4, SAILLIE + v.o.h / 2 + 62); let el = .82, az = -.13, ax = l / 2, ay = tour.place * .5, pas_ = 1 / Math.min(l * .73 / (PROF * 1.32), tour.place * .74 / (v.o.h * .98));
    if (q) { el = mel(el, Math.PI / 2, k); az = mel(az, 0, k); cible.lerp(q.c, k); ax = mel(ax, q.x, k); ay = mel(ay, q.y, k); pas_ = pas_ ** (1 - k) * q.pas ** k; }      // du livre posé à la page : un seul mouvement, toujours vers l'avant
    c1.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(D).add(cible); qc.setFromAxisAngle(X, -el).premultiply(qa.setFromAxisAngle(Y, az));
    const G0 = -cx - COTE, D0 = l - cx - COTE, T0 = cy - OEIL, B0 = cy - h - OEIL, m = (a, b) => mel(a, b, c); p0.set(COTE, OEIL, LOIN).lerp(c1, c); q0.identity().slerp(qc, c); viser(N.cam, p0, q0, m(LOIN, D), m(G0, -ax * pas_), m(D0, (l - ax) * pas_), m(B0, (ay - h) * pas_), m(T0, ay * pas_));
  }
  // ── ENTRER DANS LE LIVRE ── la vraie page de lecture suit le papier, au point près : même plan, même perspective. À la fin, elle est à sa place exacte dans l'écran.
  let pont = null;
  function jeterPont(v) {
    const F0 = -PROF + CHASSE + 3, F1 = -5, mi = (F0 + F1) / 2, mt = new Matrix4(), c = new Vector3(); let p = null, boite = null, papier = null, teintes = null;
    const P = { v, vite: 1, s: 0, pret: false, fini: null, ok: null,
      vue(l, h) { const b = boite || { x: 0, y: 0, l, h: h - 62 }, lp = F1 - F0 - 5, hp = v.o.h - 2 * CHASSE - 5; P.pas = Math.max(.001, Math.min(lp / b.l, hp / b.h)); P.b = b; return { x: b.x + b.l / 2, y: b.y + b.h / 2, pas: P.pas, c: c.set(mi, 0, v.o.l / 2 - PLAT - FEUILLE).applyMatrix4(v.G.matrixWorld) }; },
      poser(e) { if (!tour || tour.v !== v || !e?.isConnected) { P.pret = true; return; } p = e; const r = tour.E.getBoundingClientRect(), q = p.getBoundingClientRect(); boite = { x: q.left - r.left, y: q.top - r.top, l: q.width, h: q.height }; const fond = getComputedStyle(p).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number); teintes = [[243, 233, 212], fond];
        papier = document.createElement('div'); papier.className = 'lv-papier'; papier.setAttribute('aria-hidden', 'true'); P.vue(tour.l, tour.h); const lx = (F1 - F0 + 6) / P.pas, ly = (v.o.h - 2 * CHASSE + 2) / P.pas; P.marge = [(lx - boite.l) / 2, (ly - boite.h) / 2]; Object.assign(papier.style, { left: q.left - p.parentElement.getBoundingClientRect().left + 'px', top: q.top - p.parentElement.getBoundingClientRect().top + 'px', width: lx + 'px', height: ly + 'px' }); p.before(papier);
        p.style.transformOrigin = '0 0'; p.style.background = 'none'; v.page.value.x = 1; P.pret = true; reveiller(); },
      suivre() {      // la matrice qui couche la page sur le papier
        if (!p || !tour) return; P.vue(tour.l, tour.h); const { l, h } = tour, u = P.pas, k = v.ouvert, M = mt.multiplyMatrices(N_().cam.projectionMatrix, N_().cam.matrixWorldInverse).multiply(v.G.matrixWorld).elements, z = v.o.l / 2 - PLAT - FEUILLE;
        const mat = (ox, oy) => { const X0 = mi - (boite.l / 2 + ox) * u, Y0 = (boite.h / 2 + oy) * u, col = i => [M[i], M[i + 1], M[i + 3]], a = col(0).map(x => x * u), b = col(4).map(x => -x * u), d = [0, 1, 3].map(i => M[i] * X0 + M[4 + i] * Y0 + M[8 + i] * z + M[12 + i]), ec = ([x, y, w]) => [((x + w) / 2 * l - boite.x * w) / d[2], ((w - y) / 2 * h - boite.y * w) / d[2], w / d[2]], [A1, B1, C1] = [a, b, d].map(ec); return `matrix3d(${[A1[0], A1[1], 0, A1[2], B1[0], B1[1], 0, B1[2], 0, 0, 1, 0, C1[0], C1[1], 0, 1].map(x => +x.toFixed(9)).join()})`; };
        p.style.transform = mat(0, 0); papier.style.transform = mat(...P.marge); const sombre = teintes[1][0] < 90, g = sombre ? doux((k - .12) / .3) : doux((k - .55) / .4); p.parentElement.style.setProperty('--entre', doux((k - .74) / .26)); papier.style.background = `rgb(${teintes[0].map((x, i) => Math.round(mel(x, teintes[1][i], g))).join()})`; v.page.value.y = 1 - doux((k - .8) / .2);
      },
      hater() { P.vite = 3.2; }, fermer() { if (P.clos) return; P.clos = true; if (p && tour && v.ouvert === 1) tour.E.style.visibility = 'hidden'; if (p) for (const n of ['transform', 'transformOrigin', 'background']) p.style[n] = ''; papier?.remove(); p = null; if (v.page) v.page.value.set(0, 1); if (v.ouvre === P) v.ouvre = null; if (pont === P) pont = null; P.ok(); }
    }; const N_ = () => v.cadre; P.fini = new Promise(ok => { P.ok = ok; }); return P;
  }
  function dessinerSortie() { const { v, N, E, x } = tour, t = v.t; cadrer(t); N.facade(true); eclairer(N, doux(t * 1.6)); peindre(N, x, E.width, E.height); E.style.opacity = borne(t / .14, 0, 1); tour.sale = false; N.sale = true; if (pont?.v === v) pont.suivre(); }
  function finirSortie() { const { E, N } = tour; tour = null; dessiner(N); E.remove(); }

  const reveiller = () => { if (!image_ && !mort) { avant = performance.now(); image_ = requestAnimationFrame(pas); } };
  function pas(t) {
    image_ = 0; if (mort) return; const reel = (t - avant) / 1000, d = Math.min(lent > 2 ? .12 : .034, Math.max(0, reel)); avant = t; let bouge = false;
    for (const v of livres.values()) {
      if (v !== tire?.v && v.t !== v.but) { if (!v.pas) v.pas = { de: v.t, a: v.but, s: 0, duree: Math.max(.28, Math.abs(v.but - v.t) * (v.but ? 1.25 : 1.05)) }; if (v.pas.a !== v.but) v.pas = { de: v.t, a: v.but, s: 0, duree: Math.max(.28, Math.abs(v.but - v.t) * 1.1) }; v.pas.s += d / v.pas.duree; const s = borne(v.pas.s, 0, 1), f = 1 - (1 - s) ** 2.4; v.t = s >= 1 ? v.but : mel(v.pas.de, v.but, mel(s, f, .75)); if (s >= 1) v.pas = null; bouge = true; placer(v); }
      if (v.tourne !== undefined && v.tourne !== (v.lacet || 0)) { const e = v.tourne - (v.lacet || 0); v.lacet = Math.abs(e) < .002 ? v.tourne : (v.lacet || 0) + e * (1 - Math.exp(-d * 11)); bouge = true; placer(v); }
      if (v.ouvre) { const o = v.ouvre; o.s = Math.min(o.s + d * o.vite / DUREE_OUVRIR, o.pret ? 1 : SEUIL); v.ouvert = o.s; placer(v); bouge = true; if (o.s === 1) { v.ouvre = null; o.bout = true; } }
      if (bouge) v.cadre.sale = true; if (v.t > 0 && !tour) scene2(v);
    }
    if (tour && tour.v.t === 0 && tire?.v !== tour.v) { const a = [...livres.values()].find(v => v.t > 0); finirSortie(); if (a) scene2(a); }
    if (tour && bouge) { if (reel > .05) { if (++lent % 3 === 0 && tour.k > .7) taille(Math.max(.7, tour.k * .72)); } else lent = Math.max(0, lent - .25); }      // un appareil qui peine garde le geste et perd des points ; l'image nette revient à l'arrêt
    if (tour && (bouge || tour.sale || tire)) dessinerSortie(); if (pont?.bout) { const P = pont; P.bout = false; requestAnimationFrame(() => P.ok()); } for (const N of niches) if (N.vu && N.sale && N !== tour?.N) dessiner(N);
    if (bouge) { if (tour) tour.fine = false; image_ = requestAnimationFrame(pas); } else if (tour && !tire && !tour.fine) { tour.fine = true; const k = lent > 5 ? pixels : Math.min(devicePixelRatio || 1, 2.5); if (k > tour.k) { taille(k); dessinerSortie(); } } 
  }
  // Le doigt tire le livre dans l'axe du rayon : il suit, puis sort ou revient à sa place
  const debut = e => { const b = e.target.closest('.lv-tome'), v = b && livres.get(b.dataset.id); if (v && v.id !== 'coran') tire = { v, x: e.clientX, y: e.clientY, t0: v.t, part: 0 }; };
  const suivre = e => { if (!tire) return; const dx = Math.abs(e.clientX - tire.x); if (!tire.vrai) { if (Math.abs(e.clientY - tire.y) > 12 && dx < 10) { tire = null; return; } if (dx < 8) return; tire.vrai = true; } tire.part = borne((dx - 8) / 120, 0, 1); tire.v.pas = null; tire.v.t = Math.max(tire.t0, tire.part * .4, .001); placer(tire.v); tire.v.cadre.sale = true; reveiller(); };
  let avale = 0; const fin = e => { if (!tire) return; const q = tire; tire = null; if (!q.vrai) return; avale = performance.now(); if (e.type === 'pointerup' && q.part > .34) { q.v.but = 1; setTimeout(() => { avale = 0; q.v.b.click(); }); } else q.v.but = 0; reveiller(); };
  const clic = e => { if (avale && performance.now() - avale < 350) { avale = 0; e.stopPropagation(); e.preventDefault(); } };
  const s = { signal: vie.signal }; zone.addEventListener('pointerdown', debut, s); addEventListener('pointermove', suivre, s); addEventListener('pointerup', fin, s); addEventListener('pointercancel', fin, s); zone.addEventListener('click', clic, { ...s, capture: true });
  // Une niche se construit à l'approche ; les livres dessinés par la page restent jusque-là
  const oeil = new IntersectionObserver(l => { for (const e of l) { let N = niches.find(n => n.sec === e.target); if (e.isIntersecting && !N) { try { N = batir(e.target); N.vu = true; dessiner(N); e.target.classList.add('relief'); } catch (x) { console.warn('[rayons]', x); return echec(); } } if (N) N.vu = e.isIntersecting; } reveiller(); }, { root: defile, rootMargin: '200px 0px' });
  charger().catch(x => { if (!mort) { console.warn('[rayons]', x); echec(); } });
  const boiteEcran = v => { const { l, h } = tour, r = tour.E.getBoundingClientRect(), P = []; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { p0.set(x, y, z).multiply(v.boite.d).add(v.boite.c).applyMatrix4(v.G.matrixWorld).project(v.cadre.cam); P.push([r.left + (p0.x + 1) / 2 * l, r.top + (1 - p0.y) / 2 * h]); } return [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[0])), Math.max(...P.map(p => p[1]))]; };
  return {
    sortir(id) { for (const v of livres.values()) v.but = v.id === id ? 1 : 0; reveiller(); }, ranger() { for (const v of livres.values()) { v.but = 0; v.tourne = 0; } reveiller(); }, pret: id => livres.has(id),
    touche(x, y) { if (!tour || tour.v.t < .5) return false; const b = boiteEcran(tour.v); return x > b[0] && x < b[2] && y > b[1] && y < b[3]; },
    tourner(a) { if (tour) { tour.v.tourne = borne(a, -.32, .32); reveiller(); } },
    // Ouvre le livre et y entre ; poser(page) quand le texte est prêt, puis fini. Le livre attend le texte la couverture à peine levée.
    entrer(id) { const v = livres.get(id); if (!v || mort) return null; pont?.fermer(); const P = pont = jeterPont(v); v.but = 1; v.tourne = v.lacet || 0; const go = () => { if (P.clos || mort) return; if (v.t < .97) return setTimeout(go, 30); v.ouvre = P; reveiller(); }; reveiller(); go(); return P; },
    // Pour les essais : immobilise le livre à une étape, et mesure les appuis
    essai: { poser(id, t, lacet = 0, ouvert = 0) { const v = livres.get(id); Object.assign(v, { t, but: t, lacet, tourne: lacet, ouvert, pas: null }); placer(v); if (t && !tour) scene2(v); if (tour) { tour.sale = true; tour.fine = false; } reveiller(); }, appuis: () => [...livres.values()].map(v => ({ id: v.id, t: v.t, bas: +(v.G.position.y - v.o.h / 2 - v.cadre.bas).toFixed(3), devant: +(v.G.position.z + v.o.profil.bombe).toFixed(2), x: v.o.x, l: v.o.l, h: +v.o.h.toFixed(1), niche: v.cadre.sec.dataset.r })), images: () => R.info.render, vide(id) { const N = livres.get(id).cadre; N.S.traverse(o => { if (o.isMesh && (o.material.metalness > .5 || N.livres.some(v => { let q = o; while (q && q !== v.G) q = q.parent; return !!q; }))) o.visible = false; }); N.abri.aN.value = 1; dessiner(N); }, camera(id, f) { const v = livres.get(id); f(tour || v.cadre, viser, { Vector3, Quaternion, Matrix4 }, peindre, eclairer); } },
    dispose(fige) { if (mort) return; pont?.fermer(); mort = true; cancelAnimationFrame(image_); vie.abort(); oeil.disconnect(); if (tour) { const E = tour.E; if (fige) { E.classList.add('part'); setTimeout(() => E.remove(), 320); } else E.remove(); tour = null; } niches.forEach(n => { if (!fige) { n.C.remove(); n.sec.classList.remove('relief'); } n.L.shadow.map?.dispose(); }); jeter.forEach(x => x.dispose()); A.gens.delete(perdu); },
    // La page est quittée puis retrouvée : tout reste monté, chaque livre à sa place
    reposer() { if (mort) return; pont?.fermer(); for (const v of livres.values()) { if (!v.t && !v.ouvert) continue; Object.assign(v, { t: 0, but: 0, ouvert: 0, lacet: 0, tourne: 0, pas: null, ouvre: null }); placer(v); v.cadre.sale = true; } if (tour) { const { E, N } = tour; tour = null; dessiner(N); E.classList.add('part'); setTimeout(() => E.remove(), 320); } tire = null; }
  };
}
