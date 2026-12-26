// memoire.js — « Mémoriser » : apprendre des versets un par un, puis les réviser au bon moment.
// Chargé seulement à l'ouverture. Texte, traduction et récitation viennent du lecteur du Coran (coran.js) : rien n'est écrit ni récité par une machine.
// Règles : memoire-calcul.js. Progression : memoire-garde.js. Apparence : arabe.css, complétée par memoire.css.
import './langues.js';
import { sommaire, passage, sens as sensPublie } from './coran.js';
import { creerLecture, creerSuiveur } from './coran-voix.js';
import * as C from './memoire-calcul.js';
import * as G from './memoire-garde.js';
const N = globalThis.NOUR_LANGUES, BASE = new URL('./', import.meta.url), COURTES = [1, 112, 113, 114, 108, 103];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  fermer: ico('<path d="M6 6l12 12M18 6 6 18"/>'), suite: ico('<path d="m9 5 7 7-7 7"/>'), juste: ico('<path d="m5 12.500 4.500 4.500L19 7.500"/>'), plus: ico('<path d="M12 5v14M5 12h14"/>'),
  voix: ico('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="onde" d="M15.500 9a4.200 4.200 0 0 1 0 6"/><path class="onde" d="M18 6.500a7.800 7.800 0 0 1 0 11"/>'), stop: ico('<rect x="7" y="7" width="10" height="10" rx="1.500"/>')
};
const feuille = f => new Promise((ok, non) => { if (document.querySelector(`link[href$="${f}"]`)) return ok(); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL(f, BASE).href; l.onload = ok; l.onerror = () => { l.remove(); non(new Error(f)); }; document.head.append(l); });
const plier = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u0652\u0670]/g, '').replace(/[^\p{L}\p{N}]/gu, '');

let ouvert = null;
export async function ouvrirMemoire({ langue: choisie = 'fr', L, toast, entree }) {
  if (ouvert) return; ouvert = true;
  const rendreLeFocus = entree.focus, R = document.createElement('section'), langue = N.disponible('memoire', choisie);
  Object.assign(R, { id: 'memoire', className: 'ap mm', dir: N.rtl(langue) ? 'rtl' : 'ltr', lang: langue }); R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', L.menu.memoire);
  R.style.cssText = 'position:fixed;inset:0;z-index:250;background:#FCFBF9'; document.body.append(R);
  const autour = [...document.body.children].filter(e => e !== R && !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && !/^(toast|sas)$/.test(e.id)); autour.forEach(e => { e.inert = true; });
  let fini = false, u, S, E = G.lire(), pile = [{ v: 'accueil' }], dessin = 0;
  const $ = s => R.querySelector(s), chiffre = n => N.chiffres(langue, n), dire = (t, v) => esc(N.dire(langue, t, v)), compter = (t, n) => esc(N.pluriel(langue, t, n)), jour = () => C.jourDe(), garder = () => { E = G.garder(E); };
  const lieu = r => S.situer(r), nomDe = r => S.sourates[lieu(r).s - 1].nom;

  function fermer() {
    if (fini) return; fini = true; son.arreter(); Parcours.retirer(entree.pas); entree.pret(); removeEventListener('keydown', touche, true);
    R.classList.remove('vu'); autour.forEach(e => { e.inert = false; }); setTimeout(() => { R.remove(); ouvert = null; }, 220);
    (rendreLeFocus?.getClientRects().length && rendreLeFocus !== document.body ? rendreLeFocus : document.querySelector('.menu-btn'))?.focus?.({ preventScroll: true });
  }
  // Chaque vue est un pas du parcours commun (index.html) ; dans une séance, chaque étape aussi
  const reculer = () => Parcours.reculer(), defaire = () => { pile.pop(); montrer(true); };
  const aller = v => { pile.at(-1).y = $('.ap-page')?.scrollTop || 0; pile.push(v); v.pas = Parcours.ouvrir({ d: { s: 1, x: { v: v.v, s: v.s, plus: v.plus } }, defaire }); montrer(); };
  // Revenir d'une étape remet la séance, et l'avis donné, comme juste avant
  function etapeSuivante(faire) {
    const v = pile.at(-1), avant = structuredClone({ file: v.file, i: v.i, e: v.e, recites: v.recites, vu: v.vu, indices: v.indices }), r = v.file[v.i].r, ancien = E.x[r]; let juge = false;
    (v.etapes ||= []).push(Parcours.ouvrir({ d: { s: 1, e: 1 }, defaire() { v.etapes.pop(); Object.assign(v, avant); if (juge) { E.x[r] = C.remettre(ancien, Date.now()); garder(); } montrer(true); } }));
    faire(v, () => { juge = true; }); montrer();
  }
  entree.fermer = fermer; addEventListener('keydown', touche, true);

  async function demarrer() {
    R.innerHTML = `<p class="ap-etat" role="status">${esc(L.attente)}</p>`; R.classList.add('vu');
    try { [S, u] = await Promise.all([sommaire(langue), N.lire(new URL(N.chemin(`assets/memoire/textes/${langue}.json`), BASE)), feuille('arabe.css'), feuille('memoire.css')]); } catch (e) { panne(demarrer); return entree.pret(); }
    if (fini) return;
    // Page rechargée : les vues reprennent leur place ; une séance repart du verset en cours, ce qui a été jugé est gardé
    let coupe = null; for (const p of entree.suite.splice(0)) if (Parcours.a(p)) { if (p.d.e) { coupe ||= p; continue; } pile.push({ ...p.d.x, pas: p }); p.defaire = defaire; }
    if (coupe) Parcours.retirer(coupe);
    R.innerHTML = `<header class="ap-haut">${Parcours.bouton(esc(L.retour), 'data-ap="reculer"')}<h1></h1><button class="ap-b" data-ap="fermer" aria-label="${esc(L.fermer)}">${I.fermer}</button></header><main class="ap-page" tabindex="-1"></main>`;
    await montrer(); entree.pret();
    if (G.nuage()) G.synchroniser().then(() => { E = G.lire(); if (pile.length === 1 && !fini) montrer(true); }).catch(() => {});
  }
  function panne(encore) { const e = $('.ap-page') || R; e.innerHTML = `<div class="ap-etat"><p>${esc(L.panne)}</p><button class="ap-plein" data-ap="encore">${esc(L.encore)}</button>${e === R ? `<button class="ap-clair" data-ap="fermer">${esc(L.fermer)}</button>` : ''}</div>`; R.encore = encore; }
  async function montrer(retourne) {
    son.arreter(); const moi = ++dessin, ici = pile.at(-1), p = $('.ap-page'); let h;
    const attendre = setTimeout(() => { if (moi === dessin) p.innerHTML = `<p class="ap-etat" role="status">${esc(L.attente)}</p>`; }, 250);
    try { h = await vues[ici.v](ici); } catch (e) { clearTimeout(attendre); if (moi === dessin && !fini) panne(() => montrer(retourne)); return; }
    clearTimeout(attendre); if (moi !== dessin || fini) return;
    $('.ap-haut h1').textContent = ici.v === 'sourate' ? S.sourates[ici.s - 1].nom : ici.v === 'choisir' ? u.ajouter : L.menu.memoire;
    p.innerHTML = `<div class="ap-col mm-${ici.v}">${h}</div>`; if (ici.v === 'choisir' && ici.q) filtrer(ici.q); boutonVoix(); p.scrollTop = retourne ? ici.y || 0 : 0; p.focus({ preventScroll: true });
  }

  // ── VUES ──
  const choix = (cle, liste, actuel) => `<div class="mm-choix" role="group" aria-labelledby="mm-${cle}">${liste.map(n => `<button data-ap="regler" data-k="${cle}" data-n="${n}" aria-pressed="${n === actuel}">${chiffre(n)}</button>`).join('')}</div>`;
  const rythme = () => `<h2 id="mm-rythme">${esc(u.rythme)}</h2>${choix('rythme', C.RYTHMES, E.r.rythme)}`;
  const jauge = (n, m) => `<span class="ap-avance" aria-hidden="true"><i style="width:${Math.round(n / m * 100)}%"></i></span>`;
  const titrePassage = ({ d, f }) => { const a = lieu(d), s = S.sourates[a.s - 1]; return { s, titre: s.nom + (f - d + 1 === s.v ? '' : ` · \u2066${chiffre(a.a)}-${chiffre(a.a + f - d)}\u2069`) }; };
  const vues = {
    accueil() {
      E = G.lire(); const P = C.passages(E), j = jour(), rev = C.aReviser(E, j).length, neufs = C.nouveaux(E, j).length, reste = C.nouveaux(E, j, 1).length, quand = C.prochaine(E); let tete;
      if (!P.length) tete = `<section class="mm-tete"><p class="ap-intro">${esc(u.intro)}</p><button class="ap-plein" data-ap="choisir">${esc(u.choisir)}</button></section>`;
      else if (rev || neufs) tete = `<section class="mm-tete"><p class="mm-jour">${[rev && compter(u.revisions, rev), neufs && compter(u.nouveaux, neufs)].filter(Boolean).map(x => `<span>${x}</span>`).join('')}</p><button class="ap-plein" data-ap="seance">${esc(u.seance)}</button></section>`;
      else tete = `<section class="mm-tete"><span class="ap-coche">${I.juste}</span><h2>${esc(u.fini)}</h2>${quand === null ? '' : `<p class="ap-aide">${dire(u.prochaine, { d: N.date(langue, C.dateDe(quand)) })}</p>`}${reste ? `<button class="ap-clair" data-ap="seance" data-plus="1">${esc(u.plus)}</button>` : ''}</section>`;
      const liste = P.length ? `<h2>${esc(u.programme)}</h2>${P.map(p => { const { s, titre } = titrePassage(p), n = C.appris(E, p), m = p.f - p.d + 1; return `<button class="ap-porte mm-passage" data-ap="sourate" data-s="${s.n}"><span class="mm-nom" lang="ar" dir="rtl">${esc(s.ar)}</span><span><strong>${esc(titre)}</strong><small>${dire(u.avance, { n, m })}</small>${jauge(n, m)}</span>${I.suite}</button>`; }).join('')}<button class="ap-clair" data-ap="choisir">${I.plus}${esc(u.ajouter)}</button>
        <section>${rythme()}<h2 id="mm-fois">${esc(u.ecoutes)}</h2>${choix('fois', C.ECOUTES, E.r.fois)}</section>
        <section><button class="mm-bascule" data-ap="nuage" role="switch" aria-checked="${!!G.nuage()}"><span>${esc(u.compte)}</span><i></i></button><p class="ap-aide">${esc(u.compteAide)}</p></section>` : '';
      return `${G.sansMemoire ? `<p class="mm-avis" role="alert">${esc(u.sansMemoire)}</p>` : ''}${tete}${liste}<p class="ap-aide mm-limite">${esc(u.limite)}</p>`;
    },
    choisir(v) {
      const ligne = s => `<li data-cles="${esc(plier(`${s.n} ${s.nom} ${s.sens} ${s.ar}`))}"><button class="ap-porte" data-ap="sourate" data-s="${s.n}"><span class="mm-num">${chiffre(s.n)}</span><span><strong>${esc(s.nom)}</strong><small>${s.sens ? esc(s.sens) + ' · ' : ''}${compter(u.versets, s.v)}</small></span>${langue === 'ar' ? '' : `<span class="mm-nom" lang="ar" dir="rtl">${esc(s.ar)}</span>`}</button></li>`;
      return `<label class="mm-cherche"><span>${esc(u.chercher)}</span><input type="search" autocomplete="off" enterkeyhint="search" value="${esc(v.q || '')}"></label>
        <div class="mm-courtes"><h2>${esc(u.courtes)}</h2><ul>${COURTES.map(n => ligne(S.sourates[n - 1])).join('')}</ul></div><h2 class="mm-toutes">${esc(u.toutes)}</h2><ul class="mm-liste">${S.sourates.map(ligne).join('')}</ul><p class="mm-rien" role="status" hidden>${esc(u.rien)}</p>`;
    },
    sourate(v) {
      const s = S.sourates[v.s - 1], P = C.passages(E).filter(p => lieu(p.d).s === v.s), opts = x => Array.from({ length: s.v }, (_, i) => `<option value="${i + 1}"${i + 1 === x ? ' selected' : ''}>${chiffre(i + 1)}</option>`).join('');
      v.a = Math.min(v.a || 1, s.v); v.b = Math.min(v.b || s.v, s.v);
      const entiere = P.find(p => p.d === s.d && p.f === s.d + s.v - 1), finie = entiere && C.appris(E, entiere) === s.v;      // déjà au programme en entier : il ne reste qu'à dire ce qu'on connaît
      return `<section class="mm-tete"><p class="mm-grandnom" lang="ar" dir="rtl">${esc(s.ar)}</p><p class="ap-aide">${s.sens ? esc(s.sens) + ' · ' : ''}${compter(u.versets, s.v)}</p></section>
        ${P.length ? `<h2>${esc(u.programme)}</h2>${P.map(p => { const n = C.appris(E, p), m = p.f - p.d + 1; return `<section class="mm-deja"><strong>${esc(titrePassage(p).titre)}</strong><small>${dire(u.avance, { n, m })}</small>${jauge(n, m)}${v.retire === p.id ? `<p role="alert">${esc(u.retirerAide)}</p><div class="mm-deux"><button class="ap-clair" data-ap="garderPassage">${esc(u.annuler)}</button><button class="ap-clair mm-mal" data-ap="retirerOui" data-id="${p.id}">${esc(u.retirerOui)}</button></div>` : `<button class="ap-lien" data-ap="retirer" data-id="${p.id}">${esc(u.retirer)}</button>`}</section>`; }).join('')}` : ''}
        ${finie ? '' : `<section><div class="mm-deux"><label>${esc(u.duVerset)}<select data-borne="a">${opts(v.a)}</select></label><label>${esc(u.auVerset)}<select data-borne="b">${opts(v.b)}</select></label></div>${entiere ? '' : `${rythme()}<button class="ap-plein" data-ap="apprendre">${esc(u.apprendre)}</button>`}<button class="ap-clair" data-ap="connais">${esc(u.connais)}</button></section>`}`;
    },
    async seance(v) {
      if (!v.file) { const j = jour(); v.file = [...(v.plus ? [] : C.lotDuJour(E, j).map(r => ({ r, g: 'revoir' }))), ...C.nouveaux(E, j, v.plus ? E.r.rythme : undefined).map(r => ({ r, g: 'neuf' }))]; v.i = 0; v.recites = 0; commencer(v); }
      const x = v.file[v.i];
      if (!x) { const quand = C.prochaine(E); return `<div class="ap-carte ap-fin"><span class="ap-coche">${I.juste}</span><h2>${esc(u.bravo)}</h2>${v.recites ? `<p>${compter(u.bilan, v.recites)}</p>` : ''}${quand === null ? '' : `<p class="ap-aide">${dire(u.prochaine, { d: N.date(langue, C.dateDe(Math.max(quand, jour()))) })}</p>`}<button class="ap-plein" data-ap="revenir">${esc(u.accueil)}</button></div>`; }
      const { s, a } = lieu(x.r), avant = a > 1, [ici, av] = await Promise.all([passage(`${s}:${a}`, langue), avant ? passage(`${s}:${a - 1}`, langue) : null]);
      v.mots = C.mots(ici.versets[0].arabe); v.enchainer = avant && C.su(E, x.r - 1);
      const cache = v.vu || v.e === 'ecouter' ? [] : C.caches(v.mots.length, v.e), par = v.e !== 'cache1' && v.e !== 'cache2'; v.restent = cache.filter(i => !v.indices.includes(i));
      const texte = `<p class="mm-verset" lang="ar" dir="rtl">${v.mots.map((m, i) => (v.restent.includes(i) ? mot(m, i, par) : `<span class="mm-m">${esc(m)}</span>`)).join(' ')} ${ici.versets[0].numero}</p>`;
      const total = v.file.length, ecoute = `<button class="ap-voix" data-ap="ecouter"></button><p class="mm-panne" role="alert" hidden>${esc(u.sansVoix)}</p>`, sens = langue === 'ar' ? '' : `<details class="mm-sens"><summary>${esc(u.sens)}</summary>${sensPublie(ici, { langue, L })}</details>`;
      const contexte = v.e === 'enchainer' ? `<p class="mm-verset" lang="ar" dir="rtl">${v.vu ? `${esc(av.versets[0].arabe)} ${av.versets[0].numero}` : C.mots(av.versets[0].arabe).map(m => mot(m, -1, true)).join(' ') + ' ' + av.versets[0].numero}</p>`
        : v.e === 'coeur' || v.e === 'reviser' ? (avant ? `<div class="mm-avant"><small>${esc(u.avant)}</small><p class="mm-verset" lang="ar" dir="rtl">${esc(av.versets[0].arabe)} ${av.versets[0].numero}</p></div>` : `<p class="mm-debut">${esc(u.debut)}</p>`) : '';
      const juge = (k, t) => `<button class="ap-clair mm-${k}" data-ap="juger" data-k="${k}">${esc(t)}</button>`, suite = `<button class="ap-plein" data-ap="continuer">${esc(u.continuer)}</button>`;
      const bas = v.e === 'ecouter' || v.e === 'cache1' || v.e === 'cache2' ? suite : !v.vu ? `${v.e === 'enchainer' ? '' : `<button class="ap-clair" data-ap="indice">${esc(u.indice)}</button>`}<button class="ap-plein" data-ap="verifier">${esc(u.montrer)}</button>` : v.e === 'enchainer' ? suite : `<p id="mm-q">${esc(u.question)}</p><div class="mm-avisd" role="group" aria-labelledby="mm-q">${juge('revoir', u.revoir)}${juge('hesite', u.hesite)}${juge('su', u.su)}</div>`;
      return `${jauge(v.i, total)}<div class="mm-ou"><strong>${esc(nomDe(x.r))} · ${dire(u.verset, { n: a })}</strong><span>${chiffre(v.i + 1)} / ${chiffre(total)}</span></div><div class="ap-carte"><h2>${esc(u.etapes[{ cache1: 'cacher', cache2: 'cacher' }[v.e] || v.e])}</h2>${v.e === 'ecouter' ? ecoute : ''}${contexte}${texte}
        ${cache.length && !par ? `<p class="ap-aide">${esc(u.toucher)}</p>` : ''}${v.e === 'ecouter' ? sens : v.vu && v.e !== 'enchainer' ? ecoute + sens : ''}</div>
        <div class="mm-bas">${bas}</div>${v.e === 'ecouter' && S.recitation ? `<p class="ap-source">${dire(u.recitateur, { n: langue === 'ar' ? S.recitation.nom.ar : S.recitation.nom.autres })} · <a href="${esc(S.recitation.lien)}" target="_blank" rel="noopener">${esc(S.recitation.source)}</a></p>` : ''}`;
    }
  };
  // Un mot caché garde sa place ; de mémoire, il ne se touche pas : « Montrer le mot suivant » suit l'ordre
  const mot = (m, i, fixe) => (fixe ? `<span class="mm-cache"><span aria-hidden="true">${esc(m)}</span></span>` : `<button class="mm-cache" data-ap="mot" data-i="${i}" aria-label="${esc(u.motCache)}"><span aria-hidden="true">${esc(m)}</span></button>`);
  function filtrer(q) { const k = plier(q), l = [...R.querySelectorAll('.mm-liste li')]; let n = 0; l.forEach(e => { e.hidden = !e.dataset.cles.includes(k); if (!e.hidden) n++; }); $('.mm-courtes').hidden = $('.mm-toutes').hidden = !!k; $('.mm-rien').hidden = n > 0; }

  // ── SÉANCE ──
  function commencer(v) { const x = v.file[v.i]; v.e = x?.g === 'revoir' ? 'reviser' : 'ecouter'; v.vu = false; v.indices = []; }
  const passer = v => { v.i++; commencer(v); };
  function continuer() {
    etapeSuivante(v => {
      const x = v.file[v.i]; v.vu = false; v.indices = [];
      if (v.e === 'enchainer') return passer(v);
      if (x.g === 'encore') { v.e = 'reviser'; return; }                       // un oubli : on le réécoute, puis on le récite de nouveau
      const l = C.etapes(v.mots.length, false); v.e = l[l.indexOf(v.e) + 1];
    });
  }
  function juger(avis) {
    etapeSuivante((v, noterJuge) => {
      const x = v.file[v.i], r = x.r;
      if (x.g === 'neuf' && avis === 'revoir') return commencer(v);            // pas encore appris : le même verset, depuis l'écoute
      if (x.g !== 'encore') { E.x[r] = C.juger(E.x[r], avis, jour(), Date.now()); noterJuge(); garder(); }
      if (avis === 'revoir') v.file.push({ r, g: 'encore' }); else v.recites++;
      if (x.g === 'neuf' && v.enchainer) { v.e = 'enchainer'; v.vu = false; v.indices = []; } else passer(v);
    });
  }
  const redessiner = () => { const y = $('.ap-page').scrollTop; pile.at(-1).y = y; return montrer(true); };

  // ── ÉCOUTE ── la même récitation contrôlée que le lecteur du Coran, autant de fois que choisi
  let tour = 0, relance = 0, voulu = -1; const audio = document.createElement('audio'); audio.preload = 'auto';
  // Le mot récité se teinte, dès que le verset est visible en entier
  const suiveur = creerSuiveur({ audio, verset: r => lieu(r), combien: r => (voulu === r && !$('.mm-cache') ? pile.at(-1).mots?.length || 0 : 0), montrer(r, i) { R.querySelectorAll('.mm-m').forEach((m, k) => m.classList.toggle('dit', k === i - 1)); } });
  const lecture = creerLecture({ audio, verset: r => lieu(r), adresse: (g, r) => S.son(r), mode: 'ar', pause: true, sur(e) {
    suiveur.sur(e); if (voulu < 0) return;
    if (e.etat === 'attente' || e.etat === 'fin') { if (++tour < fois()) relance = setTimeout(() => lecture.ecouter(voulu), 800); else voulu = -1; }
    if (e.etat === 'absent' || e.etat === 'panne') voulu = -2;
    if (e.etat === 'pause') voulu = -1;
    boutonVoix();
  } });
  const fois = () => (pile.at(-1).e === 'ecouter' ? E.r.fois : 1);
  const son = { arreter() { clearTimeout(relance); voulu = -1; tour = 0; if (lecture.etat.r >= 0) lecture.arreter(); }, jouer(r) { this.arreter(); voulu = r; lecture.ecouter(r); boutonVoix(); } };
  function boutonVoix() {
    const b = $('[data-ap=ecouter]'); if (!b) return; const joue = voulu >= 0, m = fois(), t = !joue ? u.ecouter : u.arreter;
    b.classList.toggle('joue', joue); b.classList.toggle('plein', pile.at(-1).e === 'ecouter' && !joue); b.innerHTML = `${joue ? I.stop : I.voix}<span>${esc(t)}</span>${m > 1 ? `<small>${joue ? dire(u.ecouteN, { n: Math.min(tour + 1, m), m }) : `× ${chiffre(m)}`}</small>` : ''}`; $('.mm-panne').hidden = voulu !== -2;
  }

  // ── GESTES ──
  const viser = s => $(s)?.focus({ preventScroll: true });
  const gestes = {
    fermer, reculer, encore: () => R.encore?.(), choisir: () => aller({ v: 'choisir' }), sourate: b => aller({ v: 'sourate', s: +b.dataset.s }), seance: b => aller({ v: 'seance', plus: b.dataset.plus ? 1 : undefined }),
    regler(b) { E.r = { ...E.r, [b.dataset.k]: +b.dataset.n, t: Date.now() }; garder(); redessiner().then(() => viser(`[data-k=${b.dataset.k}][data-n="${b.dataset.n}"]`)); },
    apprendre: () => inscrire(C.ajouter), connais: () => inscrire((e, d, f, t) => C.connaitre(e, d, f, jour(), t)),
    retirer(b) { pile.at(-1).retire = b.dataset.id; redessiner().then(() => viser('[data-ap=garderPassage]')); }, garderPassage() { pile.at(-1).retire = null; redessiner(); },
    retirerOui(b) { pile.at(-1).retire = null; C.retirer(E, b.dataset.id, Date.now()); garder(); redessiner(); },
    revenir() { Parcours.retirer(pile[1].pas); pile = [pile[0]]; montrer(); },
    ecouter() { const v = pile.at(-1); if (voulu >= 0) { son.arreter(); boutonVoix(); } else son.jouer(v.file[v.i].r); },
    mot(b) { b.replaceWith(document.createTextNode(b.textContent)); pile.at(-1).indices.push(+b.dataset.i); },
    indice() { const v = pile.at(-1); v.indices.push(v.restent[0]); if (v.restent.length === 1) v.vu = true; redessiner().then(() => { viser('[data-ap=indice]'); const m = $('.mm-cache'), b = $('.mm-bas'); if (m && m.getBoundingClientRect().bottom > b.getBoundingClientRect().top) m.scrollIntoView({ block: 'center' }); }); },
    verifier() { pile.at(-1).vu = true; redessiner(); }, continuer, juger: b => juger(b.dataset.k),
    async nuage(b) {
      const oui = !G.nuage(); b.disabled = true;
      try { if (!(await G.compte())) { toast(u.compteSans); } else { await G.choisirNuage(oui); if (oui) toast(u.compteOk); } } catch (e) { toast(u.compteNon); }
      if (!fini && pile.length === 1) { await redessiner(); viser('[data-ap=nuage]'); }
    }
  };
  function inscrire(faire) {
    const v = pile.at(-1), d = S.sourates[v.s - 1].d; let a = v.a, b = v.b; if (a > b) [a, b] = [b, a];
    faire(E, d + a - 1, d + b - 1, Date.now()); garder(); toast(u.ajoute); gestes.revenir();
  }
  R.addEventListener('click', e => { const b = e.target.closest('[data-ap]'); if (b && !b.disabled) gestes[b.dataset.ap]?.(b); });
  R.addEventListener('input', e => { if (e.target.type === 'search') { pile.at(-1).q = e.target.value; filtrer(e.target.value); } });
  R.addEventListener('change', e => { const k = e.target.dataset.borne; if (k) pile.at(-1)[k] = +e.target.value; });
  function touche(e) {
    if (R.inert) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return reculer(); }
    if (e.key !== 'Tab') return; const l = [...R.querySelectorAll('button,a[href],input,select,summary')].filter(b => !b.disabled && b.getClientRects().length); if (!l.length) return;
    const i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); }
  }
  await demarrer();
}
