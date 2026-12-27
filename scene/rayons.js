// Les rayonnages de la bibliothèque : des niches de tadelakt, une planche de noyer, des reliures en cuir titrées à l'or.
// Chaque niche a sa toile, posée exactement sous les boutons de la page : le toucher, le clavier et le lecteur d'écran passent par eux.
// Une niche n'est dessinée que si elle est visible et que quelque chose bouge ; au repos, rien ne tourne.
import {
  AmbientLight, BoxGeometry, CanvasTexture, DirectionalLight, DoubleSide, Group, Mesh, MeshStandardMaterial, NoToneMapping, Path,
  PCFShadowMap, PerspectiveCamera, PlaneGeometry, RepeatWrapping, Scene, Shape, ShapeGeometry, SRGBColorSpace, WebGLRenderer
} from 'three';

const LOIN = 760, OEIL = 74, FOND = 126, HAUT = 168, PROF = 112, PLANCHE = 12, BORD = 15, DESSUS = 26, OR = '#D9C08A';      // BORD, DESSUS : la toile dépasse de la niche, pour le livre qui s'avance

const borne = (x, a, b) => Math.min(b, Math.max(a, x)), mel = (a, b, t) => a + (b - a) * t, doux = t => t * t * (3 - 2 * t);

function toile(l, h, f) { const c = document.createElement('canvas'); c.width = l; c.height = h; f(c.getContext('2d'), l, h); return c; }
const image = (c, couleur = true) => { const t = new CanvasTexture(c); if (couleur) t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
// Hasard fixe : la même matière à chaque ouverture
const hasard = g => () => ((g = Math.imul(g ^ g >>> 15, 1 | g), g ^= g + Math.imul(g ^ g >>> 7, 61 | g), (g ^ g >>> 14) >>> 0) / 4294967296);
const grain = (l, n, r, g) => toile(l, l, c => { const a = hasard(g); c.fillStyle = '#808080'; c.fillRect(0, 0, l, l); for (let i = 0; i < n; i++) { const v = 60 + a() * 140 | 0; c.fillStyle = `rgba(${v},${v},${v},.34)`; c.beginPath(); c.ellipse(a() * l, a() * l, r * (.5 + a()), r * (.4 + a() * .6), a() * 3, 0, 7); c.fill(); } });
const enduit = () => toile(512, 512, c => { const a = hasard(7); c.fillStyle = '#EEE7D9'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 260; i++) { const x = a() * 512, y = a() * 512, r = 60 + a() * 150, d = a() * 6.3; c.strokeStyle = a() > .5 ? 'rgba(255,253,246,.10)' : 'rgba(150,128,98,.055)'; c.lineWidth = 6 + a() * 26; c.beginPath(); c.arc(x, y, r, d, d + .5 + a()); c.stroke(); } });
const bois = () => toile(1024, 128, c => { const a = hasard(3); c.fillStyle = '#5A3E30'; c.fillRect(0, 0, 1024, 128); for (let i = 0; i < 150; i++) { let y = a() * 128; c.strokeStyle = a() > .45 ? `rgba(34,20,12,${.08 + a() * .2})` : `rgba(150,106,78,${.05 + a() * .13})`; c.lineWidth = .6 + a() * 2.4; c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= 1024; x += 64) c.lineTo(x, y += (a() - .5) * 3.4); c.stroke(); } });

function lignes(c, texte, large) { const l = []; for (const m of texte.split(' ')) { const e = l.length ? l.at(-1) + ' ' + m : m; if (l.length && c.measureText(e).width <= large) l[l.length - 1] = e; else l.push(m); } return l; }
function cuir(c, l, h, teinte, g) { const a = hasard(g); c.fillStyle = teinte; c.fillRect(0, 0, l, h); for (let i = 0; i < l * h / 500; i++) { const r = 2 + a() * 16; c.fillStyle = a() > .5 ? 'rgba(255,240,215,.022)' : 'rgba(0,0,0,.05)'; c.beginPath(); c.arc(a() * l, a() * h, r, 0, 7); c.fill(); } }
function ecrire(c, t, x, y) { c.fillStyle = 'rgba(0,0,0,.4)'; c.fillText(t, x, y + 1.5); c.fillStyle = OR; c.fillText(t, x, y); }
// Dos : le titre réel de l'œuvre, composé avec la police de l'app, entre des filets d'or
const dos = (o, w) => toile(Math.round(w * 4), HAUT * 4, (c, l, h) => {
  cuir(c, l, h, o.cuir, o.g); c.strokeStyle = OR; for (const y of [30, 40, h - 40, h - 30]) { c.lineWidth = y === 40 || y === h - 40 ? 1.5 : 3; c.beginPath(); c.moveTo(0, y); c.lineTo(l, y); c.stroke(); }
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl'; c.save(); c.translate(l / 2, h / 2); c.rotate(Math.PI / 2); let t = Math.min(92, l * .6), L; const place = h - 190;
  for (;; t -= 3) { c.font = `${t}px ${o.police}`; L = lignes(c, o.titre, place); if (t < 34 || (L.length * t * 1.12 < l * .86 && L.every(x => c.measureText(x).width <= place))) break; }
  L.forEach((x, i) => ecrire(c, x, 0, (i - (L.length - 1) / 2) * t * 1.12)); c.restore();
});
const plat = o => toile(PROF * 4, HAUT * 4, (c, l, h) => {
  cuir(c, l, h, o.cuir, o.g + 5); c.strokeStyle = OR; c.lineWidth = 3.5; c.strokeRect(26, 26, l - 52, h - 52); c.lineWidth = 1.3; c.strokeRect(38, 38, l - 76, h - 76); c.textAlign = 'center'; c.textBaseline = 'middle'; c.direction = 'rtl';
  let t = 74, L; for (;; t -= 3) { c.font = `${t}px ${o.police}`; L = lignes(c, o.titre, l - 120); if (t < 30 || (L.length <= 5 && L.every(x => c.measureText(x).width <= l - 116))) break; } L.forEach((x, i) => ecrire(c, x, l / 2, h * .46 + (i - (L.length - 1) / 2) * t * 1.6));
  c.lineWidth = 1.5; c.beginPath(); c.moveTo(l * .36, h * .8); c.lineTo(l * .64, h * .8); c.stroke();
});
const papier = () => toile(256, 256, c => { const a = hasard(11); c.fillStyle = '#F4ECDA'; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 1.4) { c.fillStyle = `rgba(120,92,58,${.05 + a() * .16})`; c.fillRect(0, y, 256, .7); } });

export function creerRayons({ zone, defile, pixels, echec }) {
  const R = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
  if (!R.capabilities.isWebGL2) { R.dispose(); throw new Error('WebGL2'); }
  R.setPixelRatio(1); R.shadowMap.enabled = true; R.shadowMap.type = PCFShadowMap; R.toneMapping = NoToneMapping; R.toneMappingExposure = 1; R.setClearColor(0, 0); R.domElement.addEventListener('webglcontextlost', () => echec());
  const jeter = [], garde = x => (jeter.push(x), x), g1 = garde(image(grain(256, 5200, 2.6, 5), false)); g1.wrapS = g1.wrapT = RepeatWrapping;
  const tMur = garde(image(enduit())), tBois = garde(image(bois())), tPages = garde(image(papier())); tMur.wrapS = tMur.wrapT = RepeatWrapping; tMur.repeat.set(1 / 330, 1 / 330); tBois.wrapS = RepeatWrapping;
  const mMur = garde(new MeshStandardMaterial({ map: tMur, roughness: .62, side: DoubleSide })), mBois = garde(new MeshStandardMaterial({ map: tBois, roughness: .46 })), mPages = garde(new MeshStandardMaterial({ map: tPages, roughness: .95 })), mGarde = garde(new MeshStandardMaterial({ color: '#F6F0E2', roughness: .9 }));
  const niches = [], livres = new Map(); let mort = false, image_ = 0, tire = null, avant = 0;

  function livre(b, cadre, o) {
    const w = o.l, G = new Group(), noir = garde(new MeshStandardMaterial({ color: o.cuir, roughness: .55, bumpMap: g1, bumpScale: .7 })), mat = (c, r) => garde(new MeshStandardMaterial({ map: garde(image(c)), roughness: .5, bumpMap: r, bumpScale: .8 }));
    const gD = garde(new PlaneGeometry(w, HAUT, 14, 90)), p = gD.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / (w / 2), y = p.getY(i) / HAUT; let n = 0; for (const q of [-.39, -.3, .3, .39]) n += Math.exp(-(((y - q) * HAUT / 1.7) ** 2)); p.setZ(i, (1 - x * x) * (4.5 + n * 1.5) - 4.500); } gD.computeVertexNormals();
    const m = (geo, ma, x, y, z) => { const e = new Mesh(garde(geo), ma); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; return e; };
    const Dos = m(gD, mat(dos(o, w), g1), 0, 0, 0), ep = 2.2, bloc = m(new BoxGeometry(w - 2 * ep - .6, HAUT - 7, PROF - 8), mPages, 0, 0, -PROF / 2 - 2), arriere = m(new BoxGeometry(ep, HAUT, PROF - 4), noir, w / 2 - ep / 2, 0, -PROF / 2 - 3), garde1 = m(new PlaneGeometry(PROF - 9, HAUT - 8), mGarde, -(w / 2 - ep) - .05, 0, -PROF / 2 - 2); garde1.rotation.y = -Math.PI / 2; garde1.castShadow = false;
    const Plat = new Group(), face = mat(plat(o), g1); Plat.position.set(-w / 2, 0, -5); const pl = m(new BoxGeometry(ep, HAUT, PROF - 4), [mGarde, face, noir, noir, noir, noir], ep / 2, 0, -(PROF - 4) / 2); Plat.add(pl);
    G.add(Dos, bloc, arriere, garde1, Plat); G.position.set(o.x, o.y, 0); return { id: b.dataset.id, b, G, Plat, o, t: 0, but: 0, ouvert: 0, cadre };
  }
  function batir(sec) {
    const P = sec.querySelector('.lv-planche'), rp = P.getBoundingClientRect(), W = Math.round(rp.width), H = Math.round(rp.height), S = new Scene(), C = document.createElement('canvas'); C.className = 'lv-toile'; C.setAttribute('aria-hidden', 'true'); C.width = Math.round((W + 2 * BORD) * pixels); C.height = Math.round((H + DESSUS) * pixels); P.prepend(C);
    const cam = new PerspectiveCamera(), pres = 20; cam.position.set(0, OEIL, LOIN); cam.projectionMatrix.makePerspective((-W / 2 - BORD) * pres / LOIN, (W / 2 + BORD) * pres / LOIN, (H / 2 + DESSUS - OEIL) * pres / LOIN, (-H / 2 - OEIL) * pres / LOIN, pres, 2000, cam.coordinateSystem); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateProjectionMatrix = () => {}; cam.updateMatrixWorld();
    // La niche : un arc creusé dans le mur, ses joues, son fond, sa planche
    const bas = -H / 2 + PLANCHE, ray = Math.min(W / 2, H * .55, 120), contour = f => { f.moveTo(-W / 2, bas); f.lineTo(-W / 2, H / 2 - ray); f.bezierCurveTo(-W / 2, H / 2 - ray * .42, -W / 2 + ray * .42, H / 2, -W / 2 + ray, H / 2); f.lineTo(W / 2 - ray, H / 2); f.bezierCurveTo(W / 2 - ray * .42, H / 2, W / 2, H / 2 - ray * .42, W / 2, H / 2 - ray); f.lineTo(W / 2, bas); return f; };
    const fond = new Mesh(garde(new ShapeGeometry(contour(new Shape()), 18)), mMur); fond.position.z = -FOND; fond.receiveShadow = true;
    const pts = contour(new Path()).getPoints(20), joues = garde(new PlaneGeometry(1, 1, pts.length - 1, 1)), q = joues.attributes.position, uv = joues.attributes.uv; let long = 0; for (let i = 0; i < pts.length; i++) { if (i) long += pts[i].distanceTo(pts[i - 1]); for (const [r, z] of [[0, 1], [1, -FOND]]) { q.setXYZ(r * pts.length + i, pts[i].x, pts[i].y, z); uv.setXY(r * pts.length + i, long, z); } } joues.computeVertexNormals();
    const cote = new Mesh(joues, mMur); cote.receiveShadow = true; const planche = new Mesh(garde(new BoxGeometry(W + 2, PLANCHE, FOND + 14)), mBois); planche.position.set(0, bas - PLANCHE / 2, -(FOND - 14) / 2); planche.receiveShadow = planche.castShadow = true;
    const L = new DirectionalLight('#FFFAF0', 2.55); L.position.set(-W * .42 - 90, H * .5 + 210, 420); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.radius = 5; L.shadow.bias = -.0008; L.shadow.normalBias = .7; const s = L.shadow.camera, k = Math.max(W, H) * .62 + 60; Object.assign(s, { left: -k, right: k, top: k, bottom: -k, near: 60, far: 1300 });
    S.add(fond, cote, planche, L, L.target, new AmbientLight('#F1F0EC', 1.2)); const N = { sec, P, W, H, S, cam, C, x: C.getContext('2d'), vu: false, sale: true, livres: [] };
    for (const b of P.querySelectorAll('.lv-tome')) {
      const r = b.getBoundingClientRect(), t = b.querySelector('.lv-ti'), st = getComputedStyle(b), face = sec.classList.contains('lv-seul'), l = Math.round(face ? epaisseur(b) : r.width);
      const o = { l, x: r.left + r.width / 2 - rp.left - W / 2, y: bas + HAUT / 2, cuir: st.getPropertyValue('--cuir').trim() || '#123F35', titre: t.textContent, police: getComputedStyle(t).fontFamily, g: [...b.dataset.id].reduce((n, c) => n * 31 + c.charCodeAt(0) | 0, 7), face };
      const v = livre(b, N, o); if (face) { v.repos = 1; } S.add(v.G); N.livres.push(v); livres.set(v.id, v); placer(v);
    }
    niches.push(N); return N;
  }
  const epaisseur = b => parseFloat(getComputedStyle(b).getPropertyValue('--ep')) || 34;
  // t : 0 rangé, 1 sorti de face. Le volume s'avance d'abord, puis tourne autour de son dos
  function placer(v) {
    const { o, G, cadre } = v, sorti = doux(borne(v.t / .5, 0, 1)), tour = doux(borne((v.t - .22) / .78, 0, 1)), base = v.repos ? 1 : 0, a = mel(base, 1, tour) * (v.repos ? 1.22 + .3 * tour : 1.5), m = Math.max(0, cadre.W / 2.34 - PROF * .5), ouv = doux(v.ouvert), cx = borne(o.x, -m, m), face = v.repos ? 1 : tour;
    G.rotation.y = a; G.position.x = mel(mel(o.x, cx, tour) + face * PROF / 2 * Math.sin(a), 0, ouv); G.position.z = v.repos ? -34 + sorti * 96 : sorti * PROF * .9 + tour * 26 - tour * 10; G.position.y = o.y + sorti * 3 + v.ouvert * 4;
    G.scale.setScalar(mel(1, Math.min(1.24, (cadre.W / 2 + BORD) / (PROF * 1.2)), ouv)); v.Plat.rotation.y = ouv * 2.72;
  }
  function dessiner(N) { const l = N.C.width, h = N.C.height, z = R.domElement; if (z.width < l || z.height < h) R.setSize(Math.max(z.width, l), Math.max(z.height, h), false); R.setViewport(0, 0, l, h); R.setScissor(0, 0, l, h); R.setScissorTest(true); R.render(N.S, N.cam); N.x.clearRect(0, 0, l, h); N.x.drawImage(z, 0, z.height - h, l, h, 0, 0, l, h); N.sale = false; }
  const reveiller = () => { if (!image_ && !mort) { avant = performance.now(); image_ = requestAnimationFrame(pas); } };
  function pas(t) {
    image_ = 0; if (mort) return; const d = Math.min(.05, (t - avant) / 1000); avant = t; let bouge = false;
    for (const v of livres.values()) { if (v !== tire?.v && v.t !== v.but) { const e = v.but - v.t; v.t = Math.abs(e) < .004 ? v.but : v.t + e * (1 - Math.exp(-d * 9)); bouge = true; placer(v); v.cadre.sale = true; } if (v.ouvre) { v.ouvert = borne((t - v.ouvre.t) / 620, 0, 1); placer(v); v.cadre.sale = bouge = true; if (v.ouvert === 1) { v.ouvre.ok(); v.ouvre = null; } } }
    for (const N of niches) if (N.vu && N.sale) dessiner(N); if (bouge) image_ = requestAnimationFrame(pas);
  }
  // Le doigt tire le livre : il suit, puis sort ou revient
  const debut = e => { const b = e.target.closest('.lv-tome'), v = b && livres.get(b.dataset.id); if (v) tire = { v, x: e.clientX, y: e.clientY, t0: v.t, part: 0 }; };
  const suivre = e => { if (!tire) return; const dx = Math.abs(e.clientX - tire.x); if (!tire.vrai) { if (Math.abs(e.clientY - tire.y) > 12 && dx < 10) { tire = null; return; } if (dx < 8) return; tire.vrai = true; } tire.part = borne((dx - 8) / 120, 0, 1); tire.v.t = Math.max(tire.t0, tire.part); placer(tire.v); tire.v.cadre.sale = true; reveiller(); };
  let avale = 0; const fin = e => { if (!tire) return; const q = tire; tire = null; if (!q.vrai) return; avale = performance.now(); if (e.type === 'pointerup' && q.part > .34) { q.v.but = 1; setTimeout(() => { avale = 0; q.v.b.click(); }); } else q.v.but = 0; reveiller(); };
  const clic = e => { if (avale && performance.now() - avale < 350) { avale = 0; e.stopPropagation(); e.preventDefault(); } };
  const vie = new AbortController(), s = { signal: vie.signal }; zone.addEventListener('pointerdown', debut, s); addEventListener('pointermove', suivre, s); addEventListener('pointerup', fin, s); addEventListener('pointercancel', fin, s); zone.addEventListener('click', clic, { ...s, capture: true });
  // Une niche se construit à l'approche ; les livres dessinés par la page restent jusque-là
  const oeil = new IntersectionObserver(l => { for (const e of l) { let N = niches.find(n => n.sec === e.target); if (e.isIntersecting && !N) { try { N = batir(e.target); N.vu = true; dessiner(N); e.target.classList.add('relief'); } catch (x) { console.warn('[rayons]', x); return echec(); } } if (N) N.vu = e.isIntersecting; } reveiller(); }, { root: defile, rootMargin: '260px 0px' });
  zone.querySelectorAll('.lv-niche').forEach(n => oeil.observe(n));
  return {
    sortir(id) { for (const v of livres.values()) v.but = v.id === id ? 1 : 0; const v = livres.get(id), n = v?.cadre.sec; if (n) defile.scrollTo({ top: n.offsetTop + zone.offsetTop - 60, behavior: 'smooth' }); reveiller(); },
    ranger() { for (const v of livres.values()) v.but = 0; reveiller(); },
    ouvrir(id) { const v = livres.get(id); if (!v || mort) return Promise.resolve(); v.but = 1; return new Promise(ok => { v.ouvre = { t: performance.now() + 60, ok }; setTimeout(ok, 1200); reveiller(); }); },
    dispose(fige) { if (mort) return; mort = true; cancelAnimationFrame(image_); vie.abort(); oeil.disconnect(); niches.forEach(n => { if (!fige) { n.C.remove(); n.sec.classList.remove('relief'); } n.S.traverse(o => o.shadow?.map?.dispose()); }); jeter.forEach(x => x.dispose()); R.dispose(); R.forceContextLoss?.(); }
  };
}
