// contenus.js — Sources, fiches, hadiths et sujets de l'accueil, dans la langue choisie. Chargé au premier besoin.
// L'arabe, les chaînes et les références sont communs à toutes les langues (contenus/commun.json) ; seuls les mots changent.
import './langues.js';
const N = globalThis.NOUR_LANGUES, BASE = new URL('./', import.meta.url);
export const RUBRIQUES = ['coran', 'sira', 'anbiya', 'hadith', 'fiqh', 'aqida', 'akhlaq', 'tibb', 'isnad'];
const EMO = { aqida: '🕌', akhlaq: '🌸', fiqh: '⚖️', isnad: '⛓️', tibb: '🌿', coran: '📖', sira: '🌙' };
const LIRE = ['bukhari', 'muslim', 'abudawud', 'tirmidhi', 'nasai', 'ibnmajah'];                                     // recueils dont un numéro ouvre la bibliothèque
const SITE = { bukhari: 1, muslim: 1, tirmidhi: 1, abudawud: 1, adab: 1 };                                    // recueils présents sur sunnah.com

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const memoire = new Map();
export function lire(f) {
  if (!memoire.has(f)) memoire.set(f, N.lire(new URL(N.chemin(f), BASE)).catch(e => { memoire.delete(f); throw e; }));
  return memoire.get(f);
}
// Coupe un texte entre deux mots, dans toutes les écritures
export function couper(t, max, c) {
  if (t.length <= max) return t;
  let s = ''; try { for (const { segment } of new Intl.Segmenter(N.LANGUES[c].loc, { granularity: 'word' }).segment(t)) { if (s.length + segment.length > max) break; s += segment; } } catch (e) { s = t.slice(0, max).replace(/\s\S*$/, ''); }
  return s.replace(/[\s,;:،؛、，—–-]+$/, '') + '…';
}

// ── MOTS COMMUNS ── noms propres, siècles, degrés, livres : dans la langue, sinon dans la première langue de secours complète
async function outils(langue) {
  const c = N.disponible('mots', langue), [K, T] = await Promise.all([lire('contenus/commun.json'), lire(`contenus/${c}.json`)]), M = T.mots, noms = T.noms || {}, rtl = N.rtl(c);
  const dire = (t, v) => N.dire(c, t, v), ch = x => N.chiffres(c, x), nom = x => noms[x] || x, virgule = rtl ? '، ' : c.startsWith('zh') ? '、' : ', ';
  const personne = x => {
    let n = '', q = '', livre = ''; x = x.replace(/ n°(\S+)$/, (_, a) => (n = a, '')).replace(/\|(\w)$/, (_, a) => (q = a, '')).replace(/\[(\w+)\]$/, (_, a) => (livre = a, ''));
    let s = nom(x); if (livre) s += ` (${T.livres[livre]})`; if (n) s = dire(M.numero, { x: s, n: ch(n) }); return q ? dire(M[q], { x: s }) : s;
  };
  const maillon = m => (m === '@' ? M.prophete : m === '@jibril' ? M.jibril : m === '#' ? M.compagnons : m === '…' ? '...'
    : m.includes('+') ? dire(M.et, { a: personne(m.split('+')[0]), b: personne(m.split('+')[1]) }) : m.split(',').map(personne).join(virgule));
  const livre = ([b, n]) => (n === 'intro' ? dire(M.introduction, { x: T.livres[b] }) : n ? dire(M.numero, { x: T.livres[b], n: ch(n) }) : T.livres[b]);
  const fleche = rtl ? ' → ' : ' ← ';                    // la flèche pointe toujours vers celui qui a consigné le hadith
  return {
    c, K, T, M, nom, dire, rtl, fleche, livre,
    chaine: t => t.map(maillon).join(fleche),
    // « Lire dans le livre » : seulement pour un numéro présent dans la bibliothèque (livres.js)
    lire: (l, L) => { const r = l.find(x => LIRE.includes(x[0]) && /^\d+[a-z]?$/.test(x[1])); return r ? ` <button type="button" class="lire-livre" data-action="lireLivre" data-arg="${r[0]}/${K.liens[r[0] + ':' + r[1]] || r[1]}">${esc(L.livre.lire)}</button>` : ''; },
    refs: (l, lien = true) => l.map(r => (lien && SITE[r[0]] && r[1] && r[1] !== 'intro' ? `<a href="https://sunnah.com/${r[0]}:${K.liens[r[0] + ':' + r[1]] || r[1]}" target="_blank" rel="noopener">${esc(livre(r))}</a>` : esc(livre(r)))).join(virgule),
    auteur: s => (s[2] && s[3] ? dire(M.mort, { x: nom(s[1]), h: ch(s[2]), g: ch(s[3]) }) : s[2] ? dire(M.mortH, { x: nom(s[1]), h: ch(s[2]) }) : s[3] ? dire(M.mortG, { x: nom(s[1]), g: ch(s[3]) }) : nom(s[1])),
    degre: d => dire(M.degre, { d: T.degres[d].split(/ ?[(（]/)[0] }), cite: t => dire(M.cite, { t: esc(t) })
  };
}
// Une partie dans la langue demandée, ou dans la première langue de secours qui l'a, avec un avis
async function partie(nom, langue, L) {
  const c = N.disponible(nom, langue), d = await lire(nom === 'fiches' ? `contenus/fiches/${c}.json` : `contenus/${c}.json`);
  return { c, d: nom === 'fiches' ? d : d[nom], avis: c === langue ? '' : `<p class="avis-langue">${esc(N.dire(langue, L.pasTraduit, { l: L.langues[langue], m: L.langues[c] }))}</p>`, sens: c === langue ? '' : ` lang="${c}" dir="${N.rtl(c) ? 'rtl' : 'ltr'}"` };
}

// ── MORCEAUX D'ÉCRAN ──
const boite = (L, chaine, abregee) => `<div class="detail-isnad-box"><div class="detail-isnad-label">⛓️ ${esc(L.dChain)}</div><div class="detail-isnad">${esc(chaine)}</div>${abregee ? `<p class="detail-abrege">${esc(L.chaineAbregee)}</p>` : ''}</div>`;
const arabe = t => `<div class="detail-ar" lang="ar" dir="rtl">${esc(t)}</div>`;
// Un verset vient toujours du mushaf contrôlé, et son sens d'une édition publiée : jamais d'un texte écrit pour le site
async function verset(ref, langue, L) {
  const { passage, carte } = await import('./coran.js'); return carte(await passage(ref, langue), { langue, L });
}
function cartes(id, O, S, L) {
  return `<div class="src-detail-list">${O.K.sources[id].map((s, i) => {
    const [desc, fiab] = S.d[id + '/' + s[0]], plus = O.K.fiches[s[0]];
    return `<div class="src-card${plus ? ' clickable' : ''}"${plus ? ` data-action="showSourceDetail" data-arg="${encodeURIComponent(s[0])}"` : ''}>
      <div class="src-card-hdr"><div class="src-card-num">${N.chiffres(O.c, i + 1)}</div><div><div class="src-card-title">${esc(O.nom(s[0]))}</div><div class="src-card-author">${esc(O.auteur(s))}</div></div>${plus ? '<span class="src-card-arrow">›</span>' : ''}</div>
      <span class="src-card-era">📅 ${esc(O.T.siecles[s[4]])}</span>
      <div class="src-card-desc"${S.sens}>${esc(desc)}</div><div class="src-card-rel"${S.sens}>${esc(fiab)}</div>
      ${plus ? `<div class="src-card-more">👆 ${esc(L.clickDetail)}</div>` : ''}</div>`;
  }).join('')}</div>`;
}

// Le livre lui-même, en miniature : il ouvre le lecteur du Coran, et le refermer ramène à la fiche
const livre = L => `<button class="livre-carte" data-action="menuCoran"><span class="livre-vitrine"><img src="assets/icones/livre-coran-2.webp" width="480" height="600" alt=""></span>
  <span class="livre-dit"><strong>${esc(L.coran.titre)}</strong><span>${esc(L.coran.sous)}</span><span class="livre-ouvrir">${esc(L.coran.ouvrir)}</span></span></button>`;

// ── ÉCRANS ── chacun rend { titre, desc, html }
export async function categorie(id, { langue, L }) {
  const [O, S] = await Promise.all([outils(langue), partie('sources', langue, L)]);
  return { titre: L.cats[id], desc: L.catDetailDesc, html: `<div class="cat-intro">${L.catIntros[id]}</div>${id === 'coran' ? livre(L) : ''}${S.avis}${cartes(id, O, S, L)}<div class="ask-barre"><button class="ask-cat-btn" data-action="askCat" data-arg="${id}">${esc(L.askCatBtn)}</button></div>`,
    apres: id === 'coran' ? corps => import('./coran.js').then(m => m.vitrine(corps.querySelector('.livre-vitrine'))).catch(() => {}) : null };
}
export async function sources({ langue, L }) {
  const [O, S] = await Promise.all([outils(langue), partie('sources', langue, L)]);
  return { titre: L.mTitle, desc: L.mDesc, html: S.avis + RUBRIQUES.map(id => `<div class="sug-sec" style="margin-top:14px">${esc(L.cats[id])}</div>${cartes(id, O, S, L)}`).join('') };
}
export async function source(nom, { langue, L }) {
  const [O, F, B] = await Promise.all([outils(langue), partie('fiches', langue, L), lire('assets/livres/registre.json').catch(() => ({ lignes: {} }))]), ouvrage = B.lignes[nom], k = O.K.fiches[nom], f = F.d[nom]; if (!k || !f) throw new Error('fiche inconnue : ' + nom);
  const [intro, methode, titre, sens, ref, chercher, phrase] = f, s = Object.values(O.K.sources).flat().find(x => x[0] === nom);
  const chaine = k.chaine ? O.chaine(k.chaine) + (k.d ? ' — ' + O.degre(k.d) : '') : phrase.replace(/ ← /g, O.fleche), abregee = k.chaine ? k.chaine.includes('…') : phrase.includes('...');
  const section = (t, x) => `<div class="detail-section"><div class="detail-label">${esc(t)}</div><p class="detail-text"${F.sens}>${esc(x)}</p></div>`;
  return {
    titre: O.nom(nom), desc: `${O.auteur(s)} · ${O.T.siecles[s[4]]}`,
    html: `<div class="detail-view">${F.avis}${section(L.dPresentation, intro)}${section(L.dMethod, methode)}
      <div class="detail-hadith"><div class="detail-hadith-title"${F.sens}>${esc(k.nu ? titre : O.dire(O.M.exemple, { t: titre }))}</div>
        ${!k.v && !k.ar ? `<p class="detail-text"${F.sens}>${esc(sens)}</p>` : k.v ? await verset(k.v, langue, L) + (sens ? `<p class="detail-text"${F.sens}>${esc(sens)}</p>` : '') : `${arabe(k.ar)}<div class="detail-trad"${F.sens}>${O.cite(sens)}</div>`}
        ${chaine ? boite(L, chaine, abregee) : ''}<div class="detail-ref"${F.sens}>${esc(ref)}</div></div>
      ${section(L.dSearch, chercher)}<div class="ask-barre">${ouvrage && B.editions[ouvrage] ? `<button class="ask-cat-btn" data-action="lireLivre" data-arg="${ouvrage}">${esc(L.livre.lire)}</button>` : ''}<button class="ask-cat-btn" data-action="askSource" data-arg="${encodeURIComponent(O.nom(nom))}">${esc(L.dAskAI)}</button></div></div>`
  };
}
export async function hadiths({ langue, L }) {
  const [O, H] = await Promise.all([outils(langue), partie('hadiths', langue, L)]), par = {};
  O.K.hadiths.forEach((h, i) => (par[h.c] ||= []).push([h, H.d[i]]));
  return {
    titre: L.hadithsTitle, desc: N.dire(langue, L.hadithsSub, { n: O.K.hadiths.length }),
    html: `<div class="hadiths-intro">${esc(L.hadithsIntro)}</div>${H.avis}` + Object.keys(par).map(id => `<div class="sug-sec" style="margin-top:16px">${EMO[id]} ${esc(O.T.rubriques[id])}</div>` + par[id].map(([h, [theme, sens]]) => `<div class="hadith-card">
      <div class="hadith-theme"${H.sens}>${esc(theme)}</div>${arabe(h.ar)}<div class="detail-trad"${H.sens}>${O.cite(sens)}</div>${boite(L, O.chaine(h.chaine), h.chaine.includes('…'))}
      <div class="hadith-foot"><span class="hadith-ref">${O.refs(h.ref)}</span>${O.lire(h.ref, L)}<span class="hadith-degre">${esc(O.T.degres[h.d])}</span></div></div>`).join('')).join('') + `<p class="detail-note">${esc(L.sensNote)}</p>`
  };
}
export async function sujet(cle, question, { langue, L }) {
  const [O, S] = await Promise.all([outils(langue), partie('sujets', langue, L)]), k = O.K.sujets[cle], t = S.d[cle];
  const versets = await Promise.all(k.v.map(v => v && verset(v, langue, L)));
  return {
    titre: t.titre, desc: couper(t.intro, 90, S.c),
    html: `<div class="detail-view">${S.avis}<div class="cat-intro"${S.sens}>${esc(t.intro)}</div>` + t.s.map(([h, x], i) => `<div class="detail-section"><div class="detail-label"${S.sens}>${esc(h)}</div><p class="detail-text"${S.sens}>${esc(x)}</p>${versets[i] || ''}</div>`).join('') +
      `<div class="detail-hadith"><div class="detail-hadith-title">${esc(L.dProof)}</div>${arabe(k.ar)}<div class="detail-trad"${S.sens}>${O.cite(t.hadith)}</div>${boite(L, O.chaine(k.chaine), k.chaine.includes('…'))}
      <div class="detail-ref">${O.refs(k.ref)} — ${esc(O.degre(k.d))}</div>${O.lire(k.ref, L)}<p class="detail-note">${esc(L.sensNote)}</p></div>
      <div class="ask-barre"><button class="ask-cat-btn" data-action="askTopic" data-arg="${encodeURIComponent(question)}">${esc(L.dAskAI)}</button></div></div>`
  };
}
// Prépare la langue en avance, quand le navigateur n'a rien d'autre à faire
export const preparer = langue => Promise.all([outils(langue), ...['hadiths', 'sujets', 'sources'].map(p => lire(`contenus/${N.disponible(p, langue)}.json`))]);
