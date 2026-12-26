// arabe.js — « Apprendre l'arabe » : l'alphabet à toucher et à écouter, les leçons, et le dictionnaire.
// Chargé seulement à l'ouverture. Lettres et textes : assets/arabe/. Dictionnaire : assets/arabe/dico/, écrit par outils/arabe/dictionnaire.py.
// Règle du module : seul l'arabe a une voix. Une voix est un fichier arabe enregistré d'avance, jamais la voix du téléphone.
import './langues.js';
import { jourDe, juger } from './memoire-calcul.js';
const N = globalThis.NOUR_LANGUES, BASE = new URL('./', import.meta.url), CLE = 'nour_arabe';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  fermer: ico('<path d="M6 6l12 12M18 6 6 18"/>'), retour: ico('<path d="m15 5-7 7 7 7"/>'), suite: ico('<path d="m9 5 7 7-7 7"/>'),
  voix: ico('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="onde" d="M15.500 9a4.200 4.200 0 0 1 0 6"/><path class="onde" d="M18 6.500a7.800 7.800 0 0 1 0 11"/>'),
  micro: ico('<rect x="9" y="3.500" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>'), loupe: ico('<circle cx="11" cy="11" r="6.500"/><path d="m20 20-4.200-4.200"/>'), juste: ico('<path d="m5 12.500 4.500 4.500L19 7.500"/>'), faux: ico('<path d="M7 7l10 10M17 7 7 17"/>'), livre: ico('<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13"/>')
};
const ar = (s, c = '') => `<bdi lang="ar" dir="rtl" class="ar ${c}">${esc(s)}</bdi>`;

// ── ÉCRITURE ARABE ── la normalisation sert à chercher ; l'orthographe affichée reste celle de la source
const SIGNES = '\u064b-\u0652\u0670\u0653-\u065f', nu = s => s.replace(new RegExp(`[${SIGNES}]`, 'g'), '');
const ordonner = s => s.normalize('NFC').replace(/[\u0640\u200c-\u200f]/g, '').trim().replace(/([\u064b-\u0650\u0652])(\u0651)/g, '$2$1');
const REPLI = { 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ى': 'ي', 'ی': 'ي', 'ک': 'ك', 'ة': 'ه', 'ؤ': 'و', 'ئ': 'ي', 'ء': '' };
export const squelette = s => nu(ordonner(s)).replace(/[أإآٱىیکةؤئء]/g, c => REPLI[c]).replace(/ +/g, ' ').trim();
export const minuscule = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').normalize('NFD').replace(/ı/g, 'i').replace(/’/g, "'").replace(/\s+/g, ' ').trim();
export const seau = q => { let h = 0x811c9dc5; for (const c of q) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0; return h; };
// Un mot voyellé cherché avec ses signes : les entrées qui les portent passent devant
const accorde = (voulu, w) => { const d = s => [...s.matchAll(new RegExp(`([^${SIGNES} ])([${SIGNES}]*)`, 'g'))].map(m => [...m[2]]), a = d(ordonner(voulu)), b = d(w); return a.every((x, i) => i === a.length - 1 || x.every(s => s === '\u0652' || b[i]?.includes(s))) && (a.at(-1) || []).every(s => /[\u064b-\u064d\u0652]/.test(s) || !b[a.length - 1]?.length || b[a.length - 1].includes(s)); };

// ── DONNÉES ───────────────────────────────────────
let version = '', bilan = null; const memo = new Map();
const lireUn = f => { if (!memo.has(f)) { const p = N.lire(new URL(`assets/arabe/${f}.json${version && '?v=' + version}`, BASE)); memo.set(f, p); p.catch(() => memo.delete(f)); } return memo.get(f); };
// Un morceau peut ne pas exister (aucun mot ne commence par cette lettre) : ce n'est pas une panne
const morceau = async f => { const u = new URL(`assets/arabe/dico/${f}.json?v=${version}`, BASE); if (!memo.has(f)) { const p = (async () => { for (let e = 0; ; e++) { try { const r = await fetch(u); if (r.status === 404) return null; if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } catch (x) { if (e === 2) throw x; await new Promise(ok => setTimeout(ok, 300 * 3 ** e)); } } })(); memo.set(f, p); p.catch(() => memo.delete(f)); } return memo.get(f); };
const ouvrirDico = async () => { if (!bilan) { bilan = await N.lire(new URL('assets/arabe/dico/bilan.json', BASE)); version = bilan.version; } return bilan; };
export async function preparer(langue) { const l = N.disponible('arabe', langue); const [d, t, plan, plus] = await Promise.all([lireUn('lettres'), N.lire(new URL(N.chemin(`assets/arabe/textes/${l}.json`), BASE)), N.lire(new URL('assets/plus/plan.json', BASE)), N.lire(new URL(N.chemin(`assets/plus/${N.disponible('plus', langue)}.json`), BASE))]); return { d, t, l, G: plan.grammaire, x: plus.arabe }; }
const mot = id => id.split('~')[0], nature = id => id.split('~')[1];
export async function fiche(id) { await ouvrirDico(); const f = await morceau('fiches/' + (seau(squelette(mot(id))) % 512).toString(16)); return f?.[id] || null; }

// Les sens d'une fiche dans une langue : traductions courtes, puis définitions du dictionnaire (anglais et français)
const sensDe = (e, l) => ({ courts: e.s?.[l] || [], longs: e[l] || [], redige: e.n?.[l] || '' });
const aSens = (e, l) => !!(e.s?.[l] || e[l] || e.n?.[l]);
export const languesDe = e => N.offertes(false).filter(l => aSens(e, l));
const resume = (e, l) => { const s = sensDe(e, l), L = [s.redige, ...s.courts.map(x => x.split(' / ')[0]), ...(s.courts.length ? [] : s.longs.map(x => x[0]))].filter(Boolean); return [...new Set(L)].slice(0, 3).join(N.virgule(l)); };

// Dans les leçons, un seul sens suffit : le plus partagé par les sources
export const premier = (e, l) => e.n?.[l] || sensDe(e, l).courts[0]?.split(' / ')[0] || e[l]?.[0][0] || '';

// ── RECHERCHE ─────────────────────────────────────
export async function chercher(q, langues) {
  await ouvrirDico(); q = q.trim().slice(0, 60); const vus = new Set(), prendre = L => L.filter(i => !vus.has(i) && vus.add(i)), R = { exacts: [], formes: [], proches: [], traduits: [], langue: null };
  if (!q) return R;
  if (/[\u0621-\u064a\u0671\u06a9\u06af\u067e\u0686\u06cc]/.test(q)) {
    const voyelle = new RegExp(`[${SIGNES}]`).test(q);
    const formes = [], essayer = async s => {
      const [f, g] = await Promise.all([morceau('fiches/' + (seau(s) % 512).toString(16)), morceau('formes/' + (seau(s) % 256).toString(16))]);
      let L = Object.keys(f || {}).filter(i => squelette(mot(i)) === s);
      if (voyelle) { const oui = L.filter(i => accorde(q, mot(i))); if (oui.length) L = [...oui, ...L.filter(i => !oui.includes(i))]; }
      R.exacts.push(...prendre(L)); formes.push(...(g?.[s] || []));
    };
    const s = squelette(q); if (s) { await essayer(s); if (/^ال.{3}/.test(s) || /^ال.{2}/.test(s) && !R.exacts.length) await essayer(s.slice(2)); }
    R.formes = prendre(formes);
    if (s.length > 1) { const L = await morceau('arabe/' + s.codePointAt(0).toString(16)); R.proches = prendre((L || []).filter(i => squelette(mot(i)).startsWith(s)).sort((a, b) => a.length - b.length).slice(0, 14)); }
  }
  // Une langue écrite en lettres arabes (persan, ourdou) se cherche aussi par le sens
  const m = minuscule(q);
  for (const l of langues) {
    if (!m) break; const M = await morceau(`mots/${l}/${l.startsWith('zh') ? 0 : m.codePointAt(0).toString(16)}`); if (!M) continue;
    const exact = prendre(Object.hasOwn(M, m) ? M[m] : []), large = m.length > 1 ? Object.keys(M).filter(k => k !== m && k.startsWith(m)).sort((a, b) => a.length - b.length).slice(0, 10).flatMap(k => M[k].slice(0, 3)) : [];
    if (exact.length) { R.traduits = exact; R.langue = l; R.proches.push(...prendre(large).slice(0, 10)); break; }
    if (large.length && !R.exacts.length && !R.proches.length) { R.proches = prendre(large).slice(0, 14); R.langue = l; }
  }
  return R;
}

// ── VOIX ── une seule à la fois ; elle ne part que sur un appui (ou au début d'une question d'écoute, ouverte par un appui)
const lecteur = typeof Audio === 'function' ? new Audio() : null; let bouton = null, tour = 0;
const etatVoix = (b, e) => { if (!b) return; b.classList.remove('charge', 'joue', 'panne'); b.removeAttribute('aria-busy'); if (e) b.classList.add(e); if (e === 'charge') b.setAttribute('aria-busy', 'true'); const p = b.querySelector('.ap-vpanne'); if (p) p.hidden = e !== 'panne'; };
export function taire() { tour++; lecteur?.pause(); etatVoix(bouton, ''); bouton = null; }
function jouer(b) {
  taire(); const moi = tour; bouton = b; etatVoix(b, 'charge');
  const rate = () => { if (moi === tour) { etatVoix(b, 'panne'); b.dataset.essai = Date.now(); bouton = null; lecteur.pause(); } }, delai = setTimeout(rate, 12000);
  lecteur.onplaying = () => { clearTimeout(delai); if (moi === tour) etatVoix(b, 'joue'); };
  lecteur.onended = () => { if (moi === tour) { etatVoix(b, ''); bouton = null; } };
  lecteur.onerror = () => { clearTimeout(delai); rate(); };
  lecteur.src = new URL(`assets/arabe/voix/${b.dataset.voix}.mp3${b.dataset.essai ? '?e=' + b.dataset.essai : ''}`, BASE).href;
  b.dataset.essai = ''; lecteur.play().catch(e => { clearTimeout(delai); if (e.name === 'NotAllowedError' && moi === tour) { etatVoix(b, ''); bouton = null; } else if (e.name !== 'AbortError') rate(); });
}

let ouvert = null;
export async function ouvrirArabe({ langue: choisie = 'fr', L, lireVerset, entree }) {
  if (ouvert) return; ouvert = true;
  const garder = (() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } })();
  const noter = o => { Object.assign(garder, o); try { localStorage.setItem(CLE, JSON.stringify(garder)); } catch (e) {} };
  const rendreLeFocus = entree.focus, R = document.createElement('section'), langue = N.disponible('arabe', choisie), rtl = N.rtl(langue);
  Object.assign(R, { id: 'arabe', className: 'ap', dir: rtl ? 'rtl' : 'ltr', lang: langue }); R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', L.menu.arabe);
  R.style.cssText = 'position:fixed;inset:0;z-index:250;background:#FCFBF9'; document.body.append(R);
  const autour = [...document.body.children].filter(e => e !== R && !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && !/^(toast|sas)$/.test(e.id)); autour.forEach(e => { e.inert = true; });
  let fini = false, d, u, G, X, pile = [{ v: 'accueil' }], dessin = 0;
  const $ = s => R.querySelector(s), dire = (s, v) => esc(N.dire(langue, s, v)), chiffre = n => N.chiffres(langue, n);
  // La langue du sens suit l'app ; un autre choix est retenu, tant que l'app reste dans la même langue
  const sens = () => (garder.sens?.pour === choisie && N.offertes(false).includes(garder.sens.l) ? garder.sens.l : N.offertes(false).includes(choisie) ? choisie : 'fr');
  const nomLangue = l => L.langues[l];

  function fermer() {
    if (fini) return; fini = true; taire(); micro.fermer(); Parcours.retirer(entree.pas); entree.pret(); removeEventListener('keydown', touche, true); removeEventListener('resize', colorier);
    R.classList.remove('vu'); autour.forEach(e => { e.inert = false; }); setTimeout(() => { R.remove(); ouvert = null; }, 220);
    (rendreLeFocus?.getClientRects().length && rendreLeFocus !== document.body ? rendreLeFocus : document.querySelector('.menu-btn'))?.focus?.({ preventScroll: true });
  }
  // Chaque vue est un pas du parcours commun (index.html) ; dans une leçon, chaque étape aussi
  const reculer = () => Parcours.reculer(), defaire = () => { pile.pop(); montrer(true); };
  const net = v => ({ v: v.v, l: v.l, k: v.k, id: v.id, q: v.v === 'regle' ? undefined : v.q, r: v.r }), pousser = v => { v.pas = Parcours.ouvrir({ d: { s: 1, x: net(v) }, defaire }); };
  const avancer = v => { const de = v.i; (v.etapes ||= []).push(Parcours.ouvrir({ d: { s: 1, e: 1 }, defaire() { v.etapes.pop(); v.i = de; montrer(true); } })); };
  const rassembler = () => { const v = pile.at(-1); if (v.etapes?.length) Parcours.retirer(v.etapes[0]); v.etapes = []; };
  entree.fermer = fermer; addEventListener('keydown', touche, true); addEventListener('resize', colorier);
  const aller = v => { pile.at(-1).y = $('.ap-page')?.scrollTop || 0; pile.push(v); pousser(v); montrer(); };
  const remplacer = v => { rassembler(); v.pas = pile.at(-1).pas; if (v.pas) v.pas.d.x = net(v); pile[pile.length - 1] = v; Parcours.noter(); montrer(); };

  async function demarrer() {
    R.innerHTML = `<p class="ap-etat" role="status">${esc(L.attente)}</p>`; R.classList.add('vu');
    try { const [p] = await Promise.all([preparer(choisie), new Promise((ok, non) => { if (document.querySelector('link[href$="arabe.css"]')) return ok(); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL('arabe.css', BASE).href; l.onload = ok; l.onerror = () => { l.remove(); non(new Error('arabe.css')); }; document.head.append(l); }), document.fonts.load('32px "Naskh"', 'بَ').catch(() => {})]); d = p.d; u = p.t; G = p.G; X = p.x; } catch (e) { panne(demarrer); return entree.pret(); }
    if (fini) return; if (garder.faites?.length) retenir(garder.faites, true);      // leçons finies avant les révisions : leurs lettres sont à revoir dès aujourd'hui
    let coupe = null; for (const p of entree.suite.splice(0)) {        // page rechargée : les vues d'avant reprennent leur place
      if (!Parcours.a(p)) continue; const v = pile.at(-1);
      if (!p.d.e) { pile.push({ ...p.d.x, pas: p }); p.defaire = defaire; }
      else if (v.k === 'jour') coupe ||= p;        // les révisions déjà jugées ne se refont pas : la séance reprend avec celles qui restent
      else if (v.v === 'lecon') { const n = (v.etapes ||= []).push(p); p.defaire = () => { v.etapes.pop(); v.i = Math.max(0, (v.i || n) - 1); montrer(true); }; }
    }
    if (coupe) Parcours.retirer(coupe);
    R.innerHTML = `<header class="ap-haut">${Parcours.bouton(esc(L.retour), 'data-ap="reculer"')}<h1></h1><button class="ap-b" data-ap="fermer" aria-label="${esc(L.fermer)}">${I.fermer}</button></header><main class="ap-page" tabindex="-1"></main>`;
    await montrer(); entree.pret();
  }
  function panne(encore) { const e = $('.ap-page') || R; e.innerHTML = `<div class="ap-etat"><p>${esc(L.panne)}</p><button class="ap-plein" data-ap="encore">${esc(L.encore)}</button>${e === R ? `<button class="ap-clair" data-ap="fermer">${esc(L.fermer)}</button>` : ''}</div>`; R.encore = encore; }

  async function montrer(retourne) {
    taire(); micro.fermer(); const moi = ++dessin, ici = pile.at(-1), p = $('.ap-page'); let h;
    $('.ap-haut h1').textContent = titres[ici.v]?.(ici) ?? u.titre; $('.ap-haut h1').classList.toggle('ar', ici.v === 'lettre');
    const attendre = setTimeout(() => { if (moi === dessin) p.innerHTML = `<p class="ap-etat" role="status">${esc(L.attente)}</p>`; }, 250);
    try { h = await vues[ici.v](ici); } catch (e) { clearTimeout(attendre); if (moi === dessin && !fini) panne(() => montrer(retourne)); return; }
    clearTimeout(attendre); if (moi !== dessin || fini) return;
    p.innerHTML = `<div class="ap-col ap-${ici.v}">${h}</div>`; p.scrollTop = retourne ? ici.y || 0 : 0; apres[ici.v]?.(ici, retourne); colorier();
    if (!(ici.v === 'dico' && !retourne && !ici.q)) p.focus({ preventScroll: true });
  }

  // ── Pièces ──
  const btnVoix = (v, texte, plus = '') => (v ? `<button class="ap-voix ${plus}" data-ap="voix" data-voix="${esc(v)}">${I.voix}<span class="ap-vt">${texte}</span><span class="ap-vpanne" role="alert" hidden>${esc(u.voixPanne)}</span></button>` : `<p class="ap-sansvoix">${esc(u.sansVoix)}</p>`);
  // La lettre étudiée est teintée sans couper le mot : la couleur suit sa place mesurée, l'écriture liée reste entière
  const motTeinte = (w, l, rang, c = '') => `<bdi lang="ar" dir="rtl" class="ar ap-teint ${c}" data-l="${l}" data-rang="${rang}">${esc(w)}</bdi>`;
  const memes = { 'ا': 'اأإآٱ' }, places = (w, l) => { const out = []; for (let i = 0; i < w.length; i++) if ((memes[l] || l).includes(w[i])) { let j = i + 1; while (j < w.length && new RegExp(`[${SIGNES}]`).test(w[j])) j++; out.push([i, j]); } return out; };
  const cadre = (el, [a, b]) => { const r = document.createRange(); r.setStart(el.firstChild, a); r.setEnd(el.firstChild, b); return r.getBoundingClientRect(); };
  function colorier() {
    ajuster(); R.querySelectorAll('.ap-teint').forEach(el => {
      el.style.backgroundImage = ''; const P = places(el.textContent, el.dataset.l), k = { debut: P.slice(0, 1), fin: P.slice(-1), milieu: P.filter(([a]) => a > 0).slice(0, 1) }[el.dataset.rang] || P, z = el.getBoundingClientRect(); if (!z.width) return;
      const t = k.map(p => cadre(el, p)).map(r => [r.left - z.left, r.right - z.left]).sort((a, b) => a[0] - b[0]); let s = 'var(--noir) 0'; for (const [a, b] of t) s += `,var(--noir) ${a.toFixed(1)}px,var(--lettre) ${a.toFixed(1)}px,var(--lettre) ${b.toFixed(1)}px,var(--noir) ${b.toFixed(1)}px`;
      el.style.backgroundImage = `linear-gradient(90deg,${s})`;
    });
  }
  function ajuster() {
    R.querySelectorAll('.ap-touche').forEach(z => {               // le mot remplit la largeur, puis une zone par lettre, du haut en bas
      const el = z.querySelector('.ar'); el.style.fontSize = ''; const t = parseFloat(getComputedStyle(el).fontSize), place = Math.min(z.parentElement.clientWidth - 32, 420); el.style.fontSize = Math.min(150, t * place / el.getBoundingClientRect().width) + 'px';
      const Z = z.getBoundingClientRect(), L2 = [...z.querySelectorAll('button')], r = L2.map(b => cadre(el, b.dataset.p.split(',').map(Number)));
      L2.forEach((b, i) => { const droite = i ? (r[i - 1].left + r[i].right) / 2 : Z.right, gauche = i < r.length - 1 ? (r[i].left + r[i + 1].right) / 2 : Z.left; b.style.left = gauche - Z.left + 'px'; b.style.width = droite - gauche + 'px'; });
    });
  }
  const lettre = l => d.lettres.find(x => x.l === l), syllabes = x => (x.l === 'ا' ? ['أَ', 'إِ', 'أُ'] : ['\u064e', '\u0650', '\u064f'].map(v => x.l + v)), voixNom = x => `lettres/${x.n}`, voixSon = (x, k) => `lettres/${x.n}${'aiu'[k]}`;
  const voixDe = async id => (await fiche(id))?.v || '';
  const unSens = async id => { const l = sens(), e = await fiche(id); return e && aSens(e, l) ? premier(e, l) : ''; };
  const selecteur = () => `<label class="ap-langue"><span>${esc(u.langueSens)}</span><select data-ap-langue>${N.offertes(false).filter(l => l !== 'ar' || sens() === 'ar').sort((a, b) => nomLangue(a).localeCompare(nomLangue(b), N.LANGUES[langue].loc)).map(l => `<option value="${l}" ${l === sens() ? 'selected' : ''}>${esc(nomLangue(l))}${l === langue ? '' : ' · ' + esc(N.LANGUES[l].nom)}</option>`).join('')}</select></label>`;

  // ── Leçons ── les étapes d'une leçon sont toujours les mêmes : on peut fermer l'app et la reprendre où on s'est arrêté
  const hasard = g => () => (g = Math.imul(g ^ (g >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0, ((g ^ (g >>> 13)) >>> 0) / 2 ** 32);
  const melanger = (L2, g) => { const r = hasard(g), a = [...L2]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const voisines = (l, connues, g) => { const f = d.lecons.find(x => x.includes(l)); return melanger([l, ...[...new Set([...melanger([...f].filter(x => connues.includes(x)), g), ...melanger([...connues], g + 1)])].filter(x => x !== l).slice(0, 3)], g + 2); };
  function etapes(k) {
    if (k === 'jour') return duJour().slice(0, 8).flatMap((l, i) => { const x = lettre(l), c = garder.rev[l][0], F = [x.debut, x.milieu, x.fin].filter(Boolean); return [['entendre', l, voisines(l, apprises(), jourDe() + i), (jourDe() + i) % 3], ['reperer', l, F[(c + i) % F.length]]]; });
    if (k === 'revoir') { const F = Object.keys(garder.difficiles || {}).slice(0, 5), tout = d.lettres.map(x => x.l); return F.flatMap((l, i) => [['entendre', l, voisines(l, tout, i + 9), i % 3 - 1], ['reperer', l, lettre(l).debut]]); }
    const L2 = [...d.lecons[k]], avant = d.lecons.slice(0, k).join(''), E = [];
    L2.forEach((l, i) => { E.push(['decouvrir', l]); if (i) E.push(['entendre', L2[i - 1], voisines(L2[i - 1], avant + L2.slice(0, i + 1).join(''), k * 31 + i), -1]); });
    const g = k * 97 + 5, m = melanger(L2, g); m.forEach((l, i) => { E.push(['entendre', l, voisines(l, avant + d.lecons[k], g + i), i % 3]); const x = lettre(l); E.push(['reperer', l, i % 2 && x.milieu ? x.milieu : x.fin && i % 3 === 0 ? x.fin : x.debut]); });
    m.slice(0, 3).forEach((l, i) => { const autres = melanger(d.lettres.filter(x => x.l !== l).map(x => x.debut), g + i * 7).slice(0, 2); E.push(['associer', l, lettre(l).debut, melanger([lettre(l).debut, ...autres], g + i)]); });
    return E;
  }
  // ── Révisions ── une lettre apprise revient après 1, 3, 7, 14, 30 puis 60 jours ; une erreur la ramène au lendemain. rev[lettre] = [cran, jour dû, date, jour d'apprentissage]
  const apprises = () => d.lettres.map(x => x.l).filter(l => garder.rev?.[l]), duJour = () => apprises().filter(l => garder.rev[l][1] <= jourDe()).sort((a, b) => garder.rev[a][1] - garder.rev[b][1]);
  function retenir(lecons, du) { const rev = { ...(garder.rev || {}) }; for (const k of lecons) for (const l of d.lecons[k] || '') rev[l] ||= du ? [0, jourDe(), Date.now(), jourDe()] : juger(null, 'su', jourDe(), Date.now()); noter({ rev }); }
  // Dernière question sur cette lettre dans la séance : son prochain rendez-vous est fixé, une seule fois
  function fixer(v, l) { if (v.k !== 'jour' || v.juges?.[l] || v.E.slice(v.i + 1).some(e => e[1] === l)) return; (v.juges ||= {})[l] = 1; noter({ rev: { ...garder.rev, [l]: juger(garder.rev[l], v.fautes?.[l] ? 'revoir' : 'su', jourDe(), Date.now()) } }); }
  const indice = l => `${esc(u.indices[lettre(l).i])}`;

  const titres = { accueil: () => u.titre, alphabet: () => u.alphabet, lettre: v => lettre(v.l).nom, lecons: () => u.lecons, lecon: v => (v.k === 'jour' ? u.reviser : v.k === 'revoir' ? u.revoir : N.dire(langue, u.lecon, { n: v.k + 1 })), dico: () => u.chercher, mot: () => u.chercher, sources: () => u.sources, grammaire: () => X.grammaire, regle: v => X.lecons[v.k].t, racines: () => X.racines };
  const vues = {
    accueil() {
      const r = garder.lecon, dif = Object.keys(garder.difficiles || {}).length;
      const J = duJour(); return `<p class="ap-intro">${esc(u.accueil)}</p>
        ${J.length ? `<button class="ap-porte ap-reprendre" data-ap="lecon" data-k="jour"><span class="ap-ill ar" lang="ar" dir="rtl" aria-hidden="true">${J.slice(0, 3).join(' ')}</span><span><strong>${esc(u.reviser)}</strong><small>${esc(N.pluriel(langue, u.duJour, J.length))}</small></span>${I.suite}</button>` : ''}
        ${r ? `<button class="ap-porte ap-reprendre" data-ap="lecon" data-k="${r.k}"><span class="ap-ill ar" lang="ar" dir="rtl" aria-hidden="true">${esc(r.k === 'revoir' ? Object.keys(garder.difficiles || {}).slice(0, 3).join(' ') || 'ا' : [...d.lecons[r.k]].slice(0, 3).join(' '))}</span><span><strong>${esc(u.reprendre)}</strong><small>${r.k === 'revoir' ? esc(u.revoir) : dire(u.lecon, { n: r.k + 1 })}</small></span>${I.suite}</button>` : ''}
        <button class="ap-porte" data-ap="alphabet"><span class="ap-ill ar" lang="ar" dir="rtl" aria-hidden="true">ب</span><span><strong>${esc(u.alphabet)}</strong><small>${esc(u.alphabetD)}</small></span>${I.suite}</button>
        <button class="ap-porte" data-ap="dico"><span class="ap-ill">${I.loupe}</span><span><strong>${esc(u.chercher)}</strong><small>${esc(u.chercherD)}</small></span>${I.suite}</button>
        ${GR.due() ? `<button class="ap-porte ap-reprendre" data-ap="regle" data-k="${GR.due()}"><span class="ap-ill">${I.livre}</span><span><strong>${esc(X.duJour)}</strong><small>${esc(X.lecons[GR.due()].t)}</small></span>${I.suite}</button>` : ''}
        <button class="ap-porte" data-ap="grammaire"><span class="ap-ill">${I.livre}</span><span><strong>${esc(X.grammaire)}</strong><small>${esc(X.grammaireD)}</small></span>${I.suite}</button>
        <button class="ap-porte" data-ap="racines"><span class="ap-ill ar" lang="ar" dir="rtl" aria-hidden="true">ك ت ب</span><span><strong>${esc(X.racines)}</strong><small>${esc(X.racinesD)}</small></span>${I.suite}</button>
        <div class="ap-liens"><button class="ap-lien" data-ap="lecons">${esc(u.lecons)}</button>${dif ? `<button class="ap-lien" data-ap="lecon" data-k="revoir">${esc(u.revoir)}</button>` : ''}<button class="ap-lien" data-ap="sources">${esc(u.sources)}</button></div>`;
    },
    alphabet: () => `<p class="ap-aide">${esc(u.alphabetAide)}</p><div class="ap-grille" dir="rtl">${d.lettres.map(x => `<button class="ap-case ${garder.vues?.includes(x.l) ? 'vue' : ''}" data-ap="lettre" data-l="${x.l}" aria-label="${esc(x.nom)}" lang="ar"><span class="ar" aria-hidden="true">${x.l}</span><small class="ar" aria-hidden="true">${esc(x.nom)}</small></button>`).join('')}</div><button class="ap-plein" data-ap="lecons">${esc(u.lecons)}</button>`,
    async lettre({ l }) {
      const x = lettre(l), i = d.lettres.indexOf(x), v = garder.vues || []; if (!v.includes(l)) noter({ vues: [...v, l] });
      const z = '\u200d', F = x.nl ? [['seule', l, x.debut, 'debut'], ['attachee', z + l, x.milieu, 'milieu']] : [['seule', l], ['debut', l + z, x.debut, 'debut'], ['milieu', z + l + z, x.milieu, 'milieu'], ['fin', z + l, x.fin, 'fin']];
      const e = await fiche(x.debut).catch(() => null), s = e && aSens(e, sens()) ? premier(e, sens()) : '';
      return `<div class="ap-une"><span class="ar ap-geante" lang="ar" dir="rtl">${l}</span><span class="ar ap-nom" lang="ar" dir="rtl">${esc(x.nom)}</span>${btnVoix(voixNom(x), esc(u.nomLettre), 'plein')}</div>
        <section><h2>${esc(u.sonLettre)}</h2><p class="ap-aide">${esc(u.sonAide)}</p><div class="ap-voyelles" dir="rtl">${syllabes(x).map((y, k) => ((d.sans || []).includes(x.n + 'aiu'[k]) ? `<div class="ap-voix syllabe muet"><span class="ap-vt">${ar(y)}<strong dir="auto" lang="${langue}">${esc(u.voyelles[k])}</strong><small dir="auto" lang="${langue}">${esc(u.sansVoix)}</small></span></div>` : btnVoix(voixSon(x, k), `${ar(y)}<strong dir="auto" lang="${langue}">${esc(u.voyelles[k])}</strong><small dir="auto" lang="${langue}">${esc(u.voyellesAide[k])}</small>`, 'syllabe'))).join('')}</div></section>
        ${micro.html(voixNom(x))}
        <section><h2>${esc(u.formes)}</h2>${x.nl ? `<p class="ap-aide">${esc(u.nonLiee)}</p>` : ''}<div class="ap-formes" dir="rtl">${F.map(([n, g, w, r]) => `<div><small dir="auto" lang="${langue}">${esc(u[n])}</small><span class="ar ap-forme" lang="ar">${g}</span>${w ? motTeinte(mot(w), l, r) : ''}</div>`).join('')}</div></section>
        <section class="ap-exemple"><h2>${esc(u.unMot)}</h2>${motTeinte(mot(x.debut), l, 'debut', 'ap-grand')}${s ? `<p class="ap-trad" lang="${sens()}" dir="auto">${esc(s)}</p>` : ''}${e ? btnVoix(e.v, esc(u.ecouterMot)) : ''}<button class="ap-clair" data-ap="mot" data-id="${esc(x.debut)}">${I.livre}${esc(u.voirDico)}</button></section>
        <nav class="ap-voisins"><button class="ap-clair" data-ap="voisine" data-l="${d.lettres[(i + 27) % 28].l}" aria-label="${esc(u.precedente)}" ${i ? '' : 'disabled'}>${I.retour}<span>${esc(u.precedente)}</span></button><button class="ap-clair" data-ap="voisine" data-l="${d.lettres[(i + 1) % 28].l}" aria-label="${esc(u.suivante)}" ${i < 27 ? '' : 'disabled'}><span>${esc(u.suivante)}</span>${I.suite}</button></nav>`;
    },
    lecons: () => `<div class="ap-lecons">${d.lecons.map((f, k) => `<button class="ap-porte" data-ap="lecon" data-k="${k}"><span class="ap-ill ar" lang="ar" dir="rtl">${[...f].join(' ')}</span><span><strong>${dire(u.lecon, { n: k + 1 })}</strong>${garder.faites?.includes(k) ? `<small>${I.juste}${esc(u.faite)}</small>` : garder.lecon?.k === k ? `<small>${esc(u.reprendre)}</small>` : ''}</span>${I.suite}</button>`).join('')}</div>${Object.keys(garder.difficiles || {}).length ? `<button class="ap-clair" data-ap="lecon" data-k="revoir">${esc(u.revoir)}</button>` : ''}`,
    async lecon(v) {
      v.E ||= etapes(v.k); v.i = v.i ?? (v.k !== 'jour' && garder.lecon?.k === v.k ? Math.min(garder.lecon.i, v.E.length - 1) : 0);
      if (!v.E.length) return `<p class="ap-aide">${esc(u.rienARevoir)}</p><button class="ap-plein" data-ap="lecons">${esc(u.toutesLecons)}</button>`;
      if (v.i >= v.E.length) return fin(v); if (v.k !== 'jour') noter({ lecon: { k: v.k, i: v.i } }); v.rate = false; v.fait = false;
      const [g, l, a, b] = v.E[v.i], x = lettre(l); let c;
      if (g === 'decouvrir') { const s = await unSens(x.debut); c = `<h2>${esc(u.nouvelle)}</h2><span class="ar ap-geante" lang="ar" dir="rtl">${l}</span><p class="ap-indice">${indice(l)}</p>${btnVoix(voixNom(x), esc(u.nomLettre), 'plein')}${syllabes(x).some((_, k) => !(d.sans || []).includes(x.n + 'aiu'[k])) ? `<div class="ap-mini" dir="rtl">${syllabes(x).map((y, k) => ((d.sans || []).includes(x.n + 'aiu'[k]) ? '' : btnVoix(voixSon(x, k), ar(y)))).join('')}</div>` : ''}<div class="ap-ligne">${motTeinte(mot(x.debut), l, 'debut', 'ap-grand')}${s ? `<p class="ap-trad" lang="${sens()}" dir="auto">${esc(s)}</p>` : ''}</div><button class="ap-plein" data-ap="etape">${esc(u.continuer)}</button>`; }
      else if (g === 'entendre') { const k = b >= 0 && !(d.sans || []).includes(x.n + 'aiu'[b]) ? b : -1; c = `<h2>${esc(u.entendre)}</h2>${btnVoix(k < 0 ? voixNom(x) : voixSon(x, k), esc(u.reecouter), 'plein rejoue')}<div class="ap-choix" dir="rtl">${a.map(o => `<button data-ap="repondre" data-r="${o === l ? 1 : 0}" lang="ar"><span class="ar">${o}</span></button>`).join('')}</div>`; }
      else if (g === 'reperer') { const w = mot(a), P = [...w.matchAll(new RegExp(`[^${SIGNES} ][${SIGNES}]*`, 'g'))]; c = `<h2>${esc(u.reperer).replace('{l}', ar(l, 'ap-dansligne'))}</h2><div class="ap-touche" dir="rtl"><bdi class="ar ap-immense" lang="ar" dir="rtl">${esc(w)}</bdi>${P.map(m => `<button data-ap="repondre" data-r="${(memes[l] || l).includes(m[0][0]) ? 1 : 0}" data-p="${m.index},${m.index + m[0].length}" aria-label="${m[0][0]}" lang="ar"></button>`).join('')}</div>`; const vx = await voixDe(a).catch(() => ''); if (vx) c += btnVoix(vx, esc(u.ecouterMot)); }
      else { const T = await Promise.all(b.map(id => unSens(id))); if (T.some(t => !t)) { v.i++; return vues.lecon(v); } const vx = await voixDe(a).catch(() => ''); c = `<h2>${esc(u.associer)}</h2>${ar(mot(a), 'ap-immense')}${vx ? btnVoix(vx, esc(u.ecouterMot)) : ''}<div class="ap-sens">${b.map((id, i) => `<button data-ap="repondre" data-r="${id === a ? 1 : 0}" lang="${sens()}" dir="auto">${esc(T[i])}</button>`).join('')}</div>`; }
      return `<div class="ap-avance" role="img" aria-label="${dire(u.avancee, { n: v.i + 1, m: v.E.length })}"><i style="width:${(v.i / v.E.length * 100).toFixed(1)}%"></i></div><div class="ap-carte">${c}</div><div class="ap-retour" role="status"></div>`;
    },
    async dico(v) {
      await ouvrirDico(); const l = sens();
      return `<form class="ap-cherche" role="search"><input type="search" name="q" dir="auto" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="search" maxlength="60" placeholder="${esc(u.champ)}" aria-label="${esc(u.champ)}" value="${esc(v.q || '')}"><button class="ap-plein" aria-label="${esc(u.lancer)}">${I.loupe}</button></form><p class="ap-aide">${esc(u.champAide)}</p>${selecteur()}<div class="ap-resultats" role="status">${v.q ? await resultats(v) : `<p class="ap-aide ap-compte">${esc(bilan[l] ? N.dire(langue, N.pluriel(langue, u.nombre, bilan[l]), { l: nomLangue(l) }) : N.dire(langue, u.sansLangue, { l: nomLangue(l) }))}</p>`}</div>`;
    },
    async mot({ id }) {
      const e = await fiche(id), l = sens(); if (!e) return `<p class="ap-aide">${esc(u.rien)}</p>`; const s = sensDe(e, l), w = mot(id), M = m => (m || []).map(x => `<span class="ap-marque" lang="${langue}">${esc(u.marques[x])}</span>`).join('');
      const F = Object.entries(e.f || {}).map(([k, x]) => `<div><dt>${esc(u.mots[k])}</dt><dd>${x.map(y => ar(y)).join(' ')}</dd></div>`).join('') + (e.r ? `<div><dt>${esc(u.mots.racine)}</dt><dd>${ar(e.r)}</dd></div>` : ''), fam = e.r && (await morceau('racines/' + e.r.codePointAt(0).toString(16)).catch(() => null))?.[e.r];
      const cites = (e.x || []).filter(x => x[1] === l), dispo = languesDe(e);
      const sensH = aSens(e, l) ? `<h2>${esc(u.sens)}</h2>${s.courts.length || s.redige ? `<ul class="ap-courts" lang="${l}" dir="${N.rtl(l) ? 'rtl' : 'ltr'}">${[...(s.redige ? [s.redige] : []), ...s.courts].map(t => `<li>${t.split(' / ').map(y => `<bdi>${esc(y)}</bdi>`).join(N.virgule(l))}</li>`).join('')}</ul>` : ''}${s.redige ? `<p class="ap-aide">${esc(u.redige)}</p>` : ''}${s.longs.length ? `${s.courts.length ? `<h3>${esc(u.definitions)}</h3>` : ''}<ol lang="${l}" dir="ltr">${s.longs.map(([t, m]) => `<li>${esc(t).replace(/[\u0600-\u06ff][\u0600-\u06ff ]*/g, y => `<bdi lang="ar" class="ar ap-dansligne">${y.trim()}</bdi>${/ $/.test(y) ? ' ' : ''}`)} ${M(m)}</li>`).join('')}</ol>` : ''}`
        : `<p class="ap-manque">${esc(N.dire(langue, u.pasDeSens, { l: nomLangue(l) }))}</p>${dispo.length ? `<p class="ap-aide">${esc(u.disponible)}</p><div class="ap-dispo">${dispo.map(x => `<button class="ap-clair" data-ap="autreLangue" data-l="${x}">${esc(nomLangue(x))}</button>`).join('')}</div>` : ''}`;
      return `<div class="ap-une ap-entree">${ar(w, w.length > 16 ? 'ap-long' : 'ap-titre')}${btnVoix(e.v, esc(u.ecouter), 'plein')}<p class="ap-nature">${esc(u.natures[nature(id)])}</p></div>${selecteur()}<section class="ap-fiche-sens">${sensH}</section>
        ${e.v ? micro.html(e.v) : ''}
        ${F ? `<section><dl class="ap-formes2">${F}</dl>${fam ? `<button class="ap-clair" data-ap="famille" data-r="${esc(e.r)}">${esc(X.voirFamille)}</button>` : ''}</section>` : ''}
        ${cites.length ? `<section><h2>${esc(u.exemple)}</h2>${cites.map(([a, , t]) => `<p class="ap-ex">${ar(a)}</p><p lang="${l}" dir="ltr">${esc(t)}</p>`).join('')}</section>` : ''}
        ${e.c && lireVerset ? `<section><h2>${esc(u.dansCoran)}</h2><div class="ap-dispo">${e.c.map(c => `<button class="ap-clair" data-ap="verset" data-ref="${c}">${dire(u.lireVerset, { v: '\u2066' + chiffre(c) + '\u2069' })}</button>`).join('')}</div></section>` : ''}
        <p class="ap-source">${esc(u.source)}${N.deuxPoints(langue)}${[['e', 'en', 'Wiktionary'], ['f', 'fr', 'Wiktionnaire']].filter(([k]) => e.o?.includes(k) || e.o?.includes('t')).map(([, h, n]) => `<a href="https://${h}.wiktionary.org/wiki/${encodeURIComponent(nu(w))}" target="_blank" rel="noopener"><bdi>${n}</bdi></a>`).join(' · ')} · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener"><bdi>CC BY-SA 4.0</bdi></a></p>`;
    },
    // ── Grammaire ── la règle, les exemples, puis l'exercice ; une leçon réussie revient après 1, 3, 7… jours, comme les lettres
    grammaire: () => `<div class="ap-lecons gram">${G.map((g, i) => `<button class="ap-porte" data-ap="regle" data-k="${g.id}"><span class="ap-ill">${chiffre(i + 1)}</span><span><strong>${mixte(X.lecons[g.id].t)}</strong>${garder.gram?.[g.id] ? `<small>${I.juste}${esc(u.faite)}</small>` : ''}</span>${I.suite}</button>`).join('')}</div><p class="ap-source">${esc(X.note)}</p>`,
    regle({ k }) {
      const g = G.find(x => x.id === k), t = X.lecons[k], i = G.indexOf(g);
      return `<section><h2>${esc(X.regle)}</h2>${t.p.map(p => `<p class="ap-regle">${mixte(p)}</p>`).join('')}</section>
        <section><h2>${esc(X.exemples)}</h2><ul class="ap-ex2">${g.ex.map((a, j) => `<li>${ar(a)}<span>${mixte(t.ex[j])}</span></li>`).join('')}</ul></section>
        <section class="ap-carte ap-gram"><h2>${esc(X.exercice)}</h2><div class="ap-qz"><button class="ap-plein" data-ap="exercer">${esc(X.commencer)}</button></div></section>
        ${lireVerset ? `<section><h2>${esc(X.coran)}</h2><p class="ap-regle">${mixte(t.c)}</p><button class="ap-clair" data-ap="verset" data-ref="${g.c}">${esc(N.dire(langue, X.voir, { v: '\u2066' + chiffre(g.c) + '\u2069' }))}</button></section>` : ''}
        ${G[i + 1] ? `<button class="ap-clair" data-ap="regleSuivante" data-k="${G[i + 1].id}">${esc(u.leconSuivante)}${I.suite}</button>` : ''}`;
    },
    // ── Racines ── d'après les fiches du dictionnaire (outils/arabe/racines.mjs)
    async racines(v) {
      await ouvrirDico(); const L0 = await morceau('racines/index'), c = v.r?.[0] || v.l, F = c && await morceau('racines/' + c.codePointAt(0).toString(16)), l = sens();
      if (v.r) {
        const ids = F?.[v.r] || [], T = await Promise.all(ids.map(i => fiche(i).catch(() => null)));
        return `<div class="ap-une">${ar(v.r, 'ap-titre')}</div>${selecteur()}<h2>${esc(N.dire(langue, X.famille, { r: v.r }))}</h2><div class="ap-resultats"><ul>${ids.map((id, i) => { const e = T[i], x = e && [l, ...languesDe(e)].find(y => aSens(e, y)); return x ? `<li><button class="ap-res" data-ap="mot" data-id="${esc(id)}">${ar(mot(id), mot(id).length > 16 ? 'petit' : '')}<span><strong lang="${x}" dir="auto">${esc(resume(e, x))}</strong><small>${esc(u.natures[nature(id)])}${x !== l ? ' · ' + esc(nomLangue(x)) : ''}</small></span></button></li>` : ''; }).join('')}</ul></div>`;
      }
      return `<p class="ap-aide">${esc(X.racinesAide)}</p><div class="ap-grille petite" dir="rtl">${Object.keys(L0).map(y => `<button class="ap-case ${y === c ? 'vue' : ''}" data-ap="racinesDe" data-l="${y}" aria-pressed="${y === c}" lang="ar"><span class="ar">${y}</span></button>`).join('')}</div>${F ? `<div class="ap-familles" dir="rtl">${Object.keys(F).map(r => `<button class="ap-clair" data-ap="famille" data-r="${r}">${ar(r)}</button>`).join('')}</div>` : ''}`;
    },
    async sources() { await ouvrirDico(); return `${u.sourcesTexte.map(t => `<p>${esc(t)}</p>`).join('')}<p class="ap-source"><a href="https://en.wiktionary.org" target="_blank" rel="noopener">en.wiktionary.org</a> · <a href="https://fr.wiktionary.org" target="_blank" rel="noopener">fr.wiktionary.org</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a></p><ul class="ap-bilan">${N.offertes(false).filter(l => bilan[l]).sort((a, b) => bilan[b] - bilan[a]).map(l => `<li>${esc(N.dire(langue, N.pluriel(langue, u.nombre, bilan[l]), { l: nomLangue(l) }))}</li>`).join('')}</ul>`; }
  };
  // Les mots arabes cités dans une explication gardent leur écriture et leur sens
  const mixte = s => esc(s).replace(/[\u0600-\u06ff\u0640][\u0600-\u06ff ]*[\u0600-\u06ff]|[\u0600-\u06ff]/g, y => (langue === 'ar' || langue === 'fa' || langue === 'ur' ? y : ar(y, 'ap-dansligne')));
  const GR = { due: () => G.map(g => g.id).find(k => garder.gram?.[k]?.[1] <= jourDe()) };
  // Une question à la fois ; les réponses changent de place à chaque essai
  function exercer(v, q = 0) {
    const g = G.find(x => x.id === v.k), t = X.lecons[v.k], Z = $('.ap-qz'); if (!q) { v.fautes = 0; v.graine = (v.graine || jourDe()) + 7; }
    if (q >= g.q.length) {
      const ok = !v.fautes; noter({ gram: { ...garder.gram, [v.k]: juger(garder.gram?.[v.k], ok ? 'su' : 'revoir', jourDe(), Date.now()) } });
      Z.innerHTML = `<p class="${ok ? 'ap-bravo' : 'ap-rate'}" role="status">${ok ? I.juste : ''}<span>${esc(ok ? X.reussie : X.aRevoir)}</span></p><button class="ap-clair" data-ap="exercer">${esc(X.refaire)}</button>`; Z.lastChild.focus({ preventScroll: true }); return;
    }
    const [p, o, bon] = g.q[q]; v.q = q; v.rate = false;
    Z.innerHTML = `<p class="ap-regle"><b>${mixte(t.q[p])}</b></p><div class="ap-sens ap-mots" dir="rtl">${melanger(o.map((w, i) => [w, i === bon]), v.graine + q).map(([w, x]) => `<button data-ap="choisir" data-r="${x ? 1 : 0}">${ar(w)}</button>`).join('')}</div><div class="ap-retour" role="status"></div>`; Z.querySelector('.ap-mots button').focus({ preventScroll: true });
  }
  function choisir(b) {
    const v = pile.at(-1), z = $('.ap-qz .ap-retour'); if (v.fait === v.q + '/' + v.graine) return;
    if (b.dataset.r === '1') { v.fait = v.q + '/' + v.graine; b.classList.add('bon'); b.insertAdjacentHTML('beforeend', `<i class="ap-signe">${I.juste}</i>`); z.innerHTML = `<p class="ap-bravo">${I.juste}${esc(u.juste)}</p><button class="ap-plein" data-ap="questionSuivante">${esc(u.continuer)}</button>`; z.lastChild.focus({ preventScroll: true }); }
    else { if (!v.rate) v.fautes++; v.rate = true; b.disabled = true; b.classList.add('non'); z.innerHTML = `<p class="ap-rate">${I.faux}<span><strong>${esc(u.presque)}</strong> ${esc(X.revoirRegle)}</span></p>`; }
    z.scrollIntoView({ block: 'nearest' });
  }

  // ── Micro ── s'écouter après le modèle. L'enregistrement reste dans la mémoire de la page : ni fichier, ni envoi, ni note.
  const micro = {
    flux: null, rec: null, url: '', essai: 0, son: typeof Audio === 'function' ? new Audio() : null,
    possible: !!(navigator.mediaDevices?.getUserMedia && globalThis.MediaRecorder),
    html: v => `<section class="ap-micro"><h2>${esc(X.micro)}</h2>${micro.possible ? `<p class="ap-aide">${esc(X.microAide)}</p><div class="ap-mrang">${btnVoix(v, esc(X.modele), 'modele')}<button class="ap-plein" data-ap="enregistrer">${I.micro}<span>${esc(X.enregistrer)}</span></button></div><div class="ap-mrang ap-mien" hidden><button class="ap-clair" data-ap="maVoix">${I.voix}<span>${esc(X.maVoix)}</span></button><button class="ap-clair" data-ap="comparer">${I.voix}<span>${esc(X.comparer)}</span></button></div><p class="ap-aide" role="status">${esc(X.microAvis)}</p>` : `<p class="ap-aide">${esc(X.microAbsent)}</p>`}</section>`,
    dire: t => { const e = $('.ap-micro [role=status]'); if (e) e.textContent = t; },
    bouton: va => { const b = $('[data-ap=enregistrer]'); if (b) { b.classList.toggle('va', va); b.lastChild.textContent = va ? X.stop : X.enregistrer; } },
    couper() { micro.flux?.getTracks().forEach(t => t.stop()); micro.flux = null; },
    fermer() { micro.essai++; clearTimeout(micro.delai); if (micro.rec?.state === 'recording') { micro.rec.onstop = null; micro.rec.stop(); } micro.rec = null; micro.couper(); micro.son?.pause(); if (micro.url) URL.revokeObjectURL(micro.url); micro.url = ''; },
    async enregistrer() {
      if (micro.rec?.state === 'recording') return micro.rec.stop(); taire(); micro.fermer(); const moi = micro.essai; $('.ap-mien').hidden = true; let f;
      try { f = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { return moi === micro.essai && micro.dire(e.name === 'NotFoundError' ? X.microAbsent : X.microRefus); }
      if (moi !== micro.essai || fini) return f.getTracks().forEach(t => t.stop()); micro.flux = f; const bouts = []; let r; try { r = micro.rec = new MediaRecorder(f); } catch (e) { micro.rec = null; micro.couper(); return micro.dire(X.microAbsent); }
      r.ondataavailable = e => { if (e.data.size) bouts.push(e.data); }; r.onstop = () => { clearTimeout(micro.delai); micro.couper(); if (moi !== micro.essai) return; micro.bouton(false); if (!bouts.length) return micro.dire(X.microAbsent); micro.url = URL.createObjectURL(new Blob(bouts, { type: r.mimeType })); $('.ap-mien').hidden = false; $('[data-ap=comparer]').focus({ preventScroll: true }); micro.dire(X.microAvis); };
      try { r.start(); } catch (e) { micro.rec = null; micro.couper(); return micro.dire(X.microAbsent); } micro.bouton(true); micro.delai = setTimeout(() => r.state === 'recording' && r.stop(), 8000);
    },
    jouer() { if (!micro.url) return; taire(); micro.son.src = micro.url; micro.son.play().catch(() => micro.dire(X.microAbsent)); },
    comparer() { const m = $('.ap-micro .modele'); if (!m || !micro.url) return; micro.son.pause(); jouer(m); const n = tour, avant = lecteur.onended; lecteur.onended = () => { avant?.(); if (n === tour) setTimeout(() => n === tour && micro.jouer(), 350); }; }
  };
  const fin = v => { const dif = Object.keys(garder.difficiles || {}); if (v.k !== 'jour') noter({ lecon: null, faites: v.k === 'revoir' ? garder.faites : [...new Set([...(garder.faites || []), v.k])] }); if (typeof v.k === 'number') retenir([v.k]); return `<div class="ap-carte ap-fin"><span class="ap-coche">${I.juste}</span><h2>${esc(typeof v.k !== 'number' ? u.finieRevision : u.finie)}</h2>${dif.length ? `<p>${esc(u.aRevoir)}</p><p class="ar ap-grand" lang="ar" dir="rtl">${dif.join(' ')}</p><button class="ap-clair" data-ap="lecon" data-k="revoir">${esc(u.revoir)}</button>` : ''}${typeof v.k === 'number' && v.k < d.lecons.length - 1 ? `<button class="ap-plein" data-ap="lecon" data-k="${v.k + 1}">${esc(u.leconSuivante)}</button>` : ''}<button class="ap-lien" data-ap="lecons">${esc(u.toutesLecons)}</button></div>`; };

  async function resultats(v) {
    const l = sens(), r = v.r = await chercher(v.q, [...new Set([l, langue, 'en', 'fr'])].filter(x => x !== 'ar')), T = {};
    const tous = [...new Set([...r.exacts, ...r.formes, ...r.traduits, ...r.proches])]; await Promise.all(tous.map(async i => { T[i] = await fiche(i).catch(() => null); }));
    const ligne = i => { const e = T[i]; if (!e) return ''; const x = [l, r.langue, ...languesDe(e)].find(y => y && aSens(e, y)); return `<li><button class="ap-res" data-ap="mot" data-id="${esc(i)}">${ar(mot(i), mot(i).length > 16 ? 'petit' : '')}<span><strong lang="${x}" dir="auto">${esc(resume(e, x))}</strong><small>${esc(u.natures[nature(i)])}${x !== l ? ' · ' + esc(nomLangue(x)) : ''}</small></span></button>${e.v ? `<button class="ap-voix rond" data-ap="voix" data-voix="${e.v}" aria-label="${esc(u.ecouter)} ${esc(mot(i))}">${I.voix}<span class="ap-vpanne" role="alert" hidden>${esc(u.voixPanne)}</span></button>` : ''}</li>`; };
    const bloc = (t, L2, aide = '') => (L2.length ? `<h2>${t}</h2>${aide}<ul>${L2.map(ligne).join('')}</ul>` : '');
    return bloc(esc(u.exacts), r.exacts, r.exacts.length > 1 ? `<p class="ap-aide">${esc(u.pareils)}</p>` : '') + bloc(r.langue && r.langue !== l ? dire(u.trouveEn, { l: nomLangue(r.langue) }) : esc(u.exacts), r.traduits) + bloc(esc(u.formeDe), r.formes) + bloc(esc(u.proches), r.proches) || `<p class="ap-manque">${esc(u.rien)}</p><p class="ap-aide">${esc(u.rienAide)}</p>`;
  }
  const apres = {
    lecon(v) { if (v.E[v.i]?.[0] === 'entendre') { const b = $('.rejoue'); if (b) jouer(b); } },
    dico(v, retourne) { const f = $('.ap-cherche'); if (!v.q && !retourne) f.q.focus({ preventScroll: true }); f.addEventListener('submit', e => { e.preventDefault(); const q = f.q.value.trim(); if (!q) return f.q.focus(); f.q.blur(); if (v.q && v.q !== q) aller({ v: 'dico', q }); else remplacer({ ...v, q }); }); }
  };
  function repondre(b) {
    const v = pile.at(-1), [g, l] = v.E[v.i], zone = $('.ap-retour'); if (v.fait) return; const dif = { ...(garder.difficiles || {}) };
    if (b.dataset.r === '1') {
      v.fait = true; fixer(v, l); b.classList.add('bon'); if (g !== 'reperer') b.insertAdjacentHTML('beforeend', `<i class="ap-signe">${I.juste}</i>`);
      if (!v.rate && dif[l]) { if (--dif[l] <= 0) delete dif[l]; noter({ difficiles: dif }); }
      if (g === 'reperer') { const m = $('.ap-touche .ar'); m.classList.add('ap-teint'); m.dataset.l = l; m.dataset.rang = 'tous'; colorier(); }
      zone.innerHTML = `<p class="ap-bravo">${I.juste}${esc(u.juste)}</p><button class="ap-plein" data-ap="etape">${esc(u.continuer)}</button>`; zone.lastChild.focus({ preventScroll: true }); zone.scrollIntoView({ block: 'nearest' });
    } else {
      if (!v.rate) { dif[l] = Math.min(3, (dif[l] || 0) + 2); noter({ difficiles: dif }); (v.fautes ||= {})[l] = 1; } v.rate = true; b.classList.add('non'); if (g === 'reperer') setTimeout(() => b.classList.remove('non'), 1400); else { b.disabled = true; b.insertAdjacentHTML('beforeend', `<i class="ap-signe">${I.faux}</i>`); }
      zone.innerHTML = `<p class="ap-rate">${I.faux}<span><strong>${esc(u.presque)}</strong> ${g === 'associer' ? '' : indice(l)} ${esc(g === 'reperer' ? u.regardeEncore : u.ecouteEncore)}</span></p>`; zone.scrollIntoView({ block: 'nearest' });
      const r = $('.ap-carte .ap-voix'); if (g !== 'reperer' && r) jouer(r);
    }
  }
  const choisirLangue = l => { noter({ sens: { pour: choisie, l } }); const y = $('.ap-page').scrollTop; pile.at(-1).y = y; return montrer(true).then(() => $('[data-ap-langue]')?.focus({ preventScroll: true })); };
  R.addEventListener('change', e => { if (e.target.matches('[data-ap-langue]')) { const q = $('.ap-cherche')?.q.value.trim(); if (pile.at(-1).v === 'dico') pile.at(-1).q = q || ''; choisirLangue(e.target.value); } });
  R.addEventListener('click', e => {
    const b = e.target.closest('[data-ap]'); if (!b || b.disabled) return; const { ap, l, k, id } = b.dataset;
    const G2 = { exercer: () => exercer(pile.at(-1)), choisir: () => choisir(b), questionSuivante: () => exercer(pile.at(-1), pile.at(-1).q + 1), regle: () => aller({ v: 'regle', k }), regleSuivante: () => remplacer({ v: 'regle', k }), racinesDe: () => { pile.at(-1).l = l; pile.at(-1).y = $('.ap-page').scrollTop; montrer(true); }, famille: () => aller({ v: 'racines', r: b.dataset.r }), enregistrer: micro.enregistrer, maVoix: micro.jouer, comparer: micro.comparer }[ap]; if (G2) return void G2();
    if (ap === 'voix') { micro.son?.pause(); jouer(b); } else if (ap === 'fermer') fermer(); else if (ap === 'reculer') reculer(); else if (ap === 'encore') R.encore?.();
    else if (ap === 'lettre') aller({ v: 'lettre', l }); else if (ap === 'voisine') remplacer({ v: 'lettre', l }); else if (ap === 'mot') aller({ v: 'mot', id });
    else if (ap === 'lecon') { const v = { v: 'lecon', k: k === 'revoir' || k === 'jour' ? k : +k }; if (pile.at(-1).v === 'lecon') remplacer(v); else aller(v); }
    else if (ap === 'etape') { const v = pile.at(-1); avancer(v); v.i++; montrer(); } else if (ap === 'repondre') repondre(b); else if (ap === 'autreLangue') choisirLangue(l);
    else if (ap === 'lecons' && pile.at(-1).v === 'lecon') { if (pile.at(-2)?.v === 'lecons') { rassembler(); reculer(); } else remplacer({ v: 'lecons' }); }
    else if (ap === 'verset') lireVerset(b.dataset.ref); else aller({ v: ap });
  });
  function touche(e) {
    if (R.inert) return;                                     // le lecteur du Coran est ouvert par-dessus
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return reculer(); }
    if (e.key !== 'Tab') return; const L2 = [...R.querySelectorAll('button,a[href],input,select')].filter(b => !b.disabled && b.getClientRects().length); if (!L2.length) return;
    const i = L2.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L2.length - 1) { e.preventDefault(); L2[e.shiftKey ? L2.length - 1 : 0].focus(); }
  }
  await demarrer();
}
