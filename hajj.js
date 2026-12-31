// hajj.js — Les guides de la Omra et du Hajj : les étapes, les paroles et leurs sources, devant une photographie du lieu.
// Chargé seulement quand on ouvre un guide. Les textes sont dans assets/rites/ ; hadiths et versets y sont découpés par outils/rites/extraire.py.
import './langues.js';
const N = globalThis.NOUR_LANGUES, BASE = new URL('./', import.meta.url), CLE = 'nour_rites', GARDE = 12 * 36e5;      // un compte de tours commencé reste valable 12 heures

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// La ponctuation ne passe jamais seule à la ligne, et « al-Marwa » ne se coupe pas : les mots restent les mêmes
const lier = s => s.replace(/« /g, '«\u00a0').replace(/ (?=[»;:!?ﷺ])/g, '\u00a0').replace(/-(?=\p{L})/gu, '-\u2060');
const borne = (x, a, b) => Math.min(b, Math.max(a, x));
const icone = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONES = {
  cube: icone('<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>'),
  fermer: icone('<path d="M6 6l12 12M18 6 6 18"/>'), liste: icone('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'), lien: icone('<path d="M14 5h5v5M19 5l-9 9M17 14v4a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 5 18V9a1.500 1.500 0 0 1 1.500-1.500h4"/>'),
  gauche: icone('<path d="m15 5-7 7 7 7"/>'), droite: icone('<path d="m9 5 7 7-7 7"/>'), non: icone('<path d="M7 7l10 10M17 7 7 17"/>'), oui: icone('<path d="m5 12.5 4.5 4.5L19 7.5"/>'),
  voix: icone('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>')
};
// Auteurs des photographies d'origine : la licence demande de les nommer
const CREDIT = '<p class="cr-credit" dir="ltr" lang="en">Photos : Saudi Press Agency, <bdi>M sh شراونة محمد</bdi>, <bdi>معتز توفيق اغبارية</bdi>, saudipics, Tahir mq, Aiman titi, Ashashyou, Amerrycan Muslim · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a> · Higgsfield</p>';
// ── DONNÉES ───────────────────────────────────────
const lire = n => N.lire(new URL(N.chemin(`assets/rites/${n}.json`), BASE));
const feuille = n => new Promise((ok, non) => {
  const url = new URL(n, BASE).href; let l = [...document.querySelectorAll('link[rel=stylesheet]')].find(e => e.href === url); if (l?.sheet) return ok();
  if (!l) { l = document.createElement('link'); l.rel = 'stylesheet'; l.href = url; document.head.append(l); } l.addEventListener('load', ok); l.addEventListener('error', () => { l.remove(); non(new Error(n)); });
});
// Erreurs fréquentes, avis des écoles et voix : assets/plus/
const complement = async l => { const c = N.disponible('plus', l), [p, t] = await Promise.all([N.lire(new URL('assets/plus/plan.json', BASE)), N.lire(new URL(N.chemin(`assets/plus/${c}.json`), BASE))]); return { p, t: t.rites, l: c }; };
const prets = new Map(); let leve = false;
// Langue des textes du guide : celle de l'app, ou sa première langue de secours tant qu'ils ne sont pas traduits
const ecrite = langue => N.disponible('rites', langue);
// Textes, sources, style et premières images. Peut être appelé en avance, dès que le doigt approche du bouton.
export function preparer(langue = 'fr') {
  langue = ecrite(langue); apercus();
  if (!prets.has(langue)) prets.set(langue, Promise.all([lire('plan'), lire('sources'), lire(langue), complement(langue), feuille('coran.css'), feuille('hajj.css')]).catch(e => { prets.delete(langue); throw e; }));
  return prets.get(langue);
}

// ── PHOTOGRAPHIES ── une par lieu, dans assets/rites/photos/ (voir LISEZMOI.md) : un aperçu très léger, puis l'image nette.
// r : hauteur / largeur ; fond : couleur du haut de l'image ; vise : ce qui reste au centre quand l'écran recadre ; lieux : où poser les noms ;
// dessus : nom posé plus haut que son lieu, pour ne rien cacher ; traces : chemins verts, en millièmes de l'image ; devant : ce qui cache le chemin (la Kaaba) ;
// jets : d'où part le caillou, où il frappe, où il retombe, sa taille ; photo : nom du fichier quand il a changé.
// Un chemin est une courbe SVG, ou sept parties (les tours, les trajets) données point par point, en perspective : h est l'horizon, a la demi-largeur du sol au pied de la Kaaba, q la fuite.
const PAR = 72, au = n => Math.round(n * 10) / 10;
// Sept tours en coquille d'escargot, du plus large au plus près. Au premier plan on va vers la droite : la Kaaba reste à gauche de qui marche.
const SPIRALE = ({ x, y, h, a, q, de, vers }) => Array.from({ length: 7 * PAR + 1 }, (_, i) => { const t = i / PAR, o = (t - .25) * 2 * Math.PI - .06, r = de + (vers - de) * t / 7, f = 1 / (1 + q * r * Math.sin(o)); return [au(x + a * r * Math.cos(o) * f), au(h + (y - h) * f)]; });
// Sept trajets : d'as-Safa, au premier plan, à al-Marwa, au fond, puis retour, chacun dans son couloir
const TRAJETS = ({ x, h, y, loin, de, pas }) => Array.from({ length: 7 * PAR + 1 }, (_, i) => {
  const n = Math.min(6, Math.floor(i / PAR)), t = i / PAR - n, v = n % 2 ? 1 - t : t, bout = Math.max(0, 1 - Math.min(t, 1 - t) / .09), sens = t < .5 ? -1 : 1, bord = n + sens < 0 || n + sens > 6 ? 0 : sens;
  const p = y + (loin - y) * v, f = (p - h) / (y - h); return [au(x + (de + pas * (n + bord * .5 * (1 - Math.sqrt(1 - bout * bout)))) * f), au(p)];
});
// Les lieux de la visite (assets/rites/visite/, moteur dans visite.js). regard : où l'on regarde en arrivant [vers la droite, pente], en radians.
// pas : jusqu'où l'on recule et avance, en hauteurs d'œil. noms : [direction, tangente de la hauteur, inverse de la distance]
const VISITE = {
  kaaba: { image: 'parvis', regard: [0, .1], pas: [.35, 1], suite: ['pierre', 'maqamlieu'], noms: { yemenite: [0, .02, .045], pierre: [.2, .03, .04], hijr: [-.27, .04, .035] } },
  pierre: { image: 'pierre', regard: [0, .1], pas: [.3, .5], suite: ['maqamlieu'], noms: { pierre: [0, .23, .45], porte: [.6, .62, .3] } },
  porte: { image: 'maqam', regard: [-.1, .16], pas: [.3, .8], suite: ['pierre'], noms: { porte: [-.1, .34, .08], maqamlieu: [.18, .4, .25], pierre: [-.236, .05, .085] } },
  maqamlieu: { image: 'maqam', regard: [.17, .1], pas: [.3, .8], suite: ['hijr'], noms: { porte: [-.1, .34, .08], maqamlieu: [.18, .4, .25], pierre: [-.236, .05, .085] } },
  hijr: { image: 'hijr', regard: [0, .1], pas: [.3, .8], suite: ['yemenite'], noms: { hijr: [0, .62, .15] } },
  yemenite: { image: 'yemenite', regard: [0, .1], pas: [.3, .5], suite: ['pierre'], noms: { yemenite: [0, .4, .4] } },
  safa: { image: 'safa', regard: [-1, .05], pas: [.3, .5], suite: ['reperes'], noms: { safa: [-1.1, .2, .2], reperes: [0, .05, .03] } },
  reperes: { image: 'reperes', regard: [0, .1], pas: [.35, 1.1], suite: ['marwa'], noms: { reperes: [0, .4, .08], safa: [Math.PI, .03, .03], marwa: [0, .03, .02] } },
  marwa: { image: 'marwa', regard: [0, .08], pas: [.3, .7], suite: ['reperes'], noms: { marwa: [0, .16, .2], reperes: [Math.PI, .05, .03] } },
  haut: { image: 'terrasse', haut: .5, regard: [0, -.2], pas: [.2, .2], noms: { kaaba: [0, -.08, .02], pierre: [-.045, -.44, .03], maqamlieu: [.25, -.38, .03], hijr: [.19, -.22, .02] } }
};
export const VUES = {
  seuil: { r: 4 / 3, fond: '#efe9dc', vise: [.5, .55], lieux: {} },
  miqat: { fond: '#d9d7d3', lieux: { hulayfa: [.52, .225], juhfa: [.25, .235], irq: [.7, .33], qarn: [.84, .585], yalamlam: [.468, .83], tanim: [.375, .4] },
    traces: { hulayfa: 'M520 225C505 300 470 350 480 420S498 490 502 520', juhfa: 'M250 235C300 290 350 330 385 400S450 480 502 520', irq: 'M700 330C690 380 640 410 600 450S540 500 502 520', qarn: 'M840 585C770 575 700 535 640 530S540 522 502 520', yalamlam: 'M468 830C470 760 492 700 490 640S496 560 502 520' } },
  etoffes: { fond: '#cfc6b6', lieux: {} },
  approche: { fond: '#d8d2c6', lieux: {} },
  arrivee: { fond: '#2a261f', nuit: 1, vise: [.5, .52], lieux: { kaaba: [.495, .475] } },
  tawaf: { fond: '#d9dbdc', vise: [.5, .6], lieux: { pierre: [.457, .708], yemenite: [.305, .655], hijr: [.755, .62], porte: [.53, .585] }, dessus: { porte: .31 }, traces: { tours: SPIRALE({ x: 498, y: 655, h: 300, a: 197, q: .202, de: 1.98, vers: 1.2 }) }, devant: '300,345 700,345 695,662 475,745 305,662' },
  maqam: { fond: '#cfdbe6', vise: [.55, .5], lieux: { maqamlieu: [.69, .42], zamzam: [.09, .725], pierre: [.255, .665] } },
  say: { fond: '#cdc7bb', vise: [.5, .55], lieux: { safa: [.1, .55], marwa: [.505, .55], reperes: [.5, .39] }, traces: { say: TRAJETS({ x: 508, h: 548, y: 868, loin: 596, de: -40, pas: 64 }) } },
  fin: { fond: '#cbc6bc', lieux: {} },
  depart: { fond: '#d2cfcd', lieux: { mecque: [.28, .79], mina: [.47, .54], muzdalifa: [.555, .39], arafat: [.68, .24] }, traces: { route: 'M280 790C330 700 420 640 470 540S520 450 555 390S630 300 680 240' } },
  mina: { fond: '#cfd4db', lieux: { tentes: [.55, .62] } },
  arafat: { fond: '#ddd5ca', vise: [.6, .5], lieux: { rahma: [.68, .32], namira: [.24, .43], limites: [.83, .55] } },
  muzdalifa: { fond: '#081423', nuit: 1, vise: [.5, .5], lieux: { machar: [.585, .47] } },
  aqaba: { fond: '#464237', nuit: 1, vise: [.5, .5], lieux: { aqaba: [.5, .33], verslamecque: [.07, .64], versmina: [.93, .64] }, jets: { aqaba: [[500, 900], [500, 470], [500, 684], 1.1] } },
  offrande: { fond: '#cfd8e0', lieux: { tentes: [.45, .34] } },
  ifada: { fond: '#ded7ca', vise: [.5, .55], lieux: { kaaba: [.5, .285] }, traces: { tours: SPIRALE({ x: 503, y: 608, h: 230, a: 217, q: .16, de: 2.02, vers: 1.15 }) }, devant: '282,275 725,275 720,615 505,690 285,615' },
  jamarat: { fond: '#403c2d', nuit: 1, vise: [.5, .5], lieux: { sughra: [.65, .42], wusta: [.29, .47], aqaba: [.135, .5] }, jets: { sughra: [[590, 930], [625, 560], [605, 744], 1], wusta: [[330, 760], [292, 500], [292, 586], .62], aqaba: [[185, 690], [136, 495], [136, 546], .5] } },
  adieu: { photo: 'adieu-nuit', fond: '#0a1220', nuit: 1, vise: [.5, .6], lieux: {}, traces: { tours: SPIRALE({ x: 498, y: 655, h: 300, a: 197, q: .202, de: 1.98, vers: 1.2 }) }, devant: '300,345 700,345 695,662 475,745 305,662' }
};
const images = new Map(), fichier = n => VUES[n].photo || n, adresse = n => new URL(`assets/rites/photos/${n}.webp`, BASE).href;
function image(n) {
  let o = images.get(n);
  if (!o) { const i = new Image(); i.alt = ''; i.src = adresse(n); o = { i, pret: false }; o.fini = i.decode().then(() => { o.pret = true; }, () => { images.delete(n); throw new Error(n); }); o.fini.catch(() => {}); images.set(n, o); }
  return o;
}
const apercus = () => { image('seuil'); Object.keys(VUES).forEach(n => image(fichier(n) + '-leger')); };
// ── RELIEF ── voir relief.js : le regard avance un peu à l'arrivée, puis suit le doigt et l'inclinaison du téléphone
let moteur = null;                                         // le même pour toutes les photos ; false : l'appareil ne le permet pas
const cartes = new Map(), carte = n => { if (!cartes.has(n)) { const i = new Image(); i.src = new URL(`assets/rites/relief/${n}.webp`, BASE).href; cartes.set(n, i.decode().then(() => i, () => { cartes.delete(n); throw new Error(n); })); } return cartes.get(n); };
const lireMoteur = () => (moteur ??= import(new URL('relief.js', BASE).href).then(m => m.creerRelief(), () => null));
const DORES = ['seuil', 'arrivee', 'tawaf', 'maqam', 'ifada', 'adieu'], REPOS = 14e3;      // sans geste, l'image se pose et l'appareil se repose
function creerPhotos(zone, { calme, surImage, decrire, surRegard }) {
  let nom = '', couche = null, cadre = { x: 0, y: 0, l: 1, h: 1 }, course = 0;
  let relief = null, actif = false, boucleId = 0, depart = 0, geste = 0, dernier = 0, finesse = 2, lent = 0, main = null; const cam = { x: 0, y: 0, z: 0 }, tire = { x: 0, y: 0 }, penche = { x: 0, y: 0, x0: null, y0: null }, vie = new AbortController();
  const ici = (p, prof) => { if (!actif) return p; const [x, y] = relief.vers(p[0] / 1000, p[1] / 1000 / (VUES[nom].r || 1), cam, prof); return [au(x * 1000), au(y * 1000 * (VUES[nom].r || 1))]; };
  function rendre(net) { const p = place(nom), d = Math.min(devicePixelRatio || 1, net ? 3 : finesse), l = Math.min(1500, Math.round(p.L * d)); relief.dessiner(cam, l, Math.round(l * p.H / p.L)); }
  function regard(t) {
    boucleId = 0; if (!actif || !couche?.isConnected) return; if (document.hidden) { dernier = 0; return; }
    const dt = dernier ? Math.min(60, t - dernier) : 16, repos = !main && t - geste > REPOS; if (dernier && !repos) { lent = lent * .92 + (t - dernier) * .08; if (lent > 30) { if (finesse > 1.5) { finesse = 1.5; lent = 16; } else if (lent > 55 && !main) geste = Math.min(geste, t - REPOS); } } dernier = t;
    depart ||= t; const age = (t - depart) / 1000, entree = 1 - (1 - borne(age / 4.5, 0, 1)) ** 3, vague = borne(age / 3, 0, 1) * (1 - borne((t - geste - REPOS + 5000) / 5000, 0, 1)), k = 1 - Math.exp(-dt / 130);
    if (!main) { const m = Math.exp(-dt / 900); tire.x *= m; tire.y *= m; }
    cam.x += ((tire.x + penche.x + Math.sin(age * .55) * .013 * vague) - cam.x) * k; cam.y += ((tire.y + penche.y + Math.sin(age * .41 + 1) * .006 * vague) - cam.y) * k; cam.z = .12 * entree;
    const fige = repos && Math.abs(tire.x) + Math.abs(tire.y) < .0008 && Math.abs(cam.x - penche.x) + Math.abs(cam.y - penche.y) < .0012; rendre(fige); suivre(); if (fige) dernier = 0; else boucleId = requestAnimationFrame(regard);
  }
  const reveiller = () => { geste = performance.now(); if (actif && !boucleId) boucleId = requestAnimationFrame(regard); };
  // Tout ce qui est posé sur la photo bouge avec elle : chemins, cailloux, noms
  function suivre() { if (VUES[nom].traces || VUES[nom].jets) { couche.querySelectorAll('[data-t]').forEach(tracerTout); couche.querySelectorAll('[data-j]').forEach(g => { const p = VUES[nom].jets[g.dataset.j][2], q = ici(p); g.setAttribute('transform', `translate(${au(q[0] - p[0])} ${au(q[1] - p[1])})`); }); const c = couche.querySelector('#hjDevant path'); if (c) c.setAttribute('d', decoupe(VUES[nom])); } surRegard?.(); }
  async function donnerRelief(n, c, photo) {
    if (calme || globalThis.nourLeger) return; const [m, p] = await Promise.all([lireMoteur(), carte(fichier(n))]).catch(() => []); if (!m || m.perdu || !p || c !== couche || !c.isConnected) return;
    relief = m; m.charger(photo, p, VUES[n].vise || [.5, .5], DORES.includes(n)); Object.assign(cam, { x: 0, y: 0, z: 0 }); Object.assign(tire, { x: 0, y: 0 }); depart = 0; dernier = 0; actif = true; rendre();
    const nette = c.querySelector('.nette'); if (nette) nette.after(m.toile); else c.firstChild.prepend(m.toile); reveiller();
  }
  const s = { signal: vie.signal };
  zone.addEventListener('pointerdown', e => { if (!actif || e.target.closest('button')) return; main = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: tire.x, y0: tire.y }; reveiller(); }, s);
  addEventListener('pointermove', e => { if (!main || e.pointerId !== main.id) return; const doux = (v, m) => m * Math.tanh(v / m); tire.x = doux(main.x0 + (e.clientX - main.x) / cadre.l * .13, .05); tire.y = doux(main.y0 + (e.clientY - main.y) / cadre.l * .09, .027); reveiller(); }, s);
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (main?.id === e.pointerId) { main = null; reveiller(); } }, s);
  // Téléphone penché : seulement là où le navigateur le donne sans rien demander
  if (!calme && typeof DeviceOrientationEvent !== 'undefined' && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', e => {
    if (e.gamma == null || !actif) return; const droit = !(screen.orientation?.angle % 180), g = droit ? e.gamma : e.beta, b = droit ? e.beta : e.gamma; penche.x0 ??= g; penche.y0 ??= b; penche.x0 += (g - penche.x0) * .01; penche.y0 += (b - penche.y0) * .01;
    const x = borne((g - penche.x0) / 22, -1, 1) * .03, y = borne((b - penche.y0) / 22, -1, 1) * .016; if (Math.abs(x - penche.x) + Math.abs(y - penche.y) > .0015) { penche.x = x; penche.y = y; reveiller(); }
  }, s);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) reveiller(); }, s);
  const place = n => { const { r = 1, vise = [.5, .5] } = VUES[n], l = cadre.l, h = cadre.y + cadre.h + 30, L = Math.max(l, h / r), H = L * r; return { l, h, L, H, x: borne(l / 2 - vise[0] * L, l - L, 0), y: borne(h / 2 - vise[1] * H, h - H, 0) }; };
  const poser = () => { const p = place(nom); couche.style.cssText = `left:${cadre.x}px;width:${p.l}px;height:${p.h}px;background:${VUES[nom].fond}`; couche.firstChild.style.cssText = `left:${p.x}px;top:${p.y}px;width:${p.L}px;height:${p.H}px`; };
  const chemin = k => couche?.querySelector(`[data-t="${k}"]`);
  const ligne = l => (l.length > 1 ? 'M' + l.map(p => p.join(' ')).join('L') : '');
  // Le contour de la Kaaba : sa profondeur se lit un peu en dedans, pour ne pas prendre celle du sol
  const decoupe = v => { const l = v.devant.split(' ').map(p => p.split(',').map(Number)), m = [0, 1].map(i => l.reduce((a, p) => a + p[i], 0) / l.length); return `M0 0H1000V${1000 * (v.r || 1)}H0ZM` + l.map(p => { if (!actif) return p; const q = p.map((x, i) => x + (m[i] - x) * .04), z = relief.vers(p[0] / 1000, p[1] / 1000 / (v.r || 1), cam, relief.profondeur(q[0] / 1000, q[1] / 1000 / (v.r || 1))); return [au(z[0] * 1000), au(z[1] * 1000 * (v.r || 1))]; }).map(p => p.join(' ')).join('L') + 'Z'; };
  function dessin(v) {
    if (!v.traces && !v.jets) return ''; const h = 1000 * (v.r || 1);
    return `<svg viewBox="0 0 1000 ${h}" aria-hidden="true">${v.devant ? `<clipPath id="hjDevant"><path clip-rule="evenodd" d="${decoupe(v)}"/></clipPath>` : ''}<g${v.devant ? ' clip-path="url(#hjDevant)"' : ''}>${Object.entries(v.traces || {}).map(([k, d]) => { const c = typeof d === 'string' ? d : ligne(d); return `<g data-t="${k}"><path class="bord" d="${c}"/><path class="fil" d="${c}"/><path class="halo"/><path class="vif"/><path class="queue"/><circle class="aura" r="24"/><circle class="perle" r="11"/></g>`; }).join('')}</g>${Object.entries(v.jets || {}).map(([k, [, , p, e]]) => `<g data-j="${k}"><path class="queue"/><circle class="onde" r="0"/>${Array.from({ length: 7 }, (_, i) => `<circle class="caillou" r="${au(5 + 6 * e)}" cx="${au(p[0] + (i - 3) * 30 * e)}" cy="${au(p[1] + (i % 2) * 8 * e)}"/>`).join('')}</g>`).join('')}</svg>`;
  }
  const points = g => (g.points ||= (d => typeof d !== 'string' ? d : (f => { const T = f.getTotalLength(); return Array.from({ length: 91 }, (_, i) => { const p = f.getPointAtLength(T * i / 90); return [au(p.x), au(p.y)]; }); })(g.querySelector('.fil')))(VUES[nom].traces[g.dataset.t]));
  // Le chemin est peint au sol : sa profondeur suit la pente du sol, sans buter sur les personnes ni sur la Kaaba
  function sol(l) {
    const k = VUES[nom].r || 1, lue = l.map(p => relief.profondeur(p[0] / 1000, p[1] / 1000 / k)); if (l.length < 100) return lue.map((_, i) => { const v = lue.slice(Math.max(0, i - 6), i + 7); return v.reduce((a, b) => a + b, 0) / v.length; });
    const y0 = Math.min(...l.map(p => p[1])), h = Math.max(...l.map(p => p[1])) - y0, B = 12, bandes = Array.from({ length: B }, () => []); l.forEach((p, i) => bandes[Math.min(B - 1, Math.floor((p[1] - y0) / h * B))].push(lue[i]));
    const m = bandes.map(b => b.sort((a, c) => a - c)[Math.floor(b.length * .4)]); for (let i = 1; i < B; i++) m[i] = Math.max(m[i] ?? 0, m[i - 1] ?? 0); const d = m.map((_, i) => ((m[i - 1] ?? 2 * m[0] - m[1]) + m[i] * 2 + (m[i + 1] ?? 2 * m[B - 1] - m[B - 2])) / 4);
    return l.map(p => { const x = borne((p[1] - y0) / h * B - .5, 0, B - 1), i = Math.min(B - 2, Math.floor(x)); return d[i] + (d[i + 1] - d[i]) * (x - i); });
  }
  // g.la : jusqu'où le chemin est vert ; g.queue : la lumière qui court
  function tracerTout(g) {
    const z = actif ? (g.sol ||= sol(points(g))) : [], l = points(g).map((p, i) => ici(p, z[i])), mettre = (c, d) => g.querySelector(c).setAttribute('d', d), tout = ligne(l), vert = ligne(l.slice(0, Math.floor(g.la || 0) + 1)); mettre('.fil', tout); mettre('.bord', tout); mettre('.vif', vert); mettre('.halo', vert);
    if (g.queue) { mettre('.queue', ligne(l.slice(g.queue[0], g.queue[1] + 1))); const p = l[g.queue[1]]; g.querySelectorAll('circle').forEach(c => { c.setAttribute('cx', p[0]); c.setAttribute('cy', p[1]); }); }
  }
  const tracer = (g, i) => { g.la = i; tracerTout(g); };
  const animer = (duree, dessine, fin) => { cancelAnimationFrame(course); let t0 = 0; const suite = t => { t0 ||= t; const x = borne((t - t0) / duree, 0, 1); dessine(x); if (x < 1 && couche?.isConnected) course = requestAnimationFrame(suite); else fin?.(); }; course = requestAnimationFrame(suite); };
  const calmer = () => { cancelAnimationFrame(course); couche?.querySelectorAll('.court,.montre').forEach(g => { g.classList.remove('court', 'montre'); g.querySelectorAll('.caillou,.onde').forEach(c => { c.style.transform = ''; c.style.opacity = ''; }); g.queue = null; g.querySelector('.queue').setAttribute('d', ''); }); };
  // La lumière court du point a au point b : le chemin vert se dessine derrière elle
  function courir(g, a, b, duree, fin) {
    calmer(); points(g); g.classList.add('court');
    animer(duree, x => { const k = a + (b - a) * (x < .5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2), n = Math.round(k); g.la = k; g.queue = [Math.max(a, n - 16), n]; if (!boucleId) tracerTout(g); }, () => { g.classList.remove('court'); g.queue = null; tracerTout(g); fin?.(); });
  }
  // Le caillou part de la main, frappe la stèle, puis retombe à son pied
  function lancer(g, n) {
    calmer(); const [de, sur, , e] = VUES[nom].jets[g.dataset.j], c = g.querySelectorAll('.caillou')[n - 1], fin = [+c.getAttribute('cx'), +c.getAttribute('cy')], onde = g.querySelector('.onde'), queue = g.querySelector('.queue'), choc = [sur[0] + (n - 4) * 22 * e, sur[1] + (n % 3 - 1) * 26 * e], passe = []; g.classList.add('court');
    onde.setAttribute('cx', choc[0]); onde.setAttribute('cy', choc[1]);
    animer(1050, x => {
      let p; if (x < .55) { const t = x / .55; p = [de[0] + (choc[0] - de[0]) * t, de[1] + (choc[1] - de[1]) * t - Math.sin(t * Math.PI) * 120 * e]; passe.push(p.map(au)); queue.setAttribute('d', ligne(passe.slice(-14))); }
      else { const t = (x - .55) / .45; p = [choc[0] + (fin[0] - choc[0]) * t, choc[1] + (fin[1] - choc[1]) * t * t]; onde.setAttribute('r', au(95 * e * Math.sqrt(t))); onde.style.opacity = 1 - t; queue.setAttribute('d', ''); }
      c.style.transform = `translate(${p[0] - fin[0]}px,${p[1] - fin[1]}px)`;
    }, () => { c.style.transform = ''; onde.style.opacity = 0; g.classList.remove('court'); });
  }
  const o = {
    lieux: [], get nom() { return nom; }, dispose() { cancelAnimationFrame(course); cancelAnimationFrame(boucleId); actif = false; vie.abort(); relief?.toile.remove(); couche?.remove(); },
    // La bonne image est là dès l'appel : nette si elle est prête, sinon son aperçu, sinon la couleur du lieu. Jamais celle d'avant.
    vue(n) {
      const v = VUES[n]; surImage(v); o.lieux = Object.keys(v.lieux); if (n === nom && couche) { poser(); if (actif) { rendre(true); reveiller(); } return; }
      actif = false; main = null; cancelAnimationFrame(boucleId); boucleId = 0;
      const avant = couche, nette = image(fichier(n)), legere = image(fichier(n) + '-leger'); nom = n; couche = document.createElement('div'); couche.className = 'hj-photo'; couche.innerHTML = `<div>${dessin(v)}</div>`; const c = couche, plan = c.firstChild;
      const mettre = (x, classe, doux) => { const i = x.i.cloneNode(); i.className = classe; i.alt = ''; if (classe === 'leger') plan.prepend(i); else { const l = plan.querySelector('.leger'); if (l) l.after(i); else plan.prepend(i); } if (doux && !calme) i.animate([{ opacity: 0 }, { opacity: 1 }], 260); };
      if (nette.pret) mettre(nette, 'nette'); else {
        if (legere.pret) mettre(legere, 'leger'); else legere.fini.then(() => { if (nom === n && c === couche && !c.querySelector('.nette')) mettre(legere, 'leger', true); }, () => {});
        nette.fini.then(() => { if (c === couche) mettre(nette, 'nette', true); }, () => {});
      }
      poser(); decrire(c); zone.prepend(c); c.querySelectorAll('[data-t]').forEach(points); nette.fini.then(() => donnerRelief(n, c, nette.i), () => {}); if (avant) { if (calme) avant.remove(); else { avant.classList.add('part'); avant.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.then(() => avant.remove(), () => avant.remove()); } }
      
    },
    prevoir(l) { const c = navigator.connection; if (c?.saveData || /2g/.test(c?.effectiveType)) return; image(fichier(nom)).fini.then(() => l.forEach(n => { if (VUES[n]) { image(fichier(n)); if (!calme && !globalThis.nourLeger) carte(fichier(n)).catch(() => {}); } }), () => {}); },
    redimensionner(l, h, c) { cadre = c; if (couche) { poser(); if (actif) { rendre(true); reveiller(); } } },
    point(k) { const p = place(nom), [x, y] = VUES[nom].lieux[k]; return { x: cadre.x + p.x + x * p.L, y: p.y + y * p.H, haut: VUES[nom].dessus?.[k] && p.y + VUES[nom].dessus[k] * p.H }; },
    // De combien le nom d'un lieu suit la photo, en pixels d'écran
    ecart(k) { if (!actif) return [0, 0]; const p = place(nom), [x, y] = VUES[nom].lieux[k], q = relief.vers(x, y, cam); return [(q[0] - x) * p.L, (q[1] - y) * p.H]; },
    // Tours, trajets et cailloux : à chaque appui la lumière fait la partie suivante du chemin, qui reste verte
    compter(k, n, anime) {
      const j = couche?.querySelector(`[data-j="${k}"]`), g = chemin(k); if (!j && !g) return; anime &&= !calme && n > 0;
      if (j) { j.querySelectorAll('.caillou').forEach((c, i) => { c.classList.toggle('la', i < n); c.style.transform = ''; }); j.querySelector('.queue').setAttribute('d', ''); j.querySelector('.onde').style.opacity = 0; if (anime) lancer(j, n); return; }
      g.classList.toggle('complet', n > 6 && !anime); if (anime) courir(g, (n - 1) * PAR, n * PAR, k === 'tours' ? 2300 : 1700, () => g.classList.toggle('complet', n > 6)); else { if (g.matches('.court,.montre')) calmer(); tracer(g, n * PAR); }
    },
    // À l'arrivée, la lumière montre une fois tout le chemin, puis s'efface : rien n'est encore compté
    presenter(k) { const g = chemin(k); if (!g || calme) return; const n = points(g).length - 1; courir(g, 0, n, n > 100 ? 4200 : 2600, () => { if (n < 100) return; g.classList.add('montre'); animer(700, () => {}, () => { tracer(g, 0); g.classList.remove('montre'); }); }); },
    venir(k, anime = true) { const g = chemin(k); if (!g) return; couche.querySelectorAll('[data-t]').forEach(x => x !== g && tracer(x, 0)); if (anime && !calme) courir(g, 0, points(g).length - 1, 1700); else tracer(g, 1e4); }
  };
  return o;
}

// ── GUIDE ─────────────────────────────────────────
let E = null;                                              // guide ouvert

export async function ouvrirRites({ langue: choisie = 'fr', L, entree }) {
  if (E) return; const langue = ecrite(choisie);
  const mots = { titre: L.rites.titre, fermer: L.fermer, attente: L.attente, panne: L.panne, encore: L.encore }, rtl = N.rtl(langue), arabe = langue === 'ar', rendreLeFocus = entree.focus, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const garder = (() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } })();
  const noter = o => { Object.assign(garder, o); try { localStorage.setItem(CLE, JSON.stringify(garder)); } catch (e) {} };
  const R = document.createElement('section');
  Object.assign(R, { id: 'rites', className: 'cr hj', dir: rtl ? 'rtl' : 'ltr', lang: langue }); R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', mots.titre);
  R.style.cssText = 'position:fixed;inset:0;z-index:250;background-color:#EFE9DC';
  E = { R }; document.body.append(R);
  const autour = [...document.body.children].filter(e => e !== R && !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && !/^(toast|sas)$/.test(e.id));
  autour.forEach(e => { e.inert = true; });
  const teinte = document.querySelector('meta[name=theme-color]'), couleur = teinte?.content;

  const dire = (s, v) => N.dire(langue, s, v), chiffre = n => N.chiffres(langue, n);
  // « Homme : », « Femme : » en tête de phrase : on trouve d'un regard ce qui nous concerne
  let qui = null; const texte = s => lier(esc(s)).replace(qui, '$1<b>$2$3</b>');
  let plan, src, t, u, X, maq = null, format = null, observateur = null, vie = null, fini = false;
  let guide = '', rang = 0, pile = [], haut = false, bas = .5, cache = 0, ouvreur = null;      // pile : ce qui est ouvert dans le panneau, le dernier au-dessus
  const $ = s => R.querySelector(s), pas = () => plan[guide]?.[rang], fiche = (g, i) => t.guides[g].etapes[i];

  function fermer() {
    if (fini) return; fini = true; taire(); H3?.fermer();
    Parcours.retirer(entree.pas); entree.pret(); removeEventListener('keydown', touche, true); observateur?.disconnect(); vie?.abort();
    R.classList.remove('vu'); autour.forEach(e => { e.inert = false; }); if (teinte) teinte.content = couleur;
    setTimeout(() => { maq?.dispose(); R.remove(); E = null; }, 260);
    (rendreLeFocus?.getClientRects().length && rendreLeFocus !== document.body ? rendreLeFocus : document.querySelector('.menu-btn'))?.focus?.({ preventScroll: true });
  }
  // « Retour » : ce qui est ouvert dans le panneau, puis chaque étape parcourue, puis les deux guides, puis la sortie (parcours commun, index.html)
  let pasGuide = null, pasPanneaux = [], pasEtapes = [];
  const reculer = () => Parcours.reculer(); entree.fermer = fermer;
  function avancer(n) {                                    // revenir à l'étape d'où l'on vient n'ajoute pas un pas
    if (n === rang) return; if (pasEtapes.at(-1)?.de === n) return reculer();
    const de = rang; pasEtapes.push(Object.assign(Parcours.ouvrir({ d: { s: 1, e: n }, defaire: () => { pasEtapes.pop(); etape(de); } }), { de })); etape(n);
  }

  // ── Ossature ──
  async function demarrer() {
    vie?.abort(); vie = new AbortController();
    R.innerHTML = `<p class="cr-etat" style="position:absolute;inset:0;display:grid;place-content:center;color:#536460">${esc(mots.attente)}</p>`; R.classList.add('vu');
    try { [[plan, src, t, X]] = await Promise.all([preparer(langue), document.fonts.load('16px "Readex Pro"')]); } catch (e) { return panne(e); }
    if (fini) return; u = t.ui; qui = new RegExp(`(^|[.。۔।] ?)(${u.qui.join('|')})(\\s*[:：])`, 'g');
    R.innerHTML = `
      <div class="hj-defile">
        <div class="hj-scene"><div class="hj-lieux"></div></div>
        <article class="hj-papier" inert><div class="hj-page"></div><nav class="hj-bas"><button class="cr-clair" data-cr="precedente"></button><button class="cr-plein" data-cr="suivante"></button></nav></article>
      </div>
      <header class="cr-haut">
        ${Parcours.bouton(esc(L.retour), 'data-cr="reculer"')}
        <button class="cr-b hj-liste" data-cr="etapes" aria-expanded="false">${ICONES.liste}<span>${esc(u.liste)}</span></button>
        <p class="cr-ou" aria-live="polite"><strong></strong><span></span></p>
      </header>
      <div class="hj-seuil"><h2>${esc(u.titre)}</h2><p>${esc(u.sous)}</p>${langue === choisie ? '' : `<p class="hj-secours" lang="${choisie}" dir="${N.rtl(choisie) ? 'rtl' : 'ltr'}">${esc(N.dire(choisie, L.pasTraduit, { l: L.langues[choisie], m: L.langues[langue] }))}</p>`}<div class="hj-guides"></div>${porte3d()}<button class="cr-discret" data-cr="sources">${esc(u.sources)}</button></div>
      <section class="cr-panneau" aria-labelledby="hjTitre" inert><div class="cr-ptete"><button class="cr-poignee" data-cr="taille" aria-label="${esc(u.taille)}"></button><button class="cr-b hj-retour" data-cr="reculer" hidden>${ICONES[rtl ? 'droite' : 'gauche']}<span>${esc(u.retour)}</span></button><h2 id="hjTitre" tabindex="-1"></h2><button class="cr-b" data-cr="masquer">${esc(u.masquer)}</button></div><div class="cr-corps"><div class="hj-contenu"></div></div></section>`;
    entrees(); mesurer(); monter(); observateur = new ResizeObserver(ajuster); observateur.observe(R);
    tirer($('.cr-ptete')); $('.hj-defile').addEventListener('scroll', lecture, { passive: true });
    if (!leve && !calme) R.classList.add('aube'); regarder(!leve); leve = true;
    $('.hj-guide').focus({ preventScroll: true }); entree.pret();
    const [g, ...suite] = entree.suite.splice(0).filter(Parcours.a);      // page rechargée : même guide, même étape
    if (g && !g.d.g) Parcours.retirer(g); else if (g) {
      pasGuide = g; g.defaire = seuil; ouvrir(g.d.g); let de = g.d.n;
      for (const p of suite) { if (p.d.e === undefined) { Parcours.retirer(p); break; } const d = de; p.de = d; p.defaire = () => { pasEtapes.pop(); etape(d); }; pasEtapes.push(p); de = p.d.e; }
      if (de !== rang) etape(de);
    }
  }
  function panne(e) {
    if (fini) return; entree.pret(); console.error('[rites]', e);
    R.innerHTML = `<div class="cr-etat" style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;padding:32px;text-align:center"><p>${esc(mots.panne)}</p><button data-cr="relancer" style="min-height:48px;padding:0 22px;border:0;border-radius:10px;background:#32665C;color:#fff">${esc(mots.encore)}</button><button data-cr="fermer" style="min-height:44px;padding:0 16px;border:0;background:none">${esc(mots.fermer)}</button></div>`;
    R.querySelector('button').focus();
  }
  const entrees = () => { $('.hj-guides').innerHTML = ['omra', 'hajj'].map(g => { const x = t.guides[g], n = garder[g] | 0; return `<button class="hj-guide" data-cr="guide" data-g="${g}"><span><b>${esc(x.titre)}</b><small>${esc(n ? dire(u.reprendre, { n: n + 1 }) : x.sous)}</small></span>${ICONES[rtl ? 'gauche' : 'droite']}<i style="--p:${n ? (n + 1) / plan[g].length : 0}"></i></button>`; }).join(''); };

  // ── Mise en page ── téléphone : la photo en haut, la feuille glisse dessus. Écran large : la feuille d'un côté, la photo de l'autre
  function mesurer() {
    const l = R.clientWidth, h = R.clientHeight, large = l >= 900 || (l > h && h < 560), col = large ? Math.round(Math.min(560, l * (l < 900 ? .54 : .46))) : l;
    format = { l, h, large, col, s: large ? 0 : Math.round(borne(h * .43, 220, 460)) }; R.classList.toggle('large', large);
    for (const k of ['l', 'h', 's', 'col']) R.style.setProperty('--' + k, format[k] + 'px');
    format.hb = $('.cr-haut').offsetHeight; R.style.setProperty('--hb', format.hb + 'px');
  }
  // Où la photo se tient dans l'écran
  function cadre() {
    const { l, h, large, col, s, hb } = format;
    if (large) { const w = guide ? col : $('.hj-seuil').offsetWidth; return { x: rtl ? 0 : w, y: guide ? 0 : hb * .4, l: l - w, h: guide ? h : h - hb * .4 }; }
    const b = guide ? s : h - $('.hj-seuil').offsetHeight + 34; return { x: 0, y: hb - 8, l, h: b - hb + 8 };
  }
  function ajuster() {
    if (fini || !maq || R.clientWidth === format.l && R.clientHeight === format.h) return;
    mesurer(); maq.redimensionner(format.l, format.h, cadre()); if (noms.length) disposer(); if (pile.length) placerPanneau(); lecture();
  }
  function monter() {
    maq?.dispose(); maq = creerPhotos($('.hj-scene'), { calme, surImage, surRegard: () => { for (const n of noms) if (!n.e.hidden) { const [x, y] = maq.ecart(n.k); const c = cadre(), g = debut(n, c, n.dx) + x; n.e.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`; n.e.firstChild.style.translate = `${(borne(g, c.x + 6, c.x + c.l - n.l - 6) - g).toFixed(1)}px`; } }, decrire: z => { z.setAttribute('role', 'img'); z.setAttribute('aria-label', u.maquette); } });
  }
  function surImage(v) { R.style.setProperty('--fond', v.fond); R.classList.toggle('nuit', !!v.nuit); if (teinte) teinte.content = v.fond; }
  // Tawaf puis sa'y dans la même étape : quand les sept tours sont faits, on passe à la galerie
  const vueDe = p => (p.compteurs?.length === 2 && p.compteurs[1] === 'say' && compte()[0] > 6 ? 'say' : p.vue);
  function regarder(arrive, etape) {
    noms = []; $('.hj-lieux').classList.remove('vu'); const n = guide && pas().compteurs ? compte() : [];
    maq.redimensionner(format.l, format.h, cadre()); maq.vue(guide ? vueDe(pas()) : 'seuil', { arrive }); nommer();
    (pas()?.compteurs || []).forEach((k, i) => maq.compter(k, n[i], false)); if (guide && calme) maq.compter('route', 7, false);
    if (etape) maq.presenter(pas().compteurs ? !n.some(Boolean) && pas().compteurs[0] : 'route');
    if (guide === 'omra' && garder.m) maq.venir(garder.m, false);
    maq.prevoir(guide ? [plan[guide][rang + 1]?.vue, pas().compteurs?.[1] === 'say' && 'say', plan[guide][rang - 1]?.vue].filter(Boolean) : ['omra', 'hajj'].map(g => plan[g][borne(garder[g] | 0, 0, plan[g].length - 1)].vue));
  }

  // ── Noms posés sur la photo ──
  let noms = [];
  function nommer() {
    const z = $('.hj-lieux'); if (fini || !guide) { z.innerHTML = ''; return; }
    z.innerHTML = maq.lieux.map(k => { const [nom, mot] = t.lieux[k]; return `<div class="hj-lieu" data-k="${k}">${mot ? `<button data-cr="lieu" data-k="${k}">${esc(nom)}</button>` : `<span>${esc(nom)}</span>`}</div>`; }).join('');
    noms = [...z.children].map(e => ({ e, k: e.dataset.k, l: e.firstChild.offsetWidth, h: e.firstChild.offsetHeight }));
    if (noms.length) { disposer(); requestAnimationFrame(() => z.classList.add('vu')); }
  }
  // Les noms cherchent ensemble les places libres les plus proches de leur lieu ; s'il en manque, le moins important s'efface
  const debut = (n, c, dx) => borne(n.p.x - n.l / 2 + dx * (n.l / 2 - 17), c.x + 8, c.x + c.l - n.l - 8);
  const ordres = l => (l.length < 2 ? [l] : l.flatMap((x, i) => ordres([...l.slice(0, i), ...l.slice(i + 1)]).map(o => [x, ...o])));
  function disposer() {
    const c = cadre(), y0 = format.large ? 14 : format.hb - 4, y1 = format.large ? format.h - 14 : format.s - 10, essais = [];
    const croise = (a, b) => a[0] < b[0] + b[2] + 5 && b[0] < a[0] + a[2] + 5 && a[1] < b[1] + b[3] + 4 && b[1] < a[1] + a[3] + 4;
    for (const n of noms) n.p = maq.point(n.k); const points = noms.map(n => [n.p.x - 6, n.p.y - 6, 12, 12, n]);
    [12, 34, 56].forEach((e, i) => { for (const dx of [0, 1, -1]) for (const s of [-1, 1]) essais.push({ dx, s, e, prix: i * 1.4 + (dx ? .8 : 0) }); });
    for (const n of noms) {
      const voisin = s => noms.some(m => { const d = (m.p.y - n.p.y) * s; return m !== n && Math.abs(m.p.x - n.p.x) < 70 && d > 0 && d < 90; }), sens = voisin(-1) && !voisin(1) ? 1 : -1;
      if (n.p.haut) n.l0 = { dx: 0, s: -1, e: n.p.y - n.p.haut, prix: -2 };
      n.choix = [...(n.l0 ? [n.l0] : []), ...essais].map(o => ({ dx: o.dx, d: o.s < 0 ? -o.e - n.h : o.e, prix: o.prix + (o.s === sens ? 0 : .5) })).map(o => ({ ...o, z: [debut(n, c, o.dx), n.p.y + o.d, n.l, n.h, n] }))
        .filter(o => o.z[1] >= y0 && o.z[1] + n.h <= y1 && !points.some(q => q[4] !== n && croise(o.z, q))).sort((a, b) => a.prix - b.prix);
    }
    let mieux = null;
    for (const ordre of ordres(noms)) {
      const pris = [], pose = new Map(); let prix = 0;
      for (const n of ordre) { const o = n.choix.find(o => !pris.some(q => croise(o.z, q))); if (o) { pris.push(o.z); pose.set(n, o); prix += o.prix; } else prix += 30 - noms.indexOf(n) * 4; }
      if (!mieux || prix < mieux.prix - .01) mieux = { prix, pose };
    }
    for (const n of noms) { const o = mieux.pose.get(n); n.e.hidden = !o; if (o) { n.dx = o.dx; n.d = o.d; } }
    placer();
  }
  function placer() {
    const c = cadre();
    for (const n of noms) {
      if (n.e.hidden) continue; n.p = maq.point(n.k); const { x, y } = n.p, dessus = n.d < 0;
      n.e.style.transform = `translate(${(x + x0).toFixed(1)}px,${y.toFixed(1)}px)`; n.e.classList.toggle('dessous', !dessus); n.e.style.setProperty('--fil', Math.max(0, dessus ? -n.d - n.h : n.d) + 'px'); n.e.firstChild.style.transform = `translate(${(debut(n, c, n.dx) - x).toFixed(1)}px,${n.d.toFixed(1)}px)`;
    }
  }
  // ── Étapes ──
  function ouvrir(g) {
    // À La Mecque, le réseau manque souvent : toutes les photographies des deux guides sont gardées dès qu'un guide est ouvert
    setTimeout(() => { if (!fini) globalThis.nourHorsLigne?.([...new Set(Object.keys(VUES).map(fichier))].flatMap(n => [`assets/rites/photos/${n}.webp`, `assets/rites/photos/${n}-leger.webp`, `assets/rites/relief/${n}.webp`])); }, 5000);
    guide = g; pasGuide ||= Parcours.ouvrir({ d: { s: 1, g, n: borne(garder[g] | 0, 0, plan[g].length - 1) }, defaire: seuil }); R.classList.remove('aube'); R.classList.add('ouvert'); $('.hj-seuil').inert = true; $('.hj-papier').inert = false; etape(borne(garder[g] | 0, 0, plan[g].length - 1));
  }
  function seuil() {
    taire(); const p = pasGuide; pasGuide = null; pasPanneaux = []; pasEtapes = []; Parcours.retirer(p); guide = ''; panneau([]); R.classList.remove('ouvert', 'lu'); $('.hj-papier').inert = true; $('.hj-seuil').inert = false; $('.hj-defile').scrollTop = 0; entrees(); regarder(); $('.hj-guide').focus({ preventScroll: true });
  }
  // Le texte et le lieu changent ensemble, dès l'appui
  function etape(n) {
    taire(); rang = n; noter({ [guide]: n });
    const x = fiche(guide, n), fin = n === plan[guide].length - 1, fleche = s => ICONES[s ? 'droite' : 'gauche'];
    $('.hj-page').innerHTML = `<div class="hj-fil" aria-hidden="true">${plan[guide].map((_, i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</div><h2 tabindex="-1">${lier(esc(x.t))}</h2>
      <dl class="hj-ou"><div><dt>${esc(u.ou)}</dt><dd>${texte(x.ou)}</dd></div><div><dt>${esc(u.quand)}</dt><dd>${texte(x.q)}</dd></div></dl>
      ${lecteurHtml()}${pas().compteurs ? porte3d(pas().compteurs[0] === 'say' ? 'safa' : 'pierre') : ''}${pas().compteurs ? '<div class="hj-compte"></div>' : ''}${contenu(guide, n)}${fin ? `<p class="hj-voeu">${lier(esc(t.guides[guide].fin))}</p>` : ''}<p class="cr-credit">${esc(u.echelle)}${N.LANGUES[langue].point || '.'}${arabe ? '' : ' ' + esc(u.traduit)}</p>`;
    dessinerCompte();
    $('.cr-ou strong').textContent = t.guides[guide].titre; $('.cr-ou span').textContent = dire(u.etape, { n: n + 1, m: plan[guide].length });
    $('.hj-bas [data-cr=precedente]').innerHTML = `${fleche(rtl)}<span>${esc(n ? u.precedente : u.guides)}</span>`; $('.hj-bas [data-cr=suivante]').innerHTML = `<span>${esc(fin ? u.terminer : u.suivante)}</span>${fin ? '' : fleche(!rtl)}`;
    remonter(); regarder(false, true); if (!calme) $('.hj-page').animate([{ opacity: .2 }, { opacity: 1 }], 220); editions(); $('.hj-page h2').focus({ preventScroll: true });
  }
  const suivante = () => { if (rang < plan[guide].length - 1) avancer(rang + 1); else { noter({ [guide]: 0, c: Object.fromEntries(Object.entries(garder.c || {}).filter(([k]) => !k.startsWith(guide + '/'))) }); seuil(); } };
  const precedente = () => (rang ? pasEtapes.length ? avancer(rang - 1) : etape(rang - 1) : seuil());

  // La feuille redescend et découvre la photo
  let montee = 0;
  function remonter() {
    const d = $('.hj-defile'), de = Math.min(d.scrollTop, format.s - format.hb); cancelAnimationFrame(montee); if (calme || format.large || de < 4) { d.scrollTop = 0; return; }
    let debut = 0; d.scrollTop = de; const avancer = x => { debut ||= x; const k = borne((x - debut) / 460, 0, 1); d.scrollTop = de * (1 - k) ** 3; if (k < 1 && !fini) montee = requestAnimationFrame(avancer); }; montee = requestAnimationFrame(avancer);
  }
  function lecture() { R.classList.toggle('lu', !!guide && !format.large && $('.hj-defile').scrollTop > format.s - format.hb - 6); }

  const versets = () => src.versets, reference = k => { const h = src.hadiths[k], [s, a] = k.split(':'); return h ? dire(u.hadith, { l: t.livres[h.r], n: chiffre(h.n) }) : dire(u.verset, { v: chiffre(k), s: t.sourates?.[s], a: chiffre(a || '') }); };
  // Deux extraits du même hadith se lisent sous une seule référence
  function puces(cles) {
    const m = new Map(); for (const k of cles) { const r = reference(k); m.set(r, [...m.get(r) || [], k]); }
    return `<span class="hj-sources">${[...m].map(([r, k]) => `<button class="hj-source" data-cr="source" data-k="${k}">${esc(r)}</button>`).join('')}</span>`;
  }
  const revoir = l => (l ? `<button class="hj-voir" data-cr="voir" data-g="${l[0]}" data-n="${l[1]}">${lier(esc(dire(u.voir, { t: fiche(...l).t })))}</button>` : '');
  // Le sens d'un verset vient toujours d'une édition publiée : « [[2:158]] » demande au lecteur du Coran celle qu'il montre
  const edition = k => `<div class="hj-edition" data-verset="${k}"><p class="hj-sens">${esc(mots.attente)}</p></div>`;
  const leSens = s => { const [, k] = /^\[\[(\d+:\d+)\]\]$/.exec(s) || []; return k ? edition(k) : `<p class="hj-sens">${lier(esc(s))}</p>`; };
  function contenu(g, n) {
    const p = plan[g][n], x = fiche(g, n), section = (titre, h, c = '') => `<section${c}><h3>${lier(esc(titre))}</h3>${h}</section>`;
    let h = section(p.evite ? u.evite : u.fais, p.evite ? `<ul class="hj-gestes evite">${x.g.map((s, i) => `<li>${ICONES.non}<p>${texte(s)}</p>${puces(p.g[i])}</li>`).join('')}</ul>` : `<ol class="hj-gestes">${x.g.map((s, i) => `<li><p>${texte(s)}</p>${revoir(p.voir?.[i])}${puces(p.g[i])}</li>`).join('')}</ol>`);
    if (p.lieux) h += section(u.lequel, `<ul class="hj-choix">${p.lieux.map(k => `<li><button data-cr="venir" data-k="${k}" aria-pressed="${garder.m === k}"><b>${esc(t.lieux[k][0])}</b><small>${lier(esc(t.lieux[k][1]))}</small></button></li>`).join('')}</ul>`);
    if (x.d?.length) h += section(u.dis, x.d.map((moment, i) => {
      const [k, s] = p.d[i], [son, sens] = (t.paroles?.[k] || []).map(y => y.split('\n'));
      return `<div class="hj-parole"><p class="hj-moment">${texte(moment)}</p>${src.paroles[k].split('\n').map((l, j) => `<p class="hj-ar" lang="ar" dir="rtl">${esc(l)}</p>${son?.[j] ? `<p class="hj-son">${lier(esc(son[j]))}</p>` : ''}${sens ? leSens(sens[j]) : ''}`).join('')}${puces([s])}</div>`;
    }).join(''));
    if (x.n.length) h += section(u.savoir, `<ul class="hj-notes">${x.n.map((s, i) => `<li><p>${texte(s)}</p>${revoir(p.voir_n?.[i])}${Array.isArray(p.n[i]) ? puces(p.n[i]) : `<span class="hj-avis">${esc(u[p.n[i]])}</span>`}</li>`).join('')}</ul>`);
    return h + fautes(g + '/' + p.id) + ecoles(g + '/' + p.id);
  }

  // ── Erreurs fréquentes et écoles ── chaque correction porte sa source ; les écoles sont un résumé, présenté comme tel
  const zoneX = () => `lang="${X.l}" dir="${N.rtl(X.l) ? 'rtl' : 'ltr'}"`;
  function fautes(k) {
    const l = X.t.fautes[k]; if (!l) return '';
    return `<section class="hj-fautes" ${zoneX()}><h3>${esc(X.t.erreurs)}</h3><ul>${l.map(([non, oui], i) => { const s = X.p.erreurs[k][i]; return `<li><p class="non">${ICONES.non}<span><b class="hj-cache">${esc(X.t.faux)}${N.deuxPoints(X.l)}</b>${texte(non)}</span></p><p class="oui">${ICONES.oui}<span><b class="hj-cache">${esc(X.t.juste)}${N.deuxPoints(X.l)}</b>${texte(oui)}</span></p>${Array.isArray(s) ? puces(s) : `<span class="hj-avis">${esc(u[s])}</span>`}</li>`; }).join('')}</ul></section>`;
  }
  function ecoles(k) {
    const l = X.p.ecoles[k]; if (!l) return ''; const c = garder.e ?? -1, noms = [X.t.toutes, ...X.t.noms];
    return `<section class="hj-ecoles" ${zoneX()} data-ecoles="${k}"><h3>${esc(X.t.ecoles)}</h3><div class="hj-filtre" role="group" aria-label="${esc(X.t.ecoles)}">${noms.map((n, i) => `<button data-cr="ecole" data-e="${i - 1}" aria-pressed="${i - 1 === c}">${esc(n)}</button>`).join('')}</div>${Object.entries(l).map(([p, v]) => `<h4>${lier(esc(X.t.points[p]))}</h4><dl>${v.map((a, i) => (c < 0 || c === i ? `<div>${c < 0 ? `<dt>${esc(X.t.noms[i])}</dt>` : ''}<dd>${lier(esc(X.t.avis[a]))}</dd></div>` : '')).join('')}</dl>`).join('')}<p class="cr-credit">${esc(X.t.ecolesAide)}</p></section>`;
  }
  function choisirEcole(b) {                                  // le choix vaut pour toutes les étapes des deux guides
    noter({ e: +b.dataset.e }); const z = b.closest('.hj-ecoles'), d = document.createElement('div'); d.innerHTML = ecoles(z.dataset.ecoles); z.replaceWith(d.firstChild);
    const n = R.querySelectorAll(`.hj-ecoles[data-ecoles="${z.dataset.ecoles}"] [data-e="${b.dataset.e}"]`); n[n.length - 1]?.focus({ preventScroll: true }); if (pile.length) placerPanneau();
  }

  // ── Voix du téléphone ── elle lit l'étape dans la langue du lecteur. Les paroles en arabe ne lui sont jamais données : seul un enregistrement authentique les ferait entendre.
  const synthese = globalThis.speechSynthesis, voix = () => { const l = (N.LANGUES[langue].loc || langue).toLowerCase(), v = synthese?.getVoices() || [], net = x => x.lang.toLowerCase().replace('_', '-'); return v.find(x => net(x) === l) || v.find(x => net(x).split('-')[0] === l.split('-')[0] && (!l.startsWith('zh') || /tw|hk|hant/.test(net(x)) === /tw|hk|hant/.test(langue.toLowerCase() + l))); };
  let parle = 0;
  const lecteurHtml = () => (synthese ? `<div class="hj-lecture"><button class="cr-clair" data-cr="ecouter" aria-pressed="false">${ICONES.voix}<span>${esc(X.t.ecouter)}</span></button><p class="cr-credit" hidden></p></div>` : '');
  function taire() { parle++; synthese?.cancel(); R.querySelectorAll('.hj-dit').forEach(e => e.classList.remove('hj-dit')); const b = R.querySelector('[data-cr=ecouter]'); if (b) { b.setAttribute('aria-pressed', 'false'); b.lastChild.textContent = X.t.ecouter; } }
  function ecouter(b) {
    if (b.getAttribute('aria-pressed') === 'true') return taire(); taire(); const moi = parle, v = voix(), note = b.nextElementSibling; note.hidden = false;
    if (!v) { note.textContent = dire(X.t.sansVoix, { l: L.langues[langue] }); return; } note.textContent = X.t.voixAide; b.setAttribute('aria-pressed', 'true'); b.lastChild.textContent = X.t.arreter;
    const P = $('.hj-page'), lignes = [P.querySelector('h2'), ...P.querySelectorAll('.hj-ou dt,.hj-ou dd'), ...P.querySelectorAll('.hj-gestes>li>p')];
    const suite = i => {
      R.querySelectorAll('.hj-dit').forEach(e => e.classList.remove('hj-dit')); if (moi !== parle) return; if (i >= lignes.length) return taire();
      const e = lignes[i], d = new SpeechSynthesisUtterance(e.textContent.replace(/[\u2060\u00a0]/g, x => (x === '\u00a0' ? ' ' : '')).replace(/ﷺ/g, '')); d.voice = v; d.lang = v.lang; d.rate = .95; e.classList.add('hj-dit'); if (e.tagName === 'P') e.scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' });
      d.onend = () => suite(i + 1); d.onerror = x => { if (moi === parle && x.error !== 'interrupted' && x.error !== 'canceled') { taire(); note.textContent = dire(X.t.sansVoix, { l: L.langues[langue] }); } }; synthese.speak(d);
    };
    suite(0);
  }

  // ── Compteurs ── tours, trajets, cailloux : gardés si le téléphone se met en veille
  const cle = () => guide + '/' + pas().id;
  function compte() { const c = garder.c?.[cle()]; return c && Date.now() - c.t < GARDE ? [...c.n] : pas().compteurs.map(() => 0); }
  function dessinerCompte() {
    const z = $('.hj-compte'); if (!z) return; const l = pas().compteurs, n = compte(), actif = n.findIndex(x => x < 7), total = n.reduce((a, b) => a + b, 0);
    const mot = actif < 0 ? l.length - 1 : n[actif] ? -1 : actif - 1;                    // ce qu'il faut faire après la série qui vient de finir
    const boutons = `<div class="hj-actions">${actif < 0 ? '' : `<button class="cr-plein" data-cr="compter">${esc(t.compteurs[l[actif]][1])}</button>`}${!total ? '' : actif < 0 ? `<button class="cr-clair" data-cr="recommencer">${esc(u.recommencer)}</button>` : `<button class="cr-petit" data-cr="annuler">${esc(u.annuler)}</button>`}</div>`;
    z.innerHTML = l.map((k, i) => {
      const [nom, , fait] = t.compteurs[k], ici = i === (actif < 0 ? l.length - 1 : actif);
      return `<div class="hj-serie${ici ? ' actif' : n[i] ? ' fait' : ''}"><p><b>${esc(nom)}</b><span>${esc(dire(u.sur, { n: n[i] }))}</span></p>${ici ? `<div class="hj-perles" aria-hidden="true">${Array.from({ length: 7 }, (_, j) => `<i${j < n[i] ? ' class="on"' : ''}></i>`).join('')}</div>` : ''}${i === mot ? `<p class="hj-fait">${lier(esc(fait))}</p>` : ''}${ici ? boutons : ''}</div>`;
    }).join('');
  }
  function compter(sens) {
    const n = compte(), l = pas().compteurs; let i = sens > 0 ? n.findIndex(x => x < 7) : n.findLastIndex(x => x > 0); if (sens && i < 0) return;
    if (sens) n[i] += sens; else n.fill(0); noter({ c: { ...garder.c, [cle()]: { n, t: Date.now() } } }); dessinerCompte();
    ($('[data-cr=compter]') || $('[data-cr=recommencer]')).focus({ preventScroll: true }); if (sens > 0) navigator.vibrate?.(18);
    const suite = vueDe(pas()), ici = guide + rang;
    if (suite !== maq.nom && sens > 0) { maq.compter(l[i], n[i], true); setTimeout(() => { if (!fini && ici === guide + rang && vueDe(pas()) !== maq.nom) regarder(); }, calme ? 0 : 2700); }
    else if (suite !== maq.nom) regarder(); else if (sens) maq.compter(l[i], n[i], sens > 0); else l.forEach(k => maq.compter(k, 0, false));
    if ($('.hj-defile').scrollTop > format.s * .3) remonter();
  }
  // Le miqat choisi : son chemin vers La Mecque se dessine sur la vue aérienne
  function venir(k) { noter({ m: k }); R.querySelectorAll('.hj-choix button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); maq.venir(k); }

  // ── LA VISITE ── de vraies photographies prolongées à 360°, où l'on regarde partout et où l'on avance (visite.js)
  let H3 = null; const porte3d = k => (globalThis.nourLeger ? '' : `<button class="hj-visite" data-cr="visite" data-k="${k || 'kaaba'}" ${zoneX()}><img src="${new URL('assets/rites/photos/seuil-leger.webp', BASE).href}" alt="" loading="lazy" decoding="async"><span><b>${esc(X.t.lieu3d)}</b><small>${esc(X.t.lieu3dAide)}</small></span>${ICONES[rtl ? 'gauche' : 'droite']}</button>`);
  const LIEUX3D = ['kaaba', 'pierre', 'porte', 'maqamlieu', 'hijr', 'yemenite', 'safa', 'reperes', 'marwa'];
  async function visiter(depart) {
    if (H3) return; taire(); const x = X.t, Z = document.createElement('section'), focus = document.activeElement, autres = [...R.children].filter(e => !e.inert); let vue = null, fin = false, tours = 0, tour = 0, q = null, libre = 0, sol = depart; const vie3 = new AbortController(), s = { signal: vie3.signal };
    Object.assign(Z, { className: 'hj-3d', lang: X.l, dir: N.rtl(X.l) ? 'rtl' : 'ltr' }); Z.setAttribute('role', 'dialog'); Z.setAttribute('aria-modal', 'true'); Z.setAttribute('aria-label', x.lieu3dAide);
    Z.innerHTML = `<canvas tabindex="0" role="img" aria-label="${esc(x.lieu3dAide)}. ${esc(x.marcher)}"></canvas><div class="hj-3noms" aria-hidden="true"></div><div class="hj-3voile vu"><span role="status">${esc(mots.attente)}</span></div>
      <header>${Parcours.bouton(esc(L.retour), 'data-cr="reculer"')}<button class="hj-3b" data-h="haut" aria-pressed="false">${esc(x.vueHaut)}</button></header>
      <footer><div class="hj-3mot"><b></b><p class="hj-3dit" role="status">${esc(x.marcher)}</p></div><nav class="hj-3lieux" aria-label="${esc(x.lieu3d)}">${LIEUX3D.map(k => `<button data-l="${k}">${esc(t.lieux[k][0])}</button>`).join('')}</nav><div class="hj-3actions"><button data-h="avancer">${esc(x.avancer)}</button><button data-h="reculer">${esc(x.reculer)}</button><button class="plein" data-h="tour">${esc(x.faireTour)}</button></div><p class="hj-3avis">${esc(x.avertit)}</p></footer>`;
    Parcours.ouvrir({ d: { s: 1 }, defaire: () => fermer3() }); const $z = c => Z.querySelector(c), C = $z('canvas'), voile = $z('.hj-3voile'), dit = $z('.hj-3dit'), titre = $z('.hj-3mot b'), noms3 = $z('.hj-3noms');
    autres.forEach(e => { e.inert = true; }); R.append(Z); requestAnimationFrame(() => Z.classList.add('vu')); $z('.nr').focus({ preventScroll: true });
    function fermer3() { if (fin) return; fin = true; vie3.abort(); H3 = null; autres.forEach(e => { e.inert = false; }); Z.classList.remove('vu'); setTimeout(() => { vue?.dispose(); Z.remove(); }, 240); if (!fini) focus?.focus?.({ preventScroll: true }); }
    H3 = { fermer: fermer3, touche: () => false };
    const etiquettes = new Map(LIEUX3D.map(k => { const e = document.createElement('button'); e.tabIndex = -1; e.dataset.l = k; e.textContent = t.lieux[k][0]; e.hidden = true; noms3.append(e); return [k, e]; }));
    // Les noms qui se gêneraient s'effacent : le premier de la liste garde sa place
    const nommer3 = () => { if (!vue) return; const pris = [], l = C.clientWidth, y0 = $z('header').offsetHeight + 6, y1 = C.clientHeight - 24, x0 = C.offsetLeft; for (const k of LIEUX3D) { const e = etiquettes.get(k), p = vue.placer(k); e.hidden = !p; if (!p) continue; const w = e.offsetWidth, h = e.offsetHeight, x = borne(p[0] - w / 2, 6, l - w - 6), y = borne(p[1] - h - 12, y0, y1 - h); if (Math.abs(x + w / 2 - p[0]) > w || pris.some(r => x < r[0] + r[2] + 4 && x + w + 4 > r[0] && y < r[1] + r[3] + 4 && y + h + 4 > r[1])) { e.hidden = true; continue; } pris.push([x, y, w, h]); e.style.transform = `translate(${(x + x0).toFixed(1)}px,${y.toFixed(1)}px)`; } };
    const compte3 = () => (tours > 6 ? x.sept : dire(x.toursFaits, { n: chiffre(tours) })), arrete = () => { tour = 0; $z('[data-h=tour]').disabled = false; };
    const montrer = k => { const h = k === 'haut', b = $z('[data-h=haut]'); if (!h) sol = k; b.setAttribute('aria-pressed', h); b.textContent = h ? x.vueSol : x.vueHaut; for (const n of ['avancer', 'reculer']) $z(`[data-h=${n}]`).disabled = h; Z.querySelectorAll('nav [data-l]').forEach(e => { e.setAttribute('aria-pressed', e.dataset.l === k); if (e.dataset.l === k) e.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calme ? 'auto' : 'smooth' }); }); titre.textContent = h ? t.lieux.kaaba[0] : t.lieux[k][0]; };
    const panne3 = e => { if (fin) return; console.warn('[rites] visite', e); voile.firstChild.textContent = e?.message?.startsWith('image') ? mots.panne : x.sans3d; voile.classList.add('vu', 'panne'); $z('footer').inert = true; $z('[data-h=haut]').disabled = true; };
    // Le voile ne vient que si l'image se fait attendre
    const rejoindre = async (k, o) => { const g = setTimeout(() => { if (!fin) voile.classList.add('vu'); }, calme ? 0 : 450); try { const ok = await vue.aller(k, o); if (ok && !fin) montrer(k); return ok; } catch (e) { panne3(e); return false; } finally { clearTimeout(g); if (!fin && !voile.classList.contains('panne')) voile.classList.remove('vu'); } };
    const lieu3 = k => { arrete(); dit.textContent = k === 'haut' ? x.lieu3dAide : t.lieux[k][1]; return rejoindre(k); };
    const avancer3 = m => { if (tour || vue.lieu === 'haut' || vue.pas(m)) return; const k = m > 0 && vue.devant(); if (k) lieu3(k); };
    // Un tour : la Pierre noire, le côté de la porte, le Hijr, l'angle yéménite, puis la Pierre noire. À chaque arrêt le regard tourne à droite : la Kaaba passe à gauche, comme dans le tawaf
    const pause = ms => new Promise(ok => setTimeout(ok, ms));
    async function tour3() {
      if (tour) return; if (tours > 6) tours = 0; const moi = tour = performance.now(), vif = () => !fin && tour === moi; $z('[data-h=tour]').disabled = true; dit.textContent = compte3();
      for (const [i, k] of ['pierre', 'maqamlieu', 'hijr', 'yemenite', 'pierre'].entries()) { if (!await rejoindre(k)) { if (vif()) arrete(); return; } await pause(calme ? 900 : 1500); if (!vif()) return; const [y, p] = VISITE[k].regard; if (!calme && i < 4) { vue.aller(k, { regard: [y + .85, p] }); await pause(1350); if (!vif()) return; } }
      arrete(); tours++; dit.textContent = compte3(); navigator.vibrate?.(18);
    }
    try { const m = await import(new URL('visite.js', BASE).href); if (fin) return; vue = m.creerVisite(C, VISITE, { base: BASE, calme, surImage: nommer3 }); } catch (e) { return panne3(e); }
    C.addEventListener('webglcontextlost', () => panne3(new Error('contexte perdu')), s);
    const tailler = () => { Z.style.setProperty('--pied', $z('footer').offsetHeight + 'px'); vue.taille(C.clientWidth, C.clientHeight); }, oeil = new ResizeObserver(tailler); oeil.observe(Z); oeil.observe($z('footer')); s.signal.addEventListener('abort', () => oeil.disconnect()); tailler();
    if (await rejoindre(depart)) voile.firstChild.textContent = ''; if (fin) return;
    C.addEventListener('pointerdown', e => { if (q) return; q = { i: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, vx: 0, vy: 0 }; if (tour) arrete(); C.setPointerCapture(e.pointerId); }, s);
    C.addEventListener('pointermove', e => { if (q?.i !== e.pointerId) return; const l = C.clientWidth, dx = (e.clientX - q.x) / l, dy = (e.clientY - q.y) / l, dt = Math.max(1, e.timeStamp - q.t); vue.tourner(dx, dy); Object.assign(q, { x: e.clientX, y: e.clientY, t: e.timeStamp, vx: q.vx * .6 + dx / dt * .4, vy: q.vy * .6 + dy / dt * .4 }); }, s);
    for (const n of ['pointerup', 'pointercancel']) C.addEventListener(n, e => { if (q?.i !== e.pointerId) return; if (n === 'pointerup' && e.timeStamp - q.t < 60) vue.lancer(q.vx, q.vy); q = null; }, s);
    C.addEventListener('wheel', e => { e.preventDefault(); if (performance.now() > libre) { libre = performance.now() + 900; avancer3(e.deltaY < 0 ? 1 : -1); } }, { passive: false, signal: vie3.signal });
    Z.addEventListener('click', e => { const b = e.target.closest('[data-l],[data-h]'); if (!b || !vue) return; if (b.dataset.l) return lieu3(b.dataset.l); ({ haut: () => lieu3(vue.lieu === 'haut' ? sol : 'haut'), avancer: () => avancer3(1), reculer: () => avancer3(-1), tour: tour3 })[b.dataset.h](); }, s);
    H3.touche = e => { if (e.altKey || e.ctrlKey || e.metaKey) return false; const f = { ArrowUp: () => avancer3(1), ArrowDown: () => avancer3(-1), ArrowLeft: () => vue.tourner(.16, 0), ArrowRight: () => vue.tourner(-.16, 0) }[e.key]; if (vue) f?.(); return !!f; };
  }

  // ── Panneau ── étapes, source, lieu, rappel
  function panneau(l) {
    const avant = pile.length;
    if (pasPanneaux.length > l.length) { Parcours.retirer(pasPanneaux[l.length]); pasPanneaux.length = l.length; }
    while (pasPanneaux.length < l.length) pasPanneaux.push(Parcours.ouvrir({ d: { s: 1 }, defaire: () => { pasPanneaux.pop(); panneau(pile.slice(0, -1)); } }));
    pile = l; const p = $('.cr-panneau'), v = l.at(-1); p.inert = !v; R.classList.toggle('panneau', !!v); $('.hj-liste').setAttribute('aria-expanded', v?.[0] === 'etapes');
    if (!v) { if (avant) { p.style.setProperty('--y', '100%'); (ouvreur?.isConnected && ouvreur.getClientRects().length ? ouvreur : $(guide ? '.hj-page h2' : '.hj-guide'))?.focus({ preventScroll: true }); } return; }
    const [titre, h] = { etapes, source, lieu, voir: rappel, sources }[v[0]](...v.slice(1)); p.dataset.vue = v[0];
    $('#hjTitre').textContent = titre; $('.hj-contenu').innerHTML = h; editions(); $('.cr-corps').scrollTop = 0; $('.hj-retour').hidden = l.length < 2; haut = false; placerPanneau(); $('#hjTitre').focus({ preventScroll: true });
    if (v[0] === 'etapes') { const ici = $('.hj-etapes .ici'), c = $('.cr-corps'); c.scrollTop = Math.max(0, ici.offsetTop - c.clientHeight * .3); }
  }
  // Sur téléphone, le panneau ne monte que de ce qu'il faut ; tiré vers le haut, il prend tout l'écran
  function placerPanneau() {
    const p = $('.cr-panneau'), H = format.h - format.hb, besoin = $('.cr-ptete').offsetHeight + $('.hj-contenu').offsetHeight + 40;
    bas = borne(1 - besoin / H, .26, .74); if (haut && besoin < H * .74) haut = false; p.style.setProperty('--y', haut ? '0%' : bas * 100 + '%'); p.classList.toggle('haut', haut); p.style.setProperty('--cache', (cache = format.large || haut ? 0 : Math.round(H * bas)) + 'px');
  }
  function tirer(z) {
    let q = null;
    z.addEventListener('pointerdown', e => { if (format.large || e.target.closest('[data-cr=masquer],[data-cr=reculer]')) return; q = { id: e.pointerId, y: e.clientY, t: e.timeStamp, b: haut ? 0 : bas, h: $('.cr-panneau').offsetHeight, d: 0 }; });
    addEventListener('pointermove', e => { if (!q || e.pointerId !== q.id || fini) return; q.d = e.clientY - q.y; if (Math.abs(q.d) > 6) { $('.cr-panneau').classList.add('tire'); $('.cr-panneau').style.setProperty('--y', borne(q.b + q.d / q.h, 0, 1) * 100 + '%'); } }, { passive: true, signal: vie.signal });
    const muet = x => { x.stopPropagation(); x.preventDefault(); };                       // le geste ne doit pas compter aussi comme un toucher
    const fin = e => {
      if (!q || e.pointerId !== q.id || fini) return; const g = q; q = null; $('.cr-panneau').classList.remove('tire'); if (Math.abs(g.d) <= 6) return;
      addEventListener('click', muet, { capture: true, once: true }); setTimeout(() => removeEventListener('click', muet, true), 60);
      const elan = g.d / Math.max(60, e.timeStamp - g.t) * .12, f = g.b + g.d / g.h + elan; if (f > bas + (1 - bas) * .4) return panneau([]); haut = f < bas * .55; placerPanneau();
    };
    addEventListener('pointerup', fin, { signal: vie.signal }); addEventListener('pointercancel', fin, { signal: vie.signal });
  }
  const etapes = () => [t.guides[guide].titre, `<ol class="hj-etapes">${plan[guide].map((_, i) => `<li class="${i < rang ? 'fait' : i === rang ? 'ici' : ''}"><button data-cr="etape" data-n="${i}"${i === rang ? ' aria-current="step"' : ''}><span class="cr-n">${chiffre(i + 1)}</span><span class="cr-noms"><b>${lier(esc(fiche(guide, i).t))}</b><small>${lier(esc(fiche(guide, i).q))}</small></span></button></li>`).join('')}</ol><button class="cr-discret" data-cr="guides">${esc(u.guides)}</button>`];
  const lieu = k => [t.lieux[k][0], `<p class="hj-mot">${texte(t.lieux[k][1])}</p>`];
  const rappel = (g, n) => [fiche(g, n).t, contenu(g, +n)];
  const extrait = k => (src.versets[k] ? `<p class="hj-ar coran" lang="ar" dir="rtl">${esc(src.versets[k].ar)}</p>${arabe ? '' : src.versets[k][langue] ? `<p class="hj-sens">${lier(esc(src.versets[k][langue]))}</p>` : edition(k)}` : `<p class="hj-ar" lang="ar" dir="rtl">${esc(src.hadiths[k].ar)}</p>${arabe ? '' : `<p class="hj-sens">${lier(esc(t.sens[k]))}</p>`}`);
  // Sens d'un verset dans une langue absente de sources.json : l'édition publiée que montre le lecteur du Coran, avec son nom
  async function editions() {
    for (const z of R.querySelectorAll('.hj-edition[data-verset]')) try {
      const m = await import('./coran.js'), p = await m.passage(z.dataset.verset, langue); if (fini || !z.isConnected) return;
      z.removeAttribute('data-verset'); z.innerHTML = m.sens(p, { langue, L }); if (pile.length) placerPanneau();
    } catch (e) { console.error('[rites]', e); if (z.isConnected) z.innerHTML = `<p class="cr-credit">${esc(mots.panne)}</p>`; }
  }
  function source(cles) {
    const l = cles.split(','), h = src.hadiths[l[0]], pied = h
      ? `<p class="hj-degre">${esc(h.p ? dire(u.selon, { d: u[h.d], p: t.juges[h.p] }) : h.d ? dire(u.sansJuge, { d: u[h.d] }) : u.sahih)}</p><a class="cr-clair" href="https://sunnah.com/${h.r}:${h.u || h.n}" target="_blank" rel="noopener">${ICONES.lien}<span>${esc(u.ouvrir)}</span></a><button type="button" class="lire-livre" data-action="lireLivre" data-arg="${h.r}/${h.u || h.n}">${esc(L.livre.lire)}</button><p class="cr-credit">${esc(u.traduit)}</p>`
      : src.traducteurs[langue] ? `<p class="cr-credit">${esc(dire(u.traduction, { t: src.traducteurs[langue] }))}</p>` : '';
    if (!h) policeCoran(); return [reference(l[0]), `<div class="hj-extraits">${l.map(extrait).join('<hr>')}</div>${pied}`];
  }
  const sources = () => [u.sources, `<div class="hj-methode">${u.methode.map(p => `<p>${texte(p)}</p>`).join('')}<div class="hj-parole">${extrait('exemple')}${puces(['exemple'])}</div>${CREDIT}</div>`];
  const policeCoran = () => { if ([...document.fonts].some(f => f.family.replace(/"/g, '') === 'Coran')) return; const f = new FontFace('Coran', `url(${new URL('assets/coran/UthmanicHafs-v-3.0.ttf', BASE)})`); document.fonts.add(f); f.load().then(() => { if (!fini && pile.length) placerPanneau(); }, () => document.fonts.delete(f)); };

  function touche(e) {
    if (R.inert) return; if (H3 && H3.touche(e)) { e.preventDefault(); return; }
    if (e.key === 'Escape') { e.stopPropagation(); return reculer(); }
    if (e.key === 'Tab') return cercle(e);
    if (!guide || pile.length || e.altKey || e.ctrlKey || e.metaKey) return; const s = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    if (s > 0 && rang < plan[guide].length - 1 || s < 0 && rang) { e.preventDefault(); s > 0 ? suivante() : precedente(); }
  }
  function cercle(e) {                                     // la tabulation reste dans le guide
    const l = [...R.querySelectorAll('button,a[href]')].filter(b => !b.disabled && !b.closest('[inert]') && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden'); if (!l.length) return;
    const i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); }
  }
  addEventListener('keydown', touche, true);
  R.addEventListener('click', e => {
    const b = e.target.closest('[data-cr]'); if (!b) return; const d = b.dataset, dedans = b.closest('.cr-panneau');
    const montrer = (...v) => { if (!dedans && !pile.length) ouvreur = b; panneau(dedans ? [...pile, v] : [v]); };
    ({ fermer, relancer: demarrer, guide: () => ouvrir(d.g), suivante, precedente, guides: seuil, etape: () => { panneau([]); avancer(+d.n); }, etapes: () => (pile.at(-1)?.[0] === 'etapes' ? panneau([]) : montrer('etapes')),
      source: () => montrer('source', d.k), sources: () => montrer('sources'), lieu: () => { if (pas()?.lieux?.includes(d.k)) venir(d.k); montrer('lieu', d.k); }, voir: () => montrer('voir', d.g, d.n), venir: () => { venir(d.k); remonter(); },
      visite: () => visiter(d.k), ecole: () => choisirEcole(b), ecouter: () => ecouter(b), compter: () => compter(1), annuler: () => compter(-1), recommencer: () => compter(0), masquer: () => panneau([]), reculer, taille: () => { haut = !haut; placerPanneau(); } })[d.cr]?.();
  });

  await demarrer();
}
