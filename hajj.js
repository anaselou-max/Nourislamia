// hajj.js — Les guides de la Omra et du Hajj : les étapes, les paroles et leurs sources, autour de la maquette des lieux saints.
// Chargé seulement quand on ouvre un guide. Les textes sont dans assets/rites/ ; hadiths et versets y sont découpés par outils/rites/extraire.py.
import './langues.js';
const N = globalThis.NOUR_LANGUES, BASE = new URL('./', import.meta.url), CLE = 'nour_rites', GARDE = 12 * 36e5;      // un compte de tours commencé reste valable 12 heures

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// La ponctuation ne passe jamais seule à la ligne, et « al-Marwa » ne se coupe pas : les mots restent les mêmes
const lier = s => s.replace(/« /g, '«\u00a0').replace(/ (?=[»;:!?ﷺ])/g, '\u00a0').replace(/-(?=\p{L})/gu, '-\u2060');
const borne = (x, a, b) => Math.min(b, Math.max(a, x));
const icone = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONES = {
  fermer: icone('<path d="M6 6l12 12M18 6 6 18"/>'), liste: icone('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'), lien: icone('<path d="M14 5h5v5M19 5l-9 9M17 14v4a1.500 1.500 0 0 1-1.500 1.500h-9A1.500 1.500 0 0 1 5 18V9a1.500 1.500 0 0 1 1.500-1.500h4"/>'),
  gauche: icone('<path d="m15 5-7 7 7 7"/>'), droite: icone('<path d="m9 5 7 7-7 7"/>'), non: icone('<path d="M7 7l10 10M17 7 7 17"/>')
};
// ── DONNÉES ───────────────────────────────────────
const lire = n => N.lire(new URL(N.chemin(`assets/rites/${n}.json`), BASE));
const feuille = n => new Promise((ok, non) => {
  const url = new URL(n, BASE).href; let l = [...document.querySelectorAll('link[rel=stylesheet]')].find(e => e.href === url); if (l?.sheet) return ok();
  if (!l) { l = document.createElement('link'); l.rel = 'stylesheet'; l.href = url; document.head.append(l); } l.addEventListener('load', ok); l.addEventListener('error', () => { l.remove(); non(new Error(n)); });
});
let moteur = null, leve = false; const prets = new Map();
const volume = () => moteur ||= import(new URL('assets/maquette.js', BASE).href).then(m => m.creerMaquette).catch(e => { moteur = null; console.error('[rites] 3D', e); return null; });
// Langue des textes du guide : celle de l'app, ou sa première langue de secours tant qu'ils ne sont pas traduits
const ecrite = langue => N.disponible('rites', langue);
// Textes, sources, style et maquette. Peut être appelé en avance, dès que le doigt approche du bouton.
export function preparer(langue = 'fr') {
  langue = ecrite(langue); volume();
  if (!prets.has(langue)) prets.set(langue, Promise.all([lire('plan'), lire('sources'), lire(langue), feuille('coran.css'), feuille('hajj.css')]).catch(e => { prets.delete(langue); throw e; }));
  return prets.get(langue);
}

// ── MAQUETTE FIXE ── une image par lieu, pour les appareils sans 3D ; elles viennent de outils/rites/vues.cjs
let reperes = null;
function creerFixe(zone, { calme, surImage }) {
  let vue = '', cadre = { x: 0, y: 0, l: 1, h: 1 }, image = null;
  const place = () => { const [L, H] = reperes.taille, l = cadre.l, h = cadre.y + cadre.h + 30, e = Math.max(l / L, h / H); return { l, h, e, x: (l - L * e) / 2, y: (h - H * e) / 2 }; };
  const poser = i => { const p = place(); i.style.cssText = `left:${cadre.x}px;top:0;width:${p.l}px;height:${p.h}px`; };
  const o = {
    fixe: true, lieux: [], occupe: false, saisir() {}, tourner() {}, lacher() {}, compter() {}, venir() {}, dispose() { image?.remove(); },
    async vue(nom, { fin } = {}) {
      vue = nom; o.lieux = []; const i = new Image(); i.alt = ''; i.src = new URL(`assets/rites/vues/${nom}.webp`, BASE);
      try { [reperes] = await Promise.all([reperes || lire('vues/reperes'), i.decode()]); } catch (e) { return fin?.(); }
      if (vue !== nom) return; const avant = image, r = reperes.vues[nom]; image = i; poser(i); zone.prepend(i); avant?.remove(); if (!calme) i.animate([{ opacity: 0 }, { opacity: 1 }], 320);
      o.lieux = Object.keys(r.lieux); surImage(r); fin?.();
    },
    redimensionner(l, h, c) { cadre = c; if (image) poser(image); },
    point(k) { const p = place(), [L, H] = reperes.taille, [x, y] = reperes.vues[vue].lieux[k]; return { x: cadre.x + p.x + x * L * p.e, y: p.y + y * H * p.e }; }
  };
  return o;
}

// ── GUIDE ─────────────────────────────────────────
let E = null;                                              // guide ouvert

export async function ouvrirRites({ langue: choisie = 'fr', L }) {
  if (E) return; const langue = ecrite(choisie);
  const mots = { titre: L.rites.titre, fermer: L.fermer, attente: L.attente, panne: L.panne, encore: L.encore }, rtl = N.rtl(langue), arabe = langue === 'ar', rendreLeFocus = document.activeElement, calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const garder = (() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } })();
  const noter = o => { Object.assign(garder, o); try { localStorage.setItem(CLE, JSON.stringify(garder)); } catch (e) {} };
  const R = document.createElement('section');
  Object.assign(R, { id: 'rites', className: 'cr hj', dir: rtl ? 'rtl' : 'ltr', lang: langue }); R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', mots.titre);
  R.style.cssText = 'position:fixed;inset:0;z-index:250;background-color:#D5DCD5';
  E = { R }; document.body.append(R);
  const autour = [...document.body.children].filter(e => e !== R && !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && e.id !== 'toast');
  autour.forEach(e => { e.inert = true; });
  const teinte = document.querySelector('meta[name=theme-color]'), couleur = teinte?.content;

  const dire = (s, v) => N.dire(langue, s, v), chiffre = n => N.chiffres(langue, n);
  // « Homme : », « Femme : » en tête de phrase : on trouve d'un regard ce qui nous concerne
  let qui = null; const texte = s => lier(esc(s)).replace(qui, '$1<b>$2$3</b>');
  let plan, src, t, u, maq = null, format = null, observateur = null, vie = null, fini = false;
  let guide = '', rang = 0, pile = [], haut = false, bas = .5, cache = 0, ouvreur = null;      // pile : ce qui est ouvert dans le panneau, le dernier au-dessus
  const $ = s => R.querySelector(s), attendre = d => new Promise(f => setTimeout(f, d)), pas = () => plan[guide]?.[rang], fiche = (g, i) => t.guides[g].etapes[i];

  function fermer() {
    if (fini) return; fini = true;
    removeEventListener('popstate', retour); removeEventListener('keydown', touche, true); observateur?.disconnect(); vie?.abort();
    R.classList.remove('vu'); autour.forEach(e => { e.inert = false; }); if (teinte) teinte.content = couleur;
    setTimeout(() => { maq?.dispose(); R.remove(); E = null; }, 260);
    if (history.state?.rites) history.back();
    (rendreLeFocus?.getClientRects().length && rendreLeFocus !== document.body ? rendreLeFocus : document.querySelector('.menu-btn'))?.focus?.({ preventScroll: true });
  }
  // « Retour » : referme ce qui est ouvert, puis revient aux deux guides, puis quitte
  function reculer() { if (pile.length) panneau(pile.slice(0, -1)); else if (guide) seuil(); else return fermer(); return true; }
  function retour() { if (reculer()) history.pushState({ rites: 1 }, ''); }
  history.pushState({ rites: 1 }, ''); addEventListener('popstate', retour);

  // ── Ossature ──
  async function demarrer() {
    vie?.abort(); vie = new AbortController(); let creer;
    R.innerHTML = `<p class="cr-etat" style="position:absolute;inset:0;display:grid;place-content:center;color:#536460">${esc(mots.attente)}</p>`; R.classList.add('vu');
    try { [[plan, src, t], creer] = await Promise.all([preparer(langue), Promise.race([volume(), attendre(9000)]), document.fonts.load('16px "Readex Pro"')]); } catch (e) { return panne(e); }
    if (fini) return; u = t.ui; qui = new RegExp(`(^|[.。۔।] ?)(${u.qui.join('|')})(\\s*[:：])`, 'g');
    R.innerHTML = `
      <div class="hj-defile">
        <div class="hj-scene"><div class="hj-lieux"></div></div>
        <article class="hj-papier" inert><div class="hj-page"></div><nav class="hj-bas"><button class="cr-clair" data-cr="precedente"></button><button class="cr-plein" data-cr="suivante"></button></nav></article>
      </div>
      <header class="cr-haut">
        <button class="cr-b" data-cr="fermer">${ICONES.fermer}<span>${esc(mots.fermer)}</span></button>
        <button class="cr-b hj-liste" data-cr="etapes" aria-expanded="false">${ICONES.liste}<span>${esc(u.liste)}</span></button>
        <p class="cr-ou" aria-live="polite"><strong></strong><span></span></p>
      </header>
      <div class="hj-seuil"><h2>${esc(u.titre)}</h2><p>${esc(u.sous)}</p>${langue === choisie ? '' : `<p class="hj-secours" lang="${choisie}" dir="${N.rtl(choisie) ? 'rtl' : 'ltr'}">${esc(N.dire(choisie, L.pasTraduit, { l: L.langues[choisie], m: L.langues[langue] }))}</p>`}<div class="hj-guides"></div><button class="cr-discret" data-cr="sources">${esc(u.sources)}</button></div>
      <p class="cr-geste">${esc(u.tour)}</p>
      <section class="cr-panneau" aria-labelledby="hjTitre" inert><div class="cr-ptete"><button class="cr-poignee" data-cr="taille" aria-label="${esc(u.taille)}"></button><button class="cr-b hj-retour" data-cr="reculer" hidden>${ICONES[rtl ? 'droite' : 'gauche']}<span>${esc(u.retour)}</span></button><h2 id="hjTitre" tabindex="-1"></h2><button class="cr-b" data-cr="masquer">${esc(u.masquer)}</button></div><div class="cr-corps"><div class="hj-contenu"></div></div></section>`;
    entrees(); mesurer(); monter(creer); observateur = new ResizeObserver(ajuster); observateur.observe(R);
    gestes($('.hj-scene')); tirer($('.cr-ptete')); $('.hj-defile').addEventListener('scroll', lecture, { passive: true });
    if (maq.fixe || calme || leve) regarder(true); else { leve = true; R.classList.add('aube'); maq.redimensionner(format.l, format.h, cadre()); maq.vue('aube', { saut: true }); requestAnimationFrame(() => { if (!fini && !guide) maq.vue('seuil', { duree: 3000, tracer: true, fin: inviter }); }); }
    $('.hj-guide').focus({ preventScroll: true });
  }
  function panne(e) {
    if (fini) return; console.error('[rites]', e);
    R.innerHTML = `<div class="cr-etat" style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;padding:32px;text-align:center"><p>${esc(mots.panne)}</p><button data-cr="relancer" style="min-height:48px;padding:0 22px;border:0;border-radius:10px;background:#32665C;color:#fff">${esc(mots.encore)}</button><button data-cr="fermer" style="min-height:44px;padding:0 16px;border:0;background:none">${esc(mots.fermer)}</button></div>`;
    R.querySelector('button').focus();
  }
  const entrees = () => { $('.hj-guides').innerHTML = ['omra', 'hajj'].map(g => { const x = t.guides[g], n = garder[g] | 0; return `<button class="hj-guide" data-cr="guide" data-g="${g}"><span><b>${esc(x.titre)}</b><small>${esc(n ? dire(u.reprendre, { n: n + 1 }) : x.sous)}</small></span>${ICONES[rtl ? 'gauche' : 'droite']}<i style="--p:${n ? (n + 1) / plan[g].length : 0}"></i></button>`; }).join(''); };

  // ── Mise en page ── téléphone : la maquette en haut, la feuille glisse dessus. Écran large : la feuille d'un côté, la maquette de l'autre
  function mesurer() {
    const l = R.clientWidth, h = R.clientHeight, large = l >= 900 || (l > h && h < 560), col = large ? Math.round(Math.min(560, l * (l < 900 ? .54 : .46))) : l;
    format = { l, h, large, col, s: large ? 0 : Math.round(borne(h * .43, 220, 460)) }; R.classList.toggle('large', large);
    for (const k of ['l', 'h', 's', 'col']) R.style.setProperty('--' + k, format[k] + 'px');
    format.hb = $('.cr-haut').offsetHeight; R.style.setProperty('--hb', format.hb + 'px');
  }
  // Où la maquette se tient dans l'écran ; vu : jusqu'où elle est visible
  function cadre() {
    const { l, h, large, col, s, hb } = format;
    if (large) { const w = guide ? col : $('.hj-seuil').offsetWidth; return { x: rtl ? 0 : w, y: guide ? 0 : hb * .4, l: l - w, h: guide ? h : h - hb * .4 }; }
    const b = guide ? s : h - $('.hj-seuil').offsetHeight + 34; return { x: 0, y: hb - 8, l, h: b - hb + 8, vu: guide ? s + 30 : h };
  }
  function ajuster() {
    if (fini || !maq || R.clientWidth === format.l && R.clientHeight === format.h) return;
    mesurer(); maq.redimensionner(format.l, format.h, cadre()); if (noms.length) disposer(); if (pile.length) placerPanneau(); lecture();
  }
  function monter(creer) {
    maq?.dispose(); $('.hj-scene canvas')?.remove(); maq = null; const zone = $('.hj-scene'), options = { pixels: devicePixelRatio || 1, calme, surImage };
    if (creer) {
      const toile = document.createElement('canvas'); toile.setAttribute('role', 'img'); toile.setAttribute('aria-label', u.maquette); zone.prepend(toile);
      try { maq = creer(toile, options); toile.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!fini && toile.isConnected) { monter(null); regarder(true); } }); } catch (e) { toile.remove(); }
    }
    R.classList.toggle('fixe', !maq); maq ||= creerFixe(zone, options);
  }
  // À chaque image : la couleur du ciel gagne la page, les noms suivent la maquette
  let ciel = '', repos = 0;
  function surImage(a) {
    const f = a.heure?.fond, c = f ? '#' + f.getHexString() : a.fond;
    if (c !== ciel) { ciel = c; R.style.setProperty('--fond', c); R.classList.toggle('nuit', f ? .2126 * f.r + .7152 * f.g + .0722 * f.b < .2 : !!a.nuit); if (teinte) teinte.content = c; }
    if (noms.length && maq && !maq.occupe) { placer(); clearTimeout(repos); repos = setTimeout(() => { if (!fini && noms.length && !maq.occupe) disposer(); }, 200); }
  }
  function regarder(saut) {
    noms = []; $('.hj-lieux').classList.remove('vu'); const n = guide && pas().compteurs ? compte() : [];
    maq.redimensionner(format.l, format.h, cadre(), !saut); maq.vue(guide ? pas().vue : 'seuil', { saut, fin: nommer });
    for (const k of Object.keys(t.compteurs)) maq.compter(k, n[pas()?.compteurs?.indexOf(k)] || 0, false);
    if (guide === 'omra' && garder.m) maq.venir(garder.m, false);
    if (calme && !maq.fixe) $('.hj-scene canvas').animate([{ opacity: .3 }, { opacity: 1 }], 240);
  }

  // ── Noms posés sur la maquette ──
  let noms = [];
  function nommer() {
    if (fini || !guide) return; const z = $('.hj-lieux');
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
      n.choix = essais.map(o => ({ dx: o.dx, d: o.s < 0 ? -o.e - n.h : o.e, prix: o.prix + (o.s === sens ? 0 : .5) })).map(o => ({ ...o, z: [debut(n, c, o.dx), n.p.y + o.d, n.l, n.h, n] }))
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
      n.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; n.e.classList.toggle('dessous', !dessus); n.e.style.setProperty('--fil', Math.max(0, dessus ? -n.d - n.h : n.d) + 'px'); n.e.firstChild.style.transform = `translate(${(debut(n, c, n.dx) - x).toFixed(1)}px,${n.d.toFixed(1)}px)`;
    }
  }
  function inviter() {                                     // au seuil, les deux premières fois seulement
    if (fini || guide || pile.length || (garder.g | 0) > 1 || maq.fixe || !matchMedia('(pointer:coarse)').matches) return;
    noter({ g: (garder.g | 0) + 1 }); const g = $('.cr-geste'), c = cadre(); g.style.left = c.x + c.l / 2 + 'px'; g.style.top = c.y + c.h - 52 + 'px'; g.classList.add('vu'); setTimeout(() => $('.cr-geste')?.classList.remove('vu'), 3800);
  }

  // ── Étapes ──
  function ouvrir(g) {
    guide = g; $('.cr-geste').classList.remove('vu'); R.classList.remove('aube'); R.classList.add('ouvert'); $('.hj-seuil').inert = true; $('.hj-papier').inert = false; etape(borne(garder[g] | 0, 0, plan[g].length - 1), true);
  }
  function seuil() {
    guide = ''; panneau([]); R.classList.remove('ouvert', 'lu'); $('.hj-papier').inert = true; $('.hj-seuil').inert = false; $('.hj-defile').scrollTop = 0; entrees(); regarder(); $('.hj-guide').focus({ preventScroll: true });
  }
  async function etape(n, premiere) {
    rang = n; noter({ [guide]: n }); const g = guide;
    if (!premiere && !calme) { R.classList.add('change'); await attendre(140); if (fini || rang !== n || guide !== g) return; }
    const x = fiche(guide, n), fin = n === plan[guide].length - 1, fleche = s => ICONES[s ? 'droite' : 'gauche'];
    $('.hj-page').innerHTML = `<div class="hj-fil" aria-hidden="true">${plan[guide].map((_, i) => `<i${i <= n ? ' class="on"' : ''}></i>`).join('')}</div><h2 tabindex="-1">${lier(esc(x.t))}</h2>
      <dl class="hj-ou"><div><dt>${esc(u.ou)}</dt><dd>${texte(x.ou)}</dd></div><div><dt>${esc(u.quand)}</dt><dd>${texte(x.q)}</dd></div></dl>
      ${pas().compteurs ? '<div class="hj-compte"></div>' : ''}${contenu(guide, n)}${fin ? `<p class="hj-voeu">${lier(esc(t.guides[guide].fin))}</p>` : ''}<p class="cr-credit">${esc(u.echelle)}${N.LANGUES[langue].point || '.'}${arabe ? '' : ' ' + esc(u.traduit)}</p>`;
    dessinerCompte();
    $('.cr-ou strong').textContent = t.guides[guide].titre; $('.cr-ou span').textContent = dire(u.etape, { n: n + 1, m: plan[guide].length });
    $('.hj-bas [data-cr=precedente]').innerHTML = `${fleche(rtl)}<span>${esc(n ? u.precedente : u.guides)}</span>`; $('.hj-bas [data-cr=suivante]').innerHTML = `<span>${esc(fin ? u.terminer : u.suivante)}</span>${fin ? '' : fleche(!rtl)}`;
    remonter(); R.classList.remove('change'); regarder(); editions(); $('.hj-page h2').focus({ preventScroll: true });
  }
  const suivante = () => { if (rang < plan[guide].length - 1) etape(rang + 1); else { noter({ [guide]: 0, c: Object.fromEntries(Object.entries(garder.c || {}).filter(([k]) => !k.startsWith(guide + '/'))) }); seuil(); } };
  const precedente = () => (rang ? etape(rang - 1) : seuil());

  // La feuille redescend et découvre la maquette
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
    if (p.lieux) h += section(u.lequel, `<ul class="hj-choix">${p.lieux.map(k => `<li><button data-cr="venir" data-k="${k}" aria-pressed="${garder.m === k}"><b>${esc(t.lieux[k][0])}</b><small>${esc(t.lieux[k][1])}</small></button></li>`).join('')}</ul>`);
    if (x.d?.length) h += section(u.dis, x.d.map((moment, i) => {
      const [k, s] = p.d[i], [son, sens] = (t.paroles?.[k] || []).map(y => y.split('\n'));
      return `<div class="hj-parole"><p class="hj-moment">${texte(moment)}</p>${src.paroles[k].split('\n').map((l, j) => `<p class="hj-ar" lang="ar" dir="rtl">${esc(l)}</p>${son?.[j] ? `<p class="hj-son">${lier(esc(son[j]))}</p>` : ''}${sens ? leSens(sens[j]) : ''}`).join('')}${puces([s])}</div>`;
    }).join(''));
    if (x.n.length) h += section(u.savoir, `<ul class="hj-notes">${x.n.map((s, i) => `<li><p>${texte(s)}</p>${revoir(p.voir_n?.[i])}${Array.isArray(p.n[i]) ? puces(p.n[i]) : `<span class="hj-avis">${esc(u[p.n[i]])}</span>`}</li>`).join('')}</ul>`);
    return h;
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
    if (sens) maq.compter(l[i], n[i], sens > 0); else l.forEach(k => maq.compter(k, 0, false)); if ($('.hj-defile').scrollTop > format.s * .3) remonter();
  }
  // Le miqat choisi : son chemin vers La Mecque se dessine sur la maquette
  function venir(k) { noter({ m: k }); R.querySelectorAll('.hj-choix button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); maq.venir(k); }

  // ── Panneau ── étapes, source, lieu, rappel
  function panneau(l) {
    const avant = pile.length; pile = l; const p = $('.cr-panneau'), v = l.at(-1); p.inert = !v; R.classList.toggle('panneau', !!v); $('.hj-liste').setAttribute('aria-expanded', v?.[0] === 'etapes');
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
      ? `<p class="hj-degre">${esc(h.p ? dire(u.selon, { d: u[h.d], p: t.juges[h.p] }) : u.sahih)}</p><a class="cr-clair" href="https://sunnah.com/${h.r}:${h.u || h.n}" target="_blank" rel="noopener">${ICONES.lien}<span>${esc(u.ouvrir)}</span></a><p class="cr-credit">${esc(u.traduit)}</p>`
      : src.traducteurs[langue] ? `<p class="cr-credit">${esc(dire(u.traduction, { t: src.traducteurs[langue] }))}</p>` : '';
    if (!h) policeCoran(); return [reference(l[0]), `<div class="hj-extraits">${l.map(extrait).join('<hr>')}</div>${pied}`];
  }
  const sources = () => [u.sources, `<div class="hj-methode">${u.methode.map(p => `<p>${texte(p)}</p>`).join('')}<div class="hj-parole">${extrait('exemple')}${puces(['exemple'])}</div></div>`];
  const policeCoran = () => { if ([...document.fonts].some(f => f.family.replace(/"/g, '') === 'Coran')) return; const f = new FontFace('Coran', `url(${new URL('assets/coran/UthmanicHafs-v-3.0.ttf', BASE)})`); document.fonts.add(f); f.load().then(() => { if (!fini && pile.length) placerPanneau(); }, () => document.fonts.delete(f)); };

  // ── Gestes ── on tourne la maquette en glissant de côté ; de haut en bas, la page défile
  function gestes(z) {
    let q = null;
    z.addEventListener('pointerdown', e => { if (e.button || q || e.target.closest('button')) return; q = { id: e.pointerId, x: e.clientX, y: e.clientY, t: e.timeStamp, pris: false, souris: e.pointerType === 'mouse' }; });
    z.addEventListener('pointermove', e => {
      if (!q || e.pointerId !== q.id) return; const dx = e.clientX - q.x, dy = e.clientY - q.y;
      if (!q.pris) { if (Math.hypot(dx, dy) < 6) return; if (!q.souris && Math.abs(dy) > Math.abs(dx)) { q = null; return; } q.pris = true; try { z.setPointerCapture(e.pointerId); } catch (x) {} maq.saisir(); $('.cr-geste').classList.remove('vu'); }
      maq.tourner(dx, q.souris ? dy : 0, e.timeStamp - q.t); q.x = e.clientX; q.y = e.clientY; q.t = e.timeStamp;
    });
    const lever = e => { if (!q || e.pointerId !== q.id) return; if (q.pris) maq.lacher(e.timeStamp - q.t > 90); q = null; }; z.addEventListener('pointerup', lever); z.addEventListener('pointercancel', lever);
    // Au seuil, sur ordinateur : la maquette montre le guide que la souris désigne
    let attente = 0; const montrer = v => { clearTimeout(attente); attente = setTimeout(() => { if (!fini && !guide && !maq.fixe && !calme) maq.vue(v); }, 160); };
    if (matchMedia('(hover:hover)').matches) { $('.hj-guides').addEventListener('pointerover', e => { const b = e.target.closest('.hj-guide'); if (b) montrer(b.dataset.g === 'hajj' ? 'seuilhajj' : 'seuil'); }); $('.hj-guides').addEventListener('pointerleave', () => montrer('seuil')); }
  }
  function touche(e) {
    if (e.key === 'Escape') { e.stopPropagation(); return reculer(); }
    if (e.key === 'Tab') return cercle(e);
    if (!guide || pile.length || e.altKey || e.ctrlKey || e.metaKey) return; const s = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[e.key];
    if (s > 0 && rang < plan[guide].length - 1 || s < 0 && rang) { e.preventDefault(); etape(rang + s); }
  }
  function cercle(e) {                                     // la tabulation reste dans le guide
    const l = [...R.querySelectorAll('button,a[href]')].filter(b => !b.disabled && !b.closest('[inert]') && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden'); if (!l.length) return;
    const i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); }
  }
  addEventListener('keydown', touche, true);
  R.addEventListener('click', e => {
    const b = e.target.closest('[data-cr]'); if (!b) return; const d = b.dataset, dedans = b.closest('.cr-panneau');
    const montrer = (...v) => { if (!dedans && !pile.length) ouvreur = b; panneau(dedans ? [...pile, v] : [v]); };
    ({ fermer, relancer: demarrer, guide: () => ouvrir(d.g), suivante, precedente, guides: seuil, etape: () => { panneau([]); etape(+d.n); }, etapes: () => (pile.at(-1)?.[0] === 'etapes' ? panneau([]) : montrer('etapes')),
      source: () => montrer('source', d.k), sources: () => montrer('sources'), lieu: () => { if (pas()?.lieux?.includes(d.k)) venir(d.k); montrer('lieu', d.k); }, voir: () => montrer('voir', d.g, d.n), venir: () => { venir(d.k); remonter(); },
      compter: () => compter(1), annuler: () => compter(-1), recommencer: () => compter(0), masquer: () => panneau([]), reculer, taille: () => { haut = !haut; placerPanneau(); } })[d.cr]?.();
  });

  await demarrer();
}
