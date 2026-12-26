// La Mosquée sacrée en vue simplifiée, pour comprendre où l'on est et dans quel sens on tourne. Aucune inscription n'est dessinée : seulement des motifs géométriques.
// Repère : x vers la façade de la porte, z vers l'angle de la Pierre noire, y vers le haut ; en mètres pour la Kaaba, distances raccourcies pour as-Safa et al-Marwa.
// Une image n'est calculée que lorsqu'il se passe quelque chose ; au repos, rien ne tourne.
import {
  BackSide, BoxGeometry, CanvasTexture, CircleGeometry, CylinderGeometry, DirectionalLight, DoubleSide, ExtrudeGeometry, Fog, Group, HemisphereLight, InstancedMesh, LatheGeometry, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, NeutralToneMapping, Object3D, Path, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, RepeatWrapping, RingGeometry, Scene, ShaderMaterial, Shape, SphereGeometry, SRGBColorSpace, Vector2, Vector3, WebGLRenderer
} from 'three';

const PI = Math.PI, borne = (x, a, b) => Math.min(b, Math.max(a, x)), doux = t => t * t * (3 - 2 * t), OEIL = 1.65;
export const KAABA = { x: 5.515, z: 6.43, h: 13.1 }, RAYON = 20.5;          // demi-côtés ; cercle suivi pendant le tawaf
const S = new Vector3(34, 0, 88), M = new Vector3(140, 0, -49), AXE = M.clone().sub(S), LONG = AXE.length(), DIR = AXE.clone().normalize(), COTE = new Vector3(-DIR.z, 0, DIR.x);
const surGalerie = (t, c = 0, y = 0) => S.clone().addScaledVector(DIR, t * LONG).addScaledVector(COTE, c).setY(y);
// Où se tenir, puis ce que l'on regarde
export const LIEUX = {
  kaaba: [[27, 25], [0, 6, 0]], pierre: [[11.5, 12.5], [KAABA.x, 1.5, KAABA.z]], porte: [[12.6, 4.6], [KAABA.x, 3.7, 3.6]], maqamlieu: [[22.5, 5.5], [17, 1.7, .6]],
  hijr: [[15.5, -23], [1.5, 1.4, -9]], yemenite: [[-11.5, 12.5], [-KAABA.x, 1.6, KAABA.z]],
  safa: [surGalerie(.1).toArray().filter((_, i) => i !== 1), surGalerie(0, 0, 2).toArray()], reperes: [surGalerie(.2).toArray().filter((_, i) => i !== 1), surGalerie(.36, 0, 3.2).toArray()], marwa: [surGalerie(.88).toArray().filter((_, i) => i !== 1), surGalerie(1, 0, 2).toArray()]
};
const dansGalerie = (x, z) => { const v = new Vector3(x, 0, z).sub(S), t = v.dot(DIR) / LONG, c = v.dot(COTE); return Math.abs(c) < 9 && t > -.02 && t < 1.02 ? [t, c] : null; };
// Personne ne traverse la Kaaba, le Hijr ni la station d'Ibrahim
export function permis(x, z) {
  if (dansGalerie(x, z)) { const [t, c] = dansGalerie(x, z); return t > .06 && t < .94 && Math.abs(c) < 6.4; }
  const r = Math.hypot(x, z); if (r > 50 || Math.abs(x) < KAABA.x + 1.6 && Math.abs(z) < KAABA.z + 1.6 || Math.hypot(x, z + KAABA.z) < 10 && z < -KAABA.z || Math.hypot(x - 17, z - .6) < 1.9) return false; return true;
}

// ── DESSINS ──
const hasard = g => () => (g = (g * 16807) % 2147483647) / 2147483647;
const toile = (l, h, f) => { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d'), l, h); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };
function etoile(g, x, y, r, trait) { g.beginPath(); for (let k = 0; k < 2; k++) { for (let i = 0; i < 4; i++) { const a = PI / 4 * (2 * i + k); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); } trait ? g.stroke() : g.fill(); }
const kiswa = () => toile(1024, 1216, (g, l, h) => {
  g.fillStyle = '#12100E'; g.fillRect(0, 0, l, h); g.lineWidth = 2;
  for (let y = 0; y < h + 64; y += 64) for (let x = 0; x < l + 64; x += 64) { g.strokeStyle = '#1F1C18'; g.beginPath(); g.moveTo(x - 32, y); g.lineTo(x, y - 32); g.lineTo(x + 32, y); g.lineTo(x, y + 32); g.closePath(); g.stroke(); g.fillStyle = '#1A1714'; etoile(g, x, y, 12); }
  const b = h * .235, e = h * .078, or = g.createLinearGradient(0, b, 0, b + e); or.addColorStop(0, '#D9B35E'); or.addColorStop(.5, '#F0D48C'); or.addColorStop(1, '#B98C3A');
  g.fillStyle = '#17130D'; g.fillRect(0, b, l, e); g.fillStyle = or; g.fillRect(0, b, l, 7); g.fillRect(0, b + e - 7, l, 7); g.strokeStyle = or; g.lineWidth = 5; const n = 12, p = l / n;
  for (let i = 0; i < n; i++) { const x = (i + .5) * p, y = b + e / 2; etoile(g, x, y, e * .33, true); etoile(g, x, y, e * .13); g.beginPath(); g.moveTo(x + e * .33, y); g.lineTo(x + p - e * .33, y); g.stroke(); }
  g.fillStyle = or; for (let i = 0; i < 4; i++) { const x = (i + .5) * l / 4, y = b + e + 62; g.beginPath(); g.moveTo(x, y - 32); g.lineTo(x + 40, y); g.lineTo(x, y + 32); g.lineTo(x - 40, y); g.closePath(); g.fill(); g.fillStyle = '#17130D'; etoile(g, x, y, 15); g.fillStyle = or; }
  const o = g.createLinearGradient(0, 0, 0, h); o.addColorStop(0, 'rgba(255,240,210,.05)'); o.addColorStop(1, 'rgba(0,0,0,.28)'); g.fillStyle = o; g.fillRect(0, 0, l, h);
});
const porte = () => toile(256, 416, (g, l, h) => {
  const o = g.createLinearGradient(0, 0, l, h); o.addColorStop(0, '#E9C877'); o.addColorStop(.5, '#C79A45'); o.addColorStop(1, '#E2BD69'); g.fillStyle = o; g.fillRect(0, 0, l, h); g.strokeStyle = '#8D6722'; g.lineWidth = 5; g.strokeRect(9, 9, l - 18, h - 18); g.lineWidth = 3;
  for (const x of [22, 134]) for (const [y, k] of [[24, 112], [150, 112], [276, 116]]) { g.strokeRect(x, y, 100, k); etoile(g, x + 50, y + k / 2, 34, true); etoile(g, x + 50, y + k / 2, 16, true); } g.beginPath(); g.moveTo(l / 2, 10); g.lineTo(l / 2, h - 10); g.stroke();
});
const pave = () => toile(1024, 1024, (g, l) => {
  const c = l / 2, a = hasard(7); g.fillStyle = '#EFEBE3'; g.fillRect(0, 0, l, l);
  for (let i = 0; i < 26; i++) { const r = c * (i + 1) / 26, n = Math.max(12, Math.round(r / 5)); for (let k = 0; k < n; k++) { const t = 244 + a() * 11 - 5; g.fillStyle = `rgb(${t},${t - 3},${t - 9})`; g.beginPath(); g.arc(c, c, r, k / n * 2 * PI, (k + 1) / n * 2 * PI); g.arc(c, c, r - c / 26, (k + 1) / n * 2 * PI, k / n * 2 * PI, true); g.fill(); } g.strokeStyle = i % 5 === 4 ? 'rgba(120,108,88,.55)' : 'rgba(150,140,122,.28)'; g.lineWidth = i % 5 === 4 ? 2.4 : 1; g.beginPath(); g.arc(c, c, r, 0, 2 * PI); g.stroke(); }
});
const dalles = () => { const t = toile(256, 256, g => { const a = hasard(3); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 226 + a() * 14; g.fillStyle = `rgb(${v},${v - 6},${v - 18})`; g.fillRect(i * 64, j * 64, 64, 64); g.strokeStyle = 'rgba(120,104,80,.3)'; g.strokeRect(i * 64, j * 64, 64, 64); } }); t.wrapS = t.wrapT = RepeatWrapping; return t; };
// Un pan de mur percé d'une arche brisée
function arche(l, h, ep, jour) {
  const f = new Shape(), t = new Path(), a = l * jour / 2, n = h * .56; f.moveTo(-l / 2, 0); f.lineTo(l / 2, 0); f.lineTo(l / 2, h); f.lineTo(-l / 2, h); f.closePath();
  t.moveTo(-a, .001); t.lineTo(-a, n); t.quadraticCurveTo(-a, n + a * .95, 0, n + a * 1.35); t.quadraticCurveTo(a, n + a * .95, a, n); t.lineTo(a, .001); t.closePath(); f.holes.push(t);
  const g = new ExtrudeGeometry(f, { depth: ep, bevelEnabled: false, curveSegments: 7 }); g.translate(0, 0, -ep / 2); return g;
}

// Le segment de l'œil au lieu traverse-t-il la Kaaba ? (les lieux posés sur ses murs ne sont pas cachés par eux)
export function cacheParKaaba(o, c) {
  let a = 0, b = .985; for (const [p, q, m, n] of [[o.x, c[0], -KAABA.x + .3, KAABA.x - .3], [o.y, c[1], 0, KAABA.h - .3], [o.z, c[2], -KAABA.z + .3, KAABA.z - .3]]) { const d = q - p; if (Math.abs(d) < 1e-6) { if (p < m || p > n) return false; continue; } const u = (m - p) / d, v = (n - p) / d; a = Math.max(a, Math.min(u, v)); b = Math.min(b, Math.max(u, v)); }
  return b - a > .004;
}
export function creerHaram(canvas, { calme = false, surImage = () => {}, surArrivee = () => {} } = {}) {
  const rendu = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' }); rendu.toneMapping = NeutralToneMapping; rendu.toneMappingExposure = 1; rendu.shadowMap.enabled = true; rendu.shadowMap.type = PCFShadowMap; rendu.shadowMap.autoUpdate = false; rendu.shadowMap.needsUpdate = true;
  const scene = new Scene(), cam = new PerspectiveCamera(62, 1, .1, 900), pose = new Object3D(), jeter = []; scene.fog = new Fog('#E8D9C3', 95, 430);
  const mat = o => { const m = new MeshStandardMaterial(o); jeter.push(m); return m; }, geo = g => { jeter.push(g); return g; }, met = (g, m, x = 0, y = 0, z = 0, p = scene, ombre = true) => { const o = new Mesh(geo(g), m); o.position.set(x, y, z); o.castShadow = ombre; o.receiveShadow = true; p.add(o); return o; };
  const serie = (g, m, n, f, ombre = true) => { const o = new InstancedMesh(geo(g), m, n); for (let i = 0; i < n; i++) { pose.position.set(0, 0, 0); pose.rotation.set(0, 0, 0); pose.scale.set(1, 1, 1); f(pose, i); pose.updateMatrix(); o.setMatrixAt(i, pose.matrix); } o.castShadow = ombre; o.receiveShadow = true; o.computeBoundingSphere(); scene.add(o); jeter.push(o); return o; };

  // ── Lumière ── fin d'après-midi : soleil bas et chaud, ombres douces et bleutées
  const jour = new Vector3(.62, .55, .56).normalize(), ciel = new ShaderMaterial({ side: BackSide, depthWrite: false, fog: false, uniforms: { s: { value: jour } }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 v;uniform vec3 s;void main(){vec3 d=normalize(v);float h=max(d.y,0.);vec3 c=mix(vec3(.82,.70,.55),vec3(.33,.52,.72),pow(smoothstep(0.,.75,h),.62));float k=max(dot(d,s),0.);c+=vec3(1.,.72,.4)*(pow(k,6.)*.16+pow(k,220.)*1.6);gl_FragColor=vec4(c,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const voute = new Mesh(geo(new SphereGeometry(600, 32, 16)), ciel); jeter.push(ciel); const decor = new Scene(); decor.add(voute); const pm = new PMREMGenerator(rendu), env = pm.fromScene(decor, .04, 1, 700); scene.environment = env.texture; scene.environmentIntensity = .62; scene.add(voute); pm.dispose();
  scene.add(new HemisphereLight('#DCE8F4', '#CDB892', .55)); const soleil = new DirectionalLight('#FFE1B4', 2.7); soleil.position.copy(jour).multiplyScalar(160); soleil.castShadow = true; soleil.shadow.mapSize.set(2048, 2048); Object.assign(soleil.shadow.camera, { left: -85, right: 85, top: 85, bottom: -85, near: 20, far: 330 }); soleil.shadow.bias = -.0004; soleil.shadow.normalBias = .06; scene.add(soleil);

  const or = mat({ color: '#D9AE58', metalness: .82, roughness: .3 }), marbre = mat({ color: '#F0ECE4', roughness: .42 }), pierre = mat({ color: '#E4D8C2', roughness: .78 }), clair = mat({ color: '#F1E9DA', roughness: .66 }), argent = mat({ color: '#D8D9DB', metalness: .9, roughness: .26 });
  // ── Sol ──
  const tapis = pave(), dal = dalles(); jeter.push(tapis, dal); dal.repeat.set(70, 70); const sol = met(new CircleGeometry(54, 96), mat({ map: tapis, roughness: .3, metalness: .02 }), 0, 0, 0, scene, false); sol.rotation.x = -PI / 2;
  const autour = met(new PlaneGeometry(900, 900), mat({ map: dal, roughness: .85 }), 0, -.03, 0, scene, false); autour.rotation.x = -PI / 2;

  // ── La Kaaba ──
  const K = new Group(); scene.add(K); const drap = kiswa(); jeter.push(drap); const tissu = mat({ map: drap, color: '#C4C6CE', roughness: .9, envMapIntensity: .35 }), toit = mat({ color: '#D9D2C4', roughness: .8 });
  met(new BoxGeometry(KAABA.x * 2, KAABA.h - .3, KAABA.z * 2), [tissu, tissu, toit, toit, tissu, tissu], 0, (KAABA.h - .3) / 2 + .3, 0, K);
  for (const [w, d, x, z] of [[.55, 2 * KAABA.z + 1.1, KAABA.x + .27, 0], [.55, 2 * KAABA.z + 1.1, -KAABA.x - .27, 0], [2 * KAABA.x, .55, 0, KAABA.z + .27]]) met(new BoxGeometry(w, .42, d), marbre, x, .21, z, K);
  const battant = porte(); jeter.push(battant); met(new BoxGeometry(.24, 3.45, 2.25), or, KAABA.x + .04, 3.9, 3.55, K); const vantail = met(new PlaneGeometry(1.9, 3.1), mat({ map: battant, metalness: .55, roughness: .36 }), KAABA.x + .175, 3.9, 3.55, K, false); vantail.rotation.y = PI / 2;
  met(new BoxGeometry(.32, .26, 1.9), or, 0, KAABA.h - .35, -KAABA.z - .85, K);
  // La Pierre noire dans son cadre d'argent, à l'angle entre la porte et le mur voisin
  const cadre = new Group(); cadre.position.set(KAABA.x + .05, 1.5, KAABA.z + .05); cadre.rotation.y = PI / 4; K.add(cadre); const ovale = met(new SphereGeometry(.4, 24, 16), argent, 0, 0, 0, cadre); ovale.scale.set(1, 1.28, .62); const noire = met(new SphereGeometry(.21, 20, 14), mat({ color: '#0E0B0A', roughness: .22 }), 0, 0, .17, cadre); noire.scale.set(1, 1.25, .5);
  met(new BoxGeometry(.5, 2.2, .5), mat({ color: '#B9AB92', roughness: .8 }), -KAABA.x + .16, 1.4, KAABA.z - .16, K);       // l'angle yéménite, pierre découverte
  // Le Hijr : un muret en demi-cercle, ouvert des deux côtés
  const arc = new Shape(); arc.absarc(0, 0, 8.4, .14, PI - .14); arc.absarc(0, 0, 6.95, PI - .16, .16, true); arc.closePath(); const muret = met(new ExtrudeGeometry(arc, { depth: 1.31, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 40 }), marbre, 0, 0, -KAABA.z, K); muret.rotation.x = -PI / 2;
  // La station d'Ibrahim : un petit dôme doré sur un octogone de verre
  const st = new Group(); st.position.set(17, 0, .6); scene.add(st); met(new CylinderGeometry(1.05, 1.15, .75, 8), marbre, 0, .375, 0, st); met(new CylinderGeometry(.82, .82, 1.45, 8, 1, true), mat({ color: '#EADFC2', metalness: .1, roughness: .08, transparent: true, opacity: .34, side: DoubleSide }), 0, 1.45, 0, st, false); met(new BoxGeometry(.42, .34, .42), mat({ color: '#A98C5E', roughness: .6 }), 0, .92, 0, st);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI; met(new CylinderGeometry(.045, .045, 1.5, 6), or, Math.sin(a) * .84, 1.45, Math.cos(a) * .84, st); } met(new CylinderGeometry(.92, .92, .16, 8), or, 0, 2.24, 0, st); const dome = met(new SphereGeometry(.8, 24, 12, 0, 2 * PI, 0, PI / 2), or, 0, 2.3, 0, st); dome.scale.y = 1.1; met(new CylinderGeometry(.015, .05, .6, 8), or, 0, 3.4, 0, st);
  // Le départ de chaque tour : une ligne verte au sol, dans l'axe de la Pierre noire
  const vert = new MeshBasicMaterial({ color: '#2E8B62' }); jeter.push(vert); const ligne = new Mesh(geo(new PlaneGeometry(.35, 34)), vert); ligne.rotation.set(-PI / 2, 0, PI / 4); ligne.position.set(KAABA.x + 12.6, .02, KAABA.z + 12.6); scene.add(ligne);
  const trace = new Mesh(geo(new RingGeometry(RAYON - .16, RAYON + .16, 128, 1, 0, 2 * PI)), vert); trace.rotation.x = -PI / 2; trace.position.y = .02; trace.visible = false; scene.add(trace);
  const sens = serie(new CylinderGeometry(0, 1.1, 2.4, 3), vert, 6, (o, i) => { const a = PI / 4 - PI / 6 - i * PI / 3; o.position.set(Math.cos(a) * RAYON, .1, Math.sin(a) * RAYON); o.rotation.set(PI / 2, Math.atan2(Math.sin(a), -Math.cos(a)), 0, 'YXZ'); o.scale.z = .08; }, false); sens.visible = false;
  const moi = met(new CylinderGeometry(0, 1.5, 3.4, 20), vert, 0, 0, 0, scene, false); moi.visible = false;

  // ── Galeries, coupoles et minarets ──
  const n = 48, r1 = 57, larg = 2 * Math.PI * r1 / n, rond = (o, a, r, y) => { o.position.set(Math.cos(a) * r, y, Math.sin(a) * r); o.rotation.y = -a + PI / 2; };
  serie(arche(larg * 1.03, 9, 1.5, .7), clair, n, (o, i) => rond(o, i / n * 2 * PI, r1, 0)); serie(arche(larg * 1.1, 8, 1.4, .56), pierre, n, (o, i) => rond(o, i / n * 2 * PI, r1 + 6, 9)); serie(arche(larg * 1.14, 7, 1.2, .5), clair, n, (o, i) => rond(o, i / n * 2 * PI, r1 + 9, 17));
  for (const [a, b, y] of [[r1 - 1.2, r1 + 7, 9.02], [r1 + 5, r1 + 10.4, 17.02], [r1 + 8, r1 + 13, 24.02]]) { const t = met(new RingGeometry(a, b, 96), clair, 0, y, 0); t.rotation.x = -PI / 2; const d = met(new RingGeometry(a, b, 96), pierre, 0, y - .04, 0, scene, false); d.rotation.x = PI / 2; }
  met(new CylinderGeometry(r1 + 7.4, r1 + 7.4, 17, 96, 1, true), mat({ color: '#CDBB9A', roughness: .9, side: BackSide }), 0, 8.5, 0, scene, false);
  serie(new SphereGeometry(2.5, 20, 9, 0, 2 * PI, 0, PI / 2), pierre, n, (o, i) => { rond(o, i / n * 2 * PI, r1 + 2.6, 9); o.scale.set(1, .82, 1); }); serie(new CylinderGeometry(.03, .16, 1.5, 6), or, n, (o, i) => rond(o, i / n * 2 * PI, r1 + 2.6, 11.6), false);
  const fut = [[3.1, 0], [3.1, 24], [3.7, 25], [3.7, 26.4], [2.5, 27], [2.4, 44], [3.2, 45], [3.2, 46.2], [1.9, 47], [1.8, 58], [2.4, 59], [2.4, 60], [1.4, 60.6], [1.5, 63], [.9, 66.5], [0, 69]].map(p => new Vector2(...p)), tours = [.62, .82, 1.95, 2.15, 3.05, 3.25, 4.35, 4.55];
  serie(new LatheGeometry(fut, 20), clair, 8, (o, i) => { o.position.set(Math.cos(tours[i]) * 76, 0, Math.sin(tours[i]) * 76); if (dansGalerie(o.position.x, o.position.z)) o.position.multiplyScalar(1.4); }); serie(new CylinderGeometry(.08, .5, 6, 10), or, 8, (o, i) => { o.position.set(Math.cos(tours[i]) * 76, 71, Math.sin(tours[i]) * 76); if (dansGalerie(o.position.x, o.position.z)) { o.position.x *= 1.4; o.position.z *= 1.4; } });

  // ── Le mas'a ── entre as-Safa et al-Marwa, couvert, avec les repères verts
  const cap = -Math.atan2(DIR.z, DIR.x), couloir = (g, m, c, y, ombre = false, t = .5) => { const o = met(g, m, ...surGalerie(t, c, y).toArray(), scene, ombre); o.rotation.y = cap; return o; }, trav = 20, pt = LONG / trav;
  const poli = dal.clone(); poli.needsUpdate = true; poli.repeat.set(44, 5); jeter.push(poli); couloir(new BoxGeometry(LONG + 16, .1, 18), mat({ map: poli, roughness: .22 }), 0, .02); couloir(new BoxGeometry(LONG + 16, .6, 19), clair, 0, 9.3, true);
  for (const c of [-8.4, 8.4]) serie(arche(pt * 1.002, 9, 1.1, .74), clair, trav, (o, i) => { o.position.copy(surGalerie((i + .5) / trav, c)); o.rotation.y = cap; }, false);
  serie(new BoxGeometry(.5, .5, 17), pierre, trav + 1, (o, i) => { o.position.copy(surGalerie(i / trav, 0, 8.8)); o.rotation.y = cap; }, false);
  const lampe = new MeshBasicMaterial({ color: '#FFF3DA' }), neon = new MeshBasicMaterial({ color: '#35C27F' }); jeter.push(lampe, neon); const zoneVerte = t => t > .24 && t < .46;
  for (const [m, f] of [[lampe, t => !zoneVerte(t)], [neon, zoneVerte]]) { const l = Array.from({ length: trav }, (_, i) => (i + .5) / trav).filter(f); serie(new BoxGeometry(pt * .7, .12, .35), m, l.length * 2, (o, i) => { o.position.copy(surGalerie(l[i >> 1], i % 2 ? 4 : -4, 8.9)); o.rotation.y = cap; }, false); }
  for (const t of [.24, .46]) couloir(new BoxGeometry(.35, .02, 16), neon, 0, .09, false, t);
  // Deux buttes de roche claire, usée, et le mur qui ferme la galerie derrière chacune
  const roche = mat({ color: '#A3937C', roughness: .96, envMapIntensity: .5 }), fond = mat({ color: '#E4D8C4', roughness: .8 });
  for (const t of [0, 1]) {
    const g = new SphereGeometry(6, 72, 40), p = g.attributes.position, v = new Vector3();
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).divideScalar(6); let q = 1, f = 1.7, h = .16; for (let n = 0; n < 5; n++, f *= 2.1, h *= .5) q += h * (Math.sin(v.x * f * 1.9 + n * 2 + t * 5) * Math.cos(v.z * f * 2.3 + n) + .5 * Math.sin(v.y * f * 3.1 + v.x * f + n * 3)); p.setXYZ(i, v.x * 4.6 * q, v.y * 2.7 * q, v.z * 7 * q); }
    g.computeVertexNormals(); const o = met(g, roche, ...surGalerie(t, 0, -.1).toArray(), scene, false); o.rotation.y = cap;
    const m = met(new BoxGeometry(26, 14, .6), fond, ...surGalerie(t ? 1.055 : -.055, 0, 7).toArray(), scene, false); m.rotation.y = Math.atan2(DIR.x, DIR.z);
  }

  // ── MARCHER ──
  const ici = { x: LIEUX.kaaba[0][0], z: LIEUX.kaaba[0][1], y: OEIL }, vers = new Vector3(), v = new Vector3(); let cap0 = 0, pente = 0, haut = false, raf = 0, avant = 0, mort = false, anim = null, L = 1, H = 1, tourne = 0;
  const viser = (x, y, z) => { const dx = x - ici.x, dz = z - ici.z; return [Math.atan2(dx, dz), Math.atan2(y - ici.y, Math.hypot(dx, dz))]; };
  [cap0, pente] = viser(...LIEUX.kaaba[1]); const proche = (a, b) => { let d = (b - a) % (2 * PI); if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; return a + d; };
  function dessiner() {
    if (haut) { const loin = L / H < .8 ? 118 : 84; cam.position.set(Math.sin(tourne) * .1, loin, .1 + Math.cos(tourne) * loin * .28); cam.lookAt(0, 0, 0); } else { cam.position.set(ici.x, ici.y, ici.z); vers.set(ici.x + Math.sin(cap0) * Math.cos(pente), ici.y + Math.sin(pente), ici.z + Math.cos(cap0) * Math.cos(pente)); cam.lookAt(vers); }
    const court = !dansGalerie(ici.x, ici.z); moi.visible = haut && court; moi.position.set(ici.x, 2.2, ici.z); trace.visible = sens.visible = haut; scene.fog.far = haut ? 900 : 430; scene.fog.near = haut ? 300 : 95;
    rendu.render(scene, cam); surImage();
  }
  function boucle(t) { raf = 0; if (mort) return; const dt = avant ? Math.min(60, t - avant) : 16; avant = t; const fin = anim?.(dt); dessiner(); if (fin) { anim = null; surArrivee(); } if (anim) raf = requestAnimationFrame(boucle); else avant = 0; }
  const reveiller = () => { if (!raf && !mort) raf = requestAnimationFrame(boucle); };
  const loin = (x, z) => !!dansGalerie(x, z) !== !!dansGalerie(ici.x, ici.z) || Math.hypot(x - ici.x, z - ici.z) > 70;
  // Sur le parvis on marche en arc autour de la Kaaba, jamais au travers
  function marcher(x, z, cible) {
    const a0 = Math.atan2(ici.z, ici.x), r0 = Math.hypot(ici.x, ici.z), a1 = proche(a0, Math.atan2(z, x)), r2 = Math.hypot(x, z), g = !!dansGalerie(x, z), x0 = ici.x, z0 = ici.z, d = g ? Math.hypot(x - x0, z - z0) : Math.abs(a1 - a0) * Math.max(r0, r2, 18) + Math.abs(r2 - r0), duree = borne(d / 11, .9, 5) * 1000, c0 = cap0, p0 = pente; ici.x = x; ici.z = z; let [c1, p1] = cible ? viser(...cible) : [c0, p0]; ici.x = x0; ici.z = z0; c1 = proche(c0, c1); let t = 0;
    anim = dt => { t = Math.min(1, t + dt / duree); const k = doux(t); if (g) { ici.x = x0 + (x - x0) * k; ici.z = z0 + (z - z0) * k; } else { const a = a0 + (a1 - a0) * k, large = Math.abs(a1 - a0) > .7 ? Math.sin(PI * k) * Math.max(0, 22 - Math.max(r0, r2)) : 0, r = r0 + (r2 - r0) * k + large; ici.x = Math.cos(a) * r; ici.z = Math.sin(a) * r; } cap0 = c0 + (c1 - c0) * k; pente = p0 + (p1 - p0) * k; return t >= 1; }; reveiller();
  }
  const sauter = (x, z, cible) => { ici.x = x; ici.z = z; if (cible) [cap0, pente] = viser(...cible); anim = null; reveiller(); surArrivee(); };
  const perdu = e => { e.preventDefault(); mort = true; }; canvas.addEventListener('webglcontextlost', perdu);
  return {
    get enHaut() { return haut; }, get occupe() { return !!anim; }, get galerie() { return !!dansGalerie(ici.x, ici.z); }, get ou() { return [ici.x, ici.z]; }, info: rendu.info,
    taille(l, h) { L = l; H = h; rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); rendu.setSize(l, h, false); cam.aspect = l / h; cam.fov = l / h < .8 ? 72 : 56; cam.updateProjectionMatrix(); reveiller(); },
    // loin : l'appelant couvre l'écran d'un voile avant de demander le saut
    estLoin: k => loin(...LIEUX[k][0]), aller(k, saut) { haut = false; const [[x, z], c] = LIEUX[k]; saut || calme || loin(x, z) ? sauter(x, z, c) : marcher(x, z, c); },
    tourner(dx, dy) { if (haut) tourne -= dx; else { if (anim) return; cap0 += dx; pente = borne(pente + dy, -.6, 1.05); } reveiller(); },
    pas(m) { if (haut || anim) return false; for (const q of [1, .6, .3]) { const x = ici.x + Math.sin(cap0) * m * q, z = ici.z + Math.cos(cap0) * m * q; if (!permis(x, z) || !!dansGalerie(x, z) !== !!dansGalerie(ici.x, ici.z) || !permis((x + ici.x) / 2, (z + ici.z) / 2)) continue; if (calme) sauter(x, z); else { const x0 = ici.x, z0 = ici.z; let t = 0; anim = dt => { t = Math.min(1, t + dt / 650); const k = doux(t); ici.x = x0 + (x - x0) * k; ici.z = z0 + (z - z0) * k; return t >= 1; }; reveiller(); } return true; } return false; },
    // Un tour complet, de la Pierre noire à la Pierre noire, la Kaaba toujours à gauche
    tour() { const d = PI / 4, tient = a => { ici.x = Math.cos(a) * RAYON; ici.z = Math.sin(a) * RAYON; const b = L / H < .8 ? 1.7 : .8; cap0 = Math.atan2(Math.sin(a) - Math.cos(a) * b, -Math.cos(a) - Math.sin(a) * b); pente = .09; }; let t = 0; if (calme) { tient(d); anim = null; reveiller(); surArrivee(); return; } anim = dt => { t = Math.min(1, t + dt / 15000); tient(d - 2 * PI * (t - .92 * Math.sin(2 * PI * t) / (2 * PI))); return t >= 1; }; reveiller(); },
    arreter() { anim = null; }, vue(h) { haut = h; if (h) anim = null; reveiller(); },
    // Un lieu que la Kaaba cache n'est pas nommé : son nom flotterait au mauvais endroit
    placer(k) { const [, c] = LIEUX[k]; if (k !== 'kaaba' && cacheParKaaba(cam.position, c)) return null; v.set(c[0], k === 'kaaba' ? KAABA.h + .8 : c[1] + (k === 'maqamlieu' ? 1.9 : k === 'porte' ? 2.4 : 1.1), c[2]).project(cam); return v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1 ? [(v.x + 1) / 2 * L, (1 - v.y) / 2 * H] : null; },
    dispose() { mort = true; cancelAnimationFrame(raf); canvas.removeEventListener('webglcontextlost', perdu); jeter.forEach(o => o.dispose()); env.dispose(); soleil.dispose(); rendu.dispose(); rendu.forceContextLoss(); }
  };
}
