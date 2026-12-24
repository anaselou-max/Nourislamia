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
  const a = (e.alpha ?? 0) * RAD, b = (e.beta ?? 0) * RAD, g = (e.gamma ?? 0) * RAD, plat = Math.cos(b) * Math.cos(g) > (avant === 'plat' ? INCLINE + .1 : INCLINE);
  if (typeof e.webkitCompassHeading === 'number') {
    const p = e.webkitCompassAccuracy; if (!plat || ecran % 360) return { etat: 'plat' };
    if (Number.isNaN(e.webkitCompassHeading) || e.webkitCompassHeading < 0 || p < 0 || p > (avant === 'calibre' ? IMPRECIS - 5 : IMPRECIS)) return { etat: 'calibre' };
    return { etat: 'sur', cap: tour(e.webkitCompassHeading) };
  }
  if (e.absolute !== true || e.alpha == null) return null;
  if (!plat) return { etat: 'plat' };
  const s = Math.sin(ecran * RAD), c = Math.cos(ecran * RAD);                               // haut de l'écran, dans le repère du téléphone
  const est = s * (Math.cos(a) * Math.cos(g) - Math.sin(a) * Math.sin(b) * Math.sin(g)) - c * Math.cos(b) * Math.sin(a);
  const nord = s * (Math.sin(a) * Math.cos(g) + Math.cos(a) * Math.sin(b) * Math.sin(g)) + c * Math.cos(b) * Math.cos(a);
  return { etat: 'sur', cap: tour(Math.atan2(est, nord) / RAD) };
}

// ── GUIDAGE ───────────────────────────────────────
// On entre dans la zone à 4° et on n'en sort qu'à 7° : le message ne clignote pas à la limite.
export const TOLERANCE = 4, SORTIE = 7;
export function consigne(ecart, avant = '') {
  const x = Math.abs(ecart), cote = ecart > 0 ? 'droite' : 'gauche';
  if (x <= (avant === 'aligned' ? SORTIE : TOLERANCE)) return 'aligned';
  if (x >= (avant === 'demi' ? 150 : 165)) return 'demi';
  return cote + (x <= (avant.endsWith('Peu') ? 36 : 30) ? 'Peu' : '');
}

// ── CADRAN ────────────────────────────────────────
// Dessiné ici, lettre par lettre, puis posé sur la version en volume comme sur la version à plat. Rayon du cadran : 1.
export const R = { bague: .735, traits: .722, lettres: .866, pointe: .655 };
const VERT = '#0F3D34', IVOIRE = '#F7F1E3', LAITON = '#EBD6A4', ENCRE = '#1E3A34';
function toile(n) { const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d'); g.translate(n / 2, n / 2); g.scale(n / 2, n / 2); return [c, g]; }
const etoile = (g, r, k) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, d = i % 2 ? r * k : r; g.lineTo(Math.sin(a) * d, -Math.cos(a) * d); } g.closePath(); };
function graver(g, relief) {                               // rose des vents, frise d'étoiles et graduations
  const trait = (r1, r2, l, o) => { g.lineWidth = l; g.globalAlpha = relief ? 1 : o; g.beginPath(); g.moveTo(0, -r1); g.lineTo(0, -r2); g.stroke(); };
  g.strokeStyle = g.fillStyle = relief ? '#000' : ENCRE; g.lineCap = 'butt';
  for (let i = 0; i < 72; i++) { g.save(); g.rotate(i * 5 * RAD); i % 6 === 0 ? trait(R.traits, .652, .011, 1) : i % 2 ? trait(R.traits, .700, .004, .6) : trait(R.traits, .682, .0065, .85); g.restore(); }
  g.lineWidth = .004; for (const [r, o] of [[.60, .5], [.515, .5], [.13, .5]]) { g.globalAlpha = relief ? .7 : o; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  for (let i = 0; i < 48; i++) { g.save(); g.rotate(i * 7.5 * RAD); g.translate(0, -.5575); g.globalAlpha = relief ? .6 : .55; g.lineWidth = .0045; etoile(g, .034, .765); g.stroke(); g.restore(); }
  for (let i = 0; i < 16; i++) {
    const n = i % 4 === 0 ? 0 : i % 2 === 0 ? 1 : 2, l = [.47, .37, .26][n], w = [.062, .05, .03][n]; g.save(); g.rotate(i * 22.5 * RAD);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, -l); g.lineTo(s * w, -.13); g.lineTo(0, -.13); g.closePath(); g.lineWidth = .0045; g.globalAlpha = relief ? .6 : .6; g.stroke(); if (s > 0) { g.globalAlpha = relief ? .5 : .17; g.fill(); } }
    g.restore();
  }
  g.globalAlpha = 1;
}
export function dessinerCadran(n, { points, chiffres, police }) {
  const [c, g] = toile(n), [r, h] = toile(n / 2);
  g.fillStyle = VERT; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill();
  g.fillStyle = IVOIRE; g.beginPath(); g.arc(0, 0, R.bague, 0, 7); g.fill(); graver(g, false);
  h.fillStyle = '#fff'; h.fillRect(-1, -1, 2, 2); graver(h, true);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillStyle = LAITON; g.strokeStyle = LAITON; g.direction = 'ltr';
  for (let i = 0; i < 12; i++) {
    const p = i % 3 === 0 ? points[i / 3 * 2] : chiffres(i * 30); g.save(); g.rotate(i * 30 * RAD); g.translate(0, -R.lettres);
    // Une lettre reste dans la bague, avec de la marge, quelle que soit l'écriture : sa taille suit sa largeur et sa hauteur réelles
    let t = i % 3 ? .082 : i ? .165 : .185; const libre = i % 3 ? .2 : .34, haut = i % 3 ? .1 : .165; g.scale(.01, .01);
    for (let k = 0; k < 2; k++) { g.font = `${i % 3 ? 500 : 650} ${t * 100}px ${police}`; const m = g.measureText(p), l = m.width / 100, y = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) / 100; t *= Math.min(1, libre / l, haut / y); }
    g.font = `${i % 3 ? 500 : 650} ${t * 100}px ${police}`; const m = g.measureText(p); g.fillText(p, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); g.restore();
  }
  g.globalAlpha = .75; for (let i = 0; i < 24; i++) if (i % 2) { g.save(); g.rotate(i * 15 * RAD); g.translate(0, -R.lettres); etoile(g, .013, .765); g.fill(); g.restore(); }
  g.globalAlpha = 1; g.lineWidth = .006; for (const a of [.757, .975]) { g.beginPath(); g.arc(0, 0, a, 0, 7); g.stroke(); }
  return { image: c, relief: r };
}
// L'emblème : une Kaaba noire et sa ceinture d'or, sans aucune inscription
export function dessinerKaaba(n = 128) {
  const [c, g] = toile(n);
  g.fillStyle = '#D9B45B'; g.beginPath(); g.roundRect(-1, -1, 2, 2, .16); g.fill(); g.fillStyle = '#111513'; g.beginPath(); g.roundRect(-.87, -.87, 1.74, 1.74, .08); g.fill();
  g.fillStyle = '#E3C06A'; g.fillRect(-.87, -.46, 1.74, .25); g.fillRect(.2, .1, .36, .77); g.fillStyle = '#A67F2B'; g.fillRect(.36, .1, .04, .77);
  return c;
}

// Version à plat : même cadran, même aiguille, mêmes repères. Elle s'affiche tout de suite et reste si la 3D ne convient pas.
const AIGUILLE = { pointe: [[0, -65.5], [12, -30], [4.6, 0]], poids: [[0, 44], [8, 28], [4.6, 0]] };
function aPlat() {
  const demi = (p, s) => `M${p.map(([x, y]) => `${x * s} ${y}`).join('L')}L0 0Z`, { pointe: p, poids: q } = AIGUILLE;
  return `<svg class="qb-boite" viewBox="-136 -136 272 272" aria-hidden="true"><defs>
    <linearGradient id="qbLaiton" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E7C3"/><stop offset=".45" stop-color="#CDB27C"/><stop offset="1" stop-color="#94773F"/></linearGradient>
    <linearGradient id="qbPoli" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFF9E8"/><stop offset=".5" stop-color="#A68B52"/><stop offset="1" stop-color="#F0DDB0"/></linearGradient>
    <radialGradient id="qbOmbre"><stop offset=".78" stop-color="#2A241A" stop-opacity=".5"/><stop offset="1" stop-color="#2A241A" stop-opacity="0"/></radialGradient></defs>
    <ellipse cx="6" cy="9" rx="129" ry="127" fill="url(#qbOmbre)"/><circle r="120" fill="url(#qbPoli)"/><circle r="117.5" fill="url(#qbLaiton)"/><circle r="104.5" fill="url(#qbPoli)"/><circle r="102" fill="#0B2C26"/></svg>
  <canvas class="qb-cadran" width="840" height="840" aria-hidden="true"></canvas>
  <svg class="qb-aiguille" viewBox="-136 -136 272 272" aria-hidden="true"><g stroke="#0F3D34" stroke-width="2.6" stroke-linejoin="round"><path d="${demi(p, 1)}"/><path d="${demi(p, -1)}"/></g>
    <path d="${demi(p, -1)}" fill="#FFF3D2"/><path d="${demi(p, 1)}" fill="#C9A869"/><path d="${demi(q, -1)}" fill="#2C6A5C"/><path d="${demi(q, 1)}" fill="#0F3D34"/>
    <circle cy="-30" r="11.2" fill="url(#qbPoli)"/><circle cy="-30" r="9.5" fill="#0F3D34"/><g class="qb-kaaba"><rect x="-6.4" y="-36.4" width="12.8" height="12.8" rx="1" fill="#D9B45B"/><path fill="#111513" d="M-5.6-35.6h11.2v11.2h-11.2z"/><path d="M-5.6-33h11.2v1.6h-11.2zM1.3-29.3h2.3v4.9H1.3z" fill="#E3C06A"/></g>
    <circle r="7" fill="url(#qbPoli)" stroke="#7D6231" stroke-width=".6"/><circle r="4" fill="url(#qbLaiton)"/></svg>
  <svg class="qb-repere" viewBox="-136 -136 272 272" aria-hidden="true"><path d="M-10.5 -117L10.5 -117L0 -95Z"/></svg>`;
}

// ── ÉCRAN ─────────────────────────────────────────
export function creerBoussole(hote, { langue, L }) {
  const b = L.boussole, p = L.priere, ch = s => N.chiffres(langue, s), isoler = t => t.replace(/\p{Nd}+°/u, '\u2066$&\u2069'), dire = (t, v) => N.dire(langue, t, v), calme = matchMedia('(prefers-reduced-motion: reduce)');
  hote.innerHTML = `<div class="qibla-scene" role="img"><div class="qb-plat" dir="ltr">${aPlat()}</div><canvas class="qb-volume" aria-hidden="true"></canvas></div>
    <div class="qibla-live" id="qiblaLive" role="status" aria-live="polite"></div><div class="qibla-ecart"></div>
    <button class="qibla-activate-btn" type="button" id="qiblaActBtn">🧭 ${esc(b.activate)}</button>
    <div class="qibla-info"></div>`;
  const $ = s => hote.querySelector(s), scene = $('.qibla-scene'), live = $('.qibla-live'), reste = $('.qibla-ecart'), bouton = $('.qibla-activate-btn'), cadran = $('.qb-cadran'), aiguille = $('.qb-aiguille');
  let lieu = null, volume = null, mort = false, actif = false, affiche = 0, voulu = null, etat = '', guide = '', arme = true, image = 0, avant = 0, attente = 0, declinaison = 0, faible = false, recu = false;

  const ecrire = (texte, genre = '', raison = '') => { live.innerHTML = esc(texte) + (raison ? `<span class="qibla-raison">${esc(raison)}</span>` : ''); live.className = 'qibla-live' + (genre ? ' ' + genre : ''); };
  function montrer() {                                     // le cadran tourne à l'inverse du téléphone ; le boîtier et son repère ne bougent jamais
    cadran.style.transform = `rotate(${-affiche}deg)`; aiguille.style.transform = `rotate(${(lieu?.cap ?? 0) - affiche}deg)`; aiguille.style.setProperty('--droit', `${affiche - (lieu?.cap ?? 0)}deg`); volume?.tourner(affiche);
  }
  function aligner(oui) { scene.classList.toggle('ok', oui); volume?.aligner(oui); }
  function manuel(raison = '') {                           // nord en haut, relèvement calculé : à utiliser avec une autre boussole
    cancelAnimationFrame(image); image = 0; voulu = null; affiche = 0; etat = 'manuel'; guide = ''; aligner(false); montrer();
    ecrire(b.manuel, '', raison); reste.textContent = b.nordHaut;
  }
  function placer(l) {
    lieu = l; const c = champ(l.lat, l.lng); declinaison = c.declinaison; faible = c.horizontale < 6000;                       // près des pôles magnétiques, aucune boussole n'est sûre
    const deg = ch(Math.round(l.cap) % 360); scene.setAttribute('aria-label', `${p.qibla} ${deg}°`); volume?.viser(l.cap);
    $('.qibla-info').innerHTML = `<div class="qibla-bearing">${isoler(deg + '°')} ${esc(p.points[Math.round(l.cap / 45) % 8])}</div><div class="qibla-nord">${esc(b.nordVrai)}</div><div class="qibla-ville">${esc(dire(b.ville, { v: l.ville }))}</div><div class="qibla-dist">${esc(p.dist)}${N.deuxPoints(langue)}${esc(N.nombre(langue, l.km, { style: 'unit', unit: 'kilometer' }))}</div>`;
    if (actif && !faible) montrer(); else if (actif) { arreter(); manuel(b.unavail); } else manuel();
  }

  // Une image n'est calculée que pendant un mouvement : au repos, rien ne tourne
  function suivre(t) {
    image = 0; if (mort || !actif || voulu === null) return;
    const dt = Math.min(100, t - (avant || t - 16)); avant = t; const d = court(voulu - affiche);
    affiche = tour(affiche + d * (1 - Math.exp(-dt / 110))); montrer();
    const ecart = court(lieu.cap - affiche), g = consigne(ecart, guide), n = isoler(dire(b.turn, { n: ch(Math.round(Math.abs(ecart))) }));
    if (g !== guide || etat !== 'sur') { guide = g; etat = 'sur'; aligner(g === 'aligned'); ecrire(b[g], g === 'aligned' ? 'ok' : ''); if (g === 'aligned' && arme) { arme = false; navigator.vibrate?.(40); } }
    if (Math.abs(ecart) > 15) arme = true;                 // une seule vibration, tant qu'on ne s'est pas vraiment détourné
    if (reste.textContent !== n) reste.textContent = n;
    if (Math.abs(court(voulu - affiche)) > .03) image = requestAnimationFrame(suivre); else avant = 0;
  }
  function capteur(e) {
    if (!actif) return; const l = lireCap(e, screen.orientation?.angle ?? window.orientation ?? 0, etat); if (!l) return;
    if (!recu) { recu = true; clearTimeout(attente); }
    if (!calme.matches) volume?.incliner((e.gamma ?? 0) / 45, (e.beta ?? 0) / 45);
    if (l.etat !== 'sur') { if (etat !== l.etat) { etat = l.etat; guide = ''; voulu = null; aligner(false); ecrire(b[l.etat], 'err'); reste.textContent = ''; } return; }
    const vrai = tour(l.cap + declinaison); if (voulu === null) { avant = 0; affiche = vrai; montrer(); }                     // première mesure : le cadran se place d'un coup, sans tour inutile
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
    actif = true; recu = false; etat = 'attente'; guide = ''; arme = true; ecrire(b.active); reste.textContent = b.conseil; bouton.textContent = b.stop; bouton.classList.add('discret');
    addEventListener('deviceorientationabsolute', capteur, true); addEventListener('deviceorientation', capteur, true);
    attente = setTimeout(() => { if (!recu && actif) { arreter(); manuel(b.unavail); } }, 3000);
  }
  function arreter() {
    actif = false; clearTimeout(attente); cancelAnimationFrame(image); image = 0;
    removeEventListener('deviceorientationabsolute', capteur, true); removeEventListener('deviceorientation', capteur, true);
    bouton.textContent = '🧭 ' + b.activate; bouton.classList.remove('discret');
  }
  bouton.addEventListener('click', activer);
  // Le doigt déplace seulement les reflets, jamais la direction
  scene.addEventListener('pointermove', e => { if (calme.matches) return; const r = scene.getBoundingClientRect(); volume?.incliner((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1); });

  (async () => {
    const police = getComputedStyle(hote).fontFamily, lettres = p.points.join('') + ch('0123456789');
    try { await Promise.all([500, 650].map(g => document.fonts.load(`${g} 40px ${police}`, lettres))); } catch (e) {}
    if (mort) return;
    const options = { points: p.points, chiffres: ch, police }, plat = dessinerCadran(840, options); cadran.getContext('2d').drawImage(plat.image, 0, 0);
    if (navigator.deviceMemory <= 2 || navigator.connection?.saveData) return;                         // appareil modeste ou données limitées : le cadran à plat suffit
    try {
      const m = await import('./assets/boussole.js'); if (mort) return;
      const v = m.creer($('.qb-volume'), { ...dessinerCadran(1536, options), kaaba: dessinerKaaba(), R, calme: calme.matches, echec() { scene.classList.remove('volume'); volume?.dispose(); volume = null; } });
      volume = v; v.viser(lieu?.cap ?? 0); v.tourner(affiche); v.aligner(guide === 'aligned'); v.entrer(() => scene.classList.add('volume'));
    } catch (e) { volume = null; }                         // pas de 3D : la version à plat est déjà là
  })();
  return { placer, arreter() { mort = true; arreter(); volume?.dispose(); volume = null; } };
}
