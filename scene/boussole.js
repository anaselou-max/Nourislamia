// La boussole de la Qibla en volume : boîtier de laiton, cadran d'émail, aiguille taillée, verre bombé.
// Chaque pièce est indépendante. La caméra ne bouge qu'à l'entrée ; ensuite seuls le cadran, l'aiguille et les reflets changent.
// Une image n'est calculée que lorsqu'il se passe quelque chose ; au repos, rien ne tourne.
import {
  BufferGeometry, CanvasTexture, CircleGeometry, Color, DataTexture, DirectionalLight, EquirectangularReflectionMapping, ExtrudeGeometry, Float32BufferAttribute,
  FloatType, Group, LatheGeometry, LinearFilter, LinearMipmapLinearFilter, LinearSRGBColorSpace, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, NeutralToneMapping, PCFShadowMap,
  PerspectiveCamera, PlaneGeometry, RepeatWrapping, RGBAFormat, Scene, ShaderMaterial, Shape, SRGBColorSpace, Vector2, Vector3, WebGLRenderer
} from 'three';

const RAD = Math.PI / 180, SOL = -.34, HAUT = .11;         // la pierre, et le sommet du boîtier
const DEMI = 1.37, FOV = 22, PENCHE = 14, ENTREE = 46;     // demi-largeur visible, et inclinaison de la vue : à l'arrivée, à l'entrée
const JOUR = new Vector3(-.55, .62, .78).normalize();      // une fenêtre, en haut à gauche

// Le lieu où se reflète le métal : murs clairs, grande fenêtre voilée, un bord sombre pour dessiner les arêtes
function decor() {
  const w = 128, h = 64, d = new Float32Array(w * h * 4), v = new Vector3(), fen = new Vector3(-.62, .52, .6).normalize(), rappel = new Vector3(.75, -.35, .55).normalize();
  const doux = (x, a, b) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const p = ((i + .5) / w - .5) * 2 * Math.PI, t = ((j + .5) / h - .5) * Math.PI; v.set(Math.cos(t) * Math.cos(p), Math.sin(t), Math.cos(t) * Math.sin(p));
    let l = .34 + .30 * doux(v.z, -.2, .9) + .16 * v.y; l -= .20 * doux(v.x, .05, .7) * doux(v.y, -.3, .5);
    l += 5.2 * doux(v.dot(fen), .84, .96) + .9 * doux(v.dot(rappel), .86, .97);
    d.set([l * 1.03, l, l * .94, 1], (j * w + i) * 4);
  }
  const t = new DataTexture(d, w, h, RGBAFormat, FloatType); t.mapping = EquirectangularReflectionMapping; t.colorSpace = LinearSRGBColorSpace; t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true; return t;
}
// Brossage circulaire : des rayures très fines, longues dans le sens du tour
function brossage() {
  const w = 64, h = 256, d = new Uint8Array(w * h * 4); let s = 11; const alea = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let j = 0; j < h; j++) { let v = 150 + alea() * 105; for (let i = 0; i < w; i++) { if (alea() < .04) v = 150 + alea() * 105; d.set([v, v, v, 255], (j * w + i) * 4); } }
  const t = new DataTexture(d, w, h, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.repeat.set(5, 1); t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
}
const image = (c, n) => { const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = n; return t; };

// Une aiguille à deux versants : l'arête centrale est haute, les bords sont au ras du cadran
function versants(profil, pente, cote, sens = Math.sign(profil[2][0])) {                   // profil : [y, demi-largeur]…
  const p = [], tri = (a, b, c) => (cote * sens < 0 ? p.push(...a, ...b, ...c) : p.push(...a, ...c, ...b));
  for (let i = 0; i < profil.length - 1; i++) {
    const [y1, w1] = profil[i], [y2, w2] = profil[i + 1], a = [0, y1, w1 * pente], b = [0, y2, w2 * pente], A = [cote * w1, y1, 0], B = [cote * w2, y2, 0];
    if (w1 > 0) tri(a, B, A); if (w2 > 0) tri(a, b, B)
  }
  const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g;
}
const contour = (pts, z, e) => { const s = new Shape(pts.map(([x, y]) => new Vector2(x, y))), g = new ExtrudeGeometry(s, { depth: e, bevelEnabled: false }); g.translate(0, 0, z); return g; };

export function creer(canvas, { image: cadran, relief, kaaba, R, calme = false, conserver = false, echec }) {
  const rendu = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: !conserver, preserveDrawingBuffer: conserver });
  rendu.setClearColor(0, 0); rendu.toneMapping = NeutralToneMapping; rendu.toneMappingExposure = .95; rendu.shadowMap.enabled = true; rendu.shadowMap.type = PCFShadowMap;
  const fin = Math.min(8, rendu.capabilities.getMaxAnisotropy()), scene = new Scene(), cam = new PerspectiveCamera(FOV, 1, .5, 20), jetables = [];
  const garder = x => (jetables.push(x), x), env = garder(decor()); scene.environment = env;
  const brosse = garder(brossage());

  // ── Matières ──
  const satine = garder(new MeshPhysicalMaterial({ color: 0xD8C7A4, metalness: 1, roughness: .44, roughnessMap: brosse, bumpMap: brosse, bumpScale: .22, anisotropy: .7, envMapIntensity: 1.05 }));
  const poli = garder(new MeshStandardMaterial({ color: 0xE8D6AE, metalness: 1, roughness: .13 }));
  const email = garder(new MeshPhysicalMaterial({ map: garder(image(cadran, fin)), bumpMap: garder(new CanvasTexture(relief)), bumpScale: .5, roughness: .6, metalness: 0, specularIntensity: .5, clearcoat: .15, clearcoatRoughness: .3, envMapIntensity: .5 }));
  // Deux versants, deux finitions, comme sur une aiguille d'horloger : l'un poli et clair, l'autre satiné et plus profond
  const champagne = [garder(new MeshStandardMaterial({ color: 0xFFF1D0, metalness: .45, roughness: .22, flatShading: true })), garder(new MeshStandardMaterial({ color: 0xC6A56C, metalness: .6, roughness: .4, flatShading: true }))];
  const laque = [garder(new MeshPhysicalMaterial({ color: 0x2C7565, metalness: .2, roughness: .28, clearcoat: .8, clearcoatRoughness: .1, flatShading: true })), garder(new MeshPhysicalMaterial({ color: 0x0E3F35, metalness: .2, roughness: .4, clearcoat: .5, clearcoatRoughness: .2, flatShading: true }))];
  const nuit = garder(new MeshStandardMaterial({ color: 0x0F3D34, metalness: .1, roughness: .55 }));
  const index = garder(new MeshPhysicalMaterial({ color: 0x0A3A30, roughness: .35, clearcoat: .5, envMapIntensity: .6, emissive: new Color(0x1FA37F), emissiveIntensity: 0 }));

  const pose = (g, m, parent = scene, { porte = false, recoit = false } = {}) => { const o = new Mesh(garder(g), m); o.castShadow = porte; o.receiveShadow = recoit; parent.add(o); return o; };
  const tourner = (pts, m, o) => { const x = pose(new LatheGeometry(pts.map(([r, z]) => new Vector2(r, z)), 320), m, scene, o); x.rotation.x = Math.PI / 2; return x; };

  // ── Boîtier : flanc satiné, chanfreins polis très fins, lunette brossée, gorge intérieure ──
  tourner([[1.10, SOL], [1.165, SOL + .02], [1.19, SOL + .07]], satine);
  tourner([[1.19, SOL + .07], [1.2, SOL + .08], [1.2, SOL + .10]], poli);
  tourner([[1.2, SOL + .10], [1.2, .035]], satine);
  tourner([[1.2, .035], [1.196, .054], [1.183, .071]], poli);
  tourner([[1.183, .071], [1.052, HAUT]], satine, { porte: true, recoit: true });
  tourner([[1.052, HAUT], [1.036, HAUT - .004], [1.026, HAUT - .018]], poli, { porte: true });
  tourner([[1.026, HAUT - .018], [1.004, .004], [.99, 0]], nuit, { recoit: true });

  // ── Cadran et aiguille : la seule partie qui tourne ──
  const mobile = new Group(), aiguille = new Group(); scene.add(mobile); mobile.add(aiguille);
  const disque = new CircleGeometry(1.004, 128), nd = disque.attributes.normal, pd = disque.attributes.position, nv = new Vector3();
  for (let i = 0; i < nd.count; i++) { nv.set(pd.getX(i) * .2, pd.getY(i) * .2, 1).normalize(); nd.setXYZ(i, nv.x, nv.y, nv.z); }                      // un émail très légèrement bombé : la lumière y glisse
  pose(disque, email, mobile, { recoit: true });
  const filet = pose(new LatheGeometry([[-.006, 0], [-.003, .009], [.003, .009], [.006, 0]].map(([r, z]) => new Vector2(R.bague + r, z)), 160), poli, mobile); filet.rotation.x = Math.PI / 2;

  const P = R.pointe, L = .3, W = .122, avant = [[0, .046], [L, W], [P, 0]], arriere = [[0, .046], [-.28, .08], [-.44, 0]], PENTE = .6, Z = .07;
  const ourlet = .016, bord = (pr, s) => pr.map(([y, w], i) => [w + (i === 2 ? .004 : ourlet), y + (i === 2 ? s * .03 : 0)]);
  const f = bord(avant, 1), r = bord(arriere, -1), silhouette = [...f, ...f.slice().reverse().map(([x, y]) => [-x, y]), ...r.map(([x, y]) => [-x, y]), ...r.slice().reverse()];
  pose(contour(silhouette, Z - .016, .015), nuit, aiguille, { porte: true });                                             // un ourlet vert : la pointe claire se détache de l'émail
  for (const c of [-1, 1]) for (const [pr, m] of [[avant, champagne], [arriere, laque]]) {
    const o = pose(versants(pr, PENTE, c), m[c > 0 ? 1 : 0], aiguille, { porte: true, recoit: true }); o.position.z = Z;
  }
  // L'emblème est serti dans un médaillon : il reste droit, donc reconnaissable, quelle que soit la direction
  const medaillon = new Group(); medaillon.position.set(0, L, Z + W * PENTE - .03); aiguille.add(medaillon);
  const sertissure = pose(new LatheGeometry([[.112, 0], [.112, .03], [.106, .038], [.098, .038], [.095, .032], [0, .032]].map(([a, b]) => new Vector2(a, b)), 64), poli, medaillon, { porte: true }); sertissure.rotation.x = Math.PI / 2;
  const fondVert = pose(new CircleGeometry(.096, 48), nuit, medaillon); fondVert.position.z = .034;
  const embleme = pose(new PlaneGeometry(.128, .128), garder(new MeshPhysicalMaterial({ map: garder(image(kaaba, fin)), roughness: .7, metalness: 0, specularIntensity: .3, envMapIntensity: .5 })), medaillon); embleme.position.z = .037;
  const pivot = pose(new LatheGeometry([[.074, 0], [.074, .05], [.066, .062], [.044, .066], [.04, .078], [.03, .09], [.015, .096], [0, .097]].map(([a, b]) => new Vector2(a, b)), 64), poli, scene, { porte: true }); pivot.rotation.x = Math.PI / 2; pivot.position.z = .06;

  // ── Index à douze heures, solidaire du boîtier : le haut du téléphone ──
  const triangle = (l, h1, h2) => [[-l, h1], [0, h2], [l, h1]];
  pose(contour(triangle(.112, 1.166, .93), HAUT - .02, .026), poli, scene, { porte: true }); pose(contour(triangle(.083, 1.15, .966), HAUT + .004, .008), index);

  // ── Verre saphir : un reflet sur le pourtour, rien au centre ──
  const uVerre = { sens: { value: new Vector2(-.66, .75) } };
  const verre = pose(new LatheGeometry(Array.from({ length: 13 }, (_, i) => { const a = i / 12; return new Vector2(1.03 * a, HAUT - .012 + .085 * (1 - a * a)); }), 96), garder(new ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: uVerre,
    vertexShader: 'varying vec2 q; void main(){ q = vec2(position.x, -position.z) / 1.03; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform vec2 sens; varying vec2 q; void main(){ float r = length(q); vec2 d = q / max(r, .001); float s = dot(d, normalize(sens));
      float arc = smoothstep(.80, .965, r) * (1. - smoothstep(.975, .995, r)) * smoothstep(.62, .97, s) * .55;
      float rappel = smoothstep(.90, .97, r) * (1. - smoothstep(.98, .995, r)) * smoothstep(.80, .99, -s) * .22;
      gl_FragColor = vec4(1., .995, .97, arc + rappel + smoothstep(.985, 1., r) * .12); }`
  }))); verre.rotation.x = Math.PI / 2; verre.renderOrder = 5;

  // ── Ombre posée sur la pierre : serrée au contact, puis douce vers la droite ──
  const sol = pose(new PlaneGeometry(4, 4), garder(new ShaderMaterial({
    transparent: true, depthWrite: false, vertexShader: 'varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec2 q; void main(){ float a = .60 * (1. - smoothstep(1.08, 1.24, length(q - vec2(.03, -.02)))) + .36 * (1. - smoothstep(.98, 1.38, length(q - vec2(.10, -.08))));
      a *= 1. - smoothstep(1.24, 1.38, length(q - vec2(.03, .02))); gl_FragColor = vec4(.13, .105, .07, min(a, .74)); }`
  }))); sol.position.z = SOL; sol.renderOrder = -1;

  const soleil = new DirectionalLight(0xFFFCF6, 2.7); soleil.position.copy(JOUR).multiplyScalar(4); soleil.castShadow = true;
  Object.assign(soleil.shadow.camera, { left: -1.3, right: 1.3, top: 1.3, bottom: -1.3, near: 1, far: 7 }); soleil.shadow.mapSize.set(1024, 1024); soleil.shadow.radius = 3.5; soleil.shadow.normalBias = .012; soleil.shadow.bias = -.0006; scene.add(soleil);

  const dresser = () => { medaillon.rotation.z = -mobile.rotation.z - aiguille.rotation.z; };

  // ── Vue ──
  let mort = false, raf = 0, vue = calme ? PENCHE : ENTREE, entree = null, pret = null, lx = 0, ly = 0, bx = 0, by = 0, ok = 0, okVoulu = 0, lentes = 0, dernier = 0;
  const cadrer = () => { const d = DEMI / Math.tan(FOV / 2 * RAD) / Math.min(1, cam.aspect); cam.position.set(0, -Math.sin(vue * RAD) * d, Math.cos(vue * RAD) * d); cam.up.set(0, 1, 0); cam.lookAt(0, 0, -.06); };
  const demander = () => { if (!raf && !mort) raf = requestAnimationFrame(peindre); };
  function peindre(t) {
    raf = 0; if (mort) return; let encore = false;
    if (entree !== null) {                                 // un seul mouvement : on découvre l'épaisseur, puis la vue se pose
      if (entree === 0) entree = t; const x = Math.min(1, (t - entree) / 1150), e = 1 - Math.pow(1 - x, 3.2); vue = ENTREE + (PENCHE - ENTREE) * e; cadrer(); if (x < 1) encore = true; else entree = null;
      if (dernier && t - dernier > 90) lentes++; if (lentes > 5) { echec?.(); return; }                                    // l'appareil peine : on garde le cadran à plat
    }
    dernier = t; bx += (lx - bx) * .12; by += (ly - by) * .12; ok += (okVoulu - ok) * .14;
    if (Math.abs(lx - bx) + Math.abs(ly - by) > .004 || Math.abs(okVoulu - ok) > .01) encore = true;
    scene.environmentRotation.set(by * .16, bx * .16, 0); uVerre.sens.value.set(-.66 + bx * .22, .75 - by * .22); index.emissiveIntensity = ok * .75;
    rendu.render(scene, cam); if (pret) { pret(); pret = null; } if (encore) demander();
  }
  function mesurer() {
    const b = canvas.getBoundingClientRect(), w = canvas.clientWidth || b.width, h = canvas.clientHeight || b.height; if (!w || !h) return;
    rendu.setPixelRatio(Math.min(devicePixelRatio || 1, 2.5)); rendu.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); cadrer(); demander();
  }
  const veille = new ResizeObserver(mesurer); veille.observe(canvas);
  const perdu = e => { e.preventDefault(); echec?.(); }; canvas.addEventListener('webglcontextlost', perdu);
  mesurer();
  return {
    tourner(cap) { mobile.rotation.z = cap * RAD; dresser(); demander(); },
    viser(qibla) { aiguille.rotation.z = -qibla * RAD; dresser(); demander(); },
    aligner(oui) { okVoulu = oui ? 1 : 0; demander(); },
    incliner(x, y) { lx = Math.max(-1, Math.min(1, x)); ly = Math.max(-1, Math.min(1, y)); if (Math.abs(lx - bx) + Math.abs(ly - by) > .02) demander(); },
    // Le mouvement d'entrée attend que la boussole soit à l'écran
    entrer(fait) {
      pret = fait; if (calme) return demander();
      const o = new IntersectionObserver(l => { if (l.some(x => x.isIntersecting)) { o.disconnect(); if (!mort) { entree = 0; demander(); } } }, { threshold: .35 }); o.observe(canvas); demander();
    },
    dispose() { if (mort) return; mort = true; cancelAnimationFrame(raf); veille.disconnect(); canvas.removeEventListener('webglcontextlost', perdu); for (const x of jetables) x.dispose(); soleil.shadow.dispose(); rendu.dispose(); rendu.forceContextLoss(); }
  };
}
