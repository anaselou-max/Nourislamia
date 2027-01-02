// livres.js — La bibliothèque : rayonnages, liste, fiche d'un livre et lecteur. Chargée seulement à l'ouverture.
// Les textes viennent de assets/livres/ (livres-donnees.js), les versets du lecteur du Coran (coran.js). Rien n'est écrit ni complété ici.
// Aucun livre n'est dit « intégral » : aucun n'a encore été comparé à un imprimé. L'app dit « aucun manque connu », ou ce qui manque.
import './langues.js';
import { creerFonds, plier, sonne, situer, extrait, textesDe, parties, lots, REF_LIVRE } from './livres-donnees.js';
import * as G from './livres-garde.js';
import { passage as passageCoran, carte, vitrine } from './coran.js';
import { lire as lireContenu } from './contenus.js';
import { bloc } from './attributions-hadith.js';
import { signesDe, souligner, noteSignes, texteSigne } from './livres-signes.js';
import { marqueCopies, recoller, fautives, sansCopie } from './coran-garde.js';
import { fiche as ficheScientifique } from './livres-fiche.js';
const N = globalThis.NOUR_LANGUES, BASE = new URL('./', import.meta.url);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const I = {
  fermer: ico('<path d="M6 6l12 12M18 6 6 18"/>'), loupe: ico('<circle cx="11" cy="11" r="6.500"/><path d="m20 20-4-4"/>'), sommaire: ico('<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>'), signet: ico('<path d="M7 4h10v16l-5-4-5 4z"/>'), langue: ico('<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c5 5 5 12 0 17M12 3.500c-5 5-5 12 0 17"/>'),
  aa: ico('<path d="m3.500 18 4.700-12 4.700 12M5.200 14h6M14.500 18l3-7.500 3 7.500M15.500 15.500h4"/>'), suite: ico('<path d="m9 5 7 7-7 7"/>'), points: ico('<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3"/>'), juste: ico('<path d="m5 12.500 4.500 4.500L19 7.500"/>')
};
const feuille = f => new Promise((ok, non) => { if (document.querySelector(`link[href$="${f}"]`)) return ok(); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = new URL(f, BASE).href; l.onload = ok; l.onerror = () => { l.remove(); non(new Error(f)); }; document.head.append(l); });
const PAS = 14, GARDES = 84, PETITS = ['tawhid', 'luma', 'barbahari', 'nawawi', 'adab', 'shamail', 'riyad', 'bulugh', 'mukhtasar', 'bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah', 'malik'];

let fonds = null;
const unFonds = () => (fonds ||= (async () => {
  const r = await fetch(new URL('assets/livres/registre.json', BASE), { cache: 'no-cache' }); if (!r.ok) throw new Error('registre'); const registre = await r.json();
  // Ce qui a été retiré depuis la publication ; sans réponse, le serveur refuse quand même les fichiers retirés
  try { const x = await fetch('/api/livres', { signal: AbortSignal.timeout(2500) }); if (x.ok) retirer(registre, (await x.json()).retires || []); } catch (e) {}
  return creerFonds({ registre, lireOctets: async f => { for (let essai = 0; ; essai++) { try { const x = await fetch(new URL(f, BASE)); if (x.status === 451) throw Object.assign(new Error('retiré'), { code: 'retire' }); if (!x.ok) throw new Error('HTTP ' + x.status); return await x.arrayBuffer(); } catch (e) { if (essai === 2 || e.code) throw e; await new Promise(ok => setTimeout(ok, 300 * 3 ** essai)); } } } });
})().catch(e => { fonds = null; throw e; }));
// Les réserves d'al-Albani en arabe ; sans ce fichier, la mise en garde et le lien restent
let reserves = {}, sesReserves = null; const lesReserves = () => (sesReserves ||= fetch(new URL('assets/livres/reserves.json', BASE), { cache: 'no-cache' }).then(r => (r.ok ? r.json() : {})).then(x => { reserves = x; }).catch(() => { sesReserves = null; }));
let sesFiches = null; const lesFiches = () => (sesFiches ||= fetch(new URL('assets/livres/fiches.json', BASE), { cache: 'no-cache' }).then(r => (r.ok ? r.json() : Promise.reject(new Error('fiches')))).then(x => x.ouvrages).catch(e => { sesFiches = null; throw e; }));
// ── TRADUCTIONS À LA DEMANDE ── faites par le serveur (api/_traduire.js), lot par lot, et gardées sur l'appareil
const DEPOT = 'nour-traductions-1', faites = new Map();
const adresse = (id, bloc, lot, l, v, copies) => `/api/livres?traduire=${id}&bloc=${bloc}&lot=${lot}&langue=${l}&v=${v}${copies ? `&copies=${copies}` : ''}`;
async function lotTraduit(u, demander, entetes) {
  if (faites.has(u)) return faites.get(u); let c = null; try { c = await caches.open(DEPOT); const x = await c.match(u); if (x) { const r = await x.json(); faites.set(u, r); return r; } } catch (e) {}
  if (!demander) return null;
  const x = await fetch(u, { headers: entetes }), r = await x.json().catch(() => ({})); if (!x.ok) throw Object.assign(new Error('traduction ' + x.status), { dit: r.error?.message });
  faites.set(u, r); try { await c?.put(u, new Response(JSON.stringify(r), { headers: { 'content-type': 'application/json' } })); const k = await c.keys(); for (const vieux of k.slice(0, Math.max(0, k.length - 600))) await c.delete(vieux); } catch (e) {}
  return r;
}
function retirer(registre, l) { registre.caches = new Set(l.filter(x => x.includes('/'))); for (const x of l) if (!x.includes('/')) delete registre.editions[x]; }

let ouvert = null, atelier = null;
export async function ouvrirLivres({ langue: choisie = 'fr', L, ou = '', toast, entree, entetes, lireVerset }) {
  if (ouvert) { ouvert(ou); return; }
  const rendreLeFocus = entree.focus, R = document.createElement('section'), langue = N.disponible('livres', choisie), rtl = N.rtl(langue), depuisQuestion = !!rendreLeFocus?.closest?.('.m-ai');
  Object.assign(R, { id: 'livres', className: 'ap lv', dir: rtl ? 'rtl' : 'ltr', lang: langue }); R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', L.menu.livres);
  R.style.cssText = 'position:fixed;inset:0;z-index:250;background:#FCFBF9'; document.body.append(R);
  const autour = [...document.body.children].filter(e => e !== R && !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && !/^(toast|sas)$/.test(e.id)); autour.forEach(e => { e.inert = true; });
  let fini = false, u, F, noms = {}, pile = [{ v: 'accueil' }], dessin = 0, scene = null, volumes = null, tenue = null, lecteur = null, arret = null, panneau = null;
  const $ = s => R.querySelector(s), ch = n => N.chiffres(langue, n), dire = (t, v) => esc(N.dire(langue, t, v)), compter = (t, n) => esc(N.pluriel(langue, t, n)), nomLangue = l => L.langues[l] || l;
  const E = id => F.registre.editions[id], reglages = () => G.lire().r;
  const titre = o => (langue === 'ar' ? o.ar : noms[o.nom] || o.t || o.nom), auteur = o => (langue === 'ar' && o.aar) || noms[o.a] || o.a;
  const ecritureArabe = '<span lang="ar" dir="rtl">', hadith = id => E(id).g === 'h', ECOLES = ['hanafi', 'maliki', 'shafii', 'hanbali'];
  // « 5:91 » : la page imprimée quand la transcription la donne, sinon un passage compté dans le tome
  const tome = (id, ref) => { const [t, n] = ref.replace(/~\d+$/, '').split(':'); return N.dire(langue, E(id).pg && !/^n/.test(n) ? u.tomePage : u.partie, { t: ch(t), n: ch(n.replace(/^n/, '')) }); };
  const nomPassage = (id, ref) => (/^[cl]/.test(ref) ? titre(E(id)) : hadith(id) ? N.dire(langue, u.hadith, { n: ch(ref.replace(/~\d+$/, '')) }) : E(id).g === 'n' && /^\d+(~|$)/.test(ref) ? N.dire(langue, u.hadith, { n: ch(ref.replace(/~\d+$/, '')) }) : E(id).k ? tome(id, ref) : E(id).g === 'x' ? `\u2066§ ${ch(ref)}\u2069` : `\u2066${ch(ref)}\u2069`);

  // ── PARCOURS ── chaque vue, chaque panneau est un pas du parcours commun (index.html)
  function fermer() {
    if (fini) return; fini = true; ouvert = null; quitterVue(); finirEntree(); scene?.dispose(true); scene = null; volumes?.dispose(); volumes = null; atelier?.then(m => setTimeout(() => { if (!ouvert) m.fermerAtelier(); }, 260)).catch(() => {}); Parcours.retirer(entree.pas); entree.pret(); removeEventListener('keydown', touche, true); removeEventListener('resize', tailler);
    R.classList.remove('vu'); autour.forEach(e => { e.inert = false; }); setTimeout(() => R.remove(), 220);
    (rendreLeFocus?.getClientRects().length && rendreLeFocus !== document.body ? rendreLeFocus : document.querySelector('.menu-btn'))?.focus?.({ preventScroll: true });
  }
  const defaire = () => { if (panneau) return fermerPanneau(true); pile.pop(); montrer(true); };
  const aller = v => { pile.at(-1).y = $('.ap-page')?.scrollTop || 0; pile.push(v); v.pas = Parcours.ouvrir({ d: { s: 1, x: dit(v) }, defaire }); return montrer(); };
  const dit = v => ({ v: v.v, id: v.id, p: v.p, q: v.q, f: v.f });
  // On entre dans le livre : la page de lecture se prépare sous la scène, portée par le papier, puis reste seule. Un appui presse le mouvement.
  let entre = null; const finirEntree = () => { if (entre?.fermer) { const e = entre; entre = null; e.fermer(); } R.classList.remove('lv-entre'); R.style.removeProperty('--entre'); };
  async function entrerDans(id) {
    const s = scene, e = s?.entrer(id); if (!e) return aller({ v: 'lire', id }); R.classList.add('lv-entre'); entre = 'part'; const pas = aller({ v: 'lire', id }), moi = dessin; entre = e;
    await pas; if (entre !== e || moi !== dessin) return; e.poser($('.ap-page')); await e.fini; if (entre !== e) return; finirEntree(); s.reposer();
  }
  function quitterVue() { arret?.abort(); arret = null; if (entre === 'part') entre = null; else { finirEntree(); scene?.reposer(); } lecteur?.finir(); lecteur = null; if (panneau) { Parcours.retirer(panneau.pas); fermerPanneau(true); } }
  entree.fermer = fermer; ouvert = x => { if (x) { const [, id, p] = REF_LIVRE.exec(x) || []; if (id) aller({ v: 'lire', id, p }); } };
  addEventListener('keydown', touche, true); addEventListener('resize', tailler);

  async function demarrer() {
    if (relief()) moteur().then(m => m.preparer()).catch(() => {});                                    // le relief se prépare pendant que le catalogue arrive
    R.innerHTML = `<p class="ap-etat" role="status">${esc(L.attente)}</p>`; R.classList.add('vu');
    try { [F, u, noms] = await Promise.all([unFonds(), N.lire(new URL(N.chemin(`assets/livres/textes/${langue}.json`), BASE)), lireContenu(`contenus/${N.disponible('mots', langue)}.json`).then(c => c.noms || {}).catch(() => ({})), feuille('arabe.css'), feuille('livres.css')]); } catch (e) { panne(demarrer); return entree.pret(); }
    if (fini) return;
    const suite = entree.suite.splice(0).filter(p => Parcours.a(p) && p.d.x), [, id, p] = REF_LIVRE.exec(ou) || [];
    if (id) pile = [{ v: F.registre.externes.some(x => x.id === id) ? 'fiche' : 'lire', id, p, direct: true }];      // un livre sans texte ouvre sa fiche, qui dit pourquoi
    for (const s of suite) { pile.push({ ...s.d.x, pas: s }); s.defaire = defaire; }
    R.innerHTML = `<header class="ap-haut">${Parcours.bouton(esc(L.retour), 'data-lv="reculer"')}<h1></h1><button class="ap-b" data-lv="fermer" aria-label="${esc(L.fermer)}">${I.fermer}</button></header><main class="ap-page" tabindex="-1"></main><nav class="lv-bas" hidden></nav><div class="lv-panneau" hidden></div>`;
    await montrer(); entree.pret();
  }
  function panne(encore, code) { const e = $('.ap-page') || R; e.innerHTML = `<div class="ap-etat"><p>${esc(code === 'retire' || code === 'inconnu' ? u.retire : L.panne)}</p>${code ? '' : `<button class="ap-plein" data-lv="encore">${esc(L.encore)}</button>`}${e === R ? `<button class="ap-clair" data-lv="fermer">${esc(L.fermer)}</button>` : ''}</div>`; R.encore = encore; }
  async function montrer(retourne) {
    quitterVue(); const moi = ++dessin, ici = pile.at(-1), p = $('.ap-page'), bas = $('.lv-bas'); R.dataset.vue = ici.v; bas.hidden = true; R.classList.toggle('nuit', ici.v === 'lire' && !!reglages().nuit);
    $('.nr span').textContent = ici.direct && depuisQuestion ? u.retourQuestion : L.retour;
    try { $('.ap-haut h1').textContent = ici.v === 'accueil' ? u.titre : ici.v === 'nour' ? u.sourcesNour : titre(E(ici.id) || F.registre.externes.find(x => x.id === ici.id) || F.edition(ici.id)); await vues[ici.v](p, ici, retourne, () => moi === dessin && !fini); }
    catch (e) { console.error('[bibliothèque]', e); if (moi === dessin && !fini) panne(() => montrer(retourne), e.code); }
    if (moi === dessin && !fini && ici.v !== 'lire') p.focus({ preventScroll: true });
  }

  // ── CATALOGUE ──
  const sorte = o => o.e || (o.x ? 'verif' : 'externe'), etat = o => u.etat[sorte(o)], pastille = o => `<small class="lv-etat lv-${sorte(o)}">${esc(etat(o))}${o.ec && u.ecoles[o.ec] ? `<span class="lv-ecole">${esc(u.ecoles[o.ec])}</span>` : ''}</small>`;
  const dehors = x => (x?.voir ? `<a class="ap-clair lv-hors" href="${esc(x.voir[1])}" target="_blank" rel="noopener">${dire(u.lireSource, { s: `\u2066${x.voir[0]}\u2069` })}</a>` : '');
  const verbe = o => (o.id === 'coran' ? u.lireEntier : o.tm ? u.lireTomes : u.lire), lireAr = o => (langue !== 'ar' && !o.l[langue] ? `<small>${esc(u.lireArabe)}</small>` : '');
  const tous = () => Object.entries(F.registre.editions).map(([id, e]) => ({ id, ...e })), CORAN = () => ({ id: 'coran', nom: 'Coran', t: L.menu.coran, ar: 'القرآن الكريم', a: '', r: 'coran', e: 'complet', l: {} });
  const libelle = o => (o.id === 'coran' ? L.menu.coran : titre(o)), cles = o => { const t = [libelle(o), o.t, o.nom, o.ar, o.a, auteur(o), u.ecoles[o.ec] || ''].join(' '); return plier(t) + ' ' + sonne(t); }, trouve = (o, m) => cles(o).includes(m) || cles(o).includes(sonne(m));
  const DEDANS = (o, f) => (ECOLES.includes(f) ? o.ec === f : FILTRES[f](o));
  const FILTRES = { tout: () => true, complet: o => o.e === 'complet', langue: o => o.id === 'coran' || (langue === 'ar' && !!o.e) || !!o.l?.[langue], externe: o => !o.e };
  // Un livre de la liste : une image tirée du même relief, puis le livre lui-même, qui pivote
  const volume = o => (o.id === 'coran' ? `<span class="lv-cv livre-vitrine" data-coran><img src="assets/icones/livre-coran-2.webp" width="480" height="600" alt=""></span>` : `<span class="lv-cv lv-t-${teinte(o)}"><img src="assets/livres/vues/${o.id}.webp" width="240" height="300" alt="" loading="lazy"><canvas class="lv-vol" data-id="${o.id}" data-r="${o.r}" data-ep="${o.u ? epais(o) : 32}" data-titre="${esc(o.ar)}" aria-hidden="true"></canvas></span>`);
  const teinte = o => ({ coran: 'v', tafsir: 'v', hadith: 'n', fiqh: 'b', sira: 'i', ethique: 'n', aqida: 'v' }[o.r]);
  const ligne = o => `<li><button class="ap-porte" data-lv="livre" data-id="${o.id}">${volume(o)}<span><strong>${esc(libelle(o))}</strong>${langue === 'ar' || o.id === 'coran' ? '' : `<span class="lv-ar" lang="ar" dir="rtl">${esc(o.ar)}</span>`}${o.a ? `<small>${esc(auteur(o))}</small>` : ''}${pastille(o)}</span>${I.suite}</button></li>`;
  const niche = r => { const larg = Math.min(948, innerWidth - 32) - 24, tout = [...(r === 'coran' ? [CORAN()] : []), ...tous().filter(o => o.r === r)], par = Math.ceil(tout.length / Math.max(1, Math.ceil(tout.length / Math.min(12, Math.floor(larg / 34))))) || 1; let h = ''; for (let i = 0; i < tout.length; i += par) h += planche(r, tout.slice(i, i + par), larg, i); return h; };
  const planche = (r, l, larg, rang) => { const k = Math.min(1, (larg - 3 * l.length) / l.reduce((n, o) => n + epais(o), 0)); return `<section class="lv-niche${l.length < 3 ? ' lv-face' : ''}${l.length < 2 ? ' lv-seul' : ''}" data-r="${r}" aria-label="${esc(u.rayons[r])}">${rang ? '' : `<h3>${esc(u.rayons[r])}</h3>`}<div class="lv-planche">${l.map(o => `<button class="lv-tome lv-t-${teinte(o)}" data-lv="livre" data-id="${o.id}" style="--ep:${(epais(o) * k).toFixed(1)};--vue:url(${new URL(`assets/livres/vues/dos-${o.id}.webp`, BASE).href})"><span class="lv-ti" lang="ar" dir="rtl">${esc(o.ar)}</span><span class="lv-so">${esc(libelle(o))}</span></button>`).join('')}</div></section>`; };
  const epais = o => (o.id === 'coran' ? 40 : Math.round(Math.min(46, 26 + Math.sqrt(o.u) / 5)));
  const derniere = () => { const x = G.lire().lus.find(x => E(x.id)); return x ? `<button class="ap-porte ap-reprendre" data-lv="reprendre">${volume({ id: x.id, ...E(x.id) })}<span><small>${esc(u.reprendre)}</small><strong>${esc(titre(E(x.id)))}</strong><small>${esc(nomPassage(x.id, x.p))}${x.part ? ` · ${ch(Math.round(x.part * 100))} %` : ''}</small></span>${I.suite}</button>` : ''; };
  const vues = {
    async accueil(p, v, retourne) {
      const rayons = reglages().vue !== 'liste';
      // La page des rayons déjà montée est rendue telle quelle : rien ne se redessine sous les yeux
      if (tenue?.l === innerWidth && tenue.v === v) { p.replaceChildren(tenue.n); $('.lv-reprise').innerHTML = derniere(); corps(v); animer(p); p.scrollTop = retourne ? v.y || 0 : 0; return; }
      scene?.dispose(); scene = null; tenue = null;
      p.innerHTML = `<div class="ap-col lv-accueil"><form class="lv-cherche" role="search"><label for="lv-q">${esc(u.chercher)}</label><div>${I.loupe}<input id="lv-q" type="search" autocomplete="off" enterkeyhint="search" value="${esc(v.q || '')}"></div></form><div class="lv-suite"><div class="lv-reprise">${derniere()}</div>
        <button class="ap-porte lv-nour" data-lv="nour"><span><strong>${esc(u.sourcesNour)}</strong><small>${esc(u.sourcesNourAide)}</small></span>${I.suite}</button>
        <div class="lv-tete"><h2>${esc(u.collections)}</h2><div class="lv-deux" role="group" aria-label="${esc(u.collections)}"><button data-lv="vue" data-k="rayons" aria-pressed="${rayons}">${esc(u.rayonnages)}</button><button data-lv="vue" data-k="liste" aria-pressed="${!rayons}">${esc(u.liste)}</button></div></div></div><div class="lv-corps"></div><p class="ap-aide">${esc(u.reliure)}</p></div>`;
      tenue = { n: p.firstElementChild, v, l: innerWidth, z: null }; corps(v); animer(p); p.scrollTop = retourne ? v.y || 0 : 0;
    },
    nour(p, v, retourne) {
      const l = tous().filter(o => o.p === 'transmis');
      p.innerHTML = `<div class="ap-col"><p class="ap-intro">${esc(u.sourcesNourAide)}</p><ul class="lv-liste">${ligne(CORAN())}${l.map(ligne).join('')}</ul></div>`; p.scrollTop = retourne ? v.y || 0 : 0; animer(p);
    },
    async fiche(p, v, retourne) {
      const o = E(v.id), x = o || F.registre.externes.find(e => e.id === v.id), S = o && F.registre.sources[o.s], case_ = (t, c) => `<dt>${esc(t)}</dt><dd>${c}</dd>`, q = o?.q || {};
      const manque = o ? [...(o.e === 'partiel' ? [] : [esc(u.jamaisCompare)]), ...(q.preface && o.e === 'partiel' ? [esc(u.manque.preface)] : []), ...(q.part ? [dire(u.manque.part, { n: ch(q.part) })] : []), ...(o.mq ? [`${esc(u.manque.livres)} ${ecritureArabe}${esc(o.mq.join('، '))}</span>`] : []), ...(o.ne ? [dire(u.manque.entrees, { n: ch(o.ne) })] : []), ...['numeros', 'vides', 'coupes'].filter(k => q[k]).map(k => compter(u.manque[k], q[k])), ...(o.cp ? [o.cp.map(r => `<button class="ap-lien" data-lv="ouvrir" data-id="${v.id}" data-p="${r}">\u2066${ch(r)}\u2069</button>`).join(' ')] : []), ...(q.fin ? [esc(u.manque.fin)] : []), ...(o.tm ? [dire(u.tomesSur, { n: ch(o.tm.p.length), t: ch(o.tm.p.length + o.tm.a.length) })] : []), ...(o.k ? [esc(u.sommaireAide)] : [])].map(t => `<p>${t}</p>`).join('') : '';
      const langues = o ? Object.keys(o.l).filter(l => l !== 'ar') : [], ed = x.ed || {}, reprend = o && G.lire().lus.find(y => y.id === v.id);
      p.innerHTML = `<div class="ap-col lv-fiche"><section class="lv-couv">${volume({ ...x, id: v.id })}<div><h2>${esc(titre(x))}</h2>${langue === 'ar' ? '' : `<p class="lv-ar" lang="ar" dir="rtl">${esc(x.ar)}</p>`}<p class="ap-aide">${esc(auteur(x))}</p>${pastille(x)}</div></section>
        ${o ? `<div class="lv-actes">${reprend ? `<button class="ap-plein" data-lv="ouvrir" data-id="${v.id}" data-p="${esc(reprend.p)}">${esc(u.reprendre)}</button>` : ''}<button class="${reprend ? 'ap-clair' : 'ap-plein'}" data-lv="ouvrir" data-id="${v.id}">${esc(verbe(o))}${lireAr(o)}</button></div>` : `<section><p>${esc(x.x ? u.verifAide : u.externeAide)}</p>${dehors(x)}</section>`}
        <section><h2>${esc(u.edition)}</h2><dl>${case_(u.auteur, esc(auteur(x)))}${u.ecoles[x.ec] ? case_(u.ecole, esc(u.ecoles[x.ec])) : ''}${x.de && E(x.de) ? case_(u.extraitDe, `<button class="ap-lien" data-lv="edition" data-id="${x.de}">${esc(titre(E(x.de)))}</button>`) : ''}${o ? case_(u.provenance, [...(o.s === 'wikisource' ? [] : [[S.u, S.n]]), ...(o.w ? [['https://ar.wikisource.org/wiki/' + encodeURI(o.w), `Wikisource · ${o.w}`]] : [])].map(([h, n]) => `<a href="${esc(h)}" target="_blank" rel="noopener"><bdi>${esc(n)}</bdi></a>`).join('<br>')) + case_(u.licence, esc(S.l) + (o.w && o.s !== 'wikisource' ? '<br>Wikisource : CC BY-SA 4.0' : '')) + (o.num ? case_(u.numerotation, esc(o.num)) : '') + case_(u.integralite, esc(etat(o)) + manque) + case_(u.transcription, esc(o.pg ? u.transcriptionPages : u.transcriptionAide)) + case_(u.religieux, esc(u.religieuxAide)) : ''}${x.ed ? case_(u.editionConnue, `${ecritureArabe}${esc([ed.responsable, ed.editeur, ed.tirage, ed.volumes && 'عدد الأجزاء: ' + ed.volumes].filter(Boolean).join('، '))}</span>`) : ''}</dl></section>
        ${o?.tm ? [[u.tomesIci, o.tm.p], [u.tomesAbsents, o.tm.a]].map(([t, l]) => `<section><h2>${esc(t)}</h2><ol class="lv-tomes" lang="ar" dir="rtl">${l.map(n => `<li>${esc(n)}</li>`).join('')}</ol></section>`).join('') : ''}
        ${o?.voir ? `<section>${dehors(o)}</section>` : ''}
        ${o ? `<section><h2>${esc(u.traductions)}</h2>${langues.length ? `<ul class="lv-langues">${langues.map(l => `<li><strong>${esc(nomLangue(l))}</strong>${o.l[l].e === 'partiel' ? ` <small>${esc(u.etat.partiel)} · ${compter(u.manque.vides, o.l[l].n)}</small>` : ''}<small>${o.l[l].v ? dire(u.traductionsAide, { v: `\u2066${o.l[l].v}\u2069` }) : ''}</small></li>`).join('')}</ul>${langue !== 'ar' && !o.l[langue] ? `<p class="ap-aide">${dire(u.sansCetteLangue, { l: nomLangue(langue) })}</p>` : ''}` : `<p class="ap-aide">${esc(u.sansTraduction)}</p>`}</section>` : ''}<details class="lv-sci"><summary>${esc(u.sci.titre)}</summary><div></div></details>${o ? `<p class="ap-aide">${esc(u.reliure)}</p>` : ''}</div>`;
      // Le détail pour chercheurs ne se charge qu'à l'ouverture ; sans réseau, le titre reste et rien n'est inventé
      p.querySelector('.lv-sci').addEventListener('toggle', async e => { const z = e.target.lastElementChild; if (!e.target.open || z.firstChild) return; const f = await lesFiches().catch(() => null); if (f && z.isConnected) z.innerHTML = ficheScientifique(Object.hasOwn(f, v.id) ? f[v.id] : null, u, { langue, chiffres: ch, nomLangue, edition: o ? { source: S.n, numerotation: o.num, limites: manque.replace(/<\/p><p>/g, ' ').replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&'), traductions: langues.filter(l => o.l[l].v).map(l => `${nomLangue(l)} (${o.l[l].v})`).join(' · ') } : {} }); else e.target.open = false; });
      p.scrollTop = retourne ? v.y || 0 : 0; animer(p);
    },
    lire: ouvrirLecteur
  };
  function corps(v) {
    const z = $('.lv-corps'), q = plier(v.q || ''), f = v.f || 'tout'; $('.lv-suite').hidden = !!q;
    const catalogue = [CORAN(), ...tous(), ...F.registre.externes];
    if (!q && reglages().vue !== 'liste') { if (!tenue.z) { z.innerHTML = `<div class="lv-rayons">${F.registre.rayons.map(niche).filter(Boolean).join('')}</div>`; const y = tenue.z = z.firstElementChild; y.classList.add('attend'); const fait = () => y.classList.remove('attend'); Promise.all([...y.querySelectorAll('.lv-tome')].map(b => { const i = new Image(); i.src = /url\((.+)\)/.exec(b.style.getPropertyValue('--vue'))[1]; return i.decode().catch(() => {}); })).then(fait); }      // les livres arrivent ensemble, jamais un par un
    else if (tenue.z.parentElement !== z) z.replaceChildren(tenue.z); if (!scene) monter3D($('.ap-page')); return; }
    const l = catalogue.filter(o => DEDANS(o, f) && (!q || sonne(v.q).split(' ').every((m, i) => trouve(o, m) || (q.split(' ')[i] && cles(o).includes(q.split(' ')[i]))))), groupes = F.registre.rayons.map(r => [r, l.filter(o => o.r === r)]).filter(g => g[1].length), [ref, num] = reference(v.q || '');
    z.innerHTML = `<div class="lv-filtres" role="group">${Object.keys(FILTRES).map(k => `<button data-lv="filtre" data-k="${k}" aria-pressed="${k === f}">${esc(u.filtres[k])}</button>`).join('')}</div><div class="lv-filtres lv-ecoles" role="group" aria-label="${esc(u.ecole)}">${ECOLES.map(k => `<button data-lv="filtre" data-k="${k}" aria-pressed="${k === f}">${esc(u.ecoles[k])}</button>`).join('')}</div>
      ${q ? `${ref ? `<button class="ap-porte" data-lv="ouvrir" data-id="${ref}" data-p="${esc(num)}"><span><strong>${esc(titre(E(ref)))}</strong><small>${esc(nomPassage(ref, num))}</small></span>${I.suite}</button>` : ''}<button class="ap-clair" data-lv="textes">${I.loupe}${dire(u.chercherTextes, { q: v.q.trim() })}</button><div class="lv-trouve" role="status"></div>` : ''}
      ${l.length ? groupes.map(([r, x]) => `<h3>${esc(u.rayons[r])} · ${compter(u.livres, x.length)}</h3><ul class="lv-liste">${x.map(ligne).join('')}</ul>`).join('') : `<p class="ap-aide">${esc(u.rien)}</p>`}`; animer(z);
  }
  // « bukhari 1 », « Sa'di 14:7 » : un livre suivi d'un numéro
  function reference(q) { const m = /^(.+?)[\s,n°]*(\d{1,5}(?::\d{1,4})?)$/i.exec(N.LANGUES && q.replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15).trim()); if (!m) return []; const k = sonne(m[1]).split(' '), o = tous().find(o => k.every(x => trouve(o, x)) && m[2].includes(':') === (o.g === 't' || (!!o.k && o.g !== 'n'))); return o ? [o.id, m[2]] : []; }
  // Cherche dans les textes, livre après livre ; s'arrête à la demande
  async function dansLesTextes(q, livres, z, arrive) {
    arret?.abort(); const moi = arret = new AbortController(), max = 60; let n = 0; z.innerHTML = `<p class="lv-cours"><span></span> <button class="ap-lien" data-lv="stop">${esc(u.arreter)}</button></p><ol class="lv-res"></ol>`;
    const cours = z.querySelector('.lv-cours span'), ol = z.querySelector('ol'); let coupe = false;
    boucle: for (const [id, l] of livres) {
      const nom = titre(E(id)); cours.textContent = N.dire(langue, u.enCours, { t: nom });
      try { for await (const x of F.chercher(id, l, q, moi.signal)) { if (moi.signal.aborted) break boucle; if (x.avance) { cours.textContent = `${N.dire(langue, u.enCours, { t: nom })} ${ch(Math.round(x.avance * 100))} %`; continue; } if (cache(id, x.ref)) continue;
        const e = extrait(x.t, q); ol.insertAdjacentHTML('beforeend', `<li><button class="lv-resultat" data-lv="${arrive}" data-id="${id}" data-p="${esc(x.ref)}" data-q="${esc(q)}"><small>${esc(livres.length > 1 ? nom + ' · ' : '')}${esc(nomPassage(id, x.ref))}</small><span lang="${l}" dir="${N.rtl(l) ? 'rtl' : 'ltr'}">${marquer(e.t, e.l)}</span></button></li>`); if (++n >= max) { coupe = true; break boucle; } } } catch (e) { if (moi.signal.aborted) break; }
    }
    if (arret === moi) arret = null; if (z.isConnected) z.querySelector('.lv-cours').innerHTML = `${n ? compter(u.resultats, n) : esc(u.aucunPassage)}${coupe ? ' ' + dire(u.limite, { n: max }) : ''}${livres.length > 1 ? ` <span class="ap-aide">${esc(u.sansGrands)}</span>` : ''}`;
  }
  const marquer = (t, l) => { let r = '', k = 0; for (const [a, b] of l) { if (a < k) continue; r += esc(t.slice(k, a)) + `<mark>${esc(t.slice(a, b))}</mark>`; k = b; } return r + esc(t.slice(k)); };
  const cache = (id, ref) => F.registre.caches?.has(`${id}/${ref}`);

  // ── RAYONNAGES EN RELIEF ── l'image s'ajoute par-dessus les livres déjà affichés ; sans elle, tout marche pareil
  const relief = () => !globalThis.nourLeger && !matchMedia('(prefers-reduced-motion: reduce)').matches && !(navigator.deviceMemory <= 2) && !navigator.connection?.saveData;
  let monte = null; const moteur = () => (atelier ||= import(new URL('assets/rayons.js', BASE).href).catch(e => { atelier = null; throw e; })), naskh = () => document.fonts?.load?.('24px Naskh', 'صحيح').catch(() => {});
  async function monter3D(p) {
    const z = tenue.z; if (!relief() || monte === z) return; monte = z;
    try { const [m] = await Promise.all([moteur(), naskh()]); if (fini || tenue?.z !== z || scene) return;
      scene = m.creerRayons({ zone: z, defile: p, pixels: Math.min(devicePixelRatio || 1, 2), libre: () => { const f = panneau?.nom === 'choisi' && $('.lv-feuille'); return f ? f.offsetTop + $('.lv-panneau').getBoundingClientRect().top - p.getBoundingClientRect().top : 0; }, echec() { finirEntree(); scene?.dispose(); scene = null; } }); } catch (e) { console.warn('[bibliothèque] sans relief', e.message); } finally { if (monte === z) monte = null; }
  }
  // Les livres de la liste, de la fiche et de « Reprendre » pivotent doucement ; sinon leur image reste
  async function animer(z) {
    if (!relief()) return; for (const c of z.querySelectorAll('[data-coran]:not(.vif)')) vitrine(c).catch(() => {});
    if (!z.querySelector('.lv-vol')) return; try { const [m] = await Promise.all([moteur(), naskh()]); if (fini || !z.isConnected) return; volumes ||= m.creerVolumes({ pixels: Math.min(devicePixelRatio || 1, 2.5), vu: () => !document.getElementById('coran'), echec() { volumes = null; } }); volumes.suivre(z); } catch (e) { console.warn('[bibliothèque] sans relief', e.message); }
  }
  function toucherLivre(id, bouton) {
    if (id === 'coran') return lireVerset('');
    if (!scene || !E(id) || !bouton.closest('.lv-rayons')) return aller({ v: 'fiche', id });
    const o = E(id); scene.sortir(id); F.sommaire(id).then(() => F.tranche(id, 'ar', 0, PAS)).catch(() => {}); panneau_(`<div class="lv-choisi"><h2>${esc(titre(o))}</h2><p class="ap-aide">${esc(auteur(o))}</p>${pastille(o)}<button class="ap-plein" data-lv="ouvrirLivre" data-id="${id}">${esc(verbe(o))}</button><button class="ap-clair" data-lv="edition" data-id="${id}">${esc(u.voirEdition)}</button></div>`, 'choisi', () => scene?.ranger());
  }

  // ── LECTEUR ──
  const sourceDe = (e, l) => F.registre.sources[e.l[l]?.s || e.s];
  async function ouvrirLecteur(p, v, retourne, encore) {
    const e = F.edition(v.id), [x] = await Promise.all([F.sommaire(v.id), e.g === 'h' && lesReserves()]), arabe = e.g; let place = await F.trouver(v.id, v.p); if (!encore()) return;
    const cible = v.p && v.p === (v.vise ??= v.p) ? v.p : ''; if (!place || cache(v.id, place.id)) { toast(place ? u.retire : u.introuvable, 4200); place = { i: 0, id: x.ids[0], exact: true }; } else if (!place.exact) toast(N.dire(langue, u.correspond, { n: ch(v.p) }), 5200);
    if (!v.p) { const c = x.ids.findIndex(k => k[0] !== 'c'); place = { i: 0, id: x.ids[0], exact: true, premier: c }; }
    const r = () => ({ mode: 'defile', montre: 'deux', taille: 0, ...reglages() }), trad = () => { const l = reglages().trad?.[v.id] || langue; return l !== 'ar' && e.l[l] ? l : ''; }, voulue = () => reglages().trad?.[v.id] || langue;
    // Sans édition publiée dans cette langue : la traduction automatique, si la source l'autorise
    const libre = F.registre.sources[e.s].d.traduction === 'oui', auto = () => { const l = voulue(); return l !== 'ar' && !e.l[l] && libre ? l : ''; }, encours = new Set();
    const placeDe = i => { const n = x.coupes.findLastIndex(c => c <= i); return [n, i - x.coupes[n]]; };
    // Ce qui est traduit du passage i : un texte par paragraphe, ou null tant qu'il en manque un morceau ; demander : va le chercher
    async function traduit(i, demander) {
      const l = auto(), [n, j] = placeDe(i), B = await F.bloc(v.id, 'ar', n), P = parties(B[j]), r = P.map(() => ''); if (!l || !P.length) return null;
      for (const [k, lot] of lots(B).entries()) { if (!lot.some(m => m[0] === j)) continue; const brut = await lotTraduit(adresse(v.id, n, k, l, x.blocs.ar[n], marqueCopies(lot.map(([i, c, a, b]) => parties(B[i])[c].slice(a, b)))), demander); if (!brut) return null; const t = recoller(brut); lot.forEach((m, q) => { if (m[0] === j) r[m[1]] += (r[m[1]] ? ' ' : '') + rendre(t.t[q], t.versets); }); }
      return r;
    }
    // Une traduction gardée sur l'appareil avant ce contrôle repasse ici : la copie fautive y laisse « … » et le lien du verset
    const rendre = (t, versets) => esc(sansCopie(t)).replace(/⟦(\d+)⟧/g, (_, k) => { let [ar, ref, , sr] = versets[k - 1] || []; const [f] = fautives(ar || ''); if (f) { ar = '…'; ref = f.v; } return ar ? `<span class="lv-cit" data-contenu="citation"><span lang="ar" dir="rtl">${sr === 'sr' ? `«${esc(ar)}»` : `﴿${esc(ar)}﴾`}</span>${ref ? ` <button data-lv="verset" data-p="${esc(ref)}">\u2066(${ch(ref)})\u2069</button>` : ''}</span>` : ''; });
    let a = 0, b = 0, plein = false, minuterie = 0, page = 0, sens = 1, colle = place.i;
    p.innerHTML = `<div class="lv-lecture"><div class="lv-avis"></div><div class="lv-texte"></div></div>`; const zone = p.firstChild, T = zone.querySelector('.lv-texte');
    const verset = async (ref, l) => { try { const q = await passageCoran(ref, l); return carte(q, { langue: l, L }); } catch (x) { return ''; } };
    async function dessiner(d, f) {
      const o = r(), l = trad(), montre = l ? o.montre : 'orig', [ar, tr, au] = await Promise.all([F.tranche(v.id, 'ar', d, f), l && montre !== 'orig' ? F.tranche(v.id, l, d, f) : null, auto() ? Promise.all(Array.from({ length: f - d }, (_, k) => traduit(d + k, false).catch(() => null))) : []]);
      const versets = arabe === 't' ? await Promise.all(ar.map(s => verset(s[0], voulue()))) : [], N_ = G.lire(), S = new Set(N_.signets.filter(s => s.id === v.id).map(s => s.p)), M = new Map(N_.notes.filter(s => s.id === v.id).map(s => [s.p, s.x]));
      return ar.map((s, i) => morceau(s, tr?.[i], l, montre, versets[i], d + i, S.has(s[0]), M.get(s[0]), au[i])).join('');
    }
    const ecrire = t => (v.q ? marquer(t, situer(t, v.q)) : esc(t)), dire_ = S => noteSignes(S, langue, ch, R.dir);
    // ref : un passage du livre en arabe ; une citation à copie fautive y est soulignée et annoncée, son texte reste le même
    const paras = (l, cls, lang, ref) => l.map(t => { const S = ref ? signesDe(t, v.id, ref) : []; return `<p class="${cls}" lang="${lang}" dir="${N.rtl(lang) ? 'rtl' : 'ltr'}">${souligner(t, S, ecrire)}</p>${dire_(S)}`; }).join('');
    const suivi = (s, i, au) => { const l = auto(); if (!l || !parties(s).length) return ''; return au ? `<div class="lv-auto" lang="${l}" dir="${N.rtl(l) ? 'rtl' : 'ltr'}">${au.map(t => `<p class="lv-tr">${t}</p>`).join('')}</div><p class="lv-auto-dit">${esc(u.avisAuto)}</p>` : `<button class="lv-traduire" data-lv="traduire" data-i="${i}"${encours.has(i) ? ' aria-busy="true" disabled' : ''}>${I.langue}<span>${esc(encours.has(i) ? u.enTraduction : u.traduire)}</span></button>`; };
    function morceau(s, t, l, montre, vers, i, marque, note, au) {
      const ref = s[0], tete = x.toc.find(y => y[1] === i), titreLivre = tete ? `<h2 class="lv-livre" lang="ar" dir="rtl">${esc(tete[0])}</h2>` : '';
      if (s[1] === 'r' || cache(v.id, ref)) return `<article dir="${R.dir}" class="lv-p" data-i="${i}" data-id="${esc(ref)}">${titreLivre}<p class="ap-aide">${esc(u.retire)}</p></article>`;
      if (s[1] === 'k') return `<article dir="${R.dir}" class="lv-p lv-k" data-i="${i}" data-id="${esc(ref)}">${titreLivre}${tete?.[0] === s[2] ? '' : `<h3 lang="ar" dir="rtl">${esc(s[2])}</h3>`}${s[3] ? paras([s[3]], 'ar lv-intro', 'ar', ref) : ''}${suivi(s, i, au)}</article>`;
      if (s[1] === 'i') return `<article dir="${R.dir}" class="lv-p" data-i="${i}" data-id="${esc(ref)}">${titreLivre}${paras([s[2]], 'ar', 'ar', ref)}${suivi(s, i, au)}</article>`;
      // Seuls les jugements dont l'auteur est établi portent un nom ; s[6] compte les autres, et le lecteur le sait
      const degres = arabe === 'h' && (s[5]?.length || s[6]) ? bloc(`${v.id}:${ref}`, s[5], { caches: s[6], u, esc, deuxPoints: N.deuxPoints(langue), virgule: N.virgule(langue), reserves, chiffres: ch }) : e.j ? `<p class="lv-degres">${esc(u.sansDegre)}</p>` : '';
      const orig = arabe === 'h' ? `<div class="ar lv-h" lang="ar" dir="rtl">${[s[2], s[3], s[4]].map((y, k) => y && `<span class="${k === 1 && s[2] ? 'lv-matn' : 'lv-isnad'}">${souligner(y, signesDe(y, v.id, ref), ecrire)}</span>`).filter(Boolean).join(' ')}</div>${dire_([s[2], s[3], s[4]].flatMap(y => signesDe(y || '', v.id, ref)))}` : montre === 'trad' && textesDe(t || []).length ? '' : paras(textesDe(s), 'ar', 'ar', ref) || renvoi(s);
      const rendu = t && montre !== 'orig' ? (textesDe(t).length ? paras(textesDe(t), 'lv-tr', l) : renvoi(t) || `<p class="ap-aide">${compter(u.manque.vides, 1)}</p>`) : suivi(s, i, au);
      return `<article dir="${R.dir}" class="lv-p${ref === cible ? ' lv-ici' : ''}" data-i="${i}" data-id="${esc(ref)}">${titreLivre}<header><strong>${esc(nomPassage(v.id, ref))}</strong>${marque ? `<span class="lv-marque" role="img" aria-label="${esc(u.signets)}">${I.signet}</span>` : ''}<button class="lv-plus" data-lv="actions" data-p="${esc(ref)}" aria-label="${esc(u.actions)} · ${esc(nomPassage(v.id, ref))}">${I.points}</button></header>${vers ? `<div class="lv-verset">${vers}</div>` : ''}${orig}${coupe(s)}${aComparer(s)}${rendu}${au ? coupe(s) : ''}${degres}${note ? `<aside class="lv-note"><strong>${esc(u.note)}</strong><p dir="auto">${esc(note)}</p></aside>` : ''}</article>`;
    }
    // Un verset expliqué avec un autre : on y mène, sans répéter ni laisser croire à un manque
    const renvoi = s => (s[2]?.v ? `<p class="ap-aide"><button class="ap-lien" data-lv="saut" data-p="${esc(s[2].v)}">${dire(u.avec, { n: `\u2066${ch(s[2].v)}\u2069` })}</button></p>` : '');
    // Une citation dont l'écriture s'écarte du mushaf n'est pas corrigée : le verset exact est à un appui
    const aComparer = s => { const m = s.at(-1)?.m; return m ? `<p class="ap-aide">${esc(u.comparerCoran)} ${m.split(' ').map(k => `<button class="ap-lien" data-lv="verset" data-p="${esc(k)}">\u2066${ch(k)}\u2069</button>`).join(' ')}</p>` : ''; };
    // La source s'arrête avant la fin : c'est écrit là où le texte s'interrompt
    const coupe = s => (s.at(-1)?.c ? `<p class="lv-coupe" role="note">${esc(u.finCoupee)}</p>` : '');
    const ici = () => { const h = p.getBoundingClientRect(), l = [...T.children]; return (r().mode === 'pages' ? l.find(e => { const q = e.getClientRects(); return [...q].some(c => c.right > h.left + 8 && c.left < h.right - 8); }) : l.find(e => e.getBoundingClientRect().bottom > h.top + 60)) || l[0]; };
    function retenir() { if (R.classList.contains('lv-entre')) { minuterie = setTimeout(retenir, 400); return; } const e = ici(); if (!e || !lecteur) return; let q = e; while (q && /^[cl]/.test(q.dataset.id)) q = q.nextElementSibling; const ref = (q || e).dataset.id; if (v.p !== ref) { v.p = ref; if (v.pas) { v.pas.d.x = dit(v); Parcours.noter(); } else if (entree.pas.d) { entree.pas.d.ou = `${v.id}/${ref}`; Parcours.noter(); } } colle = +(q || e).dataset.i; G.lu(v.id, ref, (colle + 1) / x.n); chapitre(colle); }
    function chapitre(i) { const t = x.toc.findLast(y => y[1] <= i); const z = $('.lv-chap'); if (z && t) z.innerHTML = `${ecritureArabe}${esc(t[0])}</span> · ${ch(Math.max(1, Math.round((i + 1) / x.n * 100)))} %`; }
    async function etendre(vers) {
      if (plein) return; plein = true;
      try {
        if (vers > 0 && b < x.n) { const h = await dessiner(b, Math.min(x.n, b + PAS)); if (!lecteur) return; T.insertAdjacentHTML('beforeend', h); b = Math.min(x.n, b + PAS); if (b - a > GARDES) { const h0 = p.scrollHeight; for (let k = 0; k < PAS; k++) T.firstChild.remove(); a += PAS; p.scrollTop -= h0 - p.scrollHeight; } }
        else if (vers < 0 && a > 0) { const d = Math.max(0, a - PAS), h = await dessiner(d, a); if (!lecteur) return; const h0 = p.scrollHeight, y = p.scrollTop; T.insertAdjacentHTML('afterbegin', h); a = d; p.scrollTop = y + p.scrollHeight - h0; if (b - a > GARDES) { for (let k = 0; k < PAS; k++) T.lastChild.remove(); b -= PAS; } }
      } finally { plein = false; }
    }
    // Pages : le navigateur compose les colonnes ; on glisse d'une largeur
    const large = () => T.clientWidth, pagesEnTout = () => Math.max(1, Math.round((T.scrollWidth + ecart()) / (large() + ecart()))), ecart = () => parseFloat(getComputedStyle(T).columnGap) || 0;
    const glisser = (dx = 0, vif) => { T.style.transition = vif ? 'none' : ''; T.style.transform = `translateX(${sens * page * (large() + ecart()) + dx}px)`; };
    async function tourner(n) {
      if (plein) return; const total = pagesEnTout();
      if (page + n >= total || page + n < 0) { const d = n > 0 ? b : a - PAS; if (d >= x.n || (n < 0 && a === 0)) return glisser(); plein = true; try { await feuillet(Math.max(0, d)); page = n < 0 ? pagesEnTout() - 1 : 0; glisser(0, true); T.animate?.([{ opacity: .2 }, { opacity: 1 }], 200); } finally { plein = false; } }
      else { page += n; glisser(); } setTimeout(retenir, 330);
    }
    async function feuillet(d) { a = d; b = Math.min(x.n, d + PAS); T.innerHTML = await dessiner(a, b); }
    async function poser(i) {
      const o = r(), pages = o.mode === 'pages'; R.style.setProperty('--lv', [1, 1.15, 1.32, 1.5, 1.75][o.taille] || 1); R.classList.toggle('nuit', !!o.nuit); R.classList.toggle('lv-dys', !!o.dys); zone.className = 'lv-lecture' + (pages ? ' lv-pages' : ''); sens = !trad() || o.montre !== 'trad' ? 1 : N.rtl(trad()) ? 1 : -1; T.dir = sens > 0 ? 'rtl' : 'ltr'; T.style.transform = '';
      const manqueLangue = voulue() !== 'ar' && !e.l[voulue()]; zone.querySelector('.lv-avis').innerHTML = `<p class="lv-chap"></p>${manqueLangue && !libre ? `<p>${esc(u.interdit)}</p><p>${['sadi', 'muyassar'].filter(E).map(id => `<button class="ap-lien" data-lv="ouvrir" data-id="${id}" data-p="${esc(/^\d+:/.test(x.ids[i]) ? x.ids[i] : '')}">${esc(titre(E(id)))}</button>`).join(' · ')}</p>` : manqueLangue ? `<p>${dire(u.sansCetteLangue, { l: nomLangue(voulue()) })}</p>` : trad() && o.montre !== 'orig' ? `<p>${dire(u.traductionsAide, { v: `\u2066${e.l[trad()].v || '—'}\u2069` })} · <a href="${esc(sourceDe(e, trad()).u)}" target="_blank" rel="noopener">${esc(sourceDe(e, trad()).n)}</a></p>` : ''}`;
      if (pages) { await feuillet(Math.floor(i / PAS) * PAS); if (!encore()) return; page = 0; glisser(0, true); const c = T.querySelector(`[data-i="${i}"]`); if (c) { const h = T.getBoundingClientRect(), q = c.getClientRects()[0]; page = Math.max(0, Math.floor(Math.abs((sens > 0 ? h.right - q.right : q.left - h.left) + 4) / (large() + ecart()))); } glisser(0, true); }
      else { a = Math.max(0, i - 4); b = Math.min(x.n, i + PAS); T.innerHTML = await dessiner(a, b); if (!encore()) return; const c = T.querySelector(`[data-i="${i}"]`); p.scrollTop = i === 0 ? 0 : p.scrollTop + c.getBoundingClientRect().top - p.getBoundingClientRect().top - 10; }
      chapitre(i); colle = i;
    }
    // Le sens du doigt : la page suit, puis tourne ou revient
    let x0 = null, y0 = 0, dx = 0, t0 = 0;
    const debut = q => { if (r().mode !== 'pages' || q.target.closest('button,a') || q.pointerType === 'mouse') return; x0 = q.clientX; y0 = q.clientY; dx = 0; t0 = q.timeStamp; }, bouge = q => { if (x0 === null) return; dx = q.clientX - x0; if (Math.abs(q.clientY - y0) > Math.abs(dx) + 12) { x0 = null; return glisser(); } if (Math.abs(dx) > 8 && !getSelection()?.toString()) glisser(dx, true); }, fin = q => { if (x0 === null) return; x0 = null; const vite = Math.abs(dx) / Math.max(1, q.timeStamp - t0) > .45; if (!getSelection()?.toString() && (Math.abs(dx) > large() / 3 || (vite && Math.abs(dx) > 24))) tourner(Math.sign(dx) * sens); else glisser(); };
    const defile = () => { if (r().mode === 'pages') return; clearTimeout(minuterie); minuterie = setTimeout(retenir, 180); if (p.scrollTop < 900) etendre(-1); if (p.scrollHeight - p.scrollTop - p.clientHeight < 1400) etendre(1); };
    p.addEventListener('scroll', defile, { passive: true }); zone.addEventListener('pointerdown', debut); zone.addEventListener('pointermove', bouge); zone.addEventListener('pointerup', fin); zone.addEventListener('pointercancel', () => { x0 = null; glisser(); });
    // Traduit un passage, puis le montre à sa place : la page ne saute pas
    async function traduire(i) {
      if (encours.has(i) || !auto()) return; encours.add(i); const l = auto(), remettre = async () => { for (const c of [...T.children]) { const k = +c.dataset.i, z = c.querySelector('.lv-traduire'); if (!z) continue; const [s] = await F.tranche(v.id, 'ar', k, k + 1), au = await traduit(k, false).catch(() => null); if (auto() !== l || !c.isConnected) return; if (au || k === i) { const avait = z === document.activeElement || document.activeElement === document.body; z.outerHTML = suivi(s, k, au); if (k === i && au && avait) { const q = c.querySelector('.lv-auto'); q.tabIndex = -1; q.focus({ preventScroll: true }); } } } };
      await remettre(); try { await traduit(i, true); } catch (q) { toast(q.dit || L.panne, 5200); } finally { encours.delete(i); if (lecteur && encore()) await remettre(); }
    }
    lecteur = { v, e, x, r, trad, voulue, libre, auto, traduit, traduire, tourner, async refaire(i = colle) { await poser(i); }, aller(ref) { return F.trouver(v.id, ref).then(q => { if (!q) { toast(u.introuvable); return false; } if (!q.exact) toast(N.dire(langue, u.correspond, { n: ch(ref) }), 4200); v.vise = v.p = q.id; return poser(q.i).then(() => { retenir(); return true; }); }); }, finir() { clearTimeout(minuterie); p.removeEventListener('scroll', defile); p.style.overflow = ''; } };
    const bas = $('.lv-bas'), b_ = (k, i, t) => `<button data-lv="${k}">${i}<span>${esc(t)}</span></button>`; bas.innerHTML = `<div class="lv-tourne"><button data-lv="avant">${esc(u.pagePrecedente)}</button><button data-lv="apres">${esc(u.pageSuivante)}</button></div><div class="lv-outils">${b_('sommaire', I.sommaire, u.sommaire)}${b_('chercher', I.loupe, u.rechercher)}${b_('signets', I.signet, u.signets)}${b_('langues', I.langue, u.traduction)}${b_('affichage', I.aa, u.affichage)}</div>`; bas.hidden = false; zonePages();
    await poser(place.i); if (!encore()) return; p.focus({ preventScroll: true }); setTimeout(() => { if (encore()) retenir(); }, 400);
  }
  const zonePages = () => { $('.lv-tourne').hidden = reglages().mode !== 'pages'; };
  let retaille = 0, largeur = innerWidth; function tailler() { clearTimeout(retaille); const l = innerWidth; retaille = setTimeout(() => { if (lecteur) lecteur.refaire(); else if (l !== largeur && tenue && pile.at(-1).v === 'accueil') montrer(true); largeur = l; }, 200); }

  // ── PANNEAUX ── une feuille au bas de l'écran ; « Retour » la referme
  function panneau_(html, nom, apres) { if (panneau) { Parcours.retirer(panneau.pas); fermerPanneau(true); } const z = $('.lv-panneau'); panneau = { nom, apres, focus: document.activeElement, pas: Parcours.ouvrir({ defaire: () => fermerPanneau(true) }) }; z.innerHTML = `<div class="lv-fond" data-lv="fermerPanneau"></div><div class="lv-feuille" role="dialog" aria-modal="true"><button class="ap-b lv-x" data-lv="fermerPanneau" aria-label="${esc(L.fermer)}">${I.fermer}</button>${html}</div>`; z.hidden = false; z.className = 'lv-panneau lv-pn-' + nom; $('.ap-page').inert = $('.lv-bas').inert = true; z.querySelector('.lv-feuille button:not(.lv-x),.lv-feuille input,.lv-x')?.focus({ preventScroll: true }); }
  function fermerPanneau(deja) { if (!panneau) return; const q = panneau; panneau = null; arret?.abort(); if (!deja) Parcours.retirer(q.pas); const z = $('.lv-panneau'); z.hidden = true; z.innerHTML = ''; $('.ap-page').inert = $('.lv-bas').inert = false; q.apres?.(); if (q.focus?.isConnected) q.focus.focus({ preventScroll: true }); }
  const bascule = (k, t, oui) => `<button class="mm-bascule lv-bascule" data-lv="bascule" data-k="${k}" role="switch" aria-checked="${!!oui}"><span>${esc(t)}</span><i></i></button>`;
  const choix = (k, liste, ici, nom) => `<div class="lv-deux" role="group" aria-label="${esc(nom)}">${liste.map(([c, t, non]) => `<button data-lv="regle" data-k="${k}" data-c="${c}" aria-pressed="${c === ici}"${non ? ' disabled' : ''}>${esc(t)}</button>`).join('')}</div>`;
  const panneaux = {
    sommaire() { const { x, v } = lecteur, deux = E(v.id).g === 't' || (E(v.id).k && E(v.id).g !== 'n'); panneau_(`<h2>${esc(u.sommaire)}</h2><form class="lv-aller"><label>${dire(u.allerAide, { x: ch(deux ? x.ids.find(k => /^\d+:\d\d$/.test(k)) || '14:7' : x.ids.find(k => /^\d+$/.test(k) && +k > 20) || 1) })}<input inputmode="${deux ? 'text' : 'numeric'}" autocomplete="off" name="n"></label><button class="ap-plein">${esc(u.aller)}</button></form><ol class="lv-toc">${x.toc.map(([t, i], n) => { const f = x.toc[n + 1]?.[1] ?? x.n, s = x.sous.filter(y => y[1] >= i && y[1] < f && y[0].length > 5); return `<li><button data-lv="place" data-i="${i}"><small>${ch(n + 1)}</small>${ecritureArabe}${esc(t)}</span></button>${s.length ? `<button class="ap-lien" data-lv="sous" data-n="${n}" aria-expanded="false">${esc(u.chapitres)} · ${ch(s.length)}</button>` : ''}</li>`; }).join('')}</ol>`, 'sommaire'); },
    chercher(q = '') { panneau_(`<h2>${esc(u.chercherLivre)}</h2><form class="lv-dans"><input type="search" name="q" autocomplete="off" enterkeyhint="search" dir="auto" aria-label="${esc(u.chercherLivre)}" value="${esc(q)}"><button class="ap-plein">${esc(u.rechercher)}</button></form><div class="lv-trouve" role="status"></div>`, 'chercher'); $('.lv-dans input').focus(); },
    signets() { const { v } = lecteur, o = G.lire(), l = [...o.notes.map(n => ({ ...n, k: 'n' })), ...o.signets.filter(s => !o.notes.some(n => n.id === s.id && n.p === s.p))].filter(s => s.id === v.id).sort((a, b) => b.t - a.t); panneau_(`<h2>${esc(u.signets)}</h2><p class="ap-aide">${esc(u.notePrivee)}</p>${l.length ? `<ul class="lv-marques">${l.map(s => `<li><button class="lv-resultat" data-lv="saut" data-p="${esc(s.p)}"><small>${esc(nomPassage(v.id, s.p))}</small>${s.x ? `<span dir="auto">${esc(s.x)}</span>` : ''}</button></li>`).join('')}</ul>` : `<p>${esc(u.sansSignet)}</p>`}`, 'signets'); },
    langues() { const { e, r, trad, voulue } = lecteur, dispo = Object.keys(e.l).filter(l => l !== 'ar'), w = voulue(); panneau_(`${trad() ? `<h2>${esc(u.afficher)}</h2>${choix('montre', [['orig', u.original], ['trad', u.traduction, hadith(lecteur.v.id)], ['deux', u.deux]], r().montre, u.afficher)}` : ''}<h2>${esc(u.langueTraduction)}</h2>${dispo.length ? '' : `<p class="ap-aide">${esc(lecteur.libre ? u.sansTraduction : u.interdit)}</p>`}<ul class="lv-choixl">${N.CODES.filter(l => l !== 'ar' && (N.publiee(l) || e.l[l])).sort((a, b) => !!e.l[b] - !!e.l[a]).map(l => `<li><button data-lv="regle" data-k="trad" data-c="${l}" aria-pressed="${l === w}"><span lang="${l}" dir="auto">${esc(N.LANGUES[l].nom)}</span><small>${esc(nomLangue(l))}${e.l[l] ? (e.l[l].e === 'partiel' ? ' · ' + esc(u.etat.partiel) : '') : ' · ' + esc(lecteur.libre ? u.auto : u.original)}</small></button></li>`).join('')}</ul>`, 'langues'); },
    affichage() { const o = lecteur.r(); panneau_(`<h2>${esc(u.affichage)}</h2>${choix('mode', [['defile', u.defilement], ['pages', u.pages]], o.mode, u.affichage)}<div class="lv-taille"><button data-lv="taille" data-n="-1" aria-label="${esc(u.tailleMoins)}"${o.taille <= 0 ? ' disabled' : ''}>A−</button><button data-lv="taille" data-n="1" aria-label="${esc(u.taillePlus)}"${o.taille >= 4 ? ' disabled' : ''}>A+</button></div>${bascule('nuit', u.nuit, o.nuit)}${bascule('dys', u.dyslexie, o.dys)}<button class="ap-clair" data-lv="edition" data-id="${lecteur.v.id}">${esc(u.voirEdition)}</button>`, 'affichage'); },
    actions(p) { const { v, e } = lecteur, b = (k, t) => `<button class="ap-clair" data-lv="${k}" data-p="${esc(p)}">${esc(t)}</button>`; panneau_(`<h2>${esc(nomPassage(v.id, p))}</h2><div class="lv-actes">${b('signet', G.signet(v.id, p) ? u.retirerSignet : u.signet)}${b('note', G.note(v.id, p) ? u.note : u.ecrireNote)}${b('copier', u.copier)}${b('lien', u.lien)}${Object.keys(e.l).length > 1 ? b('comparer', u.comparer) : ''}${e.g === 't' ? b('autres', u.autres) : ''}${b('edition', u.voirEdition)}${b('signaler', u.signaler)}</div>`, 'actions'); },
    note(p) { const { v } = lecteur; panneau_(`<h2>${esc(u.note)} · ${esc(nomPassage(v.id, p))}</h2><form class="lv-ecrire" data-k="note" data-p="${esc(p)}"><textarea name="x" rows="6" dir="auto" maxlength="4000" aria-label="${esc(u.note)}">${esc(G.note(v.id, p))}</textarea><p class="ap-aide">${esc(u.notePrivee)}</p><button class="ap-plein">${esc(u.enregistrer)}</button></form>`, 'note'); },
    signaler(p) { panneau_(`<h2>${esc(u.signaler)}</h2><p>${esc(nomPassage(lecteur.v.id, p))}</p><form class="lv-ecrire" data-k="signaler" data-p="${esc(p)}"><textarea name="x" rows="5" dir="auto" maxlength="2000" required aria-label="${esc(u.signalerAide)}" placeholder="${esc(u.signalerAide)}"></textarea><button class="ap-plein">${esc(u.envoyer)}</button></form>`, 'signaler'); },
    async comparer(p) { const { v, e } = lecteur, { i } = await F.trouver(v.id, p), l = Object.keys(e.l), t = await Promise.all(l.map(c => F.tranche(v.id, c, i, i + 1))); if (!lecteur) return; panneau_(`<h2>${esc(u.comparer)} · ${esc(nomPassage(v.id, p))}</h2>${l.map((c, k) => `<section class="lv-compare"><h3>${esc(nomLangue(c))}${e.l[c].v ? ` <small dir="ltr">${esc(e.l[c].v)}</small>` : ''}</h3>${textesDe(t[k][0]).map(y => `<p lang="${c}" dir="${N.rtl(c) ? 'rtl' : 'ltr'}"${c === 'ar' ? ' class="ar"' : ''}>${c === 'ar' ? souligner(y, signesDe(y, v.id, p), esc) : esc(y)}</p>${c === 'ar' ? noteSignes(signesDe(y, v.id, p), langue, ch, R.dir) : ''}`).join('') || `<p class="ap-aide">${compter(u.manque.vides, 1)}</p>`}</section>`).join('')}`, 'comparer'); },
    autres(p) { panneau_(`<h2>${esc(u.autres)} · ${esc(nomPassage(lecteur.v.id, p))}</h2><div class="lv-actes">${tous().filter(o => o.g === 't' && o.id !== lecteur.v.id).map(o => `<button class="ap-clair" data-lv="ouvrir" data-id="${o.id}" data-p="${esc(p)}">${esc(titre(o))}</button>`).join('')}</div>`, 'autres'); }
  };
  async function texteDe(p) { const { v, e, trad, r, auto, traduit } = lecteur, { i } = await F.trouver(v.id, p), l = trad(), au = auto() ? await traduit(i, false).catch(() => null) : null, [[ar], tr] = await Promise.all([F.tranche(v.id, 'ar', i, i + 1), l && r().montre !== 'orig' ? F.tranche(v.id, l, i, i + 1) : null]); return [textesDe(ar).join(hadith(v.id) ? ' ' : '\n'), ...(ar.at(-1)?.c ? [u.finCoupee] : []), ...textesDe(ar).flatMap(t => signesDe(t, v.id, p)).slice(0, 1).map(() => `[${texteSigne(langue)[0]} ${[...new Set(textesDe(ar).flatMap(t => signesDe(t, v.id, p)).map(x => `(${ch(x.v)})`))].join(' ')}]`), ...(tr ? [textesDe(tr[0]).join('\n')] : []), ...(au ? [au.map(h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent; }).join('\n') + '\n' + u.avisAuto] : []), `${titre(e)}, ${nomPassage(v.id, p)} · ${sourceDe(e, l && tr ? l : 'ar').n}${l && tr ? ' ' + (e.l[l].v || '') : ''}\n${lienDe(v.id, p)}`].join('\n\n'); }
  const lienDe = (id, p) => `${location.origin}${location.pathname}#livre=${id}/${p}`, copier = async t => { try { await navigator.clipboard.writeText(t); toast(u.copie); } catch (e) { toast(L.panne); } };
  async function signaler(p, x) {
    const { v, trad } = lecteur, c = { type: 'signaler', edition: v.id, passage: p, langue: trad() || 'ar', message: x }; let recu = false;
    try { const q = await fetch('/api/livres', { method: 'POST', headers: { 'Content-Type': 'application/json', ...(await entetes?.().catch(() => ({}))) }, body: JSON.stringify(c) }); recu = q.ok; } catch (e) {}
    if (!recu) G.changer(o => { o.signales = [{ ...c, t: Date.now() }, ...o.signales].slice(0, 40); }); toast(recu ? u.signale : u.signaleGarde, 5200);
  }

  // ── GESTES ──
  const reprendrePlace = async () => { await lecteur?.refaire(); };
  const actions = {
    fermer, reculer: () => Parcours.reculer(), encore: () => R.encore?.(), fermerPanneau: () => fermerPanneau(), nour: () => aller({ v: 'nour' }), livre: b => toucherLivre(b.dataset.id, b), edition: b => { const id = b.dataset.id || lecteur?.v.id; fermerPanneau(); aller({ v: 'fiche', id }); },
    reprendre: () => { const x = G.lire().lus.find(x => E(x.id)); aller({ v: 'lire', id: x.id, p: x.p, vise: '' }); }, vue: b => { G.regler({ vue: b.dataset.k }); R.querySelectorAll('[data-lv=vue]').forEach(x => x.setAttribute('aria-pressed', x === b)); corps(pile.at(-1)); }, filtre: b => { const v = pile.at(-1); v.f = v.f === b.dataset.k && ECOLES.includes(v.f) ? 'tout' : b.dataset.k; if (v.pas) { v.pas.d.x = dit(v); } corps(v); $(`[data-lv=filtre][data-k=${v.f}]`)?.focus({ preventScroll: true }); },
    textes: () => { const v = pile.at(-1); dansLesTextes(v.q.trim(), PETITS.filter(E).map(id => [id, !/[\u0600-\u06ff]/.test(v.q) && E(id).l[langue] ? langue : 'ar']), $('.lv-trouve'), 'ouvrir'); }, stop: () => arret?.abort(),
    ouvrir: b => { if (panneau) fermerPanneau(); aller({ v: 'lire', id: b.dataset.id, p: b.dataset.p, q: b.dataset.q }); }, ouvrirLivre(b) { if (panneau) panneau.apres = null; fermerPanneau(); return entrerDans(b.dataset.id); },
    avant: () => lecteur.tourner(-1), apres: () => lecteur.tourner(1), sommaire: () => panneaux.sommaire(), chercher: () => panneaux.chercher(lecteur.v.q), signets: () => panneaux.signets(), langues: () => panneaux.langues(), affichage: () => panneaux.affichage(), actions: b => panneaux.actions(b.dataset.p),
    traduire: b => lecteur.traduire(+b.dataset.i), verset: b => lireVerset(b.dataset.p), place: b => { const i = +b.dataset.i; fermerPanneau(); lecteur.refaire(i); }, saut: b => { const l = lecteur, p = b.dataset.p; if (b.dataset.q) l.v.q = b.dataset.q; fermerPanneau(); l.aller(p); },
    sous: b => { const { x } = lecteur, n = +b.dataset.n, i = x.toc[n][1], f = x.toc[n + 1]?.[1] ?? x.n, deja = b.nextElementSibling; b.setAttribute('aria-expanded', !deja); if (deja) return deja.remove(); b.insertAdjacentHTML('afterend', `<ol>${x.sous.filter(y => y[1] >= i && y[1] < f && y[0].length > 5).map(([t, j]) => `<li><button data-lv="place" data-i="${j}">${ecritureArabe}${esc(t)}</span></button></li>`).join('')}</ol>`); },
    signet: b => { G.basculerSignet(lecteur.v.id, b.dataset.p); fermerPanneau(); reprendrePlace(); }, note: b => panneaux.note(b.dataset.p), signaler: b => panneaux.signaler(b.dataset.p), comparer: b => panneaux.comparer(b.dataset.p), autres: b => panneaux.autres(b.dataset.p), copier: async b => { const t = await texteDe(b.dataset.p); fermerPanneau(); copier(t); }, lien: b => { const p = b.dataset.p; fermerPanneau(); copier(lienDe(lecteur.v.id, p)); },
    regle: async b => { const { k, c } = b.dataset; if (k === 'trad') G.regler({ trad: { ...reglages().trad, [lecteur.v.id]: c }, ...(lecteur.r().montre === 'orig' ? { montre: 'deux' } : {}) }); else G.regler({ [k]: c }); zonePages(); await reprendrePlace(); panneaux[k === 'mode' ? 'affichage' : 'langues'](); $(`[data-c="${c}"]`)?.focus({ preventScroll: true }); },
    taille: async b => { G.regler({ taille: Math.max(0, Math.min(4, lecteur.r().taille + +b.dataset.n)) }); await reprendrePlace(); panneaux.affichage(); }, bascule: async b => { const k = b.dataset.k; G.regler({ [k]: !reglages()[k] }); await reprendrePlace(); panneaux.affichage(); $(`[data-k=${k}]`)?.focus({ preventScroll: true }); }
  };
  // Le livre sorti du rayon s'ouvre d'un second appui, même derrière la feuille
  // Le livre sorti se touche pour l'ouvrir, et se tourne un peu du bout du doigt ; il ne passe jamais par ces gestes seuls, « Lire » reste écrit
  let tourne = null; function surLeLivre(b, q) { const o = panneau?.nom === 'choisi' && b.matches('.lv-fond') && $('.lv-panneau [data-lv=ouvrirLivre]'); if (o && tourne?.vrai) return tourne = null, true; return o && scene?.touche(q.clientX, q.clientY) ? actions.ouvrirLivre(o) || true : null; }
  R.addEventListener('pointerdown', q => { if (entre?.hater && q.target.closest('.lv-sortie')) entre.hater(); tourne = panneau?.nom === 'choisi' && q.target.matches('.lv-fond') && scene?.touche(q.clientX, q.clientY) ? { x: q.clientX } : null; if (tourne) R.setPointerCapture?.(q.pointerId); }); R.addEventListener('pointermove', q => { if (!tourne || !q.buttons) return; const d = q.clientX - tourne.x; if (Math.abs(d) > 8) tourne.vrai = true; if (tourne.vrai) scene?.tourner(d / 260); });
  R.addEventListener('click', q => { const b = q.target.closest('[data-lv]'); if (b && R.contains(b) && !b.disabled) { q.preventDefault(); Promise.resolve(surLeLivre(b, q) || actions[b.dataset.lv]?.(b, q)).catch(e => { console.error('[bibliothèque]', e); toast(e.code === 'retire' ? u.retire : L.panne); }); } });
  R.addEventListener('input', q => { if (q.target.id !== 'lv-q') return; const v = pile.at(-1); v.q = q.target.value; arret?.abort(); corps(v); });
  R.addEventListener('submit', q => {
    q.preventDefault(); const f = q.target, d = new FormData(f);
    if (f.matches('.lv-cherche')) { const v = pile.at(-1); if (plier(v.q || '')) { f.querySelector('input').blur(); if (!$('.lv-corps [data-lv=livre]')) actions.textes(); } }
    else if (f.matches('.lv-aller')) { const l = lecteur, n = String(d.get('n')).replace(/[٠-٩۰-۹০-৯]/g, c => c.charCodeAt(0) & 15).replace(/[৬৭৮৯০-৫]/g, c => c.charCodeAt(0) - 0x9e6).trim(); if (n) l.aller(n).then(ok => ok && fermerPanneau()); }
    else if (f.matches('.lv-dans')) { const s = String(d.get('q')), { v, trad } = lecteur; if (plier(s)) dansLesTextes(s, [[v.id, !/[\u0600-\u06ff]/.test(s) && trad() ? trad() : 'ar']], $('.lv-panneau .lv-trouve'), 'saut'); }
    else if (f.matches('.lv-ecrire')) { const p = f.dataset.p, x = String(d.get('x')); if (f.dataset.k === 'note') { G.noter(lecteur.v.id, p, x); fermerPanneau(); reprendrePlace(); } else if (x.trim()) { signaler(p, x.trim()); fermerPanneau(); } }
  });
  function touche(q) {
    if (q.defaultPrevented || document.querySelector('#accOverlay.open')) return;
    if (q.key === 'Escape') { q.preventDefault(); q.stopPropagation(); return Parcours.reculer(); }
    if (q.key === 'Tab') { const z = panneau ? $('.lv-feuille') : R, l = [...z.querySelectorAll('button,a[href],input,textarea,summary,[tabindex="0"]')].filter(e => !e.disabled && !e.closest('[inert],[hidden]') && e.getClientRects().length); if (!l.length) return; const i = l.indexOf(document.activeElement); if (q.shiftKey && i <= 0) { q.preventDefault(); l.at(-1).focus(); } else if (!q.shiftKey && i === l.length - 1) { q.preventDefault(); l[0].focus(); } return; }
    if (lecteur && !panneau && !q.target.closest('input,textarea') && lecteur.r().mode === 'pages') { const s = { ArrowLeft: 1, ArrowRight: -1, PageDown: 2, PageUp: -2 }[q.key]; if (s) { q.preventDefault(); lecteur.tourner(Math.abs(s) === 2 ? s / 2 : s * ($('.lv-texte').dir === 'rtl' ? 1 : -1)); } }
  }
  await demarrer();
}
