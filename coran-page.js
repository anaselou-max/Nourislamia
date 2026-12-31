// coran-page.js — Dessine une page du Mushaf de Médine sur un canvas : mêmes lignes et mêmes mots que l'édition imprimée.
// Le texte n'est jamais transformé : seuls les espaces entre les mots, et très légèrement leur largeur, remplissent la ligne.
export const LARGEUR = 1000;                              // une page mesure 1000 unités de large, H de haut
export const POLICE = 'Coran', TITRE = ['القرآن', 'الكريم'], COUV = 1420;      // COUV : hauteur de la couverture, aux proportions du mushaf imprimé
const MARGE = 54, BLOC = LARGEUR - 2 * MARGE;
// Le jour, un papier ivoire et une encre brune ; la nuit, un papier sombre et une encre claire. Les lettres, elles, ne changent pas
const JOUR = { papier: '#F8F4E9', encre: '#211F1B', titre: '#7C6130', medaille: '#F1E7CC', clair: '#F5E3AE', garde: ['#E8DFC8', '#E3D9C0', '#D2C19A'] };
const NUIT = { papier: '#1B1A17', encre: '#EAE1CC', titre: '#C9AE78', medaille: '#2B2720', clair: '#4B3D18', garde: ['#24221D', '#201E1A', '#4C4230'] };
export let PAPIER = JOUR.papier; let ENCRE = JOUR.encre, OR_SOMBRE = JOUR.titre, teintes = JOUR;
export function teinter(nuit) { teintes = nuit ? NUIT : JOUR; PAPIER = teintes.papier; ENCRE = teintes.encre; OR_SOMBRE = teintes.titre; }
const OR = '#B7955A', OR_PALE = '#E6D2A4', DORURE = '#C8A96D', VERT = '#1D4F45', VERT_SOMBRE = '#103D35';
const TAU = Math.PI * 2;
// La basmala d'ouverture n'est écrite nulle part dans le code : coran.js la lit dans le premier verset du corpus contrôlé. Sans elle, la page n'est pas composée.
let BASMALA = ''; export const poserBasmala = t => { BASMALA = t; };

export const chiffres = n => String(n).replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c]);
const estNumero = t => /^[٠-٩]+$/.test(t);

// ── MISE EN PAGE ──────────────────────────────────
// lignes : celles du fichier de texte ; premier : rang (0 à 6235) du premier verset ; fin : la page finit une sourate
export function composer(ctx, { page, lignes, premier, fin }, H) {
  const ouverture = page < 3, panneau = ouverture && panneauDe(H), largeur = ouverture ? panneau.l - 60 : BLOC;
  const haut = ouverture ? panneau.y + 40 : 104, bas = ouverture ? panneau.y + panneau.h - 40 : H - 104;
  if (!BASMALA && lignes.includes('*')) throw new Error('basmala absente');
  const contenu = ouverture ? lignes.slice(1) : lignes, pas = (bas - haut) / (ouverture ? 7 : 15);
  const debut = ouverture ? haut + (7 - contenu.length) * pas / 2 : haut;
  const mots = [], bandeaux = ouverture ? [{ s: page, y: 0, ouverture: true }] : [];
  ctx.save();
  ctx.font = '100px ' + POLICE; ctx.direction = 'rtl';
  const large = t => ctx.measureText(t).width / 100, medaille = large('۝');
  const rangs = contenu.map(ligne => {
    if (ligne[0] === '#') return { titre: +ligne.slice(1) };
    const m = (ligne === '*' ? BASMALA : ligne).split(' ').map(t => ({ t, n: estNumero(t), w: estNumero(t) ? medaille : large(t) }));
    const somme = m.reduce((a, x) => a + x.w, 0);
    return { m, somme, trous: m.length - 1, naturel: somme + (m.length - 1) * .22, basmala: ligne === '*' };
  });
  // La taille des lettres suit la ligne la plus longue de la page : c'est ce que fait le calligraphe
  const plein = Math.max(...rangs.map(r => r.naturel || 0));
  const corps = Math.min(pas / 1.6, page === 1 ? 54 : ouverture ? 44 : Math.max(43, Math.min(54, largeur * 1.06 / plein)));
  let v = premier;
  rangs.forEach((r, i) => {
    const y = debut + pas * i, base = y + pas / 2 + corps * .27;
    if (r.titre) return bandeaux.push({ s: r.titre, y, h: pas });
    const somme = r.somme * corps, part = r.naturel * corps / largeur, derniere = i + 1 < rangs.length ? rangs[i + 1].titre : fin;
    let sx = 1, trou = corps * .3, x;
    if (r.basmala || ouverture || part < .55 || (derniere && part < .82)) {                              // ligne centrée
      trou = Math.min(trou, (largeur - somme) / r.trous); x = (LARGEUR + somme + r.trous * trou) / 2;
    } else {
      const mini = corps * .15, maxi = corps * .5, libre = (largeur - somme) / r.trous;
      if (libre < mini) sx = (largeur - r.trous * mini) / somme;
      else if (libre > maxi) sx = Math.min(1.1, (largeur - r.trous * maxi) / somme);
      trou = (largeur - somme * sx) / r.trous; x = (LARGEUR + largeur) / 2;
    }
    for (const t of r.m) {
      const w = t.w * corps * sx;
      mots.push({ t: t.t, n: t.n, x, w, sx, y, h: pas, base, v: r.basmala ? -1 : v });
      if (t.n) v++;
      x -= w + trou;
    }
  });
  ctx.restore();
  return { page, H, corps, mots, bandeaux, ouverture };
}

// ── ORNEMENTS ─────────────────────────────────────
function etoile(ctx, x, y, r, tour = 0) {                 // étoile à huit branches du moucharabieh
  for (let i = 0; i <= 16; i++) {
    const a = tour + i * TAU / 16, d = i % 2 ? r * .7654 : r;
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  ctx.closePath();
}
function trait(ctx, x, y, l, h, epais, couleur) {
  ctx.lineWidth = epais; ctx.strokeStyle = couleur; ctx.strokeRect(x, y, l, h);
}
function cartouche(ctx, x, y, l, h) {                     // bords en accolade, comme les titres des manuscrits
  const e = h * .5, m = y + h / 2;
  ctx.beginPath();
  ctx.moveTo(x + e, y); ctx.lineTo(x + l - e, y);
  ctx.bezierCurveTo(x + l - e * .5, y, x + l - e * .55, m - h * .16, x + l - e * .2, m - h * .1);
  ctx.quadraticCurveTo(x + l - e * .05, m - h * .06, x + l, m);
  ctx.quadraticCurveTo(x + l - e * .05, m + h * .06, x + l - e * .2, m + h * .1);
  ctx.bezierCurveTo(x + l - e * .55, m + h * .16, x + l - e * .5, y + h, x + l - e, y + h);
  ctx.lineTo(x + e, y + h);
  ctx.bezierCurveTo(x + e * .5, y + h, x + e * .55, m + h * .16, x + e * .2, m + h * .1);
  ctx.quadraticCurveTo(x + e * .05, m + h * .06, x, m);
  ctx.quadraticCurveTo(x + e * .05, m - h * .06, x + e * .2, m - h * .1);
  ctx.bezierCurveTo(x + e * .55, m - h * .16, x + e * .5, y, x + e, y);
  ctx.closePath();
}
// Pavage d'étoiles et de croix, dans la zone déjà découpée par ctx.clip()
export function pavage(ctx, x, y, l, h, { nx, ny }, { etoiles, croix, filet, epais, coeur }) {
  const px = l / nx, py = h / ny, r = Math.min(px, py) / 2;
  ctx.fillStyle = croix; ctx.fillRect(x, y, l, h);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const cx = x + (i + .5) * px, cy = y + (j + .5) * py;
    ctx.beginPath(); etoile(ctx, cx, cy, r);
    ctx.fillStyle = etoiles; ctx.fill();
    ctx.lineWidth = epais; ctx.strokeStyle = filet; ctx.stroke();
    if (coeur) { ctx.beginPath(); etoile(ctx, cx, cy, r * .34, TAU / 16); ctx.fillStyle = coeur; ctx.fill(); }
  }
}

// Titre de sourate. À droite le nombre de versets, à gauche le renvoi aux savants : le toucher ouvre leur explication.
function bandeau(ctx, b, { nom, versets }, savants) {
  const h = Math.min(b.h * .9, 88), y = b.y + (b.h - h) / 2, x = MARGE - 8, l = BLOC + 16, cote = 158, ecart = 10;
  cartouche(ctx, x, y, l, h); ctx.fillStyle = OR; ctx.fill();
  cartouche(ctx, x + 8, y + 3.4, l - 16, h - 6.8); ctx.fillStyle = VERT_SOMBRE; ctx.fill();
  cartouche(ctx, x + h * .5 + cote + ecart, y + 9, l - h - 2 * (cote + ecart), h - 18); ctx.fillStyle = VERT; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = OR_PALE; ctx.stroke();
  ctx.fillStyle = OR_PALE; ctx.textAlign = 'center';
  ctx.font = h * .62 + 'px ' + POLICE; ctx.fillText('سورة ' + nom, LARGEUR / 2, y + h * .68);
  ctx.font = h * .4 + 'px ' + POLICE;
  const g = x + h * .34 + cote / 2, d = x + l - h * .34 - cote / 2;
  ctx.fillText('آياتها ' + chiffres(versets), d, y + h * .62);
  renvoi(ctx, savants, g, y + h * .5, h * .4);
  b.zones = [[y, h]];
}
// « Savants › » : le mot vient de l'interface, donc dans la langue du lecteur ; la pointe suit le sens de lecture
function renvoi(ctx, mot, x, y, corps) {
  const arabe = /[\u0600-\u06FF]/.test(mot), s = arabe ? -1 : 1;
  ctx.font = arabe ? corps + 'px ' + POLICE : `450 ${corps * .84}px "Readex Pro", sans-serif`;
  const w = ctx.measureText(mot).width / 2, e = corps * .26, c = x - s * e * 1.3;
  ctx.fillText(mot, c, y + corps * (arabe ? .3 : .3));
  ctx.lineWidth = corps * .075; ctx.strokeStyle = ctx.fillStyle; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const p = c + s * (w + corps * .34);
  ctx.beginPath(); ctx.moveTo(p, y - e * .8); ctx.lineTo(p + s * e * .75, y); ctx.lineTo(p, y + e * .8); ctx.stroke();
}

function cadre(ctx, H, { page, nom, juz }) {
  trait(ctx, 22, 80, LARGEUR - 44, H - 160, 1.4, OR);
  trait(ctx, 29, 87, LARGEUR - 58, H - 174, 2.8, OR);
  for (const [x, y] of [[25.5, 83.5], [LARGEUR - 25.5, 83.5], [25.5, H - 83.5], [LARGEUR - 25.5, H - 83.5]]) {
    ctx.beginPath(); etoile(ctx, x, y, 15); ctx.fillStyle = PAPIER; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = OR; ctx.stroke();
    ctx.beginPath(); etoile(ctx, x, y, 6.5, TAU / 16); ctx.fillStyle = OR; ctx.fill();
  }
  ctx.fillStyle = OR_SOMBRE; ctx.font = '31px ' + POLICE;
  ctx.textAlign = 'right'; ctx.fillText('سورة ' + nom, LARGEUR - 40, 58);
  ctx.textAlign = 'left'; ctx.fillText('الجزء ' + chiffres(juz), 40, 58);
  ctx.textAlign = 'center';
  const y = H - 40;
  ctx.fillText(chiffres(page), LARGEUR / 2, y + 11);
  ctx.lineWidth = 1.4; ctx.strokeStyle = OR;
  for (const s of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(LARGEUR / 2 + s * 46, y); ctx.lineTo(LARGEUR / 2 + s * 132, y); ctx.stroke();
    ctx.beginPath(); etoile(ctx, LARGEUR / 2 + s * 46, y, 5); ctx.fillStyle = OR; ctx.fill(); ctx.fillStyle = OR_SOMBRE;
  }
}

// Les deux premières pages, enluminées comme dans les mushafs manuscrits. Tout tombe sur la même trame d'étoiles.
const CHAMP = 44;
function panneauDe(H) {
  const nx = 16, px = (LARGEUR - 2 * CHAMP) / nx, ny = Math.round((H - 2 * CHAMP) / px), py = (H - 2 * CHAMP) / ny;
  const libres = Math.max(3, Math.round((ny - 780 / py) / 2)), d = 34;              // rangées d'étoiles au-dessus et au-dessous
  return { nx, ny, px, py, libres, d, x: CHAMP + px + d, y: CHAMP + libres * py + d, l: LARGEUR - 2 * (CHAMP + px + d), h: H - 2 * (CHAMP + libres * py + d) };
}
function enluminure(ctx, H, b, { nom, versets }, savants) {
  const p = panneauDe(H), aplat = (d, c) => { ctx.fillStyle = c; ctx.fillRect(d, d, LARGEUR - 2 * d, H - 2 * d); };
  aplat(28, OR); aplat(33, PAPIER); aplat(40, OR);
  pavage(ctx, CHAMP, CHAMP, LARGEUR - 2 * CHAMP, H - 2 * CHAMP, p, { etoiles: VERT_SOMBRE, croix: VERT, filet: OR, epais: 2, coeur: OR });
  const nappe = (d, c) => { ctx.fillStyle = c; ctx.fillRect(p.x - d, p.y - d, p.l + 2 * d, p.h + 2 * d); };
  nappe(p.d + 2, OR); nappe(p.d - 3, VERT_SOMBRE);
  ctx.fillStyle = OR;
  const nl = 34, nh = Math.round(nl * (p.h + 34) / (p.l + 34));
  for (let i = 0; i <= nl; i++) for (const y of [p.y - 17, p.y + p.h + 17]) { ctx.beginPath(); etoile(ctx, p.x - 17 + (p.l + 34) * i / nl, y, 7.5); ctx.fill(); }
  for (let i = 1; i < nh; i++) for (const x of [p.x - 17, p.x + p.l + 17]) { ctx.beginPath(); etoile(ctx, x, p.y - 17 + (p.h + 34) * i / nh, 7.5); ctx.fill(); }
  nappe(4, OR); nappe(0, PAPIER);
  trait(ctx, p.x + 12, p.y + 12, p.l - 24, p.h - 24, 1.5, OR);
  const milieu = CHAMP + (p.libres * p.py) / 2, lw = 570, lh = 104, x = (LARGEUR - lw) / 2;
  b.zones = [[milieu - lh / 2, lh], [H - milieu - lh / 2, lh]];
  for (const [t, c] of [['سورة ' + nom, milieu], ['آياتها ' + chiffres(versets), H - milieu]]) {
    const y = c - lh / 2;
    cartouche(ctx, x - 16, y - 9, lw + 32, lh + 18); ctx.fillStyle = OR; ctx.fill();
    cartouche(ctx, x - 5, y - 4, lw + 10, lh + 8); ctx.fillStyle = VERT_SOMBRE; ctx.fill();
    cartouche(ctx, x + 10, y + 5, lw - 20, lh - 10); ctx.fillStyle = PAPIER; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = OR; ctx.stroke();
    ctx.fillStyle = OR_SOMBRE; ctx.textAlign = 'center';
    if (c === milieu) { ctx.font = '56px ' + POLICE; ctx.fillText(t, LARGEUR / 2, c + 17); continue; }
    ctx.font = '42px ' + POLICE; ctx.fillText(t, LARGEUR / 2 + 118, c + 13);
    ctx.beginPath(); etoile(ctx, LARGEUR / 2 + 8, c, 7); ctx.fillStyle = OR; ctx.fill();
    ctx.fillStyle = OR_SOMBRE; renvoi(ctx, savants, LARGEUR / 2 - 112, c, 42);
  }
}

// ── RELIURE ───────────────────────────────────────
// Le fer à dorer : un médaillon, une bordure, et entre les deux un champ de cuir nu.
// relief : le dessin en blanc sur noir, qui creuse la dorure dans le cuir du livre en volume ; sinon, la couverture à plat, en couleurs
export function reliure(ctx, H, echelle, relief) {
  const fond = relief ? '#000' : VERT_SOMBRE, or = relief ? '#ff0' : DORURE, froid = relief ? '#0f0' : '#0B2D27', cy = H / 2;
  ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
  ctx.fillStyle = fond; ctx.fillRect(0, 0, LARGEUR, H);
  // Le mors, à droite, reste nu : la bordure est centrée sur ce qui se voit du plat
  const g = 52, d = 108, haut = 56, l = LARGEUR - g - d, h = H - 2 * haut, mx = g + l / 2, bande = 40;
  ctx.lineJoin = ctx.lineCap = 'round';
  // Filets à froid, pressés sans or : on ne les devine que par la lumière
  trait(ctx, g - 15, haut - 15, l + 30, h + 30, 3.4, froid); trait(ctx, g + bande + 17, haut + bande + 17, l - 2 * bande - 34, h - 2 * bande - 34, 3.4, froid);
  // Bordure : un entrelacs de losanges entre deux filets
  trait(ctx, g, haut, l, h, 4.6, or); trait(ctx, g + bande, haut + bande, l - 2 * bande, h - 2 * bande, 3, or);
  ctx.strokeStyle = ctx.fillStyle = or;
  const losange = (x, y, a, b) => { ctx.beginPath(); ctx.moveTo(x - a, y); ctx.lineTo(x, y - b); ctx.lineTo(x + a, y); ctx.lineTo(x, y + b); ctx.closePath(); };
  const m = bande / 2, r = m - 6.5, rang = (long, place) => {
    const n = Math.round((long - 2 * bande) / 27), pas = (long - 2 * bande) / n;
    for (let i = 0; i <= n; i++) {
      const [x, y] = place(bande + i * pas), droit = place(0)[0] === place(1)[0];
      if (i < n) { const [u, v] = place(bande + (i + .5) * pas); losange(u, v, droit ? r : pas / 2, droit ? pas / 2 : r); ctx.lineWidth = 2.4; ctx.stroke(); losange(u, v, 4.4, 4.4); ctx.fill(); }
      if (i && i < n) for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + (droit ? s * r * .82 : 0), y + (droit ? 0 : s * r * .82), 1.9, 0, TAU); ctx.fill(); }
    }
  };
  rang(l, s => [g + s, haut + m]); rang(l, s => [g + s, haut + h - m]); rang(h, s => [g + m, haut + s]); rang(h, s => [g + l - m, haut + s]);
  for (const x of [g + m, g + l - m]) for (const y of [haut + m, haut + h - m]) { ctx.beginPath(); etoile(ctx, x, y, m - 4); ctx.lineWidth = 2.4; ctx.stroke(); ctx.beginPath(); etoile(ctx, x, y, 5.5); ctx.fill(); }
  // Médaillon : le même entrelacs, en couronne
  const cercle = (rayon, e, c = or) => { ctx.beginPath(); ctx.arc(mx, cy, rayon, 0, TAU); ctx.lineWidth = e; ctx.strokeStyle = c; ctx.stroke(); ctx.strokeStyle = or; };
  cercle(272, 3.4, froid); cercle(254, 4.6); cercle(212, 3);
  const N = 32, p = (rayon, a) => [mx + Math.cos(a) * rayon, cy + Math.sin(a) * rayon];
  for (let i = 0; i < N; i++) {
    const a = i * TAU / N, k = TAU / N / 2;
    ctx.beginPath(); ctx.moveTo(...p(233, a - k)); ctx.lineTo(...p(247, a)); ctx.lineTo(...p(233, a + k)); ctx.lineTo(...p(219, a)); ctx.closePath(); ctx.lineWidth = 2.4; ctx.stroke();
    ctx.beginPath(); etoile(ctx, ...p(233, a), 6, a); ctx.fill();
    for (const q of [221, 245]) { ctx.beginPath(); ctx.arc(...p(q, a + k), 1.9, 0, TAU); ctx.fill(); }
  }
  for (const s of [-1, 1]) {                               // un fleuron, dans l'axe
    ctx.beginPath(); ctx.moveTo(mx, cy + s * 330); ctx.quadraticCurveTo(mx + 3, cy + s * 306, mx + 13, cy + s * 294); ctx.quadraticCurveTo(mx + 6, cy + s * 282, mx, cy + s * 270); ctx.quadraticCurveTo(mx - 6, cy + s * 282, mx - 13, cy + s * 294); ctx.quadraticCurveTo(mx - 3, cy + s * 306, mx, cy + s * 330); ctx.fill();
    ctx.beginPath(); ctx.arc(mx, cy + s * 341, 3, 0, TAU); ctx.fill();
  }
  // Le titre : les lettres d'Uthman Taha, calligraphe du mushaf de Médine, prises dans la police contrôlée du mushaf.
  // « آ » y est écrit alif puis madda : les deux écritures sont équivalentes pour Unicode. Un filet du même or donne au fer sa largeur.
  ctx.textAlign = 'center'; ctx.direction = 'rtl'; ctx.textBaseline = 'alphabetic'; ctx.font = `140px ${POLICE}`; ctx.lineWidth = 3.6;
  for (const [mot, x, y] of [[TITRE[0], mx + 2, cy - 26], [TITRE[1], mx + 12, cy + 94]]) { ctx.fillText(mot, x, y); ctx.strokeText(mot, x, y); }
}
// Garde : un papier clair au semis d'étoiles, à l'intérieur de la couverture et sur la première feuille
export function garde(ctx, H, echelle) {
  ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
  const [fond, croix, filet] = teintes.garde; ctx.fillStyle = fond; ctx.fillRect(0, 0, LARGEUR, H);
  pavage(ctx, 0, 0, LARGEUR, H, { nx: 12, ny: Math.round(H / 83) }, { etoiles: fond, croix, filet, epais: 1.6 });
}

// ── PAGE ──────────────────────────────────────────
let grain;                                                 // fibre du papier, à peine visible
function papier(ctx, H) {
  if (!grain) {
    const c = document.createElement('canvas'), n = c.width = c.height = 192, g = c.getContext('2d'), d = g.createImageData(n, n);
    let s = 11; const alea = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < d.data.length; i += 4) { const v = alea(); d.data[i] = 96; d.data[i + 1] = 74; d.data[i + 2] = 36; d.data[i + 3] = v * v * 15; }
    g.putImageData(d, 0, 0);
    g.lineWidth = .7;
    for (let i = 0; i < 70; i++) { const x = alea() * n, y = alea() * n, a = alea() * TAU, l = 4 + alea() * 12; g.strokeStyle = `rgba(110,84,40,${.02 + alea() * .05})`; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l, y + Math.sin(a) * l, x + Math.cos(a + .5) * l * 1.8, y + Math.sin(a + .5) * l * 1.8); g.stroke(); }
    grain = c;
  }
  ctx.fillStyle = PAPIER; ctx.fillRect(0, 0, LARGEUR, H);
  // La fibre se devine dans les marges ; derrière les lettres, le papier est uni
  ctx.fillStyle = ctx.createPattern(grain, 'repeat'); ctx.beginPath(); ctx.rect(0, 0, LARGEUR, H); ctx.rect(29, 87, LARGEUR - 58, H - 174); ctx.fill('evenodd');
}
// infos : { nom (sourate en cours), juz, versets (de la sourate), sourate(numéro) → { nom, versets } } ; surligne : [premier, dernier] rang des versets à éclairer
export function dessiner(ctx, m, infos, echelle, surligne) {
  const { H } = m;
  ctx.setTransform(echelle, 0, 0, echelle, 0, 0);
  ctx.textBaseline = 'alphabetic'; ctx.direction = 'rtl'; ctx.lineJoin = 'miter';
  papier(ctx, H);
  if (m.ouverture) enluminure(ctx, H, m.bandeaux[0], infos.sourate(m.page), infos.savants);
  else { cadre(ctx, H, { page: m.page, ...infos }); for (const b of m.bandeaux) bandeau(ctx, b, infos.sourate(b.s), infos.savants); }
  if (surligne) eclairer(ctx, m, surligne);
  const police = m.corps + 'px ' + POLICE;
  ctx.font = police;
  const r = ctx.measureText('۝'), centre = (r.actualBoundingBoxAscent - r.actualBoundingBoxDescent) / 2, haut = (r.actualBoundingBoxAscent + r.actualBoundingBoxDescent) / 2;
  ctx.textAlign = 'right';
  for (const t of m.mots) {
    if (t.n) {
      const cx = t.x - t.w / 2, cy = t.base - centre;
      ctx.beginPath(); ctx.ellipse(cx, cy, r.width * .4, haut * .72, 0, 0, TAU); ctx.fillStyle = teintes.medaille; ctx.fill();
      ctx.fillStyle = OR; ctx.fillText('۝', t.x, t.base);
      ctx.fillStyle = ENCRE; ctx.textAlign = 'center'; ctx.font = m.corps * [0, .56, .5, .41][t.t.length] + 'px ' + POLICE;
      ctx.fillText(t.t, cx, cy + m.corps * [0, .165, .15, .12][t.t.length]);
      ctx.font = police; ctx.textAlign = 'right';
      continue;
    }
    ctx.fillStyle = t.t === '۞' ? OR : ENCRE;
    if (t.sx === 1) ctx.fillText(t.t, t.x, t.base);
    else { ctx.save(); ctx.translate(t.x, t.base); ctx.scale(t.sx, 1); ctx.fillText(t.t, 0, 0); ctx.restore(); }
  }
}
// Place d'un verset sur la page : une bande par ligne, les lignes entières étant réunies (trois bandes au plus)
export function bandes(m, v, w = v) {
  const l = [];
  for (const t of m.mots) if (t.v >= v && t.v <= w) {
    const b = l[l.length - 1];
    if (b && b.h === t.y) { b.g = Math.min(b.g, t.x - t.w - 7); b.d = Math.max(b.d, t.x + 7); } else l.push({ g: t.x - t.w - 7, d: t.x + 7, h: t.y, b: t.y + t.h });
  }
  if (l.length > 3) l.splice(1, l.length - 2, { g: Math.min(...l.slice(1, -1).map(b => b.g)), d: Math.max(...l.slice(1, -1).map(b => b.d)), h: l[1].h, b: l[l.length - 2].b });
  return l;
}
function eclairer(ctx, m, [v, w]) {
  ctx.fillStyle = teintes.clair;
  for (const b of bandes(m, v, w)) { ctx.beginPath(); ctx.roundRect(b.g, b.h + m.corps * .08, b.d - b.g, b.b - b.h - m.corps * .16, 12); ctx.fill(); }
}

// Place de chaque mot récité d'un verset, dans l'ordre ; un signe seul (۞) se lit avec le mot qui le suit
export function placesDesMots(m, v) {
  const l = []; for (const t of m.mots) if (t.v === v && !t.n && /[\u0621-\u064a\u0671]/.test(t.t)) l.push({ g: t.x - t.w - 5, d: t.x + 5, h: t.y + t.h * .06, b: t.y + t.h * .94 }); return l;
}

// Quel verset, ou quel titre de sourate, se trouve sous ce point de la page ?
export function toucher(m, x, y) {
  const b = m.bandeaux.find(b => b.zones?.some(([haut, h]) => y > haut - 8 && y < haut + h + 8));
  if (b) return { sourate: b.s };
  const ligne = m.mots.filter(t => t.v >= 0 && y >= t.y && y < t.y + t.h);
  if (!ligne.length) return null;
  const t = ligne.reduce((a, t) => { const d = Math.max(t.x - t.w - x, x - t.x, 0); return d < a.d ? { d, t } : a; }, { d: 40, t: null }).t;
  return t && { verset: t.v };
}
