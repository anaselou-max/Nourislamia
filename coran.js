// coran.js — Lecteur du Coran : le livre en volume, la traduction de la page et l'explication des savants.
// Chargé seulement quand on ouvre le Coran. Le texte arabe est contrôlé (empreinte SHA-256) avant d'être affiché.
import './langues.js';
import { TEXTE } from './coran-empreintes.js';
import { creerGarde, secours } from './coran-garde.js';
import { creerLecture, creerSuiveur, piste, MODES, VITESSES } from './coran-voix.js';
import { composer, poserBasmala, dessiner, reliure, garde, toucher, bandes, placesDesMots, teinter, POLICE, COUV, PAPIER } from './coran-page.js';

const N = globalThis.NOUR_LANGUES, BASE = new URL('./', import.meta.url), CLE = 'nour_coran', PAGES = 604, PAR_BLOC = 20;
const RANG_NOM = { fr: 2, en: 3, es: 4, pt: 5 };           // colonnes de index.json ; les autres langues ont contenus/sourates/<langue>.json
const NKO = { nom: 'ߒߞߏ', traduit: 'N’Ko' };               // édition en écriture n'ko, pour qui la lit : ce n'est pas une langue de l'app

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lier = s => s.replace(/« /g, '«\u00a0').replace(/ (?=[»;:!?ﷺ])/g, '\u00a0');                      // la ponctuation ne passe jamais seule à la ligne ; les mots restent les mêmes
const borne = (x, a, b) => Math.min(b, Math.max(a, x));
const nombre = i => String(i).padStart(2, '0');
const icone = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONES = {
  nuit: icone('<path d="M20 14.200A8 8 0 1 1 9.800 4a6.400 6.400 0 0 0 10.200 10.200z"/>'), jour: icone('<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600l1.500 1.500M16.900 16.900l1.500 1.500M5.600 18.400l1.500-1.500M16.900 7.100l1.500-1.500"/>'),
  fermer: icone('<path d="M6 6l12 12M18 6 6 18"/>'), liste: icone('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
  langue: icone('<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>'), livres: icone('<path d="m16 6 4 14M12 6v14M8 8v12M4 4v16"/>'),
  gauche: icone('<path d="m15 5-7 7 7 7"/>'), droite: icone('<path d="m9 5 7 7-7 7"/>'), loupe: icone('<path d="m21 21-4.3-4.3"/><circle cx="11" cy="11" r="7.5"/>'),
  son: icone('<path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>'), reglages: icone('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  lire: icone('<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>'), suspendre: icone('<path d="M8.500 6v12M15.500 6v12" stroke-width="3.200"/>'), avant: icone('<path d="M18 6v12l-9-6zM6 6v12"/>'), apres: icone('<path d="M6 6v12l9-6zM18 6v12"/>'), relire: icone('<path d="M4.500 12a7.500 7.500 0 1 0 2.600-5.700M4.500 4v4.500H9"/>')
};

// ── DONNÉES ───────────────────────────────────────
// Quelques éditions écrivent des lettres arabes sous leur forme déjà liée (ﻻ, ﻇ), absente de nos polices : la même lettre, écrite normalement, se lie toute seule
const lettres = t => t.replace(/[\uFB50-\uFD3D\uFD50-\uFDF9\uFE70-\uFEFC]/g, c => c.normalize('NFKC').replace(/^[ \u0640](?=[\u064B-\u0652])/, ''));
const souvenir = () => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } };
const memoire = new Map();
let index = null, debuts = [];
// Le texte arabe suit un chemin à part : octets comparés à l'empreinte figée dans le code (coran-empreintes.js), puis lus sans aucune transformation.
// Une copie altérée (réseau, cache) est supprimée et demandée une seule fois de nouveau au site ; si l'écart reste, rien n'est affiché.
const sha = async o => { if (!globalThis.crypto?.subtle) throw Object.assign(new Error('contrôle impossible sur cet appareil'), { altere: true }); return [...new Uint8Array(await crypto.subtle.digest('SHA-256', o))].map(x => x.toString(16).padStart(2, '0')).join(''); };
export const ALERTES = 'nour_coran_alertes';               // sur cet appareil : quel fichier, quand. Rien sur la personne.
function alerter(fichier, vu) { console.warn('[coran] copie altérée suspendue :', fichier); try { const l = JSON.parse(localStorage.getItem(ALERTES)) || []; localStorage.setItem(ALERTES, JSON.stringify([...l, { fichier, vu: vu.slice(0, 12), jour: new Date().toISOString().slice(0, 10) }].slice(-20))); } catch (e) {} }
async function oublierCopie(url) { try { for (const n of await caches.keys()) await (await caches.open(n)).delete(url, { ignoreSearch: true }); } catch (e) {} }
function lireTexte(i) {
  const chemin = `texte/${nombre(i)}.json`, attendu = TEXTE[i - 1];
  if (!memoire.has(chemin)) memoire.set(chemin, (async () => {
    const url = new URL(`assets/coran/${chemin}?v=${attendu.slice(0, 12)}`, BASE).href;
    for (const cache of ['default', 'reload']) {
      const r = await fetch(url, { cache }); if (!r.ok) throw new Error('HTTP ' + r.status);
      const o = await r.arrayBuffer(), vu = await sha(o); if (vu === attendu) return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(o));
      alerter(chemin, vu); await oublierCopie(url);
    }
    throw Object.assign(new Error('empreinte ' + chemin), { altere: true });
  })().catch(e => { memoire.delete(chemin); throw e; }));
  return memoire.get(chemin);
}
// La basmala des ouvertures : le verset 1:1 du corpus, sans son numéro
let BASMALA = '';
const basmala = async () => { if (BASMALA) return; const l = (await lireTexte(1))[0].find(x => x[0] !== '#').split(' '); if (l.length !== 5 || l[4] !== '١') throw Object.assign(new Error('basmala'), { altere: true }); BASMALA = l.slice(0, 4).join(' '); poserBasmala(BASMALA); };
// La même protection que le serveur, pour ce qui était déjà gardé sur l'appareil avant elle. Rend une copie : l'original n'est jamais modifié.
let prete; const gardeCoran = () => (prete ||= (async () => {
  const textes = [], comptes = []; let mots = [];
  for (const p of (await Promise.all(TEXTE.map((_, i) => lireTexte(i + 1)))).flat()) for (const l of p) if (l[0] === '#') comptes.push(0); else if (l !== '*') for (const m of l.split(' ')) if (/^[٠-٩]+$/.test(m)) { textes.push(mots.join(' ')); comptes[comptes.length - 1]++; mots = []; } else mots.push(m);
  return { ...creerGarde({ textes, comptes }), rang: (s, a) => comptes.slice(0, s - 1).reduce((x, y) => x + y, 0) + a - 1, textes };
})().catch(e => { prete = null; throw e; }));
export async function proteger(texte, lang, avis, avisLecture = '') { try { return (await gardeCoran()).proteger(texte, { lang, avis, avisLecture }); } catch (e) { const t = secours(texte, { lang, avis }); return { texte: t, retires: +(t !== texte), motifs: ['corpus'] }; } }
// Dernière relecture, une fois la page écrite : chaque cadre de verset affiché est comparé au mushaf, signe pour signe. Un écart est remplacé par l'avis, jamais corrigé. Rend le nombre d'écarts.
export async function relirePage(zone, avis) {
  let n = 0; for (const e of zone.querySelectorAll('.verset-ar')) { const b = e.closest('[data-ref][data-langue]'), vu = e.textContent; let juste = false; try { juste = b ? vu === `﴿${(await passage(b.dataset.ref, b.dataset.langue)).versets.map(v => `${v.arabe} ${v.numero}`).join(' ')}﴾` : !!(await gardeCoran()).cadreExact(vu.slice(1, -1)); } catch (x) {} if (!juste) { n++; e.textContent = avis; e.dataset.ecart = '1'; } }
  return n;
}
// Un passage déjà reçu (prêche gardé) est-il, signe pour signe, celui du corpus ?
export async function conforme(r) { const g = await gardeCoran(), x = g.reference(r.ref); return !!x && r.versets.length === x.b - x.a + 1 && r.versets.every((v, i) => v.ar === g.textes[g.rang(x.s, x.a) + i] && v.num === String(x.a + i).replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c])); }
function lire(chemin, empreinte) {
  if (!memoire.has(chemin)) memoire.set(chemin, (async () => {
    const r = await fetch(new URL('assets/coran/' + chemin + (empreinte ? '?v=' + empreinte.slice(0, 12) : ''), BASE)); if (!r.ok) throw new Error('HTTP ' + r.status);      // ?v= : gardé un an par le navigateur (vercel.json)
    const o = await r.arrayBuffer();
    if (empreinte && globalThis.crypto?.subtle) {
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', o))].map(x => x.toString(16).padStart(2, '0')).join('');
      if (h !== empreinte) throw Object.assign(new Error('empreinte ' + chemin), { altere: true });
    }
    return JSON.parse(lettres(new TextDecoder().decode(o)));
  })().catch(e => { memoire.delete(chemin); throw e; }));
  return memoire.get(chemin);
}
// Le site a peut-être été mis à jour depuis l'ouverture : les empreintes sont relues, une seule fois pour toutes les pages demandées ensemble
let relecture = null;
const relire = () => relecture ||= (memoire.delete('index.json'), lire('index.json')).then(ix => { index = ix; ajouterDirectes(); }).finally(() => { relecture = null; });
const blocs = new Map();                                   // blocs déjà arrivés, lisibles sans attendre
async function bloc(dossier, page) {
  if (dossier === 'texte') { const i = Math.ceil(page / PAR_BLOC), cle = 'texte/' + nombre(i); if (!blocs.has(cle)) { const [b] = await Promise.all([lireTexte(i), basmala()]); blocs.set(cle, b); } return blocs.get(cle); }
  if (index.traductions[dossier]?.ressource) return directes.has(dossier + page) || pageDirecte(dossier, page);
  const i = Math.ceil(page / PAR_BLOC), cle = dossier + '/' + nombre(i), chercher = () => lire(cle + '.json', index.empreintes[dossier]?.[i - 1]);
  if (!blocs.has(cle)) blocs.set(cle, await chercher().catch(e => { if (!e.altere) throw e; return relire().then(chercher); }));
  return blocs.get(cle);
}
const arrivee = (dossier, page) => directes.get(dossier + page) || blocs.get(dossier + '/' + nombre(Math.ceil(page / PAR_BLOC)))?.[(page - 1) % PAR_BLOC];
const sourateDe = rang => { let a = 0, b = 113; while (a < b) { const m = (a + b + 1) >> 1; debuts[m] <= rang ? a = m : b = m - 1; } return a + 1; };
const premierDe = page => (page > PAGES ? 6236 : index.premiers[page - 1]);

const prets = {};
const unefois = (cle, faire) => (prets[cle] ||= faire().catch(e => { delete prets[cle]; throw e; }));
const donnees = () => unefois('index', async () => { index = await lire('index.json'); let n = 0; debuts = index.sourates.map(s => (n += s.v) - s.v); });
// Les enregistrements contrôlés. Sans ce fichier, le livre se lit comme avant, sans bouton d'écoute.
let voix = null;
const sons = () => unefois('sons', async () => { const [v] = await Promise.all([lire('voix.json'), donnees()]); voix = v; ajouterDirectes(); });   // le sommaire d'abord : ses éditions reçoivent celles des voix
const ajouterDirectes = () => { for (const [l, e] of Object.entries(voix?.directes || {})) index.traductions[l] = e; };
// Une édition « directe » (voix.json) n'est pas rangée ici : son texte est demandé à son éditeur, page par page, et gardé le temps de la lecture seulement
const langueEd = l => index.traductions[l]?.langue || l, directes = new Map();
async function pageDirecte(l, page) {
  const { ressource } = index.traductions[l], debut = premierDe(page), fin = premierDe(page + 1), textes = [], situer = k => { const [s, a] = k.split(':').map(Number); return debuts[s - 1] + a - 1; };
  // Leur découpage en pages diffère parfois d'un verset du mushaf de Médine : chaque texte est rangé d'après son verset, et la page voisine complète
  for (const n of [page, page + 1, page - 1]) {
    if (n < 1 || n > PAGES) continue; const r = await fetch(`https://api.quran.com/api/v4/verses/by_page/${n}?translations=${ressource}&per_page=50`, { signal: AbortSignal.timeout?.(15000) }); if (!r.ok) throw new Error('HTTP ' + r.status);
    for (const v of (await r.json()).verses) { const i = situer(v.verse_key), x = v.translations?.find(x => x.resource_id === ressource)?.text; if (i >= debut && i < fin && x) textes[i - debut] = lettres(x); }
    if (Object.keys(textes).length === fin - debut) { directes.set(l + page, textes); return; }
  }
  throw new Error('page incomplète ' + page);
}
const police = () => unefois('police', async () => document.fonts.add(await new FontFace(POLICE, `url(${new URL('assets/coran/UthmanicHafs-v-3.0.ttf', BASE)})`).load()));
// Les matières photographiées du livre ne bloquent jamais l'ouverture
const image = f => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = new URL('assets/livre/' + f, BASE).href; });
const matieres = () => unefois('matieres', async () => { const [plat, travertin, or, tranche] = await Promise.race([Promise.all(['plat.webp', 'travertin-apercu.webp', 'or.webp', 'tranche.webp'].map(image)), new Promise(ok => setTimeout(ok, 6000, []))]); return { plat, travertin, or, tranche }; });
// La dalle en haute définition arrive ensuite, sans faire attendre ; l'économiseur de données garde l'aperçu
const dalle = () => unefois('dalle', async () => { if (navigator.connection?.saveData) return null; const i = await image('travertin.webp'); await i?.decode().catch(() => {}); return i; });
const style = () => unefois('style', async () => {
  const url = new URL('coran.css', BASE).href; let e = [...document.querySelectorAll('link[rel=stylesheet]')].find(e => e.href === url); if (e?.sheet) return;      // le guide du Hajj a pu la charger avant
  if (!e) { e = document.createElement('link'); e.rel = 'stylesheet'; e.href = url; document.head.append(e); }
  await new Promise((ok, non) => { e.addEventListener('load', ok); e.addEventListener('error', () => { e.remove(); non(new Error('coran.css')); }); });
});
// Nom usuel de chaque sourate et sens de ce nom, dans la langue ; à défaut, dans sa première langue de secours
const NOMS = {}, enIndex = c => c === 'ar' || RANG_NOM[c];
const noms = langue => unefois('noms ' + langue, async () => {
  const c = [langue, ...(N.LANGUES[langue]?.secours || []), 'fr'].find(x => enIndex(x) || N.FICHIERS[x]?.s);
  NOMS[langue] = enIndex(c) ? c : await N.lire(new URL(N.chemin(`contenus/sourates/${c}.json`), BASE));
});
function nommer(i, langue) {
  const n = index.sourates[i - 1].n, l = NOMS[langue];
  return Array.isArray(l) ? { nom: l[i - 1][0], sens: l[i - 1][1] } : l === 'ar' ? { nom: n[0], sens: '' } : { nom: n[1], sens: n[RANG_NOM[l] || 2] };
}
// Police, sommaire et moteur du livre. Peut être appelé en avance, dès que le doigt approche du bouton.
export const preparer = (langue = 'fr') => Promise.all([police(), donnees(), style(), noms(langue), matieres(), sons().catch(() => {})]);

// Le livre fermé qui pivote dans la fiche « Coran & Tafsir ». L'image fixe est déjà là : elle reste seule si la 3D n'est pas possible ou pas souhaitée.
export async function vitrine(hote, options = {}) {
  if (!options.conserver && (globalThis.nourLeger || matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.deviceMemory <= 2 || navigator.connection?.saveData)) return null;
  const [m, M] = await Promise.all([import(new URL('assets/livre.js', BASE).href), matieres(), police()]); if (!hote.isConnected || !M.plat) return null;
  const relief = document.createElement('canvas'), toile = document.createElement('canvas'), k = 1.4; relief.width = 1000 * k; relief.height = Math.round(COUV * k); reliure(relief.getContext('2d', { alpha: false }), COUV, k, true);
  toile.setAttribute('aria-hidden', 'true'); hote.append(toile);
  const finir = () => { hote.classList.remove('vif'); toile.remove(); };
  try {
    const v = m.creerVitrine(toile, { relief, matieres: M, HC: COUV, pixels: Math.min(devicePixelRatio || 1, 3), vu: () => !document.getElementById('coran'), echec: finir, ...options });
    requestAnimationFrame(() => requestAnimationFrame(() => { if (toile.isConnected) hote.classList.add('vif'); })); return v;
  } catch (e) { finir(); return null; }
}

// ── ÉDITIONS ── une édition publiée par langue ; le lecteur garde la main sur son choix
const auteur = (l, langue) => (langueEd(l) === langue && index.traductions[l].local) || index.traductions[l].nom;
const sensEdition = l => (N.rtl(langueEd(l)) || l === 'nqo' ? 'rtl' : 'ltr');
const nomCourt = (l, L, langue) => { const e = index.traductions[l], c = langueEd(l); return (L.langues[c] || NKO.traduit) + (e?.court ? ' · ' + (c === langue ? e.courtLocal : e.court) : ''); };
const nomEdition = (l, L, langue) => { if (index.traductions[l].court) return nomCourt(l, L, langue); const propre = N.LANGUES[l]?.nom || NKO.nom, ici = L.langues[l] || NKO.traduit; return propre.toLowerCase() === ici.toLowerCase() ? ici : `${ici} (\u2068${propre}\u2069)`; };
// Adresse du passage chez QuranEnc, dans la langue du lecteur quand leur site l'a
const SITE = { ms: 'id', ru: 'en', 'zh-Hans': 'zh', 'zh-Hant': 'zh' };
const adresse = (l, langue, lieu = '') => `https://quranenc.com/${SITE[langue] || langue}/browse/${N.LANGUES[l]?.consulter || index.traductions[l].cle}${lieu}`;
// Pour une citation : l'édition de la langue ; si elle n'existe pas, celle que le lecteur a choisie, sinon la première langue de secours
const editionDe = langue => [N.LANGUES[langue].coran, souvenir().l, ...N.LANGUES[langue].secours, 'en'].find(x => index.traductions[x] && !index.traductions[x].ressource);

// ── PASSAGES CITÉS ── un verset cité ailleurs dans l'app vient toujours du mushaf contrôlé et d'une édition publiée
const REPERE = /^(\d{1,3}):(\d{1,3})(?:-(\d{1,3}))?$/;
const pageDe = rang => { let a = 0, b = PAGES - 1; while (a < b) { const m = (a + b + 1) >> 1; index.premiers[m] <= rang ? a = m : b = m - 1; } return a + 1; };
function situerPassage(ref) {
  const m = REPERE.exec(ref) || [], s = +m[1], a = +m[2], b = +(m[3] || a);
  if (!(s >= 1 && s <= 114 && a >= 1 && b >= a && b <= index.sourates[s - 1].v)) throw Object.assign(new Error('verset inconnu : ' + ref), { inconnu: true });
  return { s, a, b, r: debuts[s - 1] + a - 1 };
}
// Les versets d'une page, sans bandeau ni basmala d'ouverture ; chaque page commence et finit avec un verset
function versetsDe(n) {
  const l = []; let mots = [];
  for (const ligne of arrivee('texte', n)) if (ligne[0] !== '#' && ligne !== '*') for (const m of ligne.split(' ')) if (/^[٠-٩]+$/.test(m)) { l.push([mots.join(' '), m]); mots = []; } else mots.push(m);
  return l;
}
export async function passage(ref, langue) {
  await Promise.all([donnees(), police(), noms(langue)]);
  const { s, a, b, r } = situerPassage(ref), l = editionDe(langue), page = pageDe(r), pages = Array.from({ length: pageDe(r + b - a) - page + 1 }, (_, i) => page + i);
  await Promise.all(pages.flatMap(n => [bloc('texte', n), bloc(l, n)]));
  const versets = Array.from({ length: b - a + 1 }, (_, i) => {
    const n = pageDe(r + i), k = r + i - premierDe(n), x = arrivee(l, n)[k], [arabe, numero] = versetsDe(n)[k], [sens, note] = Array.isArray(x) ? x : [x];
    return { n: a + i, arabe, numero, sens: sens.replace(/^(\d+)[.,] /, (m, c) => (+c === a + i ? '' : m)), note };
  });
  return { ...index.traductions[l], ref: `${s}:${a}${b > a ? '-' + b : ''}`, s, a, b, page, nom: nommer(s, langue).nom, versets, edition: l, auteur: auteur(l, langue) };
}
const lieuDe = (p, langue) => (langue === 'ar' ? `سورة ${p.nom}، ${p.ref}` : `${p.nom} ${N.chiffres(langue, p.ref)}`);
// Le sens publié, avec la note du traducteur ; si la langue n'a pas d'édition autorisée, on dit laquelle est montrée
function corpsDuSens(p, { langue, L }) {
  const attributs = `lang="${p.edition}" dir="${sensEdition(p.edition)}"`, notes = p.versets.filter(v => v.note), numero = v => (p.b > p.a ? `<b>${N.chiffres(p.edition, v.n)}</b>` : '');
  return `${p.edition === langue ? '' : `<p class="avis-langue">${esc(N.dire(langue, L.coran.remplace, { l: L.langues[langue], m: L.langues[p.edition] || NKO.traduit }))}</p>`}
    <blockquote class="verset-sens" data-contenu="sens" ${attributs}>${p.versets.map(v => `<p>${numero(v)}${lier(esc(v.sens))}</p>`).join('')}</blockquote>
    ${notes.length ? `<details class="verset-note"><summary>${esc(L.coran.note)}</summary><div ${attributs}>${notes.map(v => `<p>${lier(esc(v.note)).replace(/\n/g, '<br>')}</p>`).join('')}</div></details>` : ''}`;
}
const editeur = (p, { langue, L }) => `<bdi>${esc(p.auteur)}</bdi>${N.virgule(langue)}<a href="${adresse(p.edition, langue, `/${p.s}/${p.a}`)}" target="_blank" rel="noopener">${N.dire(langue, esc(L.coran.edition), { s: 'QuranEnc.com', v: esc(p.version) })}</a>`;
export const sens = (p, o) => `<div class="verset">${corpsDuSens(p, o)}<p class="cr-credit">${editeur(p, o)}</p></div>`;
// Le passage à l'écran : l'arabe, le sens, puis où le lire et l'édition. En arabe, le verset se lit seul.
export function carte(p, o) {
  const { langue, L } = o, seul = langue === 'ar';
  return `<figure class="verset"><blockquote class="verset-ar" data-contenu="coran" lang="ar" dir="rtl">﴿${p.versets.map(v => `${esc(v.arabe)} ${v.numero}`).join(' ')}﴾</blockquote>${seul ? '' : corpsDuSens(p, o)}
    <figcaption><button class="verset-lien" data-action="lireVerset" data-arg="${p.ref}" title="${esc(N.dire(langue, L.lireVerset, { p: p.page }))}"><bdi>${esc(p.nom)}</bdi> <bdi dir="ltr">${N.chiffres(langue, p.ref)}</bdi></button>${seul ? '' : `<span>${editeur(p, o)}</span>`}</figcaption></figure>`;
}
// Le même passage en texte, pour copier, partager et le PDF
export function citation(p, { langue, L }) {
  const lignes = [`﴿${p.versets.map(v => `${v.arabe} ${v.numero}`).join(' ')}﴾`], uni = t => t.replace(/\s*\n\s*/g, '\n').trim();
  if (langue !== 'ar') {
    lignes.push(p.versets.map(v => (p.b > p.a ? `(${N.chiffres(p.edition, v.n)}) ` : '') + uni(v.sens)).join('\n'));
    for (const v of p.versets) if (v.note) lignes.push(`${L.coran.note}${N.deuxPoints(langue)}${uni(v.note)}`);
  }
  lignes.push(`**${lieuDe(p, langue)}**${langue === 'ar' ? '' : ` · ${p.auteur}${N.virgule(langue)}${N.dire(langue, L.coran.edition, { s: 'QuranEnc.com', v: p.version })}${p.edition === langue ? '' : `${N.LANGUES[langue].point || '.'} ${lier(N.dire(langue, L.coran.remplace, { l: L.langues[langue], m: L.langues[p.edition] || NKO.traduit }))}`}`}`);
  return lignes.flatMap((x, i) => (i ? [''] : []).concat(x.split('\n'))).map(x => (x ? '> ' + x : '>')).join('\n');
}

// Pour « Mémoriser » (memoire.js) : les sourates, la place d'un verset et son enregistrement
export async function sommaire(langue) {
  await Promise.all([donnees(), police(), noms(langue), sons().catch(() => {})]);
  const situer = r => { const s = sourateDe(r); return { s, a: r - debuts[s - 1] + 1 }; };
  return { sourates: index.sourates.map((s, i) => ({ n: i + 1, v: s.v, d: debuts[i], ar: s.n[0], ...nommer(i + 1, langue) })), situer, recitation: voix?.recitation, son: r => (voix ? piste(voix, 'ar', situer(r)) : null) };
}

// ── LIVRE À PLAT ── pour les appareils sans 3D et pour qui préfère moins de mouvement
function creerPlat(toile, { peindre, H, double, pixels, surChange }) {
  const ctx = toile.getContext('2d', { alpha: false }), page = document.createElement('canvas'), pc = page.getContext('2d', { alpha: false });
  let l = 1, ht = 1, m = {}, p = 1, ouvert = false, x0 = null, u = 1, debord = 0, decale = 0, clair = null;
  const pages = () => (double ? [2 * p - 1, 2 * p] : [p]), max = double ? 302 : PAGES, de = n => borne(double ? Math.ceil(n / 2) : n, 1, max);
  const place = () => {
    const L = l - m.gauche - m.droite, libre = ht - m.haut - m.bas, lg = double ? 2.04 : 1.016, h = (ouvert ? H : COUV) / 1000;
    u = Math.max(Math.min(L / lg, libre / (h + .02)), Math.min(L / lg, m.mini || 0)); if (!ouvert) u *= .74;
    debord = Math.max(0, h * u - libre) / 2;
    return { x: m.gauche + (L - (double && ouvert ? 2 : 1) * u) / 2, y: m.haut + (libre - h * u) / 2 - decale, l: u, h: h * u };
  };
  const montrerPage = (cle, x, y, a) => {
    const k = u * pixels / 1000, w = Math.round(1000 * k), h = Math.round((cle === 'couverture' ? COUV : H) * k); if (page.width !== w || page.height !== h) { page.width = w; page.height = h; }
    peindre(pc, cle, k, clair?.page === cle && clair.versets); ctx.drawImage(page, x, y, a.l, a.h);
  };
  function tracer() {
    ctx.setTransform(pixels, 0, 0, pixels, 0, 0); const nuit = E.R.classList.contains('nuit'); ctx.fillStyle = nuit ? '#1A1815' : '#E9E4D9'; ctx.fillRect(0, 0, l, ht);
    const a = place(), n = double && ouvert ? 2 : 1, pierre = matieres?.travertin;
    if (pierre) { const w = Math.max(l, ht * .75, a.l * 2.25), v = w / .75; ctx.drawImage(pierre, (l - w) / 2, (ht - v) / 2, w, v); if (nuit) { ctx.fillStyle = 'rgba(16,14,11,.82)'; ctx.fillRect(0, 0, l, ht); } }
    ctx.save(); ctx.shadowColor = 'rgba(66,52,36,.38)'; ctx.shadowBlur = 34 * pixels; ctx.shadowOffsetX = 8 * pixels; ctx.shadowOffsetY = 14 * pixels; ctx.fillStyle = '#103D35'; ctx.fillRect(a.x - 4, a.y - 4, a.l * n + 8, a.h + 8); ctx.restore();
    if (!ouvert) return montrerPage('couverture', a.x, a.y, a);
    pages().forEach((q, i) => montrerPage(q, a.x + (n === 2 && !i ? a.l : 0), a.y, a));
    if (n === 2) { const o = ctx.createLinearGradient(a.x + a.l * .93, 0, a.x + a.l * 1.07, 0); o.addColorStop(0, 'rgba(60,44,20,0)'); o.addColorStop(.5, 'rgba(60,44,20,.26)'); o.addColorStop(1, 'rgba(60,44,20,0)'); ctx.fillStyle = o; ctx.fillRect(a.x + a.l * .93, a.y, a.l * .14, a.h); }
  }
  const poser = q => { q = borne(q, 1, max); const c = q !== p || !ouvert; ouvert = true; p = q; clair = null; tracer(); if (c) { toile.animate?.([{ opacity: .35 }, { opacity: 1 }], 220); surChange(); } return c; };
  return {
    plat: true, arriver() { tracer(); }, async ouvrir(n) { poser(de(n)); return true; }, entrouvrir() {}, relacher: vite => false, effleurer() {}, reposer() {}, montrer: n => poser(de(n)), aller: n => poser(de(n)), tourner: s => poser(p + s), inviter: () => false,
    saisir(x) { x0 = x; }, glisser(x) { if (x0 !== null) x0 = { d: x0.d ?? x0, x }; }, lacher() { const g = x0; x0 = null; if (g?.x !== undefined && Math.abs(g.x - g.d) > 40) poser(p + Math.sign(g.x - g.d)); },
    point(x, y) { const a = place(), X = (x - a.x) / a.l, Y = (y - a.y) / a.l * 1000; if (X < 0 || Y < 0 || Y > H || X > (double ? 2 : 1)) return null; return double ? { page: pages()[X < 1 ? 1 : 0], x: X % 1 * 1000, y: Y } : { page: p, x: X * 1000, y: Y }; },
    eclairer(n, b, v) { clair = b ? { page: n, versets: v } : null; tracer(); }, regarder() {}, repeindre: tracer, nuit() { if (l > 1) tracer(); }, pages,
    decaler(px, libre) { place(); decale = borne(px, -debord, libre ? ht : debord); tracer(); },
    redimensionner(a, b, c) { l = a; ht = b; m = c; toile.width = a * pixels; toile.height = b * pixels; place(); decale = borne(decale, -debord, ht); tracer(); },
    get occupe() { return false; }, get ouvert() { return ouvert; }, get echelle() { place(); return u; }, get debord() { place(); return debord; }, get decalage() { return decale; }, dispose() {}
  };
}

// ── LECTEUR ───────────────────────────────────────
let E = null;                                              // lecteur ouvert

// L : textes de la langue ; ou : « 2:255 » pour ouvrir le livre à ce verset, sa traduction à côté
export async function ouvrirCoran({ langue = 'fr', L, toast = () => {}, ou = '', entree: porte }) {
  if (E) return;
  const t = { ...L.coran, fermer: L.fermer, attente: L.attente, panne: L.panne, encore: L.encore }, rtl = N.rtl(langue), rendreLeFocus = porte.focus;
  const dire = (s, v) => N.dire(langue, s, v), chiffre = n => N.chiffres(langue, n), virgule = rtl ? '، ' : langue.startsWith('zh') ? '、' : ', ';
  const garder = souvenir();
  const noter = o => { Object.assign(garder, o); try { localStorage.setItem(CLE, JSON.stringify(garder)); } catch (e) {} };
  const R = document.createElement('section');
  Object.assign(R, { id: 'coran', className: 'cr', dir: rtl ? 'rtl' : 'ltr', lang: langue }); R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', t.titre);
  R.style.cssText = 'position:fixed;inset:0;z-index:250;background:#E9E4D9';
  E = { R }; document.body.append(R);
  const autour = [...document.body.children].filter(e => e !== R && !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && !/^(toast|sas)$/.test(e.id));
  autour.forEach(e => { e.inert = true; });
  const teinte = document.querySelector('meta[name=theme-color]'), couleur = teinte?.content; if (teinte) teinte.content = '#E9E4D9';
  const FOND = ['#E9E4D9', '#1A1815'], fond = () => { const n = garder.n ? 1 : 0; R.classList.toggle('nuit', !!n); R.style.background = FOND[n]; if (teinte) teinte.content = FOND[n]; teinter(n); };
  fond();

  let livre = null, toile = null, format = null, observateur = null, vie = null, page = borne(garder.p | 0 || 1, 1, PAGES), vue = '', haut = false, choisi = -1, hs = 0, fini = false, mises = new Map(), visite = !!ou;      // visite : ouvert depuis une citation, le marque-page du lecteur ne bouge pas
  const $ = s => R.querySelector(s), arabe = i => index.sourates[i - 1].n[0], ici = i => nommer(i, langue), titreDe = i => (langue === 'ar' ? 'سورة ' : '') + ici(i).nom;

  function fermer() {
    if (fini) return; fini = true;
    Parcours.retirer(porte.pas); porte.pret(); removeEventListener('keydown', touche, true); observateur?.disconnect(); arretSavants?.abort(); vie?.abort(); son.arreter(); suiveur.arreter();
    R.classList.remove('vu'); autour.forEach(e => { e.inert = false; }); if (teinte) teinte.content = couleur;
    setTimeout(() => { livre?.dispose(); R.remove(); E = null; }, 260);
    (rendreLeFocus?.getClientRects().length && rendreLeFocus !== document.body ? rendreLeFocus : document.querySelector('.menu-btn'))?.focus?.({ preventScroll: true });
  }
  // « Retour » : le panneau d'avant, puis la page d'avant un saut, puis le livre posé, puis la sortie (parcours commun, index.html)
  let pasLivre = null, pasPanneaux = [], sourdine = false;     // sourdine : l'écran change sans ajouter de pas
  const enSilence = f => { const m = sourdine; sourdine = true; try { return f(); } finally { sourdine = m; } };
  porte.fermer = fermer;
  function reposerLivre() {
    pasLivre = null; enSilence(() => panneau('')); son.arreter(); regler(false); E.ouvre = 0; R.classList.remove('ouvert'); $('.cr-geste').classList.remove('vu'); $('.cr-seuil').inert = false;
    $('[data-cr=ouvrir]').textContent = page > 1 ? dire(t.reprendre, { p: page }) : t.ouvrir; monter(false); livre.arriver(); $('[data-cr=ouvrir]').focus({ preventScroll: true });
  }

  // ── Ossature ──
  async function demarrer() {
    vie?.abort(); vie = new AbortController();
    R.innerHTML = `<p class="cr-etat" style="position:absolute;inset:0;display:grid;place-content:center;color:var(--ink-2)">${esc(t.attente)}</p>`; R.classList.add('vu');
    let cible = null;
    try { await preparer(langue); if (ou) { cible = situerPassage(ou).r; page = pageDe(cible); } await Promise.all([bloc('texte', page), document.fonts.load('16px "Readex Pro"')]); } catch (e) { return panne(e); }
    if (fini) return; E.matieres = await matieres();
    // Le mushaf entier et la traduction de la langue restent lisibles sans connexion
    setTimeout(() => { if (!fini) globalThis.nourHorsLigne?.(['texte', langue].filter(d => index.empreintes[d]).flatMap(d => index.empreintes[d].map((e, i) => `assets/coran/${d}/${nombre(i + 1)}.json?v=${e.slice(0, 12)}`))); }, 5000);
    R.innerHTML = `
      <div class="cr-scene"></div>
      <header class="cr-haut">
        ${Parcours.bouton(esc(L.retour), 'data-cr="reculer"')}
        <button class="cr-b cr-liste" data-cr="sourates" aria-expanded="false">${ICONES.liste}<span>${esc(t.sourates)}</span></button>
        <p class="cr-ou" aria-live="polite"><strong></strong><span></span></p>
      </header>
      <div class="cr-seuil"><h2>${esc(t.titre)}</h2><p>${esc(t.sous)}</p>
        <button class="cr-plein" data-cr="ouvrir">${esc(page > 1 ? dire(t.reprendre, { p: page }) : t.ouvrir)}</button>
        ${page > 1 ? `<button class="cr-discret" data-cr="debut">${esc(t.debut)}</button>` : ''}${boutonNuit()}</div>
      <button class="cr-fleche cr-suiv" data-cr="suivante" aria-label="${esc(t.suivante)}" title="${esc(t.suivante)}">${ICONES.gauche}<span aria-hidden="true">${esc(t.suivante)}</span></button>
      <button class="cr-fleche cr-prec" data-cr="precedente" aria-label="${esc(t.precedente)}" title="${esc(t.precedente)}">${ICONES.droite}<span aria-hidden="true">${esc(t.precedente)}</span></button>
      <p class="cr-geste">${esc(t.geste)}</p>
      <nav class="cr-bas"><button class="cr-plein" data-cr="traduire" aria-expanded="false">${ICONES.langue}<span>${esc(t.traduire)}</span></button><button class="cr-clair" data-cr="savants" aria-expanded="false">${ICONES.livres}<span>${esc(t.savants)}</span></button></nav>
      <section class="cr-panneau" aria-labelledby="crTitre" inert><div class="cr-ptete"><button class="cr-poignee" data-cr="taille" aria-label="${esc(t.taille)}"></button><h2 id="crTitre" tabindex="-1"></h2><div class="cr-outils"></div><button class="cr-b" data-cr="masquer">${esc(t.masquer)}</button></div><div class="cr-corps"></div></section>
      ${voix ? cadreSon() : ''}
      <div class="cr-texte" lang="ar" dir="rtl"></div>`;
    monter(false); observateur = new ResizeObserver(ajuster); observateur.observe(R);
    E.son = $('.cr-son'); if (E.son) observateur.observe(E.son); gestes($('.cr-scene')); tirer($('.cr-ptete'));
    $('.cr-corps').addEventListener('scroll', suivreLecture, { passive: true });
    livre.arriver(); porte.pret(); $('[data-cr=ouvrir]').focus({ preventScroll: true });
    const suite = porte.suite.splice(0).filter(Parcours.a);      // page rechargée : le livre se rouvre à la même page
    if (suite[1]) Parcours.retirer(suite[1]); if (suite[0] && cible === null) { pasLivre = suite[0]; pasLivre.defaire = reposerLivre; ouvrir(page); }
    if (cible !== null) { ou = ''; pasLivre = porte.pas; ouvrir(page).then(() => { if (!fini && livre.ouvert) enSilence(() => choisir(cible, true)); }, () => {}); }
  }
  function panne(e) {
    if (fini) return; console.error('[coran]', e); porte.pret(); if (pasPanneaux[0]) Parcours.retirer(pasPanneaux[0]); pasPanneaux = []; if (pasLivre && pasLivre !== porte.pas) Parcours.retirer(pasLivre); pasLivre = null;
    livre?.dispose(); livre = toile = null; observateur?.disconnect(); arretSavants?.abort(); son.arreter(); vue = ''; choisi = -1; E.ouvre = 0; E.son = null; R.className = 'cr vu'; fond();
    R.innerHTML = `<div class="cr-etat" style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;padding:32px;text-align:center"><p>${esc(e.altere ? t.altere : t.panne)}</p><button data-cr="relancer" style="min-height:48px;padding:0 22px;border:0;border-radius:10px;background:#32665C;color:#fff">${esc(t.encore)}</button><button data-cr="fermer" style="min-height:44px;padding:0 16px;border:0;background:none">${esc(t.fermer)}</button></div>`;
    $('button').focus();
  }

  // ── Mode nuit ── la page, l'encre et la pièce ; le choix est gardé sur l'appareil
  const boutonNuit = () => `<button class="cr-discret cr-lune" data-cr="nuit">${garder.n ? ICONES.jour : ICONES.nuit}<span>${esc(garder.n ? t.jour : t.nuit)}</span></button>`;
  function nuit() { noter({ n: garder.n ? 0 : 1 }); fond(); livre.nuit(!!garder.n); R.querySelectorAll('.cr-lune').forEach(b => { b.innerHTML = (garder.n ? ICONES.jour : ICONES.nuit) + `<span>${esc(garder.n ? t.jour : t.nuit)}</span>`; }); }

  // ── Livre ──
  // Deux pages côte à côte quand l'écran s'y prête, sinon une seule ; panneau sur le côté ou en bas
  function mesurer() {
    const l = R.clientWidth, h = R.clientHeight, cote = l >= 900 || (l > h && h < 560), double = l >= 1180 && l / h > 1.2 && h >= 560;
    const hb = $('.cr-haut').offsetHeight, bb = cote ? 22 : $('.cr-bas').offsetHeight;
    const H = double || cote ? 1420 : Math.round(borne((h - hb - bb) / l * 1030 - 12, 1380, 1750));
    hs = E.son?.hidden === false ? E.son.offsetHeight - ($('.cs-reglages').offsetHeight || 0) : 0;      // hauteur du mini-lecteur, réglages fermés ; elle ne change pas la mise en page du livre
    R.style.setProperty('--son', hs + 'px'); return { l, h, cote, double, H, hb, bb: cote ? bb : bb + hs, hs };
  }
  function marges(f) {
    if (!livre?.ouvert && !E.ouvre) {
      const s = $('.cr-seuil');
      return f.cote ? { haut: f.hb, bas: 24, gauche: rtl ? 0 : s.offsetWidth, droite: rtl ? s.offsetWidth : 0 } : { haut: f.hb, bas: s.offsetHeight, gauche: 0, droite: 0 };
    }
    const p = f.cote && (vue || f.hs) ? $('.cr-panneau').offsetWidth + 16 : 0, bord = !f.cote ? 0 : f.h < 560 ? 12 : 74;
    return { haut: f.hb, bas: f.bb, gauche: bord + (rtl ? p : 0), droite: bord + (rtl ? 0 : p), mini: f.cote ? (f.double ? 300 : Math.min(400, f.l * .5)) : 300 };
  }
  function miseEnPage(ctx, n) {
    let m = mises.get(n); if (m) return m;
    const lignes = arrivee('texte', n); if (!lignes) return null;
    const premier = premierDe(n), suite = premierDe(n + 1);
    m = composer(ctx, { page: n, lignes, premier, fin: suite === 6236 || debuts.includes(suite) }, format.H); m.premier = premier; m.dernier = suite - 1;
    mises.set(n, m); return m;
  }
  function peindre(ctx, cle, k, eclaire) {
    if (cle === 'couverture') return reliure(ctx, COUV, k);
    if (cle === 'relief') return reliure(ctx, COUV, k, true);
    if (cle === 'garde') return garde(ctx, format.H, k);
    const m = miseEnPage(ctx, cle);
    if (!m) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = PAPIER; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); bloc('texte', cle).then(() => livre?.repeindre(), e => { if (e.altere) panne(e); }); return false; }
    dessiner(ctx, m, { nom: arabe(sourateDe(m.premier)), juz: index.juz.findLastIndex(v => v <= m.premier) + 1, savants: t.etiquette, sourate: i => ({ nom: arabe(i), versets: index.sourates[i - 1].v }) }, k, eclaire);
  }
  function monter(rouvrir) {
    livre?.dispose(); toile?.remove(); mises.clear();
    format = mesurer(); R.classList.toggle('large', format.cote); R.classList.toggle('double', format.double);
    toile = document.createElement('canvas'); toile.setAttribute('aria-hidden', 'true'); $('.cr-scene').append(toile);
    const options = { peindre, page, H: format.H, HC: COUV, matieres: E.matieres, double: format.double, pixels: Math.min(devicePixelRatio || 1, 3), surChange: tournee };
    livre = null;
    try { if (E.creer && !E.plat) livre = E.creer(toile, options); } catch (e) { E.plat = true; const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); toile.replaceWith(c); toile = c; }
    livre ||= creerPlat(toile, options); if (garder.n) livre.nuit?.(true);
    if (!E.nette) dalle().then(i => { if (!i || fini) return; E.nette = true; E.matieres = { ...E.matieres, travertin: i }; livre?.dalle?.(i); }, () => {});
    const celle = toile;                                   // une toile remplacée perd aussi son contexte : seule compte celle qui est affichée
    celle.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!fini && celle === toile) { E.plat = true; monter(livre.ouvert || E.ouvre); } });
    livre.redimensionner(format.l, format.h, marges(format));
    if (rouvrir) { livre.montrer(page); livre.redimensionner(format.l, format.h, marges(format)); choisi >= 0 ? choisir(choisi, false) : enHaut(); }
  }
  function ajuster() {
    if (fini || !livre || R.contains(document.activeElement) && document.activeElement.matches('input')) return;      // le clavier est ouvert
    const f = mesurer(); if (f.l === format.l && f.h === format.h && f.hs === format.hs) return;
    if (f.double !== format.double || f.cote !== format.cote || Math.abs(f.H - format.H) > 45) { const o = livre.ouvert || E.ouvre; monter(o); if (vue) placerPanneau(); return; }
    Object.assign(format, f, { H: format.H }); livre.redimensionner(f.l, f.h, marges(f)); placerPanneau(); centrer(); titreVisible();
  }

  async function ouvrir(n = page) {
    if (livre.ouvert || E.ouvre === 1) return;
    await assurer(n); if (fini) return;
    page = n; const l = livre, fin = livre.ouvrir(n); entree(); await fin; if (l === livre) installer();
  }
  const enHaut = () => { if (livre.debord > 2) livre.decaler(-1e4); };       // page plus haute que l'écran : on commence par ses premières lignes
  // Le seuil s'efface et les commandes de lecture apparaissent
  function entree() { pasLivre ||= Parcours.ouvrir({ d: { s: 1 }, defaire: reposerLivre }); E.ouvre = 1; R.classList.add('ouvert'); $('.cr-seuil').inert = true; livre.redimensionner(format.l, format.h, marges(format), true); situer(); }
  function installer() {
    if (fini || !R.classList.contains('ouvert')) return; livre.redimensionner(format.l, format.h, marges(format), true); enHaut(); situer();
    if (!vue) (format.cote ? $('.cr-suiv') : $('[data-cr=traduire]')).focus({ preventScroll: true });
    if ((garder.g | 0) < 2 && !vue) setTimeout(() => { if (!fini && !vue && !livre.occupe && livre.inviter()) { noter({ g: (garder.g | 0) + 1 }); if (!format.cote) { $('.cr-geste').classList.add('vu'); setTimeout(() => $('.cr-geste')?.classList.remove('vu'), 4200); } } }, 700);
  }
  // Le texte d'une page est toujours là, contrôlé, avant que le livre ne la montre
  async function assurer(n, autour) {                      // autour : aussi les pages qui défilent dans un saut
    const lire = v => bloc('texte', borne(v, 1, PAGES));
    try { await Promise.all([lire(n), lire(n + 1), ...(autour ? [n - 3, n + 3].map(v => lire(v).catch(() => {})) : [])]); } catch (e) { page = n; panne(e); throw e; }
  }
  function voisins(n) { for (const v of [n - 3, n + 4]) if (v >= 1 && v <= PAGES && !arrivee('texte', v)) bloc('texte', v).catch(() => {}); }
  const visibles = () => (livre?.ouvert || E.ouvre ? livre.pages() : [page]);

  function tournee() {
    const v = visibles(); page = v[0]; if (!visite) noter({ p: page }); visite = false; if (v.every(n => arrivee('texte', n))) voisins(page); else assurer(page).catch(() => {});
    if (choisi >= 0) { choisi = -1; livre.eclairer(0, null); }
    const ecoute = son.etat.r; if (ecoute >= 0) { if (conduit) { if (surPage(ecoute)) choisi = ecoute; } else if (!surPage(ecoute)) suivi = false; conduit = false; }
    enHaut(); $('.cr-geste').classList.remove('vu'); situer(); if (vue === 'traduire') traduction(); else if (vue === 'savants') { $('.cr-chips')?.remove(); $('.cr-corps').insertAdjacentHTML('afterbegin', puces(E.savant)); }
    if (ecoute >= 0) { if (suivi && !vue) eclairerPage(ecoute); revenirVisible(); }
  }
  const sourates = () => { const v = visibles(), a = sourateDe(premierDe(v[0])), b = sourateDe(premierDe(v[v.length - 1] + 1) - 1); return Array.from({ length: b - a + 1 }, (_, i) => a + i); };
  function situer() {
    const v = visibles(), s = sourates();
    $('.cr-ou strong').textContent = ici(s[0]).nom; $('.cr-ou span').textContent = v.length > 1 ? dire(t.pages, { a: v[0], b: v[1] }) : dire(t.page, { p: v[0] });
    $('.cr-suiv').disabled = v.includes(PAGES); $('.cr-prec').disabled = v.includes(1); centrer();
    $('.cr-texte').textContent = v.map(n => (arrivee('texte', n) || []).map(l => (l[0] === '#' ? 'سورة ' + arabe(+l.slice(1)) : l === '*' ? BASMALA : l)).join(' ')).join(' ');
  }
  // Le nom de la sourate reste au milieu ; il ne se décale que si les boutons, plus longs dans certaines langues, prennent sa place
  function centrer() {
    const o = $('.cr-ou'); o.style.left = o.style.maxWidth = ''; if (format.cote) return;
    const [a, b] = ['.cr-haut .nr', '.cr-liste'].map(x => $(x).getBoundingClientRect()).sort((x, y) => x.left - y.left), debut = a.right - R.getBoundingClientRect().left + 2, place = b.left - a.right - 4;
    o.style.maxWidth = place + 'px'; const l = o.offsetWidth; o.style.left = borne(format.l / 2, debut + l / 2, debut + place - l / 2) + 'px';
  }
  async function aller(n) {
    n = borne(n | 0, 1, PAGES); if (!format.cote) panneau('');
    if (!livre.ouvert) { page = n; return ouvrir(n); }
    const avant = page; if (!sourdine && n !== avant) { if (format.cote) { if (pasPanneaux[0]) Parcours.retirer(pasPanneaux[0]); pasPanneaux = []; } Parcours.ouvrir({ d: { s: 1 }, defaire: () => { if (vue) enSilence(() => panneau('')); enSilence(() => aller(avant)); } }); }
    await assurer(n, true); livre.aller(n);
  }

  // ── Gestes ──
  function gestes(z) {
    let q = null;
    z.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });      // évite le « retour » du navigateur au bord de l'écran
    z.addEventListener('pointerdown', e => { if (e.button || q) return; try { z.setPointerCapture(e.pointerId); } catch (x) {} q = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, t: e.timeStamp, t0: e.timeStamp, v: 0, axe: '', d: livre.decalage }; if (livre.ouvert) livre.effleurer(e.clientX, e.clientY); });
    z.addEventListener('pointermove', e => {
      if (!q) { if (e.pointerType === 'mouse' && !livre.ouvert) livre.regarder(e.clientX / format.l * 2 - 1, e.clientY / format.h * 2 - 1); return; }
      if (e.pointerId !== q.id) return;
      const dx = e.clientX - q.x0, dy = e.clientY - q.y0;
      if (!q.axe) {
        if (Math.hypot(dx, dy) < 7) return;
        q.axe = livre.ouvert && Math.abs(dy) > Math.abs(dx) * 1.2 && (livre.debord > 2 || q.d > 2) ? 'y' : 'x'; if (q.axe === 'y') livre.reposer(); if (q.axe === 'x' && livre.ouvert) livre.saisir(q.x0, q.y0);
      }
      const dt = e.timeStamp - q.t; if (dt > 0) { q.v += ((e.clientX - q.x) / dt * 1000 - q.v) * Math.min(1, dt / 40); q.x = e.clientX; q.t = e.timeStamp; }
      if (q.axe === 'y') livre.decaler(q.d - dy, vue && !format.cote);
      else if (livre.ouvert) livre.glisser(e.clientX); else { livre.entrouvrir(page, dx / (format.l * .7)); livre.regarder(dx / format.l * 1.6, dy / format.h); }
    });
    const lever = e => {
      if (!q || e.pointerId !== q.id) return; const g = q, duree = e.timeStamp - g.t0; q = null; if (e.timeStamp - g.t > 90) g.v = 0;
      const moyenne = (g.x - g.x0) / Math.max(16, duree) * 1000; if (duree < 320 && Math.abs(moyenne) > Math.abs(g.v)) g.v = moyenne;      // un geste bref compte en entier, même si l'appareil a sauté des images
      if (g.axe === 'x' && livre.ouvert) return livre.lacher(e.type === 'pointercancel' ? 0 : g.v);
      if (g.axe === 'x') { const f = livre.plat ? e.clientX - g.x0 > 40 && livre.ouvrir(page) : livre.relacher(g.v > 350); if (f) { entree(); f.then(installer); } return; }
      if (!g.axe) livre.reposer();
      if (!g.axe && e.type === 'pointerup') toucherPage(g.x0, g.y0);
    };
    z.addEventListener('pointerup', lever); z.addEventListener('pointercancel', lever);
    let cumul = 0, pause = 0;
    z.addEventListener('wheel', e => {
      e.preventDefault(); if (!livre.ouvert) return;
      if (Math.abs(e.deltaY) >= Math.abs(e.deltaX)) { if (livre.debord > 2) livre.decaler(livre.decalage + e.deltaY); return; }
      if (e.timeStamp < pause) return; cumul += e.deltaX; if (Math.abs(cumul) > 60) { livre.tourner(cumul < 0 ? 1 : -1); cumul = 0; pause = e.timeStamp + 700; }
    }, { passive: false });
  }
  function toucherPage(x, y) {
    if (!livre.ouvert) return ouvrir();
    if (livre.occupe) return;
    const p = livre.point(x, y), m = p && mises.get(p.page), r = m && toucher(m, p.x, p.y);
    if (r?.sourate) return panneau('savants', r.sourate);
    if (r) { choisir(r.verset, true); lireAilleurs(r.verset); return; }
    if (x < format.l * .22) livre.tourner(1); else if (x > format.l * .78) livre.tourner(-1);
  }
  function touche(e) {
    if (R.inert) return;
    if (e.key === 'Escape') { e.stopPropagation(); Parcours.reculer(); return; }
    if (e.key === 'Tab') return cercle(e);
    if (!livre || e.target.matches?.('input,select') || e.altKey || e.ctrlKey || e.metaKey) return;
    const s = { ArrowLeft: 1, PageDown: 1, ArrowRight: -1, PageUp: -1 }[e.key]; if (!s || (e.key.startsWith('Page') && e.target.closest?.('.cr-corps'))) return;
    e.preventDefault(); livre.ouvert ? livre.tourner(s) : ouvrir();
  }
  function cercle(e) {                                     // la tabulation reste dans le lecteur
    const l = [...R.querySelectorAll('button,input,select,[tabindex="0"]')].filter(b => !b.disabled && !b.closest('[inert]') && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden'); if (!l.length) return;
    const i = l.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === l.length - 1) { e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); }
  }
  addEventListener('keydown', touche, true);
  R.addEventListener('click', e => {
    const b = e.target.closest('[data-cr]'), v = e.target.closest('.cr-v'); if (v && !b) { if (e.target.closest('.cr-note')) return; if (!getSelection().toString()) { choisir(+v.dataset.v, true); lireAilleurs(+v.dataset.v); } return; } if (!b) return;
    const faire = { fermer, reculer: () => Parcours.reculer(), relancer: demarrer, ouvrir: () => ouvrir(), debut: () => ouvrir(1), suivante: () => livre.tourner(1), precedente: () => livre.tourner(-1), masquer: () => panneau(''), nuit,
      sourates: () => panneau(vue === 'sourates' ? '' : 'sourates'), traduire: () => panneau(vue === 'traduire' ? '' : 'traduire'), savants: () => panneau(vue === 'savants' ? '' : 'savants', sourates()[0]),
      taille: () => { haut = !haut; placerPanneau(); }, verset: () => choisir(+b.dataset.v, true), page: () => aller(+b.dataset.p), expliquer: () => panneau('savants', +b.dataset.s), citation: () => citer(b), edition: () => { noter({ l: b.dataset.l, pour: langue }); $('.cr-outils').innerHTML = ''; editionChangee(); return traduction(); }, encoretrad: traduction, encoresavants: () => savants(E.savant), ...gestesSon(b) }[b.dataset.cr];
    if (faire) Promise.resolve(faire()).catch(() => {});
  });

  // ── Panneau ──
  const bas = () => (hs ? Math.max(.24, .46 - hs / (format.h - format.hb) * .55) : .46); let cache = 0;                          // part du panneau rangée sous l'écran, sur téléphone
  function panneau(v, s) {
    const change = v !== vue, avant = [vue, E.savant];
    if (!sourdine && !v) { if (pasPanneaux[0]) Parcours.retirer(pasPanneaux[0]); pasPanneaux = []; }
    else if (!sourdine && change) pasPanneaux.push(Parcours.ouvrir({ d: { s: 1 }, defaire: () => { pasPanneaux.pop(); enSilence(() => panneau(...avant)); } }));
    if (vue === 'savants' && v !== 'savants') arretSavants?.abort();
    vue = v; if (change) haut = v === 'sourates' || v === 'savants';
    for (const [c, n] of [['traduire', 'traduire'], ['savants', 'savants'], ['sourates', 'sourates']]) { const b = $(`.cr-haut [data-cr=${c}],.cr-bas [data-cr=${c}]`); b.setAttribute('aria-expanded', v === n); }
    const p = $('.cr-panneau'); p.inert = !v; R.classList.toggle('panneau', !!v);
    if (v) { p.dataset.vue = v; $('#crTitre').classList.remove('cr-cache'); $('.cr-outils').innerHTML = ''; $('.cr-corps').scrollTop = 0; }
    if (v !== 'traduire') { choisi = -1; livre.eclairer(0, null); }
    placerPanneau(); if (livre.ouvert) livre.redimensionner(format.l, format.h, marges(format), true);
    if (!v) { livre.decaler(Math.min(livre.decalage, livre.debord)); if (change) $(livre.ouvert ? '[data-cr=traduire]' : '[data-cr=ouvrir]').focus({ preventScroll: true }); if (son.etat.r >= 0) { if (suivi) eclairerPage(son.etat.r); revenirVisible(); } return; }
    if (v === 'traduire') traduction(); else if (v === 'savants') savants(s); else sommaire();
    if (change) $('#crTitre').focus({ preventScroll: true });
  }
  function placerPanneau() {
    const p = $('.cr-panneau'); p.style.setProperty('--y', !vue ? '100%' : haut ? '0%' : bas() * 100 + '%'); p.classList.toggle('haut', haut);
    R.style.setProperty('--hb', format.hb + 'px'); p.style.setProperty('--cache', (cache = format.cote || haut ? 0 : Math.round((format.h - format.hb) * bas())) + 'px');
    if (choisi >= 0) recentrer();
  }
  // Sur téléphone, on tire le panneau par son en-tête : en haut pour lire en grand, en bas pour le ranger
  function tirer(z) {
    let q = null;
    z.addEventListener('pointerdown', e => { if (format.cote || e.target.closest('select,[data-cr=masquer]')) return; q = { id: e.pointerId, y: e.clientY, t: e.timeStamp, b: haut ? 0 : bas(), h: $('.cr-panneau').offsetHeight, d: 0 }; });
    addEventListener('pointermove', e => { if (!q || e.pointerId !== q.id || fini) return; q.d = e.clientY - q.y; if (Math.abs(q.d) > 6) { $('.cr-panneau').classList.add('tire'); $('.cr-panneau').style.setProperty('--y', borne(q.b + q.d / q.h, 0, 1) * 100 + '%'); } }, { passive: true, signal: vie.signal });
    const muet = x => { x.stopPropagation(); x.preventDefault(); };                       // le geste ne doit pas compter aussi comme un toucher
    const fin = e => {
      if (!q || e.pointerId !== q.id || fini) return; const g = q; q = null; $('.cr-panneau').classList.remove('tire'); if (Math.abs(g.d) <= 6) return;
      addEventListener('click', muet, { capture: true, once: true }); setTimeout(() => removeEventListener('click', muet, true), 60);
      const f = g.b + g.d / g.h + g.d / Math.max(60, e.timeStamp - g.t) * .12; if (f > .72) return panneau(''); haut = f < .24; placerPanneau();
    };
    addEventListener('pointerup', fin, { signal: vie.signal }); addEventListener('pointercancel', fin, { signal: vie.signal });
  }

  // ── Traduction de la page ──
  const editions = () => Object.keys(index.traductions), langueTrad = () => [garder.pour === langue && garder.l, N.LANGUES[langue].coran].find(x => index.traductions[x]);      // l'édition de la langue de l'app ; un autre choix ne vaut que tant que cette langue ne change pas
  // Aucune édition autorisée dans cette langue : on le dit, et le lecteur choisit
  function sansEdition() {
    const proches = [...new Set([...N.LANGUES[langue].secours, 'en', 'ar'])].filter(x => index.traductions[x]), dehors = N.LANGUES[langue].consulter, l = L.langues[langue];
    return `<div class="cr-avis"><p>${esc(dire(t.absente, { l }))}</p><div class="cr-editions">${proches.map(k => `<button class="cr-petit" data-cr="edition" data-l="${k}">${esc(nomEdition(k, L, langue))}</button>`).join('')}</div>${dehors ? `<a href="${adresse(langue, langue)}" target="_blank" rel="noopener">${esc(dire(t.consulter, { l }))}</a>` : ''}</div>`;
  }
  async function traduction() {
    const v = visibles(), l = langueTrad(), c = langueEd(l), corps = $('.cr-corps'), info = index.traductions[l];
    $('#crTitre').textContent = v.length > 1 ? dire(t.pages, { a: v[0], b: v[1] }) : dire(t.page, { p: v[0] });
    if (!$('.cr-outils select')) {
      const tri = editions().map(k => [k, nomEdition(k, L, langue)]).sort((a, b) => (langueEd(b[0]) === langue) - (langueEd(a[0]) === langue) || a[1].localeCompare(b[1], N.LANGUES[langue].loc));
      $('.cr-outils').innerHTML = `<label class="cr-choix"><span class="cr-cache">${esc(t.langue)}</span><b aria-hidden="true"></b><select>${l ? '' : `<option value="" selected disabled>${esc(t.langue)}</option>`}${tri.map(([k, n]) => `<option value="${k}"${k === l ? ' selected' : ''}>${esc(n)}</option>`).join('')}</select></label>`;
      $('.cr-outils select').onchange = e => { noter({ l: e.target.value, pour: langue }); editionChangee(); traduction(); };
    }
    $('.cr-choix b').textContent = l ? nomCourt(l, L, langue) : t.langue; titreVisible();  // le nom seul ; la liste donne aussi l'écriture d'origine
    if (!l) { corps.innerHTML = sansEdition(); corps.scrollTop = 0; return; }
    if (!v.every(n => arrivee(l, n)) || (N.LANGUES[c] && !NOMS[c])) {
      corps.innerHTML = `<p class="cr-avis">${esc(t.attente)}</p>`;
      try { await Promise.all([...v.map(n => bloc(l, n)), N.LANGUES[c] && noms(c)]); } catch (e) { console.error('[coran]', e); if (vue === 'traduire') corps.innerHTML = `<div class="cr-avis"><p>${esc(t.panne)}</p><button class="cr-plein" data-cr="encoretrad">${esc(t.encore)}</button></div>`; return; }
      if (fini || vue !== 'traduire' || visibles()[0] !== v[0] || langueTrad() !== l) return;
    }
    const signature = `${esc(auteur(l, langue))}${N.virgule(langue)}${info.ressource ? esc(info.source) : esc(dire(t.edition, { s: 'QuranEnc.com', v: info.version }))}`; let h = '';
    v.forEach((n, k) => {
      const textes = arrivee(l, n), debut = premierDe(n);
      textes.forEach((x, i) => {
        // Le tafsir arabe explique parfois plusieurs versets d'un coup et répète alors son texte : il est écrit une seule fois, avec tous les numéros
        const groupe = l === 'ar'; if (groupe && i && textes[i - 1] === x) return;
        const r = debut + i, s = sourateDe(r), num = r - debuts[s - 1] + 1, [texte, note] = Array.isArray(x) ? x : [x]; let w = r; if (groupe) while (textes[w - debut + 1] === x) w++;
        const au = num + w - r, lu = lier(esc(texte)).replace(/^(\d+)[.,] /, (m, c) => (+c === num ? '' : m));                 // l'édition espagnole écrit le numéro du verset : il est dans le médaillon
        const n = nommer(s, N.LANGUES[c] ? c : langue); if (num === 1 || (!i && !k)) h += `<h3>${esc((l === 'ar' ? 'سورة ' : '') + n.nom)}${n.sens ? `<small>${esc(n.sens)}</small>` : ''}</h3>`;
        h += `<article class="cr-v" data-v="${r}" data-w="${w}"><button class="cr-n${w > r ? ' plage' : ''}" data-cr="verset" data-v="${r}" aria-label="${esc(dire(t.montrer, { n: chiffre(w > r ? num + '-' + au : num) }))}">${N.chiffres(c, num)}${w > r ? '<i></i>' + N.chiffres(c, au) : ''}</button><div><p>${lu}</p>${voix ? `<button class="cr-ecoute" data-cr="ecouter" data-v="${r}" lang="${langue}" dir="${R.dir}">${ICONES.son}<span>${esc(t.son.ecouter)}</span><span class="cr-cache"> ${chiffre(num)}</span></button>` : ''}${note ? `<details class="cr-note"><summary lang="${langue}" dir="${R.dir}">${esc(t.note)}</summary>${lier(esc(note)).replace(/\n/g, '<br>')}<small><bdi>${signature}</bdi></small></details>` : ''}</div></article>`;
      });
    });
    const debut = premierDe(v[0]), s = sourateDe(debut);
    corps.innerHTML = `<div class="cr-versets" lang="${c}" dir="${sensEdition(l)}">${h}</div><p class="cr-credit">${esc(l === 'ar' ? t.simple : dire(t.sens, { t: `\u2068${auteur(l, langue)}\u2069` }))}<br>${dire(esc(t.source), { s: info.ressource ? `<a href="${dire(info.lien, { s, a: debut - debuts[s - 1] + 1 })}" target="_blank" rel="noopener">${esc(info.source)}</a>` : dire(esc(t.edition), { s: `<a href="${adresse(l, langue, `/${s}/${debut - debuts[s - 1] + 1}`)}" target="_blank" rel="noopener">QuranEnc.com</a>`, v: esc(info.version) }) })}</p>`;
    corps.scrollTop = 0; const p = premierDe(v[0]), fin = premierDe(v[v.length - 1] + 1);
    choisir(choisi >= p && choisi < fin ? choisi : p, choisi > p && choisi < fin); marquer();
  }
  // Quand la place manque à côté du choix de la langue, le numéro de page n'est plus écrit que dans la barre du haut
  function titreVisible() { const h = $('#crTitre'), serre = e => e && e.scrollWidth > e.clientWidth; h.classList.remove('cr-cache'); h.classList.toggle('cr-cache', vue === 'traduire' && (serre(h) || serre($('.cr-choix b')))); }
  const article = r => [...R.querySelectorAll('.cr-v')].find(a => r >= +a.dataset.v && r <= +a.dataset.w), plage = r => { const a = article(r); return a ? [+a.dataset.v, +a.dataset.w] : [r, r]; };
  // Le verset lu dans la traduction s'éclaire sur la page arabe
  function choisir(r, defiler) {
    const p = visibles().find(n => r >= premierDe(n) && r < premierDe(n + 1)), m = mises.get(p); if (!p || !m) return;
    choisi = r;
    if (vue !== 'traduire') { if (vue === 'savants' && !format.cote) return; panneau('traduire'); return; }
    R.querySelectorAll('.cr-v.on').forEach(e => e.classList.remove('on')); const a = article(r), l = plage(r); a?.classList.add('on');
    if (a && defiler) { const c = $('.cr-corps'); muet = performance.now() + 700; c.scrollTo({ top: a.offsetTop - (c.clientHeight - cache - sousSon()) * .12, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    livre.eclairer(p, bandes(m, ...l), l); recentrer();
  }
  let muet = 0, trame = 0;
  function suivreLecture() {
    if (vue !== 'traduire' || trame || performance.now() < muet) return;
    trame = requestAnimationFrame(() => {
      trame = 0; const c = $('.cr-corps'), max = c.scrollHeight - c.clientHeight, vu = c.clientHeight - cache - sousSon(); if (vue !== 'traduire' || max < 4) return;
      const ligne = c.scrollTop + vu * borne(.12 + .8 * (c.scrollTop / max), 0, 1), l = [...c.querySelectorAll('.cr-v')], a = l.find(e => e.offsetTop + e.offsetHeight > ligne) || l[l.length - 1];
      if (a && a !== article(choisi)) choisir(+a.dataset.v, false);
      if (son.etat.r >= 0) { const e = article(son.etat.r); suivi = !!e && e.offsetTop < c.scrollTop + vu && e.offsetTop + e.offsetHeight > c.scrollTop; revenirVisible(); }
    });
  }
  // Sur téléphone, la page glisse pour garder le verset choisi au-dessus du panneau
  function recentrer() {
    if (format.cote || !livre.ouvert || vue !== 'traduire') { if (livre.debord > 2 && choisi >= 0) viserVerset(format.hb, format.h - format.bb); return; }
    if (haut) return; viserVerset(format.hb, format.hb + (format.h - format.hb) * bas());
  }
  function viserVerset(a, b) {
    const m = mises.get(visibles().find(n => choisi >= premierDe(n) && choisi < premierDe(n + 1))), z = m && bandes(m, ...plage(choisi)); if (!z?.length) return;
    const u = livre.echelle / 1000, milieu = (z[0].h + z[z.length - 1].b) / 2, haute = Math.min(milieu, z[0].h + (b - a) / u / 2), base = format.hb + (format.h - format.hb - format.bb) / 2 + (haute - format.H / 2) * u;
    const libre = b < format.h - format.bb - 2, basPage = format.hb + (format.h - format.hb - format.bb) / 2 + format.H / 2 * u;
    livre.decaler(borne(base - (a + b) / 2, -livre.debord, Math.max(livre.debord, basPage - b + 14)), libre);
  }

  // ── Écoute ── le mini-lecteur, sous la page ou sous la traduction ; le moteur est dans coran-voix.js
  let suivi = true, conduit = false;                       // suivi : la page accompagne la lecture ; conduit : c'est la lecture, et non le lecteur, qui tourne la page
  const audio = document.createElement('audio'), sousSon = () => (format.cote ? 0 : hs); audio.preload = 'auto';
  const versetDe = r => { const s = sourateDe(r); return { s, a: r - debuts[s - 1] + 1 }; }, surPage = r => visibles().includes(pageDe(r));
  const adresseSon = (genre, r) => (genre === 'ba' ? piste(voix, 'ar', { s: 1, a: 1 }) : piste(voix, genre, versetDe(r), langueTrad(), index.traductions[langueTrad()]));
  // L'édition affichée a-t-elle un enregistrement ? En arabe, le panneau montre un tafsir : le verset, lui, s'entend dans la récitation
  const lisible = () => { const l = langueTrad(), e = index.traductions[l], x = voix?.traductions[l]; return !!(e && x && x.cle === e.cle && x.version === e.version); }, modeVoulu = () => (langueTrad() === 'ar' ? 'ar' : MODES.includes(garder.m) ? garder.m : 'bi');
  const son = creerLecture({ audio, verset: versetDe, adresse: adresseSon, sur: montrerSon, mode: 'bi', pause: !!garder.pv, vitesse: VITESSES.includes(garder.vi) ? garder.vi : 1 });
  function ecouter(r) {
    suivi = true; if (son.etat.mode !== modeVoulu() && !arabeSeul()) son.choisirMode(modeVoulu());
    if (son.etat.mode !== 'ar' && !lisible()) son.annoncer(r); else son.ecouter(r);
  }
  const arabeSeul = () => E.arabe === langueTrad() && !lisible();      // le lecteur a choisi la récitation, faute d'enregistrement dans cette langue
  const deplacer = d => { const r = son.etat.r + d; if (r < 0 || r > 6235) return; suivi = true; son.etat.mode !== 'ar' && !lisible() ? son.annoncer(r) : d > 0 ? son.suivant() : son.precedent(); };
  function editionChangee() { if (son.etat.r < 0) return; if (!arabeSeul() && son.etat.mode !== modeVoulu()) { const m = modeVoulu(), e = son.etat; if (m === 'ar' || lisible() || e.genre === 'ar') son.choisirMode(m); } son.changerEdition(); }
  // Pendant la récitation, le mot entendu s'éclaire sur la page ; entre deux, tout le verset
  const suiveur = creerSuiveur({ audio, verset: versetDe, combien: r => { const m = mises.get(pageDe(r)); return m ? placesDesMots(m, r).length : 0; }, montrer(r, i) {
    const p = pageDe(r), m = mises.get(p); if (fini || !livre || livre.plat || !m || choisi !== r || !visibles().includes(p)) return;
    const b = i ? placesDesMots(m, r)[i - 1] : null; livre.eclairer(p, b ? [b] : bandes(m, r, r), [r, r]);
  } });
  const nomTrad = l => nomCourt(l, L, langue);
  // La même langue, dans une édition qui a une voix
  const autreVoix = l => editions().filter(k => k !== l && langueEd(k) === langueEd(l) && voix.traductions[k]).map(k => `<button class="cr-petit" data-cr="edition" data-l="${k}">${ICONES.son}<span>${esc(nomCourt(k, L, langue))}</span></button>`).join('');
  function cadreSon() {
    const x = t.son, b = (cr, icone, mot, c = '') => `<button class="cs-b ${c}" data-cr="${cr}">${icone}<span>${esc(mot)}</span></button>`;
    return `<section class="cr-son" role="region" aria-label="${esc(x.lecteur)}" hidden>
      <button class="cs-revenir" data-cr="sonRevenir" hidden>${esc(x.revenir)}</button>
      <div class="cs-reglages" id="csReglages" hidden></div>
      <div class="cs-tete"><p class="cs-ou"><strong></strong></p><button class="cr-b cs-regler" data-cr="sonRegler" aria-expanded="false" aria-controls="csReglages">${ICONES.reglages}<span>${esc(x.reglages)}</span></button><button class="cr-b" data-cr="sonFermer" aria-label="${esc(x.fermer)}">${ICONES.fermer}</button><p class="cs-quoi" role="status"></p></div>
      <div class="cs-avis" role="status" hidden></div>
      <div class="cs-barre" dir="ltr">${b('sonAvant', ICONES.avant, x.precedent)}${b('sonLire', ICONES.lire, x.lire, 'cs-lire')}${b('sonApres', ICONES.apres, x.suivant)}${b('sonRelire', ICONES.relire, x.relire)}</div></section>`;
  }
  const gestesSon = b => ({
    ecouter: () => ecouter(+b.dataset.v), sonLire: () => son.basculer(), sonAvant: () => deplacer(-1), sonApres: () => deplacer(1), sonRelire: () => { suivi = true; son.etat.mode !== 'ar' && !lisible() ? son.annoncer(son.etat.r) : son.reecouter(); },
    sonEncore: () => son.reessayer(), sonArabe: () => { E.arabe = langueTrad(); const r = son.etat.r; son.choisirMode('ar'); if (son.etat.etat === 'absent' || son.etat.genre !== 'ar') son.ecouter(r); }, sonRevenir: () => { suivi = true; accompagner(son.etat.r); revenirVisible(); },
    sonFermer: () => { regler(false); son.arreter(); }, sonRegler: () => regler($('.cs-reglages').hidden),
    sonMode: () => { E.arabe = null; noter({ m: b.dataset.m }); son.choisirMode(b.dataset.m); }, sonPause: () => { noter({ pv: !son.etat.pause }); son.pause = !son.etat.pause; }, sonVitesse: () => { noter({ vi: +b.dataset.vi }); son.vitesse = +b.dataset.vi; }
  });
  function regler(oui) { const z = E.son && $('.cs-reglages'); if (!z) return; z.hidden = !oui; $('.cs-regler').setAttribute('aria-expanded', oui); if (oui) reglages(); }
  function reglages() {
    const z = $('.cs-reglages'); if (!E.son || z.hidden) return; const x = t.son, e = son.etat, l = langueTrad(), info = index.traductions[l], v = voix.traductions[l], q = voix.recitation, actif = z.contains(document.activeElement) && document.activeElement.dataset;
    const lien = o => `<a href="${o.lien}" target="_blank" rel="noopener">${esc(o.source)}</a>`, choix = MODES.filter(m => m === 'ar' || l !== 'ar');
    z.innerHTML = `<h3>${esc(x.mode)}</h3><div class="cs-choix">${choix.map(m => `<button data-cr="sonMode" data-m="${m}" aria-pressed="${e.mode === m}"${m !== 'ar' && !lisible() ? ' disabled' : ''}>${esc(x[m])}</button>`).join('')}</div>
      ${l === 'ar' || lisible() ? '' : `<p>${esc(dire(x.sans, { l: nomTrad(l) }))}</p>${autreVoix(l)}`}
      <button class="cs-bascule" data-cr="sonPause" role="switch" aria-checked="${e.pause}"><span>${esc(x.pause)}</span><i></i></button>
      <h3>${esc(x.vitesse)}</h3><div class="cs-choix" dir="ltr">${VITESSES.map(k => `<button data-cr="sonVitesse" data-vi="${k}" aria-pressed="${e.vitesse === k}">×${N.nombre(langue, k)}</button>`).join('')}</div>
      <p class="cs-credit">${dire(esc(x.creditAr), { n: `<bdi>${esc(langue === 'ar' ? q.nom.ar : q.nom.autres)}</bdi>`, s: lien(q) })}${l !== 'ar' && lisible() ? `<br>${(info.version ? dire(esc(x.creditTr), { t: `<bdi>${esc(auteur(l, langue))}</bdi>`, v: esc(info.version), s: lien(v) }) : `${dire(esc(t.sens), { t: `<bdi>${esc(auteur(l, langue))}</bdi>` })} ${dire(esc(t.source), { s: lien(v) })}`)}${v.narrateur ? ' ' + dire(esc(x.narrateur), { n: `<bdi>${esc(v.narrateur)}</bdi>` }) : ''}` : ''}</p>`;
    if (actif?.cr) [...z.querySelectorAll('button')].find(b => b.dataset.cr === actif.cr && b.dataset.m === actif.m && b.dataset.vi === actif.vi)?.focus({ preventScroll: true });
  }
  let entendu = -1;
  function montrerSon(e) {
    if (!E?.son || fini) return; suiveur.sur(e); const x = t.son, vif = e.r >= 0, change = E.son.hidden === vif;
    R.classList.toggle('ecoute', vif);
    if (change) { if (!vif && E.son.contains(document.activeElement)) (vue ? $('#crTitre') : $('[data-cr=traduire]')).focus({ preventScroll: true }); E.son.hidden = !vif; ajuster(); }
    marquer(); if (!vif) { entendu = -1; if (!vue && livre) { choisi = -1; livre.eclairer(0, null); } return seance(e); }
    const { s, a } = versetDe(e.r), l = langueTrad(), titre = `${ici(s).nom} · ${dire(t.verset, { a })}`, q = voix.recitation;
    const quoi = e.basmala ? (R.dir === 'rtl' ? 'البسملة' : 'Basmala') : e.genre === 'ar' ? `${x.recitation} · ${langue === 'ar' ? q.nom.ar : q.nom.autres}` : `${x.tr} · ${nomTrad(l)}`;
    const ecrire = (n, v) => { if (n.textContent !== v) n.textContent = v; }; ecrire($('.cs-ou strong'), titre); ecrire($('.cs-quoi'), e.etat === 'attente' ? x.attente : e.etat === 'fin' ? x.fin : e.etat === 'charge' ? `${quoi} …` : quoi);
    const joue = ['joue', 'charge', 'respire'].includes(e.etat), b = $('.cs-lire'), mot = joue ? x.suspendre : e.etat === 'attente' ? x.continuer : x.lire;
    if (b.dataset.mot !== mot) { b.dataset.mot = mot; b.innerHTML = (joue ? ICONES.suspendre : ICONES.lire) + `<span>${esc(mot)}</span>`; } E.son.dataset.etat = e.etat;
    $('[data-cr=sonAvant]').disabled = e.r === 0; $('[data-cr=sonApres]').disabled = e.r === 6235;
    const petit = (cr, m) => `<button class="cr-petit" data-cr="${cr}">${esc(m)}</button>`, sans = e.genre === 'tr' && !lisible();
    E.son.classList.toggle('sans', e.etat === 'absent' && sans);
    const avis = { absent: `<p>${esc(sans ? dire(x.sans, { l: nomTrad(l) }) : x.absent)}</p>${sans ? '' : petit('sonEncore', t.encore)}${sans ? autreVoix(l) : ''}${e.genre === 'tr' ? petit('sonArabe', x.enArabe) : ''}`, panne: `<p>${esc(t.panne)}</p>${petit('sonEncore', t.encore)}`}[e.etat] || '';
    const z = $('.cs-avis'); if (z.dataset.x !== avis) { z.dataset.x = avis; z.innerHTML = avis; z.hidden = !avis; ajuster(); }
    reglages(); if (e.r !== entendu || (joue && suivi && choisi !== e.r)) { entendu = e.r; if (suivi) accompagner(e.r); } revenirVisible(); seance(e, titre, quoi);
  }
  // Les commandes de l'écran verrouillé et du casque
  function seance(e, titre, quoi) {
    const m = navigator.mediaSession; if (!m) return; try {
      const actions = { play: () => son.basculer(), pause: () => son.basculer(), previoustrack: () => deplacer(-1), nexttrack: () => deplacer(1) };
      if (e.r < 0) { m.metadata = null; m.playbackState = 'none'; for (const k in actions) m.setActionHandler(k, null); return; }
      if (m.metadata?.title !== titre || m.metadata?.artist !== quoi) m.metadata = new MediaMetadata({ title: titre, artist: quoi, album: t.titre }); m.playbackState = ['joue', 'charge', 'respire'].includes(e.etat) ? 'playing' : 'paused'; if (E.seance !== R) { E.seance = R; for (const k in actions) m.setActionHandler(k, actions[k]); }
    } catch (x) {}
  }
  function marquer() { const r = son.etat.r, a = r >= 0 && vue === 'traduire' ? article(r) : null; R.querySelectorAll('.cr-v.entendu').forEach(e => { if (e !== a) e.classList.remove('entendu'); }); a?.classList.add('entendu'); }
  // Le verset entendu s'éclaire sur la page, sans ouvrir la traduction
  function eclairerPage(r, essai = 0) {
    if (fini || vue || r !== son.etat.r) return; const p = pageDe(r), m = mises.get(p); if (!m || !visibles().includes(p)) { if (essai < 8) setTimeout(eclairerPage, 200, r, essai + 1); return; }
    choisi = r; livre.eclairer(p, bandes(m, r, r), [r, r]); recentrer();
  }
  async function accompagner(r) {
    if (surPage(r)) { if (vue === 'traduire') article(r) && choisir(r, true); else if (!vue) eclairerPage(r); return; }
    const p = pageDe(r); await assurer(p, true); if (fini || son.etat.r !== r || !suivi || surPage(r)) return; conduit = true; livre.aller(p);
  }
  function lireAilleurs(r) { if (son.etat.r >= 0) { suivi = r === son.etat.r; revenirVisible(); } }
  function revenirVisible() { const b = E?.son && $('.cs-revenir'); if (b) b.hidden = suivi || son.etat.r < 0; }

  // ── Sommaire ──
  function sommaire() {
    $('#crTitre').textContent = t.sourates; $('.cr-outils').innerHTML = boutonNuit();
    const s = sourates(), ligne = (x, i) => {
      const n = ici(i + 1), page = dire(t.abrege, { p: x.p }).replace(/ /g, '\u00a0');
      return `<li data-n="${esc(simple([...x.n, n.nom, n.sens, i + 1].join(' ')))}"${s.includes(i + 1) ? ' class="ici"' : ''}><button class="cr-s" data-cr="page" data-p="${x.p}"><span class="cr-n">${chiffre(i + 1)}</span><span class="cr-noms"><b>${esc(n.nom)}</b><small>${n.sens ? `<bdi>${esc(n.sens)}</bdi>${virgule}` : ''}${esc(page)}</small></span>${rtl ? '' : `<span class="cr-ar" lang="ar" dir="rtl">${esc(x.n[0])}</span>`}</button><button class="cr-petit" data-cr="expliquer" data-s="${i + 1}" aria-label="${esc(t.savants + virgule + n.nom)}">${esc(t.etiquette)}</button></li>`;
    };
    $('.cr-corps').innerHTML = `<div class="cr-cherche"><label class="cr-champ">${ICONES.loupe}<span class="cr-cache">${esc(t.chercher)}</span><input type="search" placeholder="${esc(t.chercher)}" autocomplete="off" enterkeyhint="search"></label>
      <form class="cr-saut"><label for="crPage">${esc(t.aller)}</label><input id="crPage" type="text" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="${chiffre(page)}"><button class="cr-petit">${esc(t.va)}</button></form></div><ul class="cr-sourates">${index.sourates.map(ligne).join('')}</ul><p class="cr-avis cr-rien" hidden>${esc(t.rien)}</p><p class="cr-credit">${esc(t.credit)}</p>`;
    const l = [...R.querySelectorAll('.cr-sourates li')];
    $('.cr-champ input').oninput = e => { const q = simple(e.target.value); let n = 0; for (const x of l) { x.hidden = !!q && !x.dataset.n.includes(q); n += !x.hidden; } $('.cr-rien').hidden = n > 0; };
    $('.cr-saut').onsubmit = e => { e.preventDefault(); const n = parseInt(chiffresLatins($('#crPage').value), 10); if (n >= 1 && n <= PAGES) { $('#crPage').blur(); aller(n).catch(() => {}); } else $('#crPage').focus(); };
    const courante = $('.cr-sourates .ici'); if (courante && livre.ouvert) $('.cr-corps').scrollTop = Math.max(0, courante.offsetTop - $('.cr-corps').clientHeight * .4);
  }

  // ── Explication des savants ──
  let arretSavants = null, citee = -1;                     // citee : rang du numéro dont le passage est ouvert
  // Les autres sourates de la page, à toucher : l'IA ne travaille que sur demande, jamais parce qu'on tourne la page
  function puces(s) {
    const l = [...new Set([s, ...sourates()])].sort((a, b) => a - b);
    return l.length > 1 ? `<div class="cr-chips">${l.map(i => `<button data-cr="expliquer" data-s="${i}" aria-pressed="${i === s}">${esc(ici(i).nom)}</button>`).join('')}</div>` : '';
  }
  async function savants(s) {
    const corps = $('.cr-corps'), autres = sourates().includes(s) ? puces(s) : '';
    arretSavants?.abort(); const arret = arretSavants = new AbortController(); E.savant = s; citee = -1; corps.scrollTop = 0;
    $('#crTitre').textContent = t.savants;
    corps.innerHTML = `${autres}<h3>${esc(titreDe(s))}<small>${esc([ici(s).sens, dire(t.versets, { n: index.sourates[s - 1].v })].filter(Boolean).join(virgule))}</small></h3><p class="cr-attente" role="status">${esc(t.lecture)}</p><div class="cr-savants" lang="${langue}"></div>`;
    const zone = $('.cr-savants');
    try {
      await expliquer({ s, langue, signal: arret.signal, sur: d => {
        if (vue !== 'savants' || E.savant !== s || fini) return;
        const numeros = () => [...zone.querySelectorAll('.cr-ref')], f = numeros().indexOf(document.activeElement);
        $('.cr-attente')?.remove(); zone.innerHTML = rendre(d); const l = numeros();      // la suite s'écrit sans refermer le passage que le lecteur a ouvert
        if (l[citee]) citer(l[citee]); l[f]?.focus({ preventScroll: true });
      } });
    } catch (e) {
      if (arret.signal.aborted || fini) return; console.error('[coran]', e); $('.cr-attente')?.remove();
      zone.innerHTML = `<div class="cr-avis"><p>${esc(e.dit || t.panne)}</p><button class="cr-plein" data-cr="encoresavants">${esc(t.encore)}</button></div>`;
    }
  }
  const lieu = (c, sources) => sources[c.s].nom + virgule + (c.a === c.b ? dire(t.verset, { a: c.a }) : dire(t.deverset, { a: c.a, b: c.b }));
  function rendre({ blocs: l, sources, fini: complet }) {
    const { textes, citations, numeros } = numeroter(l), ligne = x => lier(esc(x)).replace(/(\p{L})'/gu, '$1’').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*\*/g, '');
    let h = '', para = '';
    const pousser = () => {
      let p = para.trim(); para = ''; const titre = p.match(/^#{1,4} (.*)/);
      if (titre) { h += `<h4>${titre[1]}</h4>`; p = p.slice(titre[0].length).trim(); }
      if (p) h += `<p>${p.replace(/\n/g, '<br>')}</p>`;
    };
    numeros.forEach((n, i) => {
      const morceaux = textes[i].split(/\n{2,}|\n(?=#{1,4} )/); morceaux.forEach((m, j) => { if (j) pousser(); para += (/<\/button>(<\/span>)?$/.test(para) && /^[\p{L}\p{N}«“(]/u.test(m) ? ' ' : '') + ligne(m); });
      for (const k of n) {
        const c = citations[k], numero = `<button class="cr-ref" data-cr="citation" data-k="${k}" aria-label="${esc(lieu(c, sources))}">${k + 1}</button>`, avant = para.replace(/\s+$/, ''), mot = avant.match(/[^\s<>]+$/);
        para = mot ? avant.slice(0, mot.index) + `<span class="cr-lie">${mot[0]}${numero}</span>` : avant + numero;      // le numéro ne quitte pas le dernier mot de sa phrase
      }
    });
    pousser(); E.sources = sources; E.citations = citations;
    const legende = h && `<ul class="cr-legende"><li>${esc(t.savSynthese)}</li><li><span class="cr-ref" aria-hidden="true">1</span>${esc(t.savCitations)}</li></ul>`;
    return legende + h + (complet ? `<div class="cr-credit"><p>${esc(t.savEdition)}</p><p>${esc(t.methode)}</p><p><b>${esc(t.references)}</b></p><ul>${sources.map(x => `<li>${esc(x.nom)}${x.extraits ? ' (' + esc(t.extraits) + ')' : ''}<br><small>${esc(x.version ? dire(t.edition, { s: x.source, v: x.version }) : x.source)}</small></li>`).join('')}</ul></div>` : '');
  }
  function citer(b) {
    const ouverte = b.nextElementSibling?.matches('.cr-citation') && b.nextElementSibling; R.querySelectorAll('.cr-citation').forEach(e => e.remove());
    citee = ouverte ? -1 : [...R.querySelectorAll('.cr-ref')].indexOf(b); if (ouverte) return;
    const c = E.citations[+b.dataset.k], x = document.createElement('span'); x.className = 'cr-citation';
    const propre = E.sources[c.s].langue, passage = p => { const ar = /^[^\p{L}]*[\u0600-\u06ff]/u.test(p), l = ar && !['ur', 'fa'].includes(propre) ? 'ar' : propre || langue; return `<span dir="${ar ? 'rtl' : 'ltr'}" lang="${l}">${lier(esc(p))}</span>`; };      // un tafsir anglais cite aussi l'arabe
    x.innerHTML = `<b dir="${rtl ? 'rtl' : 'ltr'}">${esc(lieu(c, E.sources))}</b>${c.x.split('\n').map(passage).join('')}`; b.after(x);
  }

  E.creer = null;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moteur = calme || globalThis.nourLeger ? null : import(new URL('assets/livre.js', BASE).href).then(m => m.creerLivre).catch(e => { console.error('[coran] 3D', e); return null; });
  E.creer = await moteur; if (!fini) await demarrer();
}

// Recherche sans accents ni signes, dans toutes les langues ; chiffres arabes, persans, indiens et bengalis acceptés
const ZEROS = [0x660, 0x6f0, 0x966, 0x9e6, 0xff10], chiffresLatins = s => s.replace(/\p{Nd}/gu, c => { const n = c.codePointAt(0), z = ZEROS.find(z => n >= z && n < z + 10); return z ? n - z : c; });
const simple = s => chiffresLatins(s).normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').replace(/[\u06cc\u0649]/g, '\u064a').replace(/\u06a9/g, '\u0643').replace(/[\u06c1\u06c3\u0629]/g, '\u0647').replace(/ı/g, 'i').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

// Un numéro ouvre exactement le passage qui appuie sa phrase. Sur une même phrase, les passages d'un même endroit se lisent sous un seul numéro
export function numeroter(blocs) {
  const citations = [], ensemble = (x, c) => x.s === c.s && x.a === c.a && x.b === c.b;
  const numeros = blocs.map(b => {
    const lieux = [];
    for (const { s, a, b: fin, x } of b.c || []) {
      const c = { s, a, b: fin, l: [x] }, deja = lieux.find(y => ensemble(y, c));
      if (!deja) lieux.push(c); else if (!deja.l.includes(x)) deja.l.push(x);
    }
    return lieux.map(({ l, ...c }) => { c.x = l.join('\n'); const k = citations.findIndex(y => ensemble(y, c) && y.x === c.x); return k < 0 ? citations.push(c) - 1 : k; });
  });
  const textes = blocs.map(b => b.t);                                           // le numéro vient après « ﷺ », le numéro du verset et la ponctuation
  textes.forEach((x, i) => { const f = i && x.match(/^(?:[ \u00a0]?(?:ﷺ|\([^()]{1,24}\)|[.,;:!?…»”)\]،؛؟]+))+/); if (f) { textes[i - 1] += f[0]; textes[i] = x.slice(f[0].length); } });
  return { textes, citations, numeros };
}

// L'explication arrive d'un bloc si elle est déjà connue, sinon au fil de l'écriture (une ligne JSON par morceau)
async function expliquer({ s, langue, signal, sur }) {
  const adresse = `/api/savants?sourate=${s}&langue=${langue}`, r = await fetch(adresse, { signal });
  if (!r.ok) { const d = await r.json().catch(() => ({})); throw Object.assign(new Error('savants ' + r.status), { dit: d.error?.message }); }
  const d = { blocs: [], sources: [], fini: false }, lecteur = r.body.getReader(), dec = new TextDecoder(); let reste = '', trame = 0;
  const montrer = () => { if (!trame) trame = requestAnimationFrame(() => { trame = 0; if (d.blocs.length) sur(d); }); };
  const recevoir = l => {
    const m = JSON.parse(l);
    if (m.sources) d.sources = m.sources;
    if (m.t !== undefined) { const b = d.blocs[d.blocs.length - 1]; if (b && !b.clos) b.t += m.t; else d.blocs.push({ t: m.t, c: [] }); }
    if (m.c) d.blocs[d.blocs.length - 1]?.c.push(m.c);
    if (m.clos) { const b = d.blocs[d.blocs.length - 1]; if (b) b.clos = true; }
    if (m.erreur) throw Object.assign(new Error('savants'), { dit: m.erreur });
    if (m.fin) d.fini = true;
  };
  for (;;) {
    const { done, value } = await lecteur.read(); if (done) break;
    const l = (reste + dec.decode(value, { stream: true })).split('\n'); reste = l.pop(); for (const x of l) if (x.trim()) recevoir(x); montrer();
  }
  if (reste.trim()) recevoir(reste);
  cancelAnimationFrame(trame); if (!d.fini) throw new Error('savants incomplet'); sur(d);
}
