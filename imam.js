// imam.js — L'Espace Imam : préparer le prêche du vendredi, le faire contrôler, le garder, l'imprimer et le lire au minbar.
// La structure, la durée et le document viennent d'imam-document.js ; la bibliothèque, d'imam-garde.js ; l'IA et les textes contrôlés, d'api/imam.js.
import * as D from './imam-document.js';
import * as G from './imam-garde.js';
import { TEXTE } from './coran-empreintes.js';
import { coderFiche, lireFiche, blocDe, ranger, separer, lireFichier } from './imam-plus.js';
const N = globalThis.NOUR_LANGUES, BASE = new URL('.', import.meta.url), CLE = 'nour_imam';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const borne = (x, a, b) => Math.min(b, Math.max(a, x)), deux = n => String(n).padStart(2, '0');
const S = d => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const I = {
  retour: S('<path d="M15 5l-7 7 7 7"/>'), suite: S('<path d="M9 5l7 7-7 7"/>'), fermer: S('<path d="M6 6l12 12M18 6L6 18"/>'), plume: S('<path d="M4 20l4-1L19 8l-3-3L5 16zM13.5 7.5l3 3"/>'),
  livres: S('<path d="M5 4h4v16H5zM9 4h4v16H9zM13.6 5l3.8-1 3.4 15-3.8 1z"/>'), loupe: S('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>'), cloche: S('<path d="M6 10a6 6 0 0 1 12 0c0 5 2 6 2 7H4c0-1 2-2 2-7M10 20.5h4"/>'),
  balance: S('<path d="M12 4v16M8 20h8M5 7h14M5 7l-2.6 6a2.8 2.8 0 0 0 5.2 0zM19 7l-2.6 6a2.8 2.8 0 0 0 5.2 0z"/>'), pdf: S('<path d="M12 4v11M7.5 11l4.5 4.5L16.5 11M5 20h14"/>'), qr: S('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 14v3M17 20h3M14 20v.1"/>'), minbar: S('<path d="M5 21v-4h4v-4h4V9h4M17 21V4l2-1.5L21 4v17M3 21h19"/>'),
  part: S('<path d="M12 15V4M8 7.5L12 3.5l4 4M5 12v8h14v-8"/>'), ok: S('<path d="M5 12.5l4.5 4.5L19 7"/>'), alerte: S('<path d="M12 4l9 16H3zM12 10v4.5M12 17.4v.1"/>'), haut: S('<path d="M6 15l6-6 6 6"/>'), bas: S('<path d="M6 9l6 6 6-6"/>'),
  plus: S('<path d="M12 5v14M5 12h14"/>'), poubelle: S('<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13M10.5 11v5.5M13.5 11v5.5"/>'), copie: S('<path d="M9 9h11v11H9zM15 9V4H4v11h5"/>'), sablier: S('<path d="M12 3a9 9 0 1 0 9 9"/>'), joue: S('<path d="M8 5l11 7-11 7z"/>'), stop: S('<path d="M8 5v14M16 5v14"/>')
};

// ── IDÉES ── selon le mois du calendrier islamique, puis à tour de rôle ; aucune IA
const DU_MOIS = { 1: ['achoura', 'sacres'], 7: ['sacres'], 8: ['avantRamadan'], 9: ['ramadan', 'coran'], 10: ['constance'], 11: ['sacres', 'hajj'], 12: ['dixJours', 'hajj'] };
const TOUTE_ANNEE = ['gratitude', 'patience', 'repentir', 'enfants', 'parents', 'sincerite', 'fraternite', 'generosite', 'coeur', 'demunis', 'priere', 'coran', 'parole', 'voisins', 'confiance', 'honnetete', 'audela', 'foyer', 'jeunesse', 'savoir', 'dhikr', 'pardonner'];
export function idees(iso, combien = 4) {
  const { m, j } = D.hegire(iso), semaine = Math.floor(D.jourDe(iso) / 6048e5); let l = DU_MOIS[m] || [];
  if (m === 9 && j >= 14) l = ['nuits', 'generosite']; if (m === 1 && j > 10) l = ['sacres']; if (m === 12 && j > 10) l = []; if (m === 7 && j > 20) l = ['avantRamadan', 'sacres']; if (m === 11 && j > 20) l = ['dixJours', 'hajj'];
  for (let i = 0; l.length < combien; i++) { const t = TOUTE_ANNEE[(semaine * 3 + i * 5) % TOUTE_ANNEE.length]; if (!l.includes(t)) l = [...l, t]; }
  return l.slice(0, combien);
}
const isoLocal = d => `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
export function vendredis(depuis = new Date(), n = 8) { const d = new Date(depuis.getFullYear(), depuis.getMonth(), depuis.getDate(), 12); d.setDate(d.getDate() + (5 - d.getDay() + 7) % 7); return Array.from({ length: n }, () => { const s = isoLocal(d); d.setDate(d.getDate() + 7); return s; }); }

// ── ÉTAT D'UN PRÊCHE ── toute modification annule la validation : elle porte sur un texte précis
export function empreinte(p) { let h = 0x811c9dc5; for (const c of JSON.stringify([p.titre, p.lang, D.TOUTES.map(s => (p.corps[s] || []).map(b => [b.k, b.x || b.ref, b.sens || '']))])) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0; return h.toString(16); }
const uni = s => s.replace(/\s+/g, ' ').trim();
const porte = (p, extrait) => { const e = uni(extrait || ''); if (e.length < 4) return null; for (const s of D.TOUTES) for (const b of p.corps[s]) if (uni(b.x || b.sens || '').includes(e)) return { s, b }; return null; };
const cite = (p, ref) => { if (ref) for (const s of D.TOUTES) for (const b of p.corps[s]) if (b.ref === ref) return { s, b }; return null; };
export const passage = (p, x) => porte(p, x.extrait) || cite(p, x.ref);
const CERTAINS = ['coranLibre', 'arabeLibre', 'inconnue'];   // constatés par programme : ils ne se gardent pas
// Un point tient tant que le passage visé est encore là ; un point sur tout le prêche tient jusqu'au contrôle suivant
export const pointsActifs = p => (p.controle?.points || []).filter(x => !x.vu && (x.trouve ? porte(p, x.extrait) : x.ref ? cite(p, x.ref) : true));
export const bloque = p => pointsActifs(p).some(x => x.gravite === 'bloquer');
export const estControle = p => p.controle?.empreinte === empreinte(p);
export const estValide = p => !!p.valide && p.valide === empreinte(p) && !bloque(p);
export const etat = p => (estValide(p) ? 'valide' : estControle(p) ? 'controle' : 'brouillon');

// ── RAPPELS ── un fichier d'agenda : heures locales de l'appareil, chaque semaine
const JOURS = { lundi: ['MO', 1], mercredi: ['WE', 3], jeudi: ['TH', 4], vendredi: ['FR', 5] };
export const RAPPELS = { lundi: [true, '20:00'], mercredi: [true, '20:00'], jeudi: [true, '20:00'], vendredi: [true, '09:00'] };
const SEMAINE = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
// perso : les rappels écrits par la personne, [texte, jour de 0 à 6, heure]
const cle = s => { let n = 5381; for (const c of s) n = (n * 33 ^ c.codePointAt(0)) >>> 0; return n.toString(36); };      // le même rappel garde le même nom dans l'agenda, même si un autre est retiré
export function agenda(choix, u, adresse, maintenant = new Date(), perso = []) {
  const net = s => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, '\\n'), plier = l => { const o = []; let x = '', n = 0; for (const c of l) { const t = new TextEncoder().encode(c).length; if (n + t > 73) { o.push(x); x = ' '; n = 1; } x += c; n += t; } return [...o, x].join('\r\n'); };
  const l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nour Islamia//Espace Imam//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:' + net(u.calendrier.nom)], tampon = maintenant.toISOString().replace(/[-:]|\.\d+/g, '');
  const l1 = [...Object.entries(JOURS).filter(([k]) => choix[k][0]).map(([k, [code, rang]]) => [k, code, rang, choix[k][1], u.rappels[k]]), ...perso.map(([t, j, h]) => ['perso-' + cle(t + j + h), SEMAINE[j], j, h, t])];
  for (const [k, code, rang, heure, texte] of l1) {
    const [h, m] = heure.split(':').map(Number), d = new Date(maintenant); d.setDate(d.getDate() + (rang - d.getDay() + 7) % 7); d.setHours(h, m, 0, 0); if (d <= maintenant) d.setDate(d.getDate() + 7);
    const jour = isoLocal(d).replace(/-/g, ''), titre = net(texte);
    l.push('BEGIN:VEVENT', `UID:nour-imam-${k}@nour-islamia`, 'DTSTAMP:' + tampon, `DTSTART:${jour}T${deux(h)}${deux(m)}00`, 'DURATION:PT15M', `RRULE:FREQ=WEEKLY;BYDAY=${code}`, 'SUMMARY:' + titre, 'URL:' + adresse, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:PT0M', 'DESCRIPTION:' + titre, 'END:VALARM', 'END:VEVENT');
  }
  return [...l, 'END:VCALENDAR'].map(plier).join('\r\n') + '\r\n';
}

// ── CHARGEMENT ──
const memo = new Map(), une = (k, f) => { if (!memo.has(k)) { const p = f(); memo.set(k, p); p.catch(() => memo.delete(k)); } return memo.get(k); };
const textes = l => { const c = N.disponible('imam', l); return une('t' + c, () => N.lire(new URL(N.chemin(`assets/imam/textes/${c}.json`), BASE))); };
const plus = l => { const c = N.disponible('plus', l); return une('p' + c, async () => (await N.lire(new URL(N.chemin(`assets/plus/${c}.json`), BASE))).imam); }, plan = () => une('plan', async () => (await N.lire(new URL('assets/plus/plan.json', BASE))).formation);
const formules = () => une('formules', () => N.lire(new URL('assets/imam/formules.json', BASE)));
// Les lettres du mushaf, sous le même nom que dans le lecteur du Coran
const police = () => une('police', async () => { if (![...document.fonts].some(f => /^"?Coran"?$/.test(f.family))) document.fonts.add(await new FontFace('Coran', `url(${new URL('assets/coran/UthmanicHafs-v-3.0.ttf', BASE)})`).load()); });
const image = f => une('i' + f, async () => { const i = new Image(); i.alt = ''; i.src = new URL('assets/imam/' + f, BASE).href; await i.decode(); return i; });
const style = () => une('style', async () => { const e = document.createElement('link'); e.rel = 'stylesheet'; e.href = new URL('imam.css', BASE).href; document.head.append(e); await new Promise((ok, non) => { e.onload = ok; e.onerror = () => { e.remove(); non(new Error('imam.css')); }; }); });

let ouvert = false;
// Avant même l'appui : textes, mise en page et première image de l'entrée
export const preparer = l => Promise.all([textes(N.disponible('imam', l)), formules(), plus(l), plan(), style(), image(`photos/mosquee${innerWidth > innerHeight ? '-large' : ''}-leger.webp`)]);
export async function ouvrirImam({ langue: choisie = 'fr', L, toast, entetes, ou, lireVerset, entree }) {
  if (ouvert) return; ouvert = true;
  const garde = (() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } })(), noter = o => { Object.assign(garde, o); try { localStorage.setItem(CLE, JSON.stringify(garde)); } catch (e) {} };
  const focus = entree.focus, R = document.createElement('section'), langue = N.disponible('imam', choisie), calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  Object.assign(R, { id: 'imam', className: 'im', dir: N.rtl(langue) ? 'rtl' : 'ltr', lang: langue }); R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', L.menu.imam);
  R.style.cssText = 'position:fixed;inset:0;z-index:250;background:#FCFBF9'; document.body.append(R);
  const autour = [...document.body.children].filter(e => e !== R && !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && !/^(toast|sas)$/.test(e.id)); autour.forEach(e => { e.inert = true; });
  let u, F, X, LECONS, T = {}, fini = false, pile = [ou ? { v: 'fiche', c: ou } : { v: 'seuil' }], dessin = 0, P = null, quitterVue = null, course = null, copiee = false;
  const $ = s => R.querySelector(s), $$ = s => [...R.querySelectorAll(s)], dire = (s, v) => N.dire(langue, s, v), minutes = s => N.pluriel(langue, u.minutes, D.minutes(s));
  const vue = () => pile.at(-1), defaire = () => { pile.pop(); montrer(true); };
  // Chaque vue est un pas du parcours commun (index.html). Ce qui en est gardé suffit à la rouvrir après un rechargement
  const net = v => ({ v: v.v === 'ecrire' ? 'creer' : v.v, s: v.s, citer: v.citer, q: v.q, f: v.f, k: v.k, id: P?.id });
  const aller = v => { vue().y = $('.im-page')?.scrollTop || 0; pile.push(v); v.pas = Parcours.ouvrir({ d: { s: 1, x: net(v) }, defaire }); montrer(); }, remplacer = v => { v.pas = vue().pas; pile[pile.length - 1] = v; montrer(); };
  const couper = n => { if (pile[n]) { Parcours.retirer(pile[n].pas); pile.length = n; } }, reculer = () => Parcours.reculer(); entree.fermer = fermer;

  function fermer() {
    if (fini) return; fini = true; course?.abort(); quitterVue?.(); Parcours.retirer(entree.pas); entree.pret(); removeEventListener('keydown', touche, true); if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    R.classList.remove('vu'); autour.forEach(e => { e.inert = false; }); setTimeout(() => { R.remove(); ouvert = false; }, 220);
    (focus?.getClientRects().length && focus !== document.body ? focus : document.querySelector('.menu-btn'))?.focus?.({ preventScroll: true });
  }
  function touche(e) {
    if (R.inert || document.querySelector('#accOverlay.open')) return;      // le compte est ouvert par-dessus
    if (vue().v === 'minbar' && quitterVue?.touche?.(e)) { e.preventDefault(); return; }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); reculer(); }
    if (e.key !== 'Tab') return; const l = $$('button,select,input,textarea,a[href],summary').filter(x => !x.disabled && x.getClientRects().length); if (!l.length) return;
    if (e.shiftKey && (document.activeElement === l[0] || !R.contains(document.activeElement))) { e.preventDefault(); l.at(-1).focus(); } else if (!e.shiftKey && (document.activeElement === l.at(-1) || !R.contains(document.activeElement))) { e.preventDefault(); l[0].focus(); }
  }
  addEventListener('keydown', touche, true);

  const compteConnu = Promise.race([G.compte().then(c => G.suis(c?.id)), new Promise(ok => setTimeout(ok, 4000))]).catch(() => {});

  // ── APPELS ──
  async function appel(corps, signal) {
    if (navigator.onLine === false) throw Object.assign(new Error('hors ligne'), { dit: u.erreurs.horsLigne });
    let r; try { r = await fetch('/api/imam', { method: 'POST', headers: await entetes(), body: JSON.stringify({ lang: langue, ...corps }), signal }); } catch (e) { if (signal?.aborted) throw e; throw Object.assign(e, { dit: u.erreurs.panneImam }); }
    if (r.ok) return r; const e = await r.json().catch(() => ({}));
    if (r.status === 401) { toast(e.error?.message || u.erreurs.compteImam); window.NourAccount?.needed?.(); throw Object.assign(new Error('compte'), { muet: true }); }
    throw Object.assign(new Error('HTTP ' + r.status), { dit: e.error?.message || u.erreurs.panneImam });
  }
  // Une ligne = un objet ; sans la ligne de fin, l'écriture est incomplète
  async function flux(corps, ligne, signal) {
    const r = await appel(corps, signal), lecteur = r.body.getReader(), dec = new TextDecoder(); let reste = '', complet = false;
    const lire = x => { if (!x.trim()) return; const o = JSON.parse(x); if (o.erreur) throw Object.assign(new Error('flux'), { dit: o.erreur }); if (o.fin) complet = true; else ligne(o); };
    for (;;) { const { done, value } = await lecteur.read(); if (done) break; const l = (reste + dec.decode(value, { stream: true })).split('\n'); reste = l.pop(); l.forEach(lire); }
    lire(reste); if (!complet) throw Object.assign(new Error('coupé'), { dit: u.ecriture.coupe });
  }
  const echec = e => { if (!e.muet && !fini && e.name !== 'AbortError') toast(e.dit || u.erreurs.panneImam); };
  const envoi = p => ({ titre: p.titre, sujet: p.sujet, public: p.public, contexte: p.contexte, date: p.date, duree: p.duree, rythme: p.rythme, lang: p.lang, corps: p.corps });
  const surs = new Map(), sur = t => surs.get(t) ?? t, vueSure = p => {
    const corps = Object.fromEntries(D.TOUTES.map(s => [s, (p.corps[s] || []).map(b => ({ ...b, ...(b.x && { x: sur(b.x) }), ...(b.sens && { sens: sur(b.sens) }) }))]));
    // Une copie fautive coupée entre deux paragraphes ne se reforme pas non plus à l'affichage (CORAN 04G)
    const l = joint ? D.TOUTES.flatMap(s => corps[s]).filter(b => b.x) : []; if (l.length) joint(l.map(b => b.x)).forEach((t, i) => { l[i].x = t; }); return { ...p, corps };
  };
  let joint = null;
  async function charger(p) {
    T[p.lang] = await textes(p.lang); joint ||= (await import('./coran-garde.js').catch(() => null))?.sansJointes;
    // Un verset gardé sur l'appareil est comparé au mushaf contrôlé ; s'il s'en écarte d'un signe, il est redemandé, jamais montré
    try { const m = await import('./coran.js'), avis = (await (await fetch(new URL(N.chemin(`langues/${N.disponible('textes', p.lang)}.json`), BASE))).json()).coran.retiree; p.refs ||= {};
      for (const k of Object.keys(p.refs)) if (k.startsWith('v|') && !(p.refs[k]?.ref === k.slice(2) && await m.conforme(p.refs[k]))) delete p.refs[k];
      // Les phrases écrites avant la protection : la vue, l'impression, le partage et le minbar montrent une copie contrôlée ; le texte de l'imam n'est pas modifié
      for (const s of D.TOUTES) for (const b of p.corps[s] || []) for (const c of ['x', 'sens']) if (b[c]) { const y = await m.proteger(b[c], p.lang, avis); surs.set(b[c], y.texte); }
    } catch (e) {      // contrôle impossible : rien n'est tenu pour vérifié
      for (const k of Object.keys(p.refs || {})) if (k.startsWith('v|')) delete p.refs[k];
      const g = await import('./coran-garde.js').catch(() => null); for (const s of D.TOUTES) for (const b of p.corps[s] || []) for (const c of ['x', 'sens']) if (b[c]) surs.set(b[c], g ? g.secours(b[c], { lang: p.lang, avis: '…' }) : /[\u0600-\u06ff]/.test(b[c]) ? '…' : b[c]);
    }
    // Prêche ancien, écrit quand les versets fixes étaient autres : leurs textes contrôlés sont redemandés
    if (D.TOUTES.some(s => p.corps[s].length) && D.manquantes(p, p.refs).length) try { Object.assign(p.refs, (await (await appel({ action: 'resoudre', preche: envoi(p) })).json()).refs); } catch (e) {}
    return p;
  }
  async function garder(p) { await G.garder(p); if (G.sansMemoire) toast(u.biblio.memoire); }
  // Ce que l'impression sans connexion demande : la feuille, ses marques et les polices de la langue
  const feuille = async l => { try { const autres = { bn: /bangla/, hi: /devanagari/, ur: /nastaliq/, fa: /vazirmatn/, ru: /onest/ }, x = await (await fetch(new URL('export.css', BASE))).text(); return ['export.css', 'assets/marque/nour-islamia-entete.svg', 'assets/marque/nour-islamia-rosace.svg', ...[...x.matchAll(/url\((assets\/fonts\/[^)]+)\)/g)].map(m => m[1]).filter(f => autres[l]?.test(f) || !/anek|nastaliq|nko|vazirmatn|onest/.test(f))]; } catch (e) { return []; } };
  const copier = async (l = P?.lang || langue) => { copiee = true; G.horsConnexion([langue], [...await feuille(l), 'imam.js', 'imam.css', 'imam-garde.js', 'imam-document.js', 'imam-plus.js', 'coran.js', 'coran-voix.js', 'coran-page.js', 'coran-garde.js', 'coran-empreintes.js', 'coran-citations.js', ...TEXTE.map((h, i) => `assets/coran/texte/${String(i + 1).padStart(2, '0')}.json?v=${h.slice(0, 12)}`), 'assets/plus/qrcode.js', N.chemin(`assets/plus/${N.disponible('plus', langue)}.json`), 'assets/plus/plan.json', 'salle.js', 'assets/imam/formules.json', ...['', '-large'].flatMap(x => [`assets/imam/photos/mosquee${x}.webp`, `assets/imam/photos/mosquee${x}-leger.webp`, ...['salle', 'objets'].map(n => `assets/imam/relief/mosquee${x}-${n}.webp`)]), 'assets/coran/UthmanicHafs-v-3.0.ttf', ...new Set([langue, l].flatMap(l => [N.chemin(`assets/imam/textes/${N.disponible('imam', l)}.json`), N.chemin(`langues/${N.disponible('textes', l)}.json`)]))]); };

  // ── MORCEAUX COMMUNS ──
  const haut = titre => `<header class="im-haut">${Parcours.bouton(esc(L.retour), 'data-im="retour"')}<h1>${esc(titre)}</h1><button class="im-b fin" data-im="fermer" aria-label="${esc(u.fermer)}">${I.fermer}</button></header>`;
  const page = (titre, contenu, plus = '') => `${haut(titre)}<div class="im-page" tabindex="-1"><div class="im-col ${plus}">${contenu}</div></div>`;
  const dates = iso => { const d = D.dates(iso, langue, u); return `<span>${esc(d.gregorien)}</span> <span class="im-heg">${esc(d.hegire)}</span>`; };
  const zone = p => `lang="${esc(p.lang)}" dir="${N.rtl(p.lang) ? 'rtl' : 'ltr'}"`;
  const pastille = p => { const e = etat(p); return `<span class="im-etat ${e}">${e === 'valide' ? I.ok : ''}${esc(u.etats[e])}</span>`; };
  const arabe = (t, c = '') => `<p class="im-ar ${c}" lang="ar" dir="rtl">${esc(t)}</p>`;
  // Une citation, telle qu'elle est lue : l'arabe, le sens, puis la référence
  function citation(b, p) {
    const tp = T[p.lang], x = b.k === 'd' ? F.formules[b.ref] : p.refs[D.cle(b)]; if (!x) return `<div class="im-c rouge"><p>${esc(u.points.inconnue)} (${esc(b.ref)})</p></div>`;
    const c = { ...b, ...(b.k === 'd' ? { f: x } : { r: x }) }, sens = p.lang === 'ar' ? '' : b.k === 'v' ? D.sensVerset(x, x.langue) : b.k === 'h' ? sur(b.sens) : tp.formules[b.ref];
    return `<div class="im-c ${b.k}">${arabe(b.k === 'v' ? D.arabeVerset(x) : b.k === 'h' ? `« ${x.t} »` : x.t, b.k === 'v' ? 'coran' : '')}${sens ? `<p class="im-sens${b.fixe ? ' petit' : ''}"${b.k === 'v' && x.langue !== p.lang ? ` lang="${esc(x.langue)}" dir="${N.rtl(x.langue) ? 'rtl' : 'ltr'}"` : ''}>${esc(sens)}</p>` : ''}<p class="im-lieu">${esc(D.lieu(c, p.lang, tp))}</p></div>`;
  }
  const bloc = (b, p) => (b.k === 'texte' ? `<p>${esc(sur(b.x))}</p>` : citation(b, p));

  // ── ENTRÉE ── la salle prend sa profondeur (salle.js)
  // Deux prises de vue de la même salle, en hauteur et en largeur ; vise : ce qui reste immobile et au milieu
  // Mesures prises sur les photos, en pixels : horizon et focale viennent des points de fuite des deux murs. Distances : voir salle.js.
  // murs : à gauche, place de l'angle, dans l'angle, à droite ; plafond : hauteur de l'œil ÷ hauteur au-dessus de l'œil ; niche : centre et rayons ;
  // marche : où elle est, de gauche à droite ; minbar : bord gauche, arête de devant, fond ; lustres : partages (petit | grand | minbar), puis distances
  const VUES_ENTREE = {
    hauteur: { f: 'mosquee', ratio: 3227 / 1500, vise: [.6, .6], pied: .652, horizon: 1921, focale: 2247, plafond: 1 / 15.25, murs: [90, 340, 81.5, 132], niche: [830, 1450, 170, 620], marche: [139, .042], minbar: [[738, 147], [945, 159], [1322, 126]], lustres: [265, 620, 130, 162], haut: 175 },
    largeur: { f: 'mosquee-large', ratio: 9 / 16, vise: [.55, .5], droite: true, horizon: 1057, focale: 1555, plafond: 1 / 10.8, murs: [111, 860, 69, 127], niche: [1290, 790, 130, 380], marche: [63, .047], minbar: [[1318, 117], [1490, 125], [1678, 101]], lustres: [885, 1200, 100, 126], haut: 0 }
  };
  async function seuil() {
    const V = VUES_ENTREE[innerWidth > innerHeight ? 'largeur' : 'hauteur'], RATIO = V.ratio, VISE = V.vise;
    R.innerHTML = `<div class="im-seuil"><div class="im-photo"><div><img class="leger" src="${new URL(`assets/imam/photos/${V.f}-leger.webp`, BASE)}" alt=""></div></div>
      ${Parcours.bouton(esc(L.retour), 'data-im="retour"')}
      <div class="im-entree"><span class="im-pour">${esc(u.seuil.pour)}</span><h1>${esc(u.titre)}</h1><p>${esc(u.seuil.phrase)}</p>${langue === choisie ? '' : `<p class="im-petit" lang="${choisie}">${esc(N.dire(choisie, L.pasTraduit, { l: L.langues[choisie], m: L.langues[langue] }))}</p>`}<button class="im-or" data-im="entrer">${esc(u.seuil.entrer)}${I.suite}</button></div></div>`;
    const S0 = $('.im-seuil'), photo = $('.im-photo'), plan = photo.firstChild, vie = new AbortController(), s = { signal: vie.signal }; let place, moteur = null, id = 0, age = 0, avant = 0, main = null, geste = performance.now();
    const cam = { x: 0, y: 0, z: 0 }, elan = { x: 0, y: 0 }, tire = { x: 0, y: 0 }, penche = { x: 0, y: 0, a: null, b: null };
    const poser = () => { const l = photo.clientWidth, h = photo.clientHeight, W = Math.max(l, h / RATIO), H = W * RATIO; place = { W, H }; plan.style.cssText = `left:${V.droite ? l - W : borne(l / 2 - VISE[0] * W, l - W, 0)}px;top:${borne(V.pied ? $('.im-entree').offsetTop - V.pied * H : h / 2 - VISE[1] * H, h - H, 0)}px;width:${W}px;height:${H}px`; if (moteur) rendre(); };
    let finesse = 2.5, lent = 0; const rendre = () => { const l = Math.min(2560, Math.round(place.W * Math.min(devicePixelRatio || 1, finesse))); moteur.dessiner(cam, l, Math.round(l * RATIO)); };
    // Une caméra lourde, sur rail : elle avance une fois à l'arrivée, puis respire à peine. Le doigt et l'inclinaison lui donnent une direction, jamais une position : rien ne colle au doigt
    function boucle(t) {
      id = 0; if (!moteur || !S0.isConnected || document.hidden) { avant = 0; return; }
      const reel = avant ? t - avant : 16, dt = Math.min(50, reel); avant = t; age += dt / 1000; const repos = !main && t - geste > 24e3, vague = repos ? 0 : borne(age / 6, 0, 1), k = 1 - Math.exp(-dt / 420), a = borne(age / 7, 0, 1);
      // Appareil lent : une image moins fine plutôt qu'un mouvement saccadé
      if (age > 1 && reel < 200) { lent += (reel - lent) * .05; if (lent > 45 && finesse > 1.25) { finesse = finesse > 2 ? 1.8 : 1.25; lent = 0; } }
      if (!main) { const m = Math.exp(-dt / 1800); tire.x *= m; tire.y *= m; }
      elan.x += (doux(tire.x + penche.x + Math.sin(age * .34) * .11 * vague, .34) - elan.x) * k; elan.y += (doux(tire.y + penche.y + Math.sin(age * .27 + 1) * .025 * vague, .07) - elan.y) * k;
      cam.x += (elan.x - cam.x) * k; cam.y += (elan.y - cam.y) * k; cam.z = 1.15 * a * a * a * (a * (6 * a - 15) + 10); rendre();
      if (repos && Math.abs(cam.x - penche.x) + Math.abs(cam.y - penche.y) < .002) avant = 0; else id = requestAnimationFrame(boucle);
    }
    const reveiller = () => { geste = performance.now(); if (moteur && !id) id = requestAnimationFrame(boucle); }, doux = (v, m) => m * Math.tanh(v / m);
    S0.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; main = { i: e.pointerId, x: e.clientX, y: e.clientY, a: tire.x, b: tire.y }; reveiller(); }, s);
    addEventListener('pointermove', e => { if (main?.i !== e.pointerId) return; tire.x = doux(main.a - (e.clientX - main.x) / photo.clientWidth * .5, .26); tire.y = doux(main.b - (e.clientY - main.y) / photo.clientHeight * .16, .06); reveiller(); }, s);
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (main?.i === e.pointerId) { main = null; reveiller(); } }, s);
    if (!calme && typeof DeviceOrientationEvent !== 'undefined' && !DeviceOrientationEvent.requestPermission) addEventListener('deviceorientation', e => {
      if (e.gamma == null || !moteur) return; const droit = !(screen.orientation?.angle % 180), g = droit ? e.gamma : e.beta, b = droit ? e.beta : e.gamma; penche.a ??= g; penche.b ??= b; penche.a += (g - penche.a) * .01; penche.b += (b - penche.b) * .01;
      const x = borne((g - penche.a) / 24, -1, 1) * .2, y = borne((b - penche.b) / 24, -1, 1) * .04; if (Math.abs(x - penche.x) + Math.abs(y - penche.y) > .006) { penche.x = x; penche.y = y; reveiller(); }
    }, s);
    addEventListener('resize', () => { if (V !== VUES_ENTREE[innerWidth > innerHeight ? 'largeur' : 'hauteur']) return montrer(); poser(); }, s); document.addEventListener('visibilitychange', () => { if (!document.hidden) reveiller(); }, s);
    quitterVue = () => { vie.abort(); cancelAnimationFrame(id); moteur?.dispose?.(); moteur = null; }; poser();
    const net = await image(`photos/${V.f}.webp`).catch(() => null); if (!net || !S0.isConnected) return; const i = net.cloneNode(); i.className = 'net'; plan.append(i); requestAnimationFrame(() => i.classList.add('la'));
    if (calme || globalThis.nourLeger) return; const [m, ...c] = await Promise.all([import(new URL('salle.js', BASE).href), ...['salle', 'objets'].map(n => image(`relief/${V.f}-${n}.webp`))]).catch(() => []); if (!m || !S0.isConnected) return;
    moteur = m.creerSalle(c, V); if (!moteur) return; rendre(); plan.append(moteur.toile); reveiller();
  }

  // ── ACCUEIL ──
  const porte = (action, ic, t, aide) => `<button class="im-porte" data-im="${action}"><span class="im-ic">${ic}</span><span><strong>${esc(t)}</strong><small>${esc(aide)}</small></span>${I.suite}</button>`;
  async function accueil() {
    const l = await G.tous(), iso = vendredis()[0], p = l.find(x => x.date === iso); if (vue().v !== 'accueil') return;
    R.innerHTML = page(u.titre, `<section class="im-jour"><h2>${esc(u.accueil.vendredi)}</h2><p class="im-date">${dates(iso)}</p>${p ? `<p class="im-sujet" ${zone(p)}>${esc(p.titre)}</p>${pastille(p)}<button class="im-or" data-im="ouvrir" data-id="${esc(p.id)}">${esc(u.accueil.reprendre)}</button><button class="im-lien" data-im="creer">${esc(u.accueil.preparer)}</button>` : `<button class="im-or" data-im="creer">${I.plume}${esc(u.accueil.preparer)}</button>`}</section>
      <section class="im-idees"><h2>${esc(u.accueil.idees)}</h2><div class="im-choix">${idees(iso).map(k => `<button data-im="idee" data-k="${k}">${esc(u.themes[k])}</button>`).join('')}</div></section>
      <nav class="im-portes">${porte('biblio', I.livres, u.accueil.preches, l.length ? N.pluriel(langue, u.nombrePreches, l.length) : u.accueil.prechesVide)}${porte('importer', I.part, X.importer, X.importerAide)}${porte('chercher', I.loupe, u.accueil.chercher, u.accueil.chercherAide)}${porte('rappels', I.cloche, u.accueil.rappels, u.accueil.rappelsAide)}${porte('formation', I.plume, X.formation, X.formationAide)}${porte('regles', I.balance, u.accueil.regles, u.accueil.reglesAide)}</nav>
      <p class="im-note">${esc(u.accueil.engagement)}</p>`);
  }

  // ── CRÉER ──
  const forme = () => ({ sujet: '', theme: '', duree: 15, public: 'tous', contexte: '', lang: N.offertes(false).includes(choisie) ? choisie : langue, ...garde.forme, date: vendredis().includes(garde.forme?.date) ? garde.forme.date : vendredis()[0] });
  const choix = (nom, l, actif) => `<div class="im-seg${l.length === 4 ? ' deux' : ''}" role="radiogroup" aria-label="${esc(u.creer[nom])}">${l.map(([v, t]) => `<label><input type="radio" name="${nom}" value="${v}"${String(v) === String(actif) ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div>`;
  function creer() {
    const f = forme(), v = vendredis();
    R.innerHTML = page(u.creer.titre, `<form class="im-forme" novalidate>
      <label class="im-q" for="imSujet">${esc(u.creer.sujet)}</label><textarea id="imSujet" name="sujet" rows="2" maxlength="300" dir="auto" placeholder="${esc(u.creer.sujetExemple)}">${esc(f.sujet)}</textarea>
      <details class="im-plus"${f.sujet ? '' : ' open'}><summary>${esc(u.creer.idees)}</summary><div class="im-choix">${idees(f.date, 8).map(k => `<button type="button" data-im="prendre" data-k="${k}">${esc(u.themes[k])}</button>`).join('')}</div></details>
      <label class="im-q" for="imDate">${esc(u.creer.date)}</label><select id="imDate" name="date">${v.map(d => { const x = D.dates(d, langue, u); return `<option value="${d}"${d === f.date ? ' selected' : ''}>${esc(x.gregorien)}</option>`; }).join('')}</select><p class="im-aide"><b id="imHegire">${esc(D.dates(f.date, langue, u).hegire)}</b><br>${esc(u.dateHegireAide)}</p>
      <p class="im-q">${esc(u.creer.duree)}</p>${choix('duree', [10, 15, 20].map(n => [n, N.pluriel(langue, u.minutes, n)]), f.duree)}
      <p class="im-q">${esc(u.creer.public)}</p>${choix('public', Object.entries(u.publics), f.public)}
      <label class="im-q" for="imLangue">${esc(u.creer.langue)}</label><select id="imLangue" name="lang">${N.offertes(false).filter(l => N.disponible('imam', l) === l).map(l => `<option value="${l}"${l === f.lang ? ' selected' : ''}>${esc(L.langues[l])}</option>`).join('')}</select>
      <label class="im-q" for="imContexte">${esc(u.creer.contexte)}</label><textarea id="imContexte" name="contexte" rows="2" maxlength="600" dir="auto" placeholder="${esc(u.creer.contexteExemple)}">${esc(f.contexte)}</textarea><p class="im-aide">${esc(u.creer.contexteAide)}</p>
      <button class="im-or" type="submit">${I.plume}${esc(u.creer.ecrire)}</button></form>`);
    const e = $('.im-forme'), lire = () => { const x = Object.fromEntries(new FormData(e)); noter({ forme: { ...x, duree: +x.duree, theme: garde.forme?.theme && u.themes[garde.forme.theme] === x.sujet.trim() ? garde.forme.theme : Object.keys(u.themes).find(k => u.themes[k] === x.sujet.trim()) || '' } }); return garde.forme; };
    $('#imDate').addEventListener('change', x => { $('#imHegire').textContent = D.dates(x.target.value, langue, u).hegire; });
    e.addEventListener('input', lire); e.addEventListener('submit', async x => {
      x.preventDefault(); const o = lire(); if (!o.sujet.trim()) { toast(u.creer.vide); $('#imSujet').focus(); return; }
      if (navigator.onLine === false) return toast(u.erreurs.horsLigne); if (await window.NourAccount?.needed?.()) return;
      ecrire({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), v: 1, cree: Date.now(), titre: '', rythme: garde.rythme || 'normal', ...o, sujet: o.sujet.trim(), contexte: o.contexte.trim(), corps: Object.fromEntries(D.TOUTES.map(s => [s, []])), refs: {} });
    });
  }

  // L'écran reste allumé (minbar, écriture) ; rend de quoi le relâcher, même si l'autorisation arrive après
  function eveiller(refus) {
    let verrou = null, laisse = false; const vie = new AbortController(), prendre = async () => { try { const v = await navigator.wakeLock.request('screen'); laisse ? v.release() : verrou = v; } catch (e) { refus?.(); } };
    prendre(); document.addEventListener('visibilitychange', () => { if (!document.hidden) prendre(); }, { signal: vie.signal }); return () => { laisse = true; vie.abort(); verrou?.release?.().catch(() => {}); };
  }

  // ── ÉCRITURE EN DIRECT ──
  async function ecrire(p) {
    const ici = { v: 'ecrire' }; remplacer(ici); await charger(p); course = null; const moi = ici.course = new AbortController(), la = () => !fini && vue() === ici, lacher = eveiller(); let partie = '', retires = 0; if (!la()) return lacher();
    R.innerHTML = page(u.ecriture.titre, `<div class="im-attente" role="status"><span class="im-tour">${I.sablier}</span><p><strong>${esc(u.ecriture.sources)}</strong><small>${esc(u.ecriture.patience)}</small></p></div><article class="im-texte vivant" ${zone(p)}></article><button class="im-clair" data-im="arreter">${esc(u.ecriture.arreter)}</button>`);
    const A = $('.im-texte'), dit = $('.im-attente strong'), ajouter = h => { if (!la()) return; const g = $('.im-page'), bas = g.scrollHeight - g.scrollTop - g.clientHeight < 160; A.insertAdjacentHTML('beforeend', h); if (bas) g.scrollTo({ top: g.scrollHeight, behavior: calme ? 'auto' : 'smooth' }); };
    try {
      await flux({ action: 'rediger', preche: envoi(p) }, o => {
        if (o.refs) p.refs = o.refs; if (o.etape) dit.textContent = o.etape === 'sources' ? u.ecriture.sources : u.ecriture.redaction; if (o.titre) { p.titre = o.titre; ajouter(`<h2>${esc(o.titre)}</h2>`); } if (o.retires) retires = o.retires;
        if (o.b) { p.corps[o.s].push(o.b); if (o.r) p.refs[D.cle(o.b)] = o.r; if (o.s !== partie) { partie = o.s; ajouter(`<h3>${esc(T[p.lang].parties[o.s])}</h3>`); } ajouter(`<div class="im-vient" data-r="${esc(o.b.ref || '')}">${bloc(o.b, p)}</div>`); }
        if (o.sens) { const b = p.corps[o.s].find(x => x.ref === o.ref); if (b) { b.sens = o.sens; const e = A.querySelector(`[data-r="${CSS.escape(o.ref)}"]`); if (e) e.innerHTML = bloc(b, p); } }
      }, moi.signal);
      // Parti voir autre chose pendant l'écriture : le prêche est enregistré et annoncé, sans rien remplacer à l'écran
      if (moi.signal.aborted) return; await compteConnu; await garder(p); copier(p.lang); if (!la()) return toast(`✓ ${p.titre}`, 5000);
      noter({ forme: { ...garde.forme, sujet: '', theme: '', contexte: '' } }); P = p; if (retires) toast(u.ecriture.retires); remplacer({ v: 'preche' });
    } catch (e) { if (moi.signal.aborted) return; echec(e); if (la()) remplacer({ v: 'creer' }); } finally { lacher(); }
  }

  // ── LE PRÊCHE ──
  const chrono = s => `${N.chiffres(langue, Math.floor(s / 60))}:${N.chiffres(langue, deux(Math.floor(s % 60)))}`;
  function controleHtml(p) {
    const l = pointsActifs(p), fait = p.controle, ok = estControle(p), bon = estValide(p), titre = x => u.points[x.code] || x.code, ia = x => !!x.raison;
    const carte = x => { const i = p.controle.points.indexOf(x), ici = passage(p, x); return `<li class="${x.gravite}"><b>${x.gravite === 'bloquer' ? I.alerte : ''}${esc(x.gravite === 'bloquer' ? u.controle.bloquer : u.controle.verifier)}${x.partie ? ` · ${esc(u.parties[x.partie])}` : ''}</b>${x.extrait && !x.ref ? `<q ${zone(p)}>${esc(x.extrait)}</q>` : ''}<p>${ia(x) ? `<strong>${esc(titre(x))}</strong> ${esc(x.raison)}` : esc(titre(x))}</p><span>${x.partie ? `<button class="im-lien" data-im="voir" data-i="${i}">${esc(u.controle.voir)}</button>` : ''}${ici ? `<button class="im-lien" data-im="oter" data-i="${i}">${esc(u.controle.retirer)}</button>` : ''}${CERTAINS.includes(x.code) ? '' : `<button class="im-lien" data-im="vu" data-i="${i}">${esc(u.controle.vu)}</button>`}</span></li>`; };
    if (bon) return `<section class="im-controle bon"><p class="im-ok">${I.ok}<strong>${esc(u.controle.valide)}</strong></p><button class="im-lien" data-im="devalider">${esc(u.controle.annuler)}</button></section>`;
    return `<section class="im-controle"><h2>${esc(u.controle.titre)}</h2><ol class="im-pas"><li class="ici">${esc(u.controle.un)}</li><li class="${ok ? 'fait' : ''}">${esc(u.controle.deux)}</li><li>${esc(u.controle.trois)}</li></ol>
      ${fait && !ok ? `<p class="im-aide">${esc(u.controle.change)}</p>` : ''}${ok && !l.length ? `<p class="im-ok">${I.ok}<span>${esc(u.controle.bien)}</span></p>` : ''}${l.length ? `<ul class="im-points">${l.map(carte).join('')}</ul>` : ''}
      ${ok ? '' : `<button class="im-plein" data-im="verifier">${esc(fait ? u.controle.encore : u.controle.bouton)}</button><p class="im-aide">${esc(u.controle.aide)}</p>`}
      ${ok ? `${bloque(p) ? `<p class="im-aide">${esc(u.controle.bloque)}</p>` : ''}<button class="im-plein" data-im="valider"${l.length ? ' disabled' : ''}>${esc(u.controle.valider)}</button><button class="im-lien" data-im="verifier">${esc(u.controle.encore)}</button>` : ''}</section>`;
  }
  function dureeHtml(p, d) {
    const l = D.derouler(p, p.refs, F).flat();
    return `<section class="im-duree"><h2>${esc(u.preche.duree)}<strong>${esc(minutes(d.total))}</strong></h2><div class="im-barre" aria-hidden="true">${l.map(x => `<i style="flex:${Math.max(4, d.parties[x.id])}" class="p-${x.id}"></i>`).join('')}</div>
      <details class="im-plus"><summary>${esc(u.khutba1)} ${esc(minutes(d.khutba[0]))} · ${esc(u.khutba2)} ${esc(minutes(d.khutba[1]))}</summary><dl>${l.map(x => `<dt>${esc(u.parties[x.id])}</dt><dd>${chrono(d.parties[x.id])}</dd>`).join('')}</dl><p class="im-aide">${esc(u.preche.dureeAide)}</p><p class="im-q">${esc(u.preche.rythme)}</p><div class="im-seg">${Object.entries(u.rythmes).map(([k, t]) => `<label><input type="radio" name="rythme" value="${k}"${k === p.rythme ? ' checked' : ''}><span>${esc(t)}</span></label>`).join('')}</div></details></section>`;
  }
  function preche() {
    const p = P, d = D.duree(p, p.refs, F, T[p.lang]), non = bloque(p) ? ' disabled' : '', K = D.derouler(p, p.refs, F), modifiable = id => D.TOUTES.includes(id);
    const partie = x => `<section class="im-partie" id="im-${x.id}"><h3><span>${esc(T[p.lang].parties[x.id])}</span>${modifiable(x.id) ? `<button class="im-mod" data-im="partie" data-s="${x.id}" aria-label="${esc(dire(u.preche.modifierPartie, { p: u.parties[x.id] }))}" lang="${langue}">${I.plume}<span>${esc(u.preche.modifier)}</span></button>` : `<small lang="${langue}">${esc(u.preche.fixe)}</small>`}</h3>${x.blocs.map(b => bloc(b, p)).join('')}</section>`;
    // Une partie vidée reste proposée, pour pouvoir la réécrire
    const complete = (k, i) => { const l = [...k]; for (const s of D.PARTIES[i]) if (!l.some(x => x.id === s)) { const suivantes = D.PARTIES[i].slice(D.PARTIES[i].indexOf(s) + 1), j = l.findIndex(x => suivantes.includes(x.id) || x.id === 'pardon' || (s !== 'conclusion' && x.id === 'invocations')); l.splice(j < 0 ? l.length : j, 0, { id: s, blocs: [] }); } return l; };
    R.innerHTML = page(u.precheVendredi, `<div class="im-tete"><textarea class="im-titre" rows="1" maxlength="200" ${zone(p)} aria-label="${esc(u.preche.modifierTitre)}">${esc(p.titre)}</textarea><p class="im-date">${dates(p.date)}</p>${pastille(p)}</div>
      <div class="im-actions"><button class="im-or" data-im="pdf"${non}>${I.pdf}${esc(u.preche.pdf)}</button><button class="im-plein" data-im="minbar"${non}>${I.minbar}${esc(u.preche.minbar)}</button>${non ? `<p class="im-aide rouge">${esc(u.controle.bloque)}</p>` : ''}</div>
      ${controleHtml(p)}${dureeHtml(p, d)}
      <article class="im-texte" ${zone(p)}>${K.map((k, i) => `<h2 class="im-kh">${esc(i ? T[p.lang].khutba2 : T[p.lang].khutba1)}</h2>${complete(k, i).map(partie).join('')}${i ? '' : `<p class="im-pause">${esc(T[p.lang].pause)}</p>`}`).join('')}</article>
      <div class="im-fin"><button class="im-clair" data-im="partager"${non}>${I.part}${esc(u.preche.partager)}</button><button class="im-clair" data-im="qr"${non}>${I.qr}${esc(X.qr)}</button><button class="im-clair" data-im="reutiliser">${I.copie}${esc(u.preche.reutiliser)}</button><button class="im-clair danger" data-im="supprimer" data-id="${esc(p.id)}">${I.poubelle}${esc(u.preche.supprimer)}</button></div>`);
    const t = $('.im-titre'); t.addEventListener('change', async () => { p.titre = uni(t.value).slice(0, 200) || p.titre; await garder(p); rafraichir(); }); t.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); t.blur(); } });
    $$('[name=rythme]').forEach(r => r.addEventListener('change', async () => { p.rythme = r.value; noter({ rythme: r.value }); await garder(p); const e = document.createElement('div'); e.innerHTML = dureeHtml(p, D.duree(p, p.refs, F, T[p.lang])); const o = $('.im-duree'); o.querySelector('h2').replaceWith(e.querySelector('h2')); o.querySelector('summary').replaceWith(e.querySelector('summary')); o.querySelector('dl').replaceWith(e.querySelector('dl')); }));
  }
  const rafraichir = async (d = 0) => { const y = $('.im-page')?.scrollTop || 0, a = document.activeElement?.dataset || {}; await montrer(true, y); if (a.im) { const i = a.i === undefined ? '' : `[data-i="${+a.i + d}"]`; ($(`[data-im="${a.im}"]${i}:not([disabled])`) || $(`${i || '.im-page'}`))?.focus?.({ preventScroll: true }); } };
  async function verifier(btn) {
    const p = P; btn.disabled = true; btn.classList.add('charge'); btn.textContent = u.controle.encours; const e = empreinte(p); course = new AbortController(); const moi = course;
    try { const r = await (await appel({ action: 'verifier', preche: envoi(p) }, moi.signal)).json(); p.controle = { t: Date.now(), empreinte: e, points: r.points.map(x => ({ ...x, trouve: !!porte(p, x.extrait) })) }; p.valide = ''; await garder(p); }
    catch (x) { if (!moi.signal.aborted) echec(x); } finally { if (course === moi) course = null; if (!fini && P === p && vue().v === 'preche') rafraichir(); }
  }
  async function pdf(btn) {
    const p = P; if (btn.disabled) return; btn.disabled = true; btn.classList.add('charge'); toast(u.preche.pdfAttente);
    try {
      if (navigator.onLine === false) throw new Error('hors ligne');
      const r = await fetch('/api/pdf', { method: 'POST', headers: await entetes(), body: JSON.stringify({ lang: p.lang, preche: { ...envoi(p), valide: estValide(p) } }), signal: AbortSignal.timeout?.(90000) });
      if (!r.ok || !/^application\/pdf/.test(r.headers.get('content-type') || '')) { const e = await r.json().catch(() => ({})); if (r.status === 401 || r.status === 429) { toast(e.error?.message || u.preche.pdfPanne); return; } throw new Error('HTTP ' + r.status); }
      telecharger(await r.blob(), 'application/pdf', `Jumu'a ${p.date} - ${p.titre.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').trim().slice(0, 80)}.pdf`); toast(u.preche.pdfPret);
    } catch (e) { toast(u.preche.pdfPanne); if (!$('[data-im=imprimer]')) btn.insertAdjacentHTML('afterend', `<button class="im-clair" data-im="imprimer">${esc(u.preche.imprimer)}</button>`); }
    finally { btn.disabled = false; btn.classList.remove('charge'); }
  }
  function telecharger(b, type, nom) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([b], { type })); a.download = nom; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }
  // Secours, aussi sans connexion : la même feuille, imprimée par l'appareil
  async function imprimer() {
    const p = P, w = open('', '_blank'); if (!w) return toast(u.preche.pdfPanne);
    // La fenêtre ouverte ne lit pas la copie gardée hors connexion : le style, les marques et les polices lui sont donnés
    const donner = async f => { try { const r = await fetch(new URL(f, BASE)); return r.ok ? URL.createObjectURL(await r.blob()) : ''; } catch (e) { return ''; } };
    const [css, entete, rosace] = await Promise.all([fetch(new URL('export.css', BASE)).then(r => r.text()).catch(() => ''), donner('assets/marque/nour-islamia-entete.svg'), donner('assets/marque/nour-islamia-rosace.svg')]);
    const polices = ['assets/coran/UthmanicHafs-v-3.0.ttf', ...(await feuille(p.lang)).filter(f => f.endsWith('.woff2'))], adresses = new Map(await Promise.all(polices.map(async f => [f, await donner(f)])));
    const style = css.replace(/url\((assets\/[^)]+)\)/g, (t, f) => `url(${adresses.get(f) || new URL(f, BASE).href})`);
    if (w.closed) return; w.document.write(D.documentPreche({ p: { ...vueSure(p), valide: estValide(p) }, refs: p.refs, F, u: T[p.lang], css: `<style>${style}</style>`, entete, rosace, imprimer: true })); w.document.close();
  }
  async function partager() { const p = P, text = D.texteSimple({ p: { ...vueSure(p), valide: estValide(p) }, refs: p.refs, F, u: T[p.lang] }); if (navigator.share) { try { await navigator.share({ title: p.titre, text }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(text); toast(u.preche.copie); } catch (e) { toast(u.panne); } }

  // ── MODIFIER UNE PARTIE ──
  let annuler = null;                                      // la dernière suppression ou réécriture peut être reprise
  function partie() {
    const p = P, s = vue().s, l = p.corps[s], bt = (a, ic, t, i, non) => `<button class="im-ib" data-im="${a}" data-i="${i}" aria-label="${esc(t)}" title="${esc(t)}"${non ? ' disabled' : ''}>${ic}</button>`;
    const outils = i => `<div class="im-outils">${bt('monter', I.haut, u.editer.monter, i, !i)}${bt('descendre', I.bas, u.editer.descendre, i, i === l.length - 1)}<button class="im-lien" data-im="enlever" data-i="${i}">${I.poubelle}${esc(u.editer.retirer)}</button></div>`;
    R.innerHTML = page(u.parties[s], `${annuler ? `<p class="im-reprise" role="status"><span>${esc(annuler.dit)}</span><button class="im-lien" data-im="annuler">${esc(annuler.bouton)}</button></p>` : ''}
      <div class="im-blocs">${l.map((b, i) => `<div class="im-bloc">${b.k === 'texte' ? `<textarea data-i="${i}" ${zone(p)} aria-label="${esc(u.editer.paragraphe)}" maxlength="6000">${esc(b.x)}</textarea>` : `<div class="im-texte" ${zone(p)}>${citation({ ...b, sens: '' }, p)}</div>${b.k === 'h' && p.lang !== 'ar' ? `<label class="im-q" for="imSens${i}">${esc(u.editer.sens)}</label><textarea id="imSens${i}" data-i="${i}" ${zone(p)} maxlength="3000">${esc(b.sens)}</textarea><p class="im-aide">${esc(u.editer.sensAide)}</p>` : ''}`}${outils(i)}</div>`).join('')}</div>
      <div class="im-ajouts"><button class="im-clair" data-im="paragraphe">${I.plus}${esc(u.editer.ajouterParagraphe)}</button><button class="im-clair" data-im="citer">${I.plus}${esc(u.editer.ajouterCitation)}</button></div>
      <section class="im-refaire"><h2>${esc(u.editer.refaire)}</h2><div class="im-choix">${['court', 'long', 'simple', 'autre'].map(k => `<button data-im="refaire" data-k="${k}">${esc(u.editer[k])}</button>`).join('')}</div></section>
      <button class="im-plein" data-im="terminer">${esc(u.editer.terminer)}</button>`);
    $$('textarea[data-i]').forEach(t => { const b = l[t.dataset.i], pousser = () => { t.style.height = 'auto'; t.style.height = t.scrollHeight + 4 + 'px'; }; pousser(); let delai = 0; t.addEventListener('input', () => { pousser(); b.k === 'texte' ? b.x = t.value : b.sens = t.value; clearTimeout(delai); delai = setTimeout(() => garder(p), 500); }); t.addEventListener('change', () => { clearTimeout(delai); garder(p); }); });
  }
  const changer = async (dit, bouton, f, d = 0) => { const s = vue().s, avant = JSON.parse(JSON.stringify(P.corps[s])); await f(P.corps[s]); annuler = dit ? { dit, bouton, s, avant } : null; await garder(P); await rafraichir(d); };
  async function refaire(btn) {
    const p = P, s = vue().s, neuf = []; $$('.im-refaire button').forEach(b => { b.disabled = true; }); btn.classList.add('charge'); course = new AbortController(); const moi = course, refs = {};
    try {
      await flux({ action: 'reprendre', partie: s, souhait: btn.dataset.k, preche: envoi(p) }, o => { if (o.b && o.s === s) { neuf.push(o.b); if (o.r) refs[D.cle(o.b)] = o.r; } if (o.sens) { const b = neuf.find(x => x.ref === o.ref); if (b) b.sens = o.sens; } }, moi.signal);
      if (fini || P !== p || vue().s !== s) return; if (!neuf.length) throw Object.assign(new Error('vide'), { dit: u.erreurs.panneImam });
      Object.assign(p.refs, refs); await changer(u.editer.refait, u.editer.revenir, () => { p.corps[s] = neuf; });
    } catch (e) { if (!moi.signal.aborted) { echec(e); if (!fini && vue().s === s) rafraichir(); } } finally { if (course === moi) course = null; }
  }

  // ── CHERCHER ──
  function chercher() {
    const v = vue();
    R.innerHTML = page(u.chercher.titre, `<form class="im-cherche" role="search"><label class="im-q" for="imQ">${esc(u.chercher.champ)}</label><div><input id="imQ" type="search" enterkeyhint="search" maxlength="200" dir="auto" autocomplete="off" value="${esc(v.q || '')}"><button class="im-plein" type="submit">${I.loupe}<span>${esc(u.chercher.bouton)}</span></button></div><p class="im-aide">${esc(u.chercher.exemple)}</p></form><div class="im-resultats" aria-live="polite"></div>`);
    const lang = v.citer ? P.lang : langue, Z = $('.im-resultats'), etiq = { lang, corps: {}, refs: {} };
    const rendre = r => {
      const X = [...r.versets.map(x => ['v', x.ref, x]), ...r.hadiths.map(x => ['h', x.i, x])], pris = v.citer ? new Set(D.TOUTES.flatMap(s => P.corps[s]).filter(b => b.ref).map(D.cle)) : new Set(); v.X = X; etiq.refs = Object.fromEntries(X.map(([k, ref, x]) => [k + '|' + ref, x])); T[lang] ||= u;
      const liste = (k, t) => { const l = X.filter(x => x[0] === k); return l.length ? `<h2>${esc(t)}</h2>${l.map(([, ref, x]) => `<article class="im-carte"><div class="im-texte" ${zone(etiq)}>${citation({ k, ref, sens: '' }, etiq)}</div>${k === 'v' && lang !== 'ar' && x.langue !== lang ? `<p class="im-aide">${esc(dire(u.chercher.remplace, { l: L.langues[lang], m: L.langues[x.langue] }))}</p>` : ''}${k === 'h' ? `<details class="im-plus"><summary>${esc(u.chercher.chaine)}</summary>${arabe(x.c, 'chaine')}</details>` : ''}${v.citer ? (pris.has(k + '|' + ref) ? `<p class="im-aide">${I.ok}${esc(u.chercher.deja)}</p>` : `<button class="im-clair" data-im="ajouter" data-k="${k}|${esc(ref)}">${I.plus}${esc(u.chercher.ajouter)}</button>`) : ''}</article>`).join('')}` : ''; };
      Z.innerHTML = X.length ? liste('v', u.chercher.versets) + liste('h', u.chercher.hadiths) + (r.hadiths.length && lang !== 'ar' ? `<p class="im-aide">${esc(u.chercher.sansTraduction)}</p>` : '') : `<p class="im-vide">${esc(r.horsRecueil ? u.chercher.horsRecueil : u.chercher.rien)}</p>`;
    };
    if (v.r) rendre(v.r);
    $('.im-cherche').addEventListener('submit', async e => {
      e.preventDefault(); const q = $('#imQ').value.trim(), b = $('.im-cherche button'); if (!q || b.disabled) return; b.disabled = true; Z.innerHTML = `<p class="im-vide" role="status"><span class="im-tour">${I.sablier}</span>${esc(u.chercher.attente)}</p>`; $('#imQ').blur();
      try { const r = await (await appel({ action: 'chercher', q, lang })).json(); if (vue() !== v) return; v.q = q; v.r = r; rendre(r); } catch (x) { if (vue() === v) { Z.innerHTML = ''; echec(x); } } finally { b.disabled = false; }
    });
    if (!v.r && matchMedia('(pointer:fine)').matches) $('#imQ').focus();
  }

  // ── BIBLIOTHÈQUE ──
  let supprime = null;
  async function biblio() {
    const v = vue(), l = await G.tous(); if (vue() !== v) return; const themes = [...new Set(l.map(p => p.theme || ''))].sort((a, b) => !a - !b);
    R.innerHTML = page(u.biblio.titre, `${supprime ? `<p class="im-reprise" role="status"><span>${esc(u.biblio.supprime)}</span><button class="im-lien" data-im="restaurer">${esc(u.editer.annule)}</button></p>` : ''}
      ${l.length ? `<input class="im-filtre" type="search" dir="auto" aria-label="${esc(u.biblio.chercher)}" placeholder="${esc(u.biblio.chercher)}" value="${esc(v.f || '')}">${themes.length > 1 ? `<div class="im-choix ligne">${['*', ...themes].map(k => `<button data-im="theme" data-k="${k}" aria-pressed="${(v.k ?? '*') === k}">${esc(k === '*' ? u.biblio.tous : k ? u.themes[k] : u.biblio.libre)}</button>`).join('')}</div>` : ''}<div class="im-liste"></div>` : `<p class="im-vide">${esc(u.biblio.vide)}</p><button class="im-or" data-im="creer">${I.plume}${esc(u.accueil.preparer)}</button>`}
      <section class="im-nuage"><p>${esc(u.biblio.ici)}</p><label class="im-bascule"><input type="checkbox" role="switch"${G.nuage() ? ' checked' : ''}><span><strong>${esc(u.biblio.nuage)}</strong><small>${esc(u.biblio.nuageAide)}</small></span></label><p class="im-aide" role="status"></p></section>`);
    const remplir = () => { const Z = $('.im-liste'); if (!Z) return; const q = uni(v.f || '').toLowerCase(), k = v.k ?? '*', X = l.filter(p => (k === '*' || (p.theme || '') === k) && (!q || [p.titre, p.sujet, ...D.TOUTES.flatMap(s => p.corps[s].map(b => b.x || b.sens || b.ref))].join(' ').toLowerCase().includes(q))); Z.innerHTML = X.length ? X.map(p => `<button class="im-porte" data-im="ouvrir" data-id="${esc(p.id)}"><span><strong ${zone(p)}>${esc(p.titre)}</strong><small>${dates(p.date)}</small>${pastille(p)}</span>${I.suite}</button>`).join('') : `<p class="im-vide">${esc(u.biblio.rien)}</p>`; };
    remplir(); $('.im-filtre')?.addEventListener('input', e => { v.f = e.target.value; remplir(); });
    const b = $('.im-bascule input'), dit = $('.im-nuage [role=status]'), envoyer = async () => { dit.textContent = u.biblio.nuageAttente; try { const n = await G.synchroniser(); if (vue() !== v) return; if (n) return montrer(true); dit.textContent = u.biblio.nuageFait; } catch (e) { if (vue() === v) dit.textContent = u.biblio.nuagePanne; } };
    b.addEventListener('change', async () => { if (b.checked && !await G.compte()) { b.checked = false; dit.textContent = u.biblio.nuageCompte; return; } G.choisirNuage(b.checked); dit.textContent = ''; if (b.checked) envoyer(); }); if (b.checked && !v.vu) { v.vu = true; envoyer(); }
  }

  // ── LA FICHE DES FIDÈLES ── un QR code ; le texte du prêche n'est pas partagé
  const refsDe = p => D.citations(p).map(b => b.ref);
  async function qr() {
    const p = P, refs = refsDe(p), lien = new URL('./#jumua=' + coderFiche({ titre: p.titre, date: p.date, refs }), BASE).href;
    if (!refs.length) { R.innerHTML = page(X.qr, `<p class="im-vide">${esc(X.qrVide)}</p>`); return; }
    let faire; try { ({ default: faire } = await import(new URL('assets/plus/qrcode.js', BASE).href)); } catch (e) { if (!fini && vue().v === 'qr') R.innerHTML = page(X.qr, `<p class="im-vide"><span>${esc(u.erreurs.panneImam)}</span><button class="im-clair" data-im="encore">${esc(L.encore)}</button></p>`); return; }
    const q = faire(0, 'M'); q.addData(lien, 'Byte'); q.make(); if (vue().v !== 'qr') return;
    const n = q.getModuleCount(), m = 4, pas = Math.max(8, Math.floor(1000 / (n + 2 * m))), c = document.createElement('canvas'), L1 = c.width = (n + 2 * m) * pas, g = c.getContext('2d'), rtl = N.rtl(p.lang), police = getComputedStyle(R).fontFamily;
    g.font = `600 ${L1 / 20}px ${police}`; const lignes = []; let x = ''; for (const w of p.titre.split(' ')) { if (x && g.measureText(x + ' ' + w).width > L1 * .86) { lignes.push(x); x = w; } else x = x ? x + ' ' + w : w; } lignes.push(x); if (lignes.length > 3) { lignes.length = 3; lignes[2] += '…'; }
    const tete = L1 / 11 + lignes.length * L1 / 14; c.height = L1 + tete + L1 / 8; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.fillStyle = '#12211C'; g.textAlign = 'center'; g.direction = rtl ? 'rtl' : 'ltr'; g.font = `600 ${L1 / 20}px ${police}`;
    lignes.forEach((t, i) => g.fillText(t, L1 / 2, L1 / 9 + i * L1 / 14)); for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) g.fillRect((b + m) * pas, tete + (a + m) * pas, pas, pas);
    g.font = `400 ${L1 / 32}px ${police}`; g.fillText(D.dates(p.date, p.lang, T[p.lang]).gregorien, L1 / 2, tete + L1 + L1 / 40); g.fillText('Nour Islamia', L1 / 2, tete + L1 + L1 / 13);
    R.innerHTML = page(X.qr, `<p class="im-intro">${esc(X.qrAide)}</p><div class="im-qr"></div><button class="im-or" data-im="qrImage">${I.pdf}${esc(X.qrTelecharger)}</button><button class="im-clair" data-im="qrLien">${I.copie}${esc(X.qrLien)}</button><p class="im-aide">${esc(X.qrContenu)}</p>`);
    c.setAttribute('role', 'img'); c.setAttribute('aria-label', `${X.qrTitre} · ${p.titre}`); $('.im-qr').append(c); Object.assign(vue(), { toile: c, lien });
  }
  // Ce que voit celui qui a scanné le code : ni compte, ni IA ; chaque texte est redemandé au serveur, dans sa langue
  async function fiche() {
    const f = lireFiche(vue().c || ''); if (!f) { R.innerHTML = page(X.ficheTitre, `<p class="im-vide">${esc(X.ficheFausse)}</p>`); return; }
    const p = { titre: f.titre, sujet: '', public: 'tous', contexte: '', date: f.date, duree: 15, rythme: 'normal', lang: langue, corps: { preuves: f.refs.map(blocDe).map(b => (b.k === 'h' ? { ...b, sens: '' } : b)) }, refs: {} }, tete = `<div class="im-tete"><h2 class="im-ftitre" dir="auto">${esc(f.titre)}</h2><p class="im-date">${dates(f.date)}</p><p class="im-aide">${esc(X.ficheAvis)}</p></div><p class="im-aide">${esc(X.ficheAide)}</p>`;
    R.innerHTML = page(X.ficheTitre, `${tete}<p class="im-vide" role="status"><span class="im-tour">${I.sablier}</span>${esc(L.attente)}</p>`);
    try { p.refs = (await (await appel({ action: 'resoudre', preche: envoi(p) })).json()).refs; } catch (e) { if (!fini && vue().v === 'fiche') $('.im-vide').innerHTML = `<span>${esc(e.dit || u.erreurs.panneImam)}</span><button class="im-clair" data-im="encore">${esc(L.encore)}</button>`; return; }
    if (fini || vue().v !== 'fiche') return;
    R.innerHTML = page(X.ficheTitre, `${tete}${p.corps.preuves.map(b => `<article class="im-carte"><div class="im-texte" ${zone(p)}>${citation(b, p)}</div>${b.k === 'h' && p.refs[D.cle(b)] ? `${langue === 'ar' ? '' : `<p class="im-aide">${esc(X.ficheSens)}</p>`}<a class="im-lien" href="https://sunnah.com/${b.ref}" target="_blank" rel="noopener noreferrer">${esc(X.ouvrirSunnah)}</a><button type="button" class="lire-livre" data-action="lireLivre" data-arg="${b.ref.replace(':', '/')}">${esc(L.livre.lire)}</button>` : ''}</article>`).join('')}`);
  }

  // ── IMPORTER ── le texte de la personne, rangé dans la structure commune, puis contrôlé comme les autres
  function importer() {
    const v = vue(), x = v.x ||= { titre: '', un: '', deux: '', source: '', date: vendredis()[0], lang: forme().lang };
    const zoneTexte = (nom, t, n) => `<label class="im-q" for="imI${nom}">${esc(t)}</label><textarea id="imI${nom}" name="${nom}" rows="${n}" maxlength="${nom === 'titre' ? 200 : 28000}" dir="auto">${esc(x[nom])}</textarea>`;
    R.innerHTML = page(X.importer, `<p class="im-intro">${esc(X.importerIntro)}</p><form class="im-forme" novalidate><label class="im-clair im-fichier">${I.livres}<span>${esc(X.fichier)}</span><input type="file" accept=".docx,.txt,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document"></label>
      ${zoneTexte('titre', X.titre, 1)}${zoneTexte('un', X.premiere, 7)}${zoneTexte('deux', X.seconde, 5)}<p class="im-aide">${esc(X.importerCoran)}</p>
      <label class="im-q" for="imIdate">${esc(u.creer.date)}</label><select id="imIdate" name="date">${vendredis().map(d => `<option value="${d}"${d === x.date ? ' selected' : ''}>${esc(D.dates(d, langue, u).gregorien)}</option>`).join('')}</select>
      <label class="im-q" for="imIlang">${esc(u.creer.langue)}</label><select id="imIlang" name="lang">${N.offertes(false).filter(l => N.disponible('imam', l) === l).map(l => `<option value="${l}"${l === x.lang ? ' selected' : ''}>${esc(L.langues[l])}</option>`).join('')}</select>
      <label class="im-q" for="imIsource">${esc(X.importerSource)}</label><input id="imIsource" name="source" type="text" maxlength="200" dir="auto" value="${esc(x.source)}" placeholder="${esc(X.importerSourceExemple)}">
      <label class="im-droit"><input type="checkbox" name="droit"><span>${esc(X.droit)}</span></label><button class="im-or" type="submit">${esc(X.importerBouton)}</button></form>`);
    const e = $('.im-forme'), champ = n => e.elements[n]; e.addEventListener('input', () => { for (const k of Object.keys(x)) x[k] = champ(k).value; });
    $('.im-fichier input').addEventListener('change', async i => { const f = i.target.files[0]; i.target.value = ''; if (!f) return; try { const t = await lireFichier(f); if (!t.trim()) throw new Error('vide'); if (t.length > 56000) throw new Error('lourd'); const [a, b] = separer(t); if (vue() !== v) return; Object.assign(x, { un: a.slice(0, 28000), deux: b.slice(0, 28000), titre: x.titre || f.name.replace(/\.\w+$/, '').slice(0, 200) }); if (a.length > 28000 || b.length > 28000) toast(X.fichierLourd); for (const k of ['un', 'deux', 'titre']) champ(k).value = x[k]; champ('titre').focus(); } catch (err) { toast(err.message === 'lourd' ? X.fichierLourd : X.fichierPanne); } });
    e.addEventListener('submit', async s => {
      s.preventDefault(); if (!x.titre.trim() || !x.un.trim()) { toast(X.texteManque); champ(x.titre.trim() ? 'un' : 'titre').focus(); return; } if (!champ('droit').checked) { toast(X.droitManque); champ('droit').focus(); return; }
      const b = $('.im-forme [type=submit]'); if (b.disabled) return; b.disabled = true; b.innerHTML = `<span class="im-tour">${I.sablier}</span>${esc(L.attente)}`;
      const p = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), v: 1, cree: Date.now(), titre: uni(x.titre).slice(0, 200), sujet: uni(x.titre).slice(0, 200), theme: '', public: 'tous', contexte: x.source.trim(), duree: 15, rythme: garde.rythme || 'normal', lang: x.lang, date: x.date, corps: ranger(x.un, x.deux), refs: {} };
      await charger(p); const m = D.duree(p, p.refs, F, T[p.lang]).total / 60; p.duree = m < 12.5 ? 10 : m < 17.5 ? 15 : 20; await compteConnu; await garder(p); if (fini || vue() !== v) return; P = p; toast(X.importe, 5000); remplacer({ v: 'preche' });
    });
  }

  // ── SE FORMER ──
  const faites = () => LECONS.filter(l => garde.lecons?.[l.id]).length;
  function formation() { R.innerHTML = page(X.formation, `<p class="im-intro">${esc(X.formationAide)}</p><p class="im-aide" role="status">${esc(dire(X.faites, { n: faites(), m: LECONS.length }))}</p><nav class="im-portes">${LECONS.map((l, i) => { const t = X.lecons[l.id], ok = garde.lecons?.[l.id]; return `<button class="im-porte" data-im="lecon" data-k="${l.id}"><span class="im-ic">${ok ? I.ok : esc(N.chiffres(langue, i + 1))}</span><span><strong>${esc(t.t)}</strong><small>${esc(t.d)}${ok ? ' · ' + esc(X.faite) : ''}</small></span>${I.suite}</button>`; }).join('')}</nav><p class="im-note">${esc(X.formationNote)}</p>`); }
  async function lecon() {
    const v = vue(), i = Math.max(0, LECONS.findIndex(l => l.id === v.k)), l = LECONS[i], t = X.lecons[l.id], { k, ref } = l.src, e = { lang: langue, refs: {} }, suite = LECONS[i + 1]; let b = { k, ref, sens: t.s || '' }, source = '';
    if (k === 'd') source = `<div class="im-c h">${arabe(F.regles[ref].t)}${langue === 'ar' ? '' : `<p class="im-sens">${esc(t.s)}</p>`}<p class="im-lieu">${esc(D.lieu({ k, ref, f: F.regles[ref] }, langue, u))}</p></div>`;
    R.innerHTML = page(t.t, `<section class="im-carte"><ol class="im-conseils">${t.p.map(x => `<li>${esc(x)}</li>`).join('')}</ol></section><section class="im-carte im-source"><div class="im-texte" ${zone(e)}>${source}</div>${k === 'v' && lireVerset ? `<button class="im-clair" data-im="etudier" data-ref="${ref}">${I.livres}${esc(X.etudier)}</button>` : ''}</section><section class="im-carte"><h2>${esc(X.aFaire)}</h2><p>${esc(t.f)}</p><button class="im-plein" data-im="faite" data-k="${l.id}" aria-pressed="${!!garde.lecons?.[l.id]}">${garde.lecons?.[l.id] ? I.ok : ''}${esc(X.faite)}</button></section>${suite ? `<button class="im-clair" data-im="leconSuivante" data-k="${suite.id}">${esc(X.suivante)}${I.suite}</button>` : ''}<p class="im-note">${esc(X.formationNote)}</p>`);
    if (k !== 'd') appel({ action: 'resoudre', preche: { titre: '—', sujet: '', public: 'tous', contexte: '', date: vendredis()[0], duree: 15, rythme: 'normal', lang: langue, corps: { preuves: [b] } } }).then(r => r.json()).then(r => { if (vue() !== v || fini) return; e.refs = r.refs; $('.im-source .im-texte').innerHTML = citation(b, e); }).catch(x => { if (vue() === v && !fini) $('.im-source .im-texte').innerHTML = `<p class="im-aide">${esc(x.dit || u.erreurs.panneImam)}</p>`; });
  }

  // ── RAPPELS ET RÈGLES ──
  function rappels() {
    const c = { ...RAPPELS, ...garde.rappels };
    R.innerHTML = page(u.rappels.titre, `<p class="im-intro">${esc(u.rappels.aide)}</p><div class="im-rappels">${Object.keys(JOURS).map(k => `<div><label class="im-bascule"><input type="checkbox" role="switch" data-j="${k}"${c[k][0] ? ' checked' : ''}><span><strong>${esc(u.rappels[k])}</strong></span></label><input type="time" data-h="${k}" value="${c[k][1]}" aria-label="${esc(u.rappels.heure)} · ${esc(u.rappels[k])}"></div>`).join('')}</div><section class="im-rappels im-perso"><h2>${esc(X.perso)}</h2>${(garde.perso || []).map(([t, j, h], i) => `<div><span dir="auto"><strong>${esc(t)}</strong><br>${esc(X.jours[j])} · ${esc(N.chiffres(langue, h))}</span><button class="im-lien" data-im="persoRetirer" data-i="${i}">${I.poubelle}${esc(X.persoRetirer)}</button></div>`).join('')}${(garde.perso || []).length < 10 ? `<label class="im-q" for="imPerso">${esc(X.persoTexte)}</label><input id="imPerso" type="text" maxlength="120" dir="auto" placeholder="${esc(X.persoAide)}"><div><select id="imPersoJ" aria-label="${esc(X.persoJour)}">${X.jours.map((t, j) => `<option value="${j}"${j === 5 ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select><input id="imPersoH" type="time" value="18:00" aria-label="${esc(u.rappels.heure)}"></div><button class="im-clair" data-im="persoAjouter">${I.plus}${esc(X.persoAjouter)}</button>` : ''}</section><button class="im-or" data-im="agenda">${I.cloche}${esc(u.rappels.bouton)}</button><p class="im-aide">${esc(u.rappels.arreter)}</p>`);
    $('.im-rappels').addEventListener('change', () => noter({ rappels: Object.fromEntries(Object.keys(JOURS).map(k => [k, [$(`[data-j=${k}]`).checked, $(`[data-h=${k}]`).value || RAPPELS[k][1]]])) }));
  }
  function regles() {
    const r = u.regles, h = k => `<div class="im-c h">${arabe(F.regles[k].t)}${langue === 'ar' ? '' : `<p class="im-sens">${esc(r[k])}</p>`}<p class="im-lieu">${esc(D.lieu({ k: 'd', ref: k, f: F.regles[k] }, langue, u))}</p></div>`, e = k => `<details class="im-plus"><summary>${esc(r[k])}</summary><p>${esc(r[k + 'Texte'])}</p></details>`;
    R.innerHTML = page(r.titre, `<section><h2>${esc(r.sunna)}</h2>${['deux', 'court', 'voix', 'silence'].map(h).join('')}</section><section><h2>${esc(r.ecoles)}</h2><p class="im-aide">${esc(r.avis)}</p>${['hanafi', 'maliki', 'chafii', 'hanbali'].map(e).join('')}</section><section><h2>${esc(r.langue)}</h2><p class="im-aide">${esc(r.avis)}</p><p>${esc(r.langueTexte)}</p></section><section><h2>${esc(r.app)}</h2><p>${esc(r.appTexte)}</p></section><p class="im-note">${esc(r.note)}</p>`, 'im-regles');
  }

  // ── MODE MINBAR ── rien d'autre que le texte ; les commandes s'effacent pendant la lecture
  function minbar() {
    const p = P, tp = T[p.lang], K = D.derouler(p, p.refs, F), d = D.duree(p, p.refs, F, tp); let i = 0, taille = borne(garde.taille || (innerWidth > 700 ? 34 : 26), 18, 64), vitesse = borne(garde.vitesse || 1, .4, 2.5), va = false, id = 0, avant = 0, y = 0, place = null, note = 0, cache = 0, depart = Date.now(), horloge = 0; const vie = new AbortController(), s = { signal: vie.signal };
    const ib = (a, ic, t) => `<button data-mb="${a}" aria-label="${esc(t)}" title="${esc(t)}">${ic}</button>`;
    R.innerHTML = `<div class="im-minbar"><div class="im-lire" tabindex="0"></div><div class="im-barres"><div class="haut">${ib('quitter', I.fermer, u.minbar.quitter)}<span class="im-chrono" title="${esc(u.minbar.chrono)}"></span><span>${ib('petit', '<b class="a1">A</b>', u.minbar.plusPetit)}${ib('grand', '<b class="a2">A</b>', u.minbar.plusGrand)}</span></div><div class="bas">${ib('lent', '<b>−</b>', u.minbar.lent)}<button class="im-va" data-mb="va"></button>${ib('vite', '<b>+</b>', u.minbar.vite)}</div></div></div>`;
    const M = $('.im-minbar'), Z = $('.im-lire'), B = $('.im-va'), jauge = () => (Z.scrollHeight - Z.clientHeight) / Math.max(30, d.khutba[i]);
    const fil = () => { $('.im-chrono').textContent = `${chrono((Date.now() - depart) / 1000)} / ${chrono(d.total)}`; }, bouton = () => { B.innerHTML = `${va ? I.stop : I.joue}<span>${esc(va ? u.minbar.arreter : u.minbar.defiler)}</span>`; M.classList.toggle('va', va); };
    const montrerBarres = () => { M.classList.remove('seul'); clearTimeout(cache); if (va) cache = setTimeout(() => M.classList.add('seul'), 3500); };
    function page2(n) { i = n; M.classList.remove('assis'); Z.innerHTML = `<article class="im-texte" ${zone(p)}><h1>${esc(n ? tp.khutba2 : tp.khutba1)}</h1>${n ? '' : `<p class="im-mtitre">${esc(p.titre)}</p>${estValide(p) ? '' : `<p class="im-mavis">${esc(tp.brouillonPdf)}</p>`}`}${K[n].map(x => `<section>${x.blocs.map(b => bloc(b, p)).join('')}</section>`).join('')}</article><div class="im-mfin">${n ? `<p>${esc(u.minbar.fin)}</p><button class="im-clair" data-mb="premiere">${esc(u.minbar.premiere)}</button><button class="im-plein" data-mb="quitter">${esc(u.minbar.quitter)}</button>` : `<p>${esc(u.minbar.versPause)}</p><button class="im-plein" data-mb="assis">${esc(u.minbar.assis)}</button>`}</div>`; Z.scrollTop = y = 0; place = null; Z.focus({ preventScroll: true }); }
    const assis = () => { arreter(); i = -1; M.classList.add('assis'); Z.innerHTML = `<div class="im-assis"><p>${esc(u.minbar.assis)}</p><button class="im-or" data-mb="seconde">${esc(u.minbar.seconde)}</button></div>`; Z.scrollTop = 0; montrerBarres(); $('.im-assis button').focus(); };
    const arreter = () => { va = false; cancelAnimationFrame(id); id = 0; avant = 0; bouton(); montrerBarres(); };
    const boucle = t => { if (!va) return; const dt = avant ? Math.min(100, t - avant) : 0; avant = t; if (Math.abs(Z.scrollTop - y) > 3) y = Z.scrollTop; y += jauge() * vitesse * dt / 1000; Z.scrollTop = y; if (y >= Z.scrollHeight - Z.clientHeight - 1) return arreter(); id = requestAnimationFrame(boucle); };
    const lancer = () => { if (va) return arreter(); if (i < 0) return; va = true; y = Z.scrollTop; avant = 0; bouton(); montrerBarres(); id = requestAnimationFrame(boucle); };
    // L'endroit lu : le paragraphe en haut de l'écran. Il y reste quand la taille change ou que l'appareil tourne
    const HAUT = 72, noterPlace = () => { note = 0; const h = Z.getBoundingClientRect().top + HAUT, e = [...Z.querySelectorAll('h1,p')].find(x => x.getBoundingClientRect().bottom > h); if (e) { const r = e.getBoundingClientRect(); place = [e, (h - r.top) / r.height]; } };
    const replacer = () => { if (place?.[0].isConnected) { const r = place[0].getBoundingClientRect(); Z.scrollTop += r.top + place[1] * r.height - Z.getBoundingClientRect().top - HAUT; } y = Z.scrollTop; };
    const regler = () => { noterPlace(); M.style.setProperty('--taille', taille + 'px'); replacer(); noter({ taille, vitesse }); };
    const glisser = q => { arreter(); Z.scrollBy({ top: q * Z.clientHeight * .82, behavior: calme ? 'auto' : 'smooth' }); };
    const faire = { quitter: () => reculer(), petit: () => { taille = borne(taille - 3, 18, 64); regler(); }, grand: () => { taille = borne(taille + 3, 18, 64); regler(); }, lent: () => { vitesse = borne(+(vitesse - .1).toFixed(1), .4, 2.5); noter({ vitesse }); toast(`× ${N.nombre(langue, vitesse)}`); }, vite: () => { vitesse = borne(+(vitesse + .1).toFixed(1), .4, 2.5); noter({ vitesse }); toast(`× ${N.nombre(langue, vitesse)}`); }, va: lancer, assis, seconde: () => page2(1), premiere: () => page2(0) };
    M.addEventListener('click', e => { const b = e.target.closest('[data-mb]'); if (b) { faire[b.dataset.mb](); if (b.dataset.mb !== 'quitter') montrerBarres(); } else montrerBarres(); }, s);
    Z.addEventListener('scroll', () => { note ||= setTimeout(noterPlace, 200); }, s); let large = innerWidth; const taillee = new ResizeObserver(() => { if (innerWidth !== large) { large = innerWidth; clearTimeout(note); replacer(); note = 0; } }); taillee.observe(Z);
    const bulle = document.getElementById('toast'); if (bulle) R.append(bulle);                    // en plein écran, seul ce qui est dans l'Espace Imam se voit
    M.style.setProperty('--taille', taille + 'px');
    page2(0); bouton(); fil(); montrerBarres(); horloge = setInterval(fil, 1000); const lacher = eveiller(() => { if (!vue().dit) { vue().dit = true; toast(u.minbar.eveil); } }); R.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
    quitterVue = () => { vie.abort(); va = false; cancelAnimationFrame(id); clearTimeout(cache); clearInterval(horloge); clearTimeout(note); taillee.disconnect(); lacher(); if (bulle) document.body.append(bulle); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
    quitterVue.touche = e => { if (e.target.closest?.('button') && e.key === ' ') return false; const a = { PageDown: () => glisser(1), ArrowRight: () => glisser(N.rtl(p.lang) ? -1 : 1), PageUp: () => glisser(-1), ArrowLeft: () => glisser(N.rtl(p.lang) ? 1 : -1), ' ': lancer }[e.key]; if (a) a(); return !!a; };
  }

  // ── NAVIGATION ──
  const VUES = { seuil, accueil, creer, preche, partie, chercher, biblio, rappels, regles, minbar, qr, fiche, importer, formation, lecon, ecrire: () => {} };
  async function montrer(garderPlace, y) {
    const moi = ++dessin; quitterVue?.(); quitterVue = null; const v = vue(); R.dataset.v = v.v; if (v.pas) { v.pas.d.x = net(v); Parcours.noter(); } await VUES[v.v]();
    if (moi !== dessin || fini) return; const g = $('.im-page'); if (g) { g.scrollTop = garderPlace ? y ?? v.y ?? 0 : 0; if (!garderPlace) g.focus({ preventScroll: true }); } else if (v.v === 'seuil') $('[data-im=entrer]')?.focus({ preventScroll: true });
  }
  const point = b => P.controle.points[+b.dataset.i];
  const ACTIONS = {
    qr: () => aller({ v: 'qr' }), qrImage: () => vue().toile.toBlob(b => b && telecharger(b, 'image/png', `QR ${P.date}.png`), 'image/png'), qrLien: async () => { try { await navigator.clipboard.writeText(vue().lien); toast(X.qrCopie); } catch (e) { toast(u.panne); } }, encore: () => montrer(true),
    importer: () => aller({ v: 'importer' }), formation: () => aller({ v: 'formation' }), lecon: b => aller({ v: 'lecon', k: b.dataset.k }), leconSuivante: b => remplacer({ v: 'lecon', k: b.dataset.k }), etudier: b => lireVerset(b.dataset.ref),
    faite: b => { const k = b.dataset.k, l = { ...garde.lecons }; l[k] ? delete l[k] : l[k] = 1; noter({ lecons: l }); b.setAttribute('aria-pressed', !!l[k]); b.innerHTML = (l[k] ? I.ok : '') + esc(X.faite); },
    persoAjouter: () => { const t = uni($('#imPerso').value), h = $('#imPersoH').value; if (!t || !h) { $(t ? '#imPersoH' : '#imPerso').focus(); return; } noter({ perso: [...(garde.perso || []), [t.slice(0, 120), +$('#imPersoJ').value, h]] }); montrer(true); }, persoRetirer: b => { noter({ perso: garde.perso.filter((x, i) => i !== +b.dataset.i) }); montrer(true); },
    retour: () => reculer(), fermer, entrer: () => aller({ v: 'accueil' }), creer: () => aller({ v: 'creer' }), biblio: () => { supprime = null; aller({ v: 'biblio' }); }, chercher: () => aller({ v: 'chercher' }), rappels: () => aller({ v: 'rappels' }), regles: () => aller({ v: 'regles' }),
    idee: b => { noter({ forme: { ...forme(), sujet: u.themes[b.dataset.k], theme: b.dataset.k } }); aller({ v: 'creer' }); },
    prendre: b => { $('#imSujet').value = u.themes[b.dataset.k]; $('#imSujet').dispatchEvent(new Event('input', { bubbles: true })); $('.im-plus').open = false; $('#imSujet').focus(); },
    arreter: () => { vue().course?.abort(); remplacer({ v: 'creer' }); },
    ouvrir: async b => { const p = await G.lire(b.dataset.id); if (!p) return montrer(); await charger(p); P = p; aller({ v: 'preche' }); if (!copiee) copier(); }, pdf, imprimer, partager, minbar: () => aller({ v: 'minbar' }), verifier,
    valider: async () => { if (pointsActifs(P).length || !estControle(P)) return; P.valide = empreinte(P); await garder(P); copier(); montrer(true, 0); }, devalider: async () => { P.valide = ''; await garder(P); rafraichir(); },
    vu: async b => { const x = point(b); if (CERTAINS.includes(x.code)) return; x.vu = true; await garder(P); rafraichir(); }, voir: b => { const x = point(b); annuler = null; aller({ v: 'partie', s: passage(P, x)?.s || x.partie }); },
    oter: async b => { const q = passage(P, point(b)); if (!q) return rafraichir(); annuler = { dit: u.editer.retireFait, bouton: u.editer.annule, s: q.s, i: P.corps[q.s].indexOf(q.b), bloc: q.b }; P.corps[q.s].splice(annuler.i, 1); await garder(P); aller({ v: 'partie', s: q.s }); },
    partie: b => { annuler = null; aller({ v: 'partie', s: b.dataset.s }); }, monter: b => changer('', '', l => { const i = +b.dataset.i; l.splice(i - 1, 0, l.splice(i, 1)[0]); }, -1), descendre: b => changer('', '', l => { const i = +b.dataset.i; l.splice(i + 1, 0, l.splice(i, 1)[0]); }, 1),
    enlever: async b => { const i = +b.dataset.i, s = vue().s; annuler = { dit: u.editer.retireFait, bouton: u.editer.annule, s, i, bloc: P.corps[s].splice(i, 1)[0] }; await garder(P); rafraichir(); }, annuler: async () => { if (annuler.bloc) P.corps[annuler.s].splice(annuler.i, 0, annuler.bloc); else P.corps[annuler.s] = annuler.avant; annuler = null; await garder(P); rafraichir(); },
    paragraphe: async () => { await changer('', '', l => { l.push({ k: 'texte', x: '' }); }); $$('.im-blocs textarea').at(-1)?.focus(); }, citer: () => aller({ v: 'chercher', citer: vue().s }), refaire, terminer: async () => { P.corps[vue().s] = P.corps[vue().s].filter(b => b.k !== 'texte' || b.x.trim()); await garder(P); annuler = null; reculer(); },
    ajouter: async b => { const [k, ...r] = b.dataset.k.split('|'), ref = r.join('|'), x = vue().X.find(y => y[0] === k && y[1] === ref), s = vue().citer; P.refs[b.dataset.k] = x[2]; P.corps[s].push(k === 'h' ? { k, ref, sens: '' } : { k, ref }); await garder(P); toast(u.chercher.ajoute); annuler = null; reculer(); },
    supprimer: async b => { const p = await G.lire(b.dataset.id); supprime = p; await G.effacer(p.id); P = null; const i = pile.findIndex(v => v.v === 'biblio'); couper(i > 0 ? i + 1 : 2); if (i > 0) montrer(); else aller({ v: 'biblio' }); }, restaurer: async () => { await garder(supprime); supprime = null; montrer(true); },
    reutiliser: async () => { const pris = new Set((await G.tous()).map(p => p.date)), date = vendredis().find(d => !pris.has(d)) || vendredis()[0], p = JSON.parse(JSON.stringify(P)); Object.assign(p, { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 8), cree: Date.now(), date, valide: '', controle: null }); await garder(p); P = p; toast(dire(u.preche.copieDe, { d: D.dates(date, langue, u).gregorien })); montrer(); },
    theme: b => { vue().k = b.dataset.k; montrer(true); }, agenda: () => { const c = { ...RAPPELS, ...garde.rappels }; if (!Object.values(c).some(x => x[0]) && !garde.perso?.length) return toast(u.rappels.aucun); telecharger(agenda(c, u, BASE.href, new Date(), garde.perso || []), 'text/calendar;charset=utf-8', 'nour-islamia-imam.ics'); toast(u.rappels.fait); }
  };
  R.addEventListener('click', e => { const b = e.target.closest('[data-im]'); if (b && !b.disabled) Promise.resolve(ACTIONS[b.dataset.im]?.(b)).catch(x => { console.warn('[imam]', x); toast(u.panne); }); });

  const demarrer = async () => {
    try { [u, F, X, LECONS] = await Promise.all([textes(langue), formules(), plus(langue), plan(), style()]); police().catch(() => {}); T[langue] = u; }
    catch (e) { if (fini) return; const a = 'min-height:48px;padding:0 20px;margin:8px;border:1px solid #CDBF9F;border-radius:12px;background:#fff;font:inherit'; R.innerHTML = `<div style="display:grid;place-content:center;justify-items:center;height:100%;padding:24px;text-align:center"><p>${esc(L.panne)}</p><div><button style="${a}" class="im-encore">${esc(L.reessayer || '↻')}</button><button style="${a}" class="im-ferme">✕</button></div></div>`; entree.pret(); $('.im-encore').onclick = demarrer; $('.im-ferme').onclick = fermer; R.classList.add('vu'); R.style.opacity = 1; return; }
    for (const p of entree.suite.splice(0)) {              // page rechargée : les vues d'avant reprennent leur place
      if (!Parcours.a(p)) continue; const { id, ...x } = p.d.x;
      if (/^(preche|partie|minbar|qr)$/.test(x.v) || x.citer) { const q = P?.id === id ? P : id && await G.lire(id); if (!q) { Parcours.retirer(p); break; } if (q !== P) P = await charger(q); }
      pile.push({ ...x, pas: p }); p.defaire = defaire;
    }
    if (fini) return; R.style.opacity = ''; const vu = () => { R.classList.add('vu'); entree.pret(); }; if (pile.length > 1) await montrer(); else montrer(); requestAnimationFrame(vu);
  };
  await demarrer();
}
