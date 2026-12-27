// boussole.js — La Qibla en main : lecture des capteurs, guidage, cadran. Chargé par priere.js.
// Deux angles à ne pas confondre : le relèvement de la Qibla, compté depuis le nord vrai (il ne dépend que de la ville),
// et l'écart, ce qu'il reste à tourner avec le téléphone (il dépend des capteurs).
import './langues.js';
import { champ } from './magnetisme.js';
const N = globalThis.NOUR_LANGUES, RAD = Math.PI / 180;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const tour = a => ((a % 360) + 360) % 360, court = a => tour(a + 180) - 180;        // court : par le chemin le plus court, de -180 à 180

// ── CAPTEURS ──────────────────────────────────────
// Cap du haut de l'écran depuis le nord MAGNÉTIQUE. iPhone : webkitCompassHeading. Android : repère terrestre absolu.
// Un angle « relatif » part d'une origine inconnue : il ne dit pas où est le nord, il est refusé (null).
const INCLINE = .5, IMPRECIS = 25;                         // téléphone penché de plus de 60°, boussole à plus de 25° près
export function lireCap(e, ecran = 0, avant = '') {
  const b = (e.beta ?? 0) * RAD, g = (e.gamma ?? 0) * RAD, plat = Math.cos(b) * Math.cos(g) > (avant === 'plat' ? INCLINE + .1 : INCLINE);
  if (typeof e.webkitCompassHeading === 'number') {
    const p = e.webkitCompassAccuracy; if (!plat || ecran % 360) return { etat: 'plat' };
    if (Number.isNaN(e.webkitCompassHeading) || e.webkitCompassHeading < 0 || p < 0 || p > (avant === 'calibre' ? IMPRECIS - 5 : IMPRECIS)) return { etat: 'calibre' };
    return { etat: 'sur', cap: tour(e.webkitCompassHeading) };
  }
  if (e.absolute !== true || e.alpha == null) return null;
  if (!plat) return { etat: 'plat' };
  return { etat: 'sur', cap: capRepere(e, ecran) };
}
// Cap du haut de l'écran dans le repère du capteur : vers le nord magnétique s'il est absolu, vers une origine inconnue sinon
function capRepere(e, ecran) {
  const a = (e.alpha ?? 0) * RAD, b = (e.beta ?? 0) * RAD, g = (e.gamma ?? 0) * RAD, s = Math.sin(ecran * RAD), c = Math.cos(ecran * RAD);                               // haut de l'écran, dans le repère du téléphone
  const est = s * (Math.cos(a) * Math.cos(g) - Math.sin(a) * Math.sin(b) * Math.sin(g)) - c * Math.cos(b) * Math.sin(a);
  const nord = s * (Math.sin(a) * Math.cos(g) + Math.cos(a) * Math.sin(b) * Math.sin(g)) + c * Math.cos(b) * Math.cos(a);
  return tour(Math.atan2(est, nord) / RAD);
}

// ── CONFIANCE ─────────────────────────────────────
// Deux preuves, jamais une impression : la précision qu'annonce le téléphone (iPhone seulement), et l'accord entre la boussole et le gyroscope.
// Tous deux tournent du même angle quand on tourne ; si seul le cap magnétique bouge, c'est le champ qui est troublé (métal, aimant, voiture).
// Sans précision annoncée, la confiance n'est jamais dite « élevée ».
// Un cap filtré suit le geste avec un peu de retard : on ne compare que téléphone presque immobile.
const FENETRE = 4000, TROUBLE = 14, CALME = 8, LENT = 25, POSE = 500;
export function creerConfiance() {
  let l = [], trouble = false, dernier = null, vif = -1e9;
  return {
    vider() { l = []; trouble = false; dernier = null; vif = -1e9; },
    mesurer({ cap, relatif = null, precision = null, horizontale = 3e4, t }) {
      if (!Number.isFinite(cap)) return { niveau: 'faible', raison: 'sansPrecision' }; if (!Number.isFinite(precision)) precision = null; if (!Number.isFinite(relatif)) relatif = null;
      if (relatif !== null) {
        if (dernier && t > dernier.t && Math.abs(court(relatif - dernier.r)) / (t - dernier.t) * 1000 > LENT) vif = t;
        if (!dernier || t > dernier.t) dernier = { t, r: relatif }; if (t - vif > POSE) l.push({ t, d: tour(cap - relatif) });
      }
      l = l.filter(x => t - x.t <= FENETRE);
      const ecart = l.length > 1 ? Math.max(...l.map(x => court(x.d - l[0].d))) - Math.min(...l.map(x => court(x.d - l[0].d))) : 0;
      trouble = ecart > (trouble ? CALME : TROUBLE); if (trouble) return { niveau: 'faible', raison: 'perturbe' };
      const bas = horizontale < 12000 ? 'champFaible' : '';
      if (precision === null) return { niveau: 'moyenne', raison: bas || 'sansPrecision' };
      return { niveau: precision > 18 ? 'faible' : precision > 10 || bas ? 'moyenne' : 'haute', raison: bas || 'marge', n: Math.max(1, Math.round(precision)) };
    }
  };
}

// ── GUIDAGE ───────────────────────────────────────
// On entre dans la zone à 2° et on n'en sort qu'à 5° : ni le message, ni la lumière, ni la vibration ne clignotent à la limite.
export const TOLERANCE = 2, SORTIE = 5, VIBRATION = [220, 90, 220];
export function consigne(ecart, avant = '') {
  const x = Math.abs(ecart), cote = ecart > 0 ? 'droite' : 'gauche';
  if (x <= (avant === 'aligned' ? SORTIE : TOLERANCE)) return 'aligned';
  if (x >= (avant === 'demi' ? 150 : 165)) return 'demi';
  return cote + (x <= (avant.endsWith('Peu') ? 36 : 30) ? 'Peu' : '');
}

// ── CADRAN ────────────────────────────────────────
// L'émail ivoire, dessiné ici lettre par lettre : graduations tous les 2°, chiffres tous les 10°, points cardinaux dans la langue
// du lecteur et en arabe. Le même dessin sert à la version en volume et à la version photographique.
const RAYON = .80, ARABE = ['الشمال', 'الشرق', 'الجنوب', 'الغرب'], ENCRE = '#17382F', VERT = '#0D4F3D', OR = '#94733F';
// Le repère de la Qibla : une goutte dorée, portée juste sous l'aiguille, qui encadre sa pointe d'or. Contours : le dehors ouvragé, puis l'ouverture.
const larme = (y, r, pointe, bosses) => {                  // un cercle qui s'étire en pointe par deux courbes creuses, comme une flamme
  const p = [], a0 = 58, bord = (a, s) => [s * Math.sin(a * RAD) * r, y + Math.cos(a * RAD) * r], fin = s => { const [x, h] = bord(a0, s), t = x - s * r * .62, u = h + r * .46; return k => [(1 - k) ** 2 * x + 2 * k * (1 - k) * t, (1 - k) ** 2 * h + 2 * k * (1 - k) * u + k * k * pointe]; };
  for (let d = a0; d <= 360 - a0; d += 3) { const b = r + (bosses ? [142, 180, 218].reduce((s, c) => s + .032 * Math.max(0, 1 - Math.abs(d - c) / 10) ** 1.4, 0) : 0); p.push([Math.sin(d * RAD) * b, y + Math.cos(d * RAD) * b]); }
  const g = fin(-1), h = fin(1); for (let k = 1; k <= 14; k++) p.push(g(k / 14)); for (let k = 13; k > 0; k--) p.push(h(k / 14)); return p;
};
export const GOUTTE = [larme(.500, .130, .745, true), larme(.527, .088, .668, false)];
export function dessinerCadran(n, { points, chiffres, police, langue = 'fr', fond = '#F4EDDC', qibla = null }) {
  const faire = relief => {
    const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.fillStyle = relief ? '#fff' : fond; g.fillRect(0, 0, n, n); g.translate(n / 2, n / 2); g.scale(n / 2 / RAYON, n / 2 / RAYON);
    const encre = relief ? '#000' : ENCRE, or = relief ? '#999' : OR, tourner = (a, f) => { g.save(); g.rotate(a * RAD); f(); g.restore(); };
    g.strokeStyle = encre; for (let i = 0; i < 180; i++) tourner(i * 2, () => { const d = i * 2, l = d % 30 === 0 ? .046 : d % 10 === 0 ? .038 : .024; g.lineWidth = d % 10 === 0 ? .0062 : .0034; g.beginPath(); g.moveTo(0, -.788); g.lineTo(0, -.788 + l); g.stroke(); });
    g.strokeStyle = or; g.lineWidth = .0045; g.beginPath(); g.arc(0, 0, .640, 0, 7); g.stroke();
    for (const [r, j] of [[.475, 13], [.345, 0]]) for (let q = 0; q < 4; q++) { g.beginPath(); g.arc(0, 0, r, (q * 90 + j) * RAD, (q * 90 + 90 - j) * RAD); g.stroke(); }
    // Rose des vents : seize branches à deux versants, vert et or
    for (const [pas, dec, l, w, b] of [[45, 22.5, .345, .034, .15], [90, 45, .47, .062, .16], [90, 0, .485, .060, .16]]) for (let k = 0; k < 360 / pas; k++) tourner(dec + k * pas, () => {
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -l); g.lineTo(s * w, -b); g.lineTo(0, -b + .04); g.closePath(); g.fillStyle = relief ? (s < 0 ? '#ddd' : '#777') : s < 0 ? '#BFA068' : VERT; g.fill(); g.strokeStyle = or; g.lineWidth = .0035; g.stroke(); }
    });
    const libre = (d, marge) => qibla === null || Math.abs(court(d - qibla)) > marge;                                          // un mot que la goutte couperait n'est pas écrit
    g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.direction = 'ltr'; g.fillStyle = encre;
    // Chaque mot tient dans sa place, quelle que soit l'écriture : sa taille suit sa largeur et sa hauteur réelles
    const mot = (t, x, y, taille, gras, large, haut) => { g.save(); g.translate(x, y); g.scale(.005, .005); let k = taille; const f = () => { g.font = `${gras} ${k * 200}px ${police}`; return g.measureText(t); }; let m = f(); k *= Math.min(1, large * 200 / m.width, haut * 200 / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent)); m = f(); if (k >= taille * .34) g.fillText(t, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); g.restore(); };
    const arabe = langue === 'ar', propres = points[0].length > 2 && /\p{Script=Arabic}/u.test(points[0]);
    for (let d = 0; d < 360; d += 10) tourner(d, () => { const q = d % 90 === 0; if (q && !arabe && !propres) return mot(points[d / 45], 0, -.691, .082, 700, .13, .066); mot(chiffres(d), 0, -.691, d % 30 ? .052 : .056, d % 30 ? 500 : 600, .108, .05); });
    g.direction = 'rtl'; (propres ? [0, 2, 4, 6].map(i => points[i]) : ARABE).forEach((t, i) => libre(i * 90, i % 2 ? 24 : 30) && mot(t, [0, .558, 0, -.558][i], [-.562, 0, .562, 0][i], .125, 700, i % 2 ? .155 : .25, .105)); g.direction = 'ltr';
    if (!arabe && !propres) for (const i of [1, 3, 5, 7]) if (libre(i * 45, 24)) tourner(i * 45, () => mot(points[i], 0, -.555, .072, 600, .15, .06));
    return c;
  };
  return { image: faire(false), relief: faire(true) };
}
export async function polices(hote, texte) {               // chiffres et lettres latines en caractères de cadran, arabe en naskh
  if (![...document.fonts].some(f => f.family === 'Nour Cadran')) document.fonts.add(new FontFace('Nour Cadran', 'url(assets/fonts/source-serif-4-latin-opsz-normal.woff2)', { weight: '200 900' }));
  const police = `'Nour Cadran','Naskh',${getComputedStyle(hote).fontFamily}`;
  try { await Promise.all([500, 600, 700].map(g => document.fonts.load(`${g} 40px ${police}`, texte + ARABE.join('') + 'القبلة'))); } catch (e) {}
  return police;
}

// ── VERSION PHOTOGRAPHIQUE ────────────────────────
// La même boussole, tirée en image par outils/boussole/photo.mjs. Elle s'affiche tout de suite, et reste seule si la 3D n'est pas possible.
// Le cadran et l'aiguille y sont de vraies pièces mobiles, posées en perspective sur la photographie.
export const VUE = { fov: 24, pente: 21, hauteur: 3.56, largeur: 2.72, centre: .35, photo: [5, 4.4], socle: -.48 };
const PAS = .002, ECHELLE = 260;                           // un pixel du dessin et une unité de la photographie
const surLePlan = z => {                                   // place un dessin couché à la hauteur z dans la photographie
  const d = VUE.hauteur / 2 / Math.tan(VUE.fov / 2 * RAD), c = Math.cos(VUE.pente * RAD), s = Math.sin(VUE.pente * RAD), S = ECHELLE, k = PAS;
  return `matrix3d(${[S * k, 0, 0, 0, 0, S * k * c, 0, -k * s / d, 0, 0, 1, 0, 0, S * (VUE.centre * c - z * s), 0, (d - z * c - VUE.centre * s) / d].map(x => +x.toFixed(8)).join()})`;
};
const PLANS = { cadran: surLePlan(0), aiguille: surLePlan(.14), point: surLePlan(.016) };
const lame = (p, c) => `<polygon points="${p}" fill="${c}"/>`;
const LARME = GOUTTE.map(c => 'M' + c.map(([x, y]) => `${(x * 500).toFixed(1)} ${(-y * 500).toFixed(1)}`).join('L') + 'Z').join('');
const enPhoto = () => `<canvas class="qb-cadran" width="1200" height="1200"></canvas><i class="qb-couche" style="background-image:url(assets/boussole/kaaba.webp)"></i>
  <svg class="qb-ombre" viewBox="-400 -400 800 800"><path fill-rule="evenodd" d="${LARME}"/><polygon points="0,-363 19,-210 31,-65 31,65 0,345 -31,65 -31,-65 -19,-210"/></svg>
  <svg class="qb-goutte" viewBox="-400 -400 800 800"><defs><linearGradient id="qbOr" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#E9D5A2"/><stop offset="1" stop-color="#A07E43"/></linearGradient></defs><path fill="url(#qbOr)" stroke="#7F6130" stroke-width="1.5" fill-rule="evenodd" d="${LARME}"/></svg>
  <svg class="qb-aiguille" viewBox="-400 -400 800 800">${lame('0,-210 0,345 -31,65 -28,0 -31,-65 -19,-210', '#0B6248')}${lame('0,-210 0,345 31,65 28,0 31,-65 19,-210', '#06281E')}${lame('0,-363 0,-210 -19,-210', '#F0DCA6')}${lame('0,-363 0,-210 19,-210', '#B08A48')}</svg>
  <i class="qb-couche" style="background-image:url(assets/boussole/verre.webp)"></i>`;

// ── ÉCRAN ─────────────────────────────────────────
export function creerBoussole(hote, { langue, L }) {
  const b = L.boussole, p = L.priere, ch = s => N.chiffres(langue, s), isoler = t => t.replace(/\p{Nd}+°/u, '\u2066$&\u2069'), dire = (t, v) => N.dire(langue, t, v), calme = matchMedia('(prefers-reduced-motion: reduce)');
  hote.innerHTML = `<div class="qibla-scene" role="img"><div class="qb-plat" dir="ltr">${enPhoto()}</div><canvas class="qb-volume" aria-hidden="true"></canvas><div class="qb-lueur" aria-hidden="true"><i style="transform:${PLANS.point} translateY(-447px)"></i></div></div>
    <div class="qibla-live" id="qiblaLive" role="status" aria-live="polite"></div><div class="qibla-ecart"></div><p class="qibla-confiance" hidden></p>
    <button class="qibla-activate-btn" type="button" id="qiblaActBtn">🧭 ${esc(b.activate)}</button>
    <div class="qibla-info"></div>`;
  const $ = s => hote.querySelector(s), scene = $('.qibla-scene'), live = $('.qibla-live'), reste = $('.qibla-ecart'), bouton = $('.qibla-activate-btn'), cadran = $('.qb-cadran'), aiguille = $('.qb-aiguille'), ombre = $('.qb-ombre'), goutte = $('.qb-goutte'), photo = $('.qb-plat'), lueur = $('.qb-lueur');
  let graver = null, lieu = null, volume = null, mort = false, actif = false, affiche = 0, voulu = null, etat = '', guide = '', vibre = -1e9, image = 0, avant = 0, attente = 0, declinaison = 0, faible = false, recu = false, horizontale = 3e4, relatif = null, sure = null, dite = 0; const confiance = creerConfiance(), jauge = $('.qibla-confiance');

  const ecrire = (texte, genre = '', raison = '') => { live.innerHTML = esc(texte) + (raison ? `<span class="qibla-raison">${esc(raison)}</span>` : ''); live.className = 'qibla-live' + (genre ? ' ' + genre : ''); };
  function montrer() {                                     // le cadran tourne à l'inverse du téléphone ; le boîtier et son repère ne bougent jamais
    const n = `rotate(${(lieu?.cap ?? 0) - affiche}deg)`; cadran.style.transform = `${PLANS.cadran} rotate(${-affiche}deg)`; goutte.style.transform = `${PLANS.aiguille} ${n}`; aiguille.style.transform = `${PLANS.aiguille} ${n}`; ombre.style.transform = `${PLANS.cadran} translate(36px,38px) ${n}`; volume?.tourner(affiche);
  }
  function aligner(oui) { scene.classList.toggle('ok', oui); volume?.aligner(oui); }
  function manuel(raison = '') {                           // nord en haut, relèvement calculé : à utiliser avec une autre boussole
    cancelAnimationFrame(image); image = 0; voulu = null; affiche = 0; etat = 'manuel'; guide = ''; aligner(false); montrer();
    ecrire(b.manuel, '', raison); reste.textContent = b.nordHaut;
  }
  // Trois traits et une phrase : ce que vaut la mesure, et pourquoi. Redite au plus une fois par seconde, sauf si le champ se trouble
  function evaluer(e, l) {
    const p = e.webkitCompassAccuracy, r = typeof e.webkitCompassHeading === 'number' ? (e.alpha == null ? null : tour(-e.alpha)) : relatif, c = confiance.mesurer({ cap: l.cap, relatif: r, precision: typeof p === 'number' && p >= 0 ? p : null, horizontale, t: performance.now() });
    const k = c.niveau + c.raison + (c.n ?? ''); if (k === sure?.k || c.raison !== 'perturbe' && sure?.raison !== 'perturbe' && performance.now() - dite < 1000) return; sure = { ...c, k }; dite = performance.now();
    jauge.hidden = false; jauge.dataset.n = c.niveau; jauge.innerHTML = `<i aria-hidden="true"></i><b>${esc(dire(b.confiance, { v: b[c.niveau] }))}</b>${c.raison === 'perturbe' ? '' : `<span>${isoler(esc(dire(b[c.raison], { n: ch(c.n ?? 0) })))}</span>`}`;
    if (c.raison === 'perturbe') { guide = ''; aligner(false); }
  }
  const oublier = () => { confiance.vider(); sure = null; dite = 0; relatif = null; jauge.hidden = true; };
  function placer(l) {
    lieu = l; const c = champ(l.lat, l.lng); declinaison = c.declinaison; horizontale = c.horizontale; faible = c.horizontale < 6000;                       // près des pôles magnétiques, aucune boussole n'est sûre
    const deg = ch(Math.round(l.cap) % 360); scene.setAttribute('aria-label', `${p.qibla} ${deg}°`); volume?.viser(l.cap); graver?.();
    $('.qibla-info').innerHTML = `<div class="qibla-bearing">${isoler(deg + '°')} ${esc(p.points[Math.round(l.cap / 45) % 8])}</div><div class="qibla-nord">${esc(b.nordVrai)}</div><div class="qibla-ville">${esc(dire(b.ville, { v: l.ville }))}</div><div class="qibla-dist">${esc(p.dist)}${N.deuxPoints(langue)}${esc(N.nombre(langue, l.km, { style: 'unit', unit: 'kilometer' }))}</div>`;
    if (actif && !faible) montrer(); else if (actif) { arreter(); manuel(b.unavail); } else manuel();
  }

  // Une image n'est calculée que pendant un mouvement : au repos, rien ne tourne
  function suivre(t) {
    image = 0; if (mort || !actif || voulu === null) return;
    const dt = Math.min(100, t - (avant || t - 16)); avant = t; const d = court(voulu - affiche);
    affiche = tour(affiche + d * (1 - Math.exp(-dt / 110))); montrer();
    const ecart = court(lieu.cap - affiche), g = sure?.raison === 'perturbe' ? 'perturbe' : consigne(ecart, guide), n = isoler(dire(b.turn, { n: ch(Math.round(Math.abs(ecart))) }));
    if (g !== guide || etat !== 'sur') { guide = g; etat = 'sur'; aligner(g === 'aligned'); ecrire(b[g], g === 'aligned' ? 'ok' : g === 'perturbe' ? 'err' : ''); if (g === 'aligned' && performance.now() - vibre > 1500) { vibre = performance.now(); navigator.vibrate?.(VIBRATION); } }      // à chaque fois qu'on tombe sur la Qibla
    if (reste.textContent !== n) reste.textContent = n;
    if (Math.abs(court(voulu - affiche)) > .03) image = requestAnimationFrame(suivre); else avant = 0;
  }
  function capteur(e) {
    if (!actif) return; if (e.absolute !== true && e.alpha != null && typeof e.webkitCompassHeading !== 'number') relatif = capRepere(e, screen.orientation?.angle ?? window.orientation ?? 0);
    const l = lireCap(e, screen.orientation?.angle ?? window.orientation ?? 0, etat); if (!l) return;
    if (!recu) { recu = true; clearTimeout(attente); }
    if (!calme.matches) volume?.incliner((e.gamma ?? 0) / 45, (e.beta ?? 0) / 45);
    if (l.etat !== 'sur') { if (etat !== l.etat) { etat = l.etat; guide = ''; voulu = null; aligner(false); ecrire(b[l.etat], 'err'); reste.textContent = ''; } return; }
    evaluer(e, l); const vrai = tour(l.cap + declinaison); if (voulu === null) { avant = 0; affiche = vrai; montrer(); }                     // première mesure : le cadran se place d'un coup, sans tour inutile
    voulu = vrai;
    if (!image) image = requestAnimationFrame(suivre);
  }
  async function activer() {
    if (actif) { arreter(); return manuel(); }
    if (!('DeviceOrientationEvent' in window) || faible) return manuel(b.unavail);
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {                                                     // iPhone : la demande doit suivre un toucher
      try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return manuel(b.denied); } catch (e) { return manuel(isSecureContext ? b.denied : b.https); }
      if (mort) return;
    } else if (!isSecureContext) return manuel(b.https);
    oublier(); actif = true; recu = false; etat = 'attente'; guide = ''; vibre = -1e9; ecrire(b.active); reste.textContent = b.conseil; bouton.textContent = b.stop; bouton.classList.add('discret'); scene.classList.add('guide'); lacher(); volume?.reposer(true);
    addEventListener('deviceorientationabsolute', capteur, true); addEventListener('deviceorientation', capteur, true);
    attente = setTimeout(() => { if (!recu && actif) { arreter(); manuel(b.unavail); } }, 3000);
  }
  function arreter() {
    actif = false; oublier(); clearTimeout(attente); cancelAnimationFrame(image); image = 0;
    removeEventListener('deviceorientationabsolute', capteur, true); removeEventListener('deviceorientation', capteur, true);
    bouton.textContent = '🧭 ' + b.activate; bouton.classList.remove('discret'); scene.classList.remove('guide');
  }
  bouton.addEventListener('click', activer);
  // Au repos, le doigt fait tourner l'objet de quelques degrés, puis la vue revient. Pendant le guidage, elle ne bouge plus. La direction, elle, ne dépend jamais du doigt.
  let prise = null; const lacher = () => { if (prise) { prise = null; scene.classList.remove('tenu'); volume?.reposer(); } };
  scene.addEventListener('pointerdown', e => { if (actif || !volume || prise || e.button) return; prise = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { scene.setPointerCapture(e.pointerId); } catch (x) {} scene.classList.add('tenu'); });
  scene.addEventListener('pointermove', e => { const r = scene.getBoundingClientRect(); if (prise) { if (e.pointerId === prise.id) volume?.explorer((e.clientX - prise.x) / r.width * 2, (e.clientY - prise.y) / r.height * 2); } else if (!actif && !calme.matches) volume?.incliner((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });
  for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) scene.addEventListener(n, lacher);
  const cadrer = () => { const w = scene.clientWidth, h = scene.clientHeight; for (const e of [photo, lueur]) e.style.setProperty('--e', Math.min(h / VUE.hauteur, w / VUE.largeur) / ECHELLE); }, veille = new ResizeObserver(cadrer); veille.observe(scene); cadrer(); montrer();

  (async () => {
    const police = await polices(hote, p.points.join('') + ch('0123456789')); if (mort) return;
    const options = { points: p.points, chiffres: ch, police, langue }, dessin = (n, plus) => dessinerCadran(n, { ...options, qibla: lieu?.cap ?? null, ...plus });
    graver = () => { cadran.getContext('2d').drawImage(dessin(1200, { fond: '#EFE6D3' }).image, 0, 0); volume?.graver(dessin(1536)); }; graver();
    if (globalThis.nourLeger || navigator.deviceMemory <= 2 || navigator.connection?.saveData) return;                         // appareil modeste ou données limitées : la photographie suffit
    try {
      const m = await import('./assets/boussole.js'); if (mort) return;
      const v = m.creer($('.qb-volume'), { cadran: dessin(1536), goutte: GOUTTE, pierre: 'assets/boussole/travertin-creme.webp', vue: VUE, calme: calme.matches, echec() { scene.classList.remove('volume'); $('.qb-volume').style.display = 'none'; volume?.dispose(); volume = null; } });      // la toile éteinte ne doit pas montrer l'icône d'erreur du navigateur
      volume = v; v.viser(lieu?.cap ?? 0); v.tourner(affiche); v.aligner(guide === 'aligned'); await v.pret; if (volume !== v) return;
      requestAnimationFrame(() => requestAnimationFrame(() => { if (volume !== v) return; scene.classList.add('volume'); if (!actif) v.entrer(); }));
    } catch (e) { volume?.dispose(); volume = null; }      // pas de 3D : la photographie est déjà là
  })();
  return { placer, arreter() { mort = true; arreter(); veille.disconnect(); volume?.dispose(); volume = null; } };
}

// ── SUR L'ACCUEIL ── la même boussole en petit, sans la pierre. L'aiguille montre l'angle de la Qibla pour la ville choisie, nord en haut ; elle ne se guide pas ici.
export const VUE_MINI = { ...VUE, hauteur: 4, largeur: 3.72, centre: .36 };
export async function vitrine(hote, { cap = 0, langue, L, vu, conserver = false }) {
  if (!conserver && (globalThis.nourLeger || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.deviceMemory <= 2 || navigator.connection?.saveData)) return null;
  const ch = s => N.chiffres(langue, s), points = L.priere.points, [m, police] = await Promise.all([import('./assets/boussole.js'), polices(hote, points.join('') + ch('0123456789'))]); if (!hote.isConnected) return null;
  const toile = document.createElement('canvas'); toile.setAttribute('aria-hidden', 'true'); hote.append(toile); let v = null;
  const finir = () => { hote.classList.remove('vif'); v?.dispose(); v = null; toile.remove(); };
  try {
    v = m.creer(toile, { cadran: dessinerCadran(768, { points, chiffres: ch, police, langue }), goutte: GOUTTE, vue: VUE_MINI, bercer: vu, echec: finir }); v.viser(cap);
    requestAnimationFrame(() => requestAnimationFrame(() => { if (v) hote.classList.add('vif'); })); return { viser: c => v?.viser(c), reveiller: () => v?.reveiller(), fermer: finir };
  } catch (e) { finir(); return null; }
}
