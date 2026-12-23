// coran.js — Lecteur du Coran : le livre en volume, la traduction de la page et l'explication des savants.
// Chargé seulement quand on ouvre le Coran. Le texte arabe est contrôlé (empreinte SHA-256) avant d'être affiché.
import { composer, dessiner, reliure, garde, toucher, bandes, POLICE } from './coran-page.js';

const BASE = new URL('./', import.meta.url), CLE = 'nour_coran', PAGES = 604, PAR_BLOC = 20;

// ── TEXTES ────────────────────────────────────────
const TXT = {
  fr: { fermer: 'Fermer', sourates: 'Sourates', titre: 'Le Coran', sous: 'Mushaf de Médine, 604 pages', ouvrir: 'Ouvrir le Coran', reprendre: 'Reprendre à la page {p}', debut: 'Revenir à la première page', abrege: 'p.\u00a0{p}', page: 'Page {p}', pages: 'Pages {a} et {b}',
    traduire: 'Traduire la page', masquer: 'Masquer', savants: 'Explication des savants', etiquette: 'Savants', suivante: 'Page suivante', precedente: 'Page précédente', geste: 'Glisse vers la droite pour tourner la page',
    chercher: 'Chercher une sourate', aller: 'Aller à la page', va: 'Aller', rien: 'Aucune sourate ne porte ce nom.', versets: '{n} versets', langue: 'Langue de la traduction', taille: 'Agrandir ou réduire',
    attente: 'Chargement…', panne: 'Le chargement a échoué. Vérifie ta connexion, puis réessaie.', altere: 'Cette page ne correspond pas au texte vérifié. Elle n\'est donc pas affichée.', encore: 'Réessayer',
    sens: 'Traduction du sens des versets par {t}. Elle ne remplace pas le texte arabe.', simple: 'Explication simple des versets : At-Tafsir Al-Muyassar, Complexe du Roi Fahd. Elle ne remplace pas le texte du Coran.', source: 'Source : {s}', edition: '{s}, version {v}', montrer: 'Verset {n}, montrer sur la page', note: 'Note du traducteur',
    lecture: 'L\'IA lit les tafsirs de la sourate…', methode: 'Synthèse écrite par une IA à partir des tafsirs ci-dessous. Chaque numéro ouvre le passage du savant.', references: 'Tafsirs lus', extraits: 'extraits', credit: 'Texte et police du Complexe du Roi Fahd pour l\'impression du Saint Coran, Médine. Lecture de Hafs, contrôlée lettre par lettre.', verset: 'verset {a}', deverset: 'versets {a} à {b}' },
  en: { fermer: 'Close', sourates: 'Surahs', titre: 'The Quran', sous: 'Madinah Mushaf, 604 pages', ouvrir: 'Open the Quran', reprendre: 'Continue on page {p}', debut: 'Go back to the first page', abrege: 'p.\u00a0{p}', page: 'Page {p}', pages: 'Pages {a} and {b}',
    traduire: 'Translate the page', masquer: 'Hide', savants: 'Scholars\' explanation', etiquette: 'Scholars', suivante: 'Next page', precedente: 'Previous page', geste: 'Swipe right to turn the page',
    chercher: 'Search for a surah', aller: 'Go to page', va: 'Go', rien: 'No surah has that name.', versets: '{n} verses', langue: 'Translation language', taille: 'Enlarge or reduce',
    attente: 'Loading…', panne: 'Loading failed. Check your connection, then try again.', altere: 'This page does not match the verified text, so it is not shown.', encore: 'Try again',
    sens: 'Translation of the meaning of the verses by {t}. It does not replace the Arabic text.', simple: 'Plain explanation of the verses: At-Tafsir Al-Muyassar, King Fahd Complex. It does not replace the text of the Quran.', source: 'Source: {s}', edition: '{s}, version {v}', montrer: 'Verse {n}, show on the page', note: 'Translator\'s note',
    lecture: 'The AI is reading the tafsirs of the surah…', methode: 'Summary written by an AI from the tafsirs below. Each number opens the scholar\'s passage.', references: 'Tafsirs read', extraits: 'excerpts', credit: 'Text and typeface by the King Fahd Complex for the Printing of the Holy Quran, Madinah. Hafs reading, checked letter by letter.', verset: 'verse {a}', deverset: 'verses {a} to {b}' },
  ar: { fermer: 'إغلاق', sourates: 'السور', titre: 'القرآن الكريم', sous: 'مصحف المدينة، 604 صفحات', ouvrir: 'افتح المصحف', reprendre: 'تابع من الصفحة {p}', debut: 'العودة إلى الصفحة الأولى', abrege: 'ص\u00a0{p}', page: 'الصفحة {p}', pages: 'الصفحتان {a} و{b}',
    traduire: 'معاني الصفحة', masquer: 'إخفاء', savants: 'تفسير العلماء', etiquette: 'التفسير', suivante: 'الصفحة التالية', precedente: 'الصفحة السابقة', geste: 'اسحب إلى اليمين لقلب الصفحة',
    chercher: 'ابحث عن سورة', aller: 'اذهب إلى الصفحة', va: 'اذهب', rien: 'لا توجد سورة بهذا الاسم.', versets: 'عدد الآيات: {n}', langue: 'لغة الترجمة', taille: 'تكبير أو تصغير',
    attente: 'جارٍ التحميل…', panne: 'تعذّر التحميل. تحقق من الاتصال ثم أعد المحاولة.', altere: 'هذه الصفحة لا تطابق النص الموثّق، لذلك لم تُعرض.', encore: 'أعد المحاولة',
    sens: 'ترجمة معاني الآيات: {t}. وهي لا تغني عن النص العربي.', simple: 'التفسير الميسر، مجمع الملك فهد لطباعة المصحف الشريف. وهو لا يغني عن نص القرآن.', source: 'المصدر: {s}', edition: '{s}، الإصدار {v}', montrer: 'الآية {n}، أظهرها في الصفحة', note: 'حاشية المترجم',
    lecture: 'يقرأ الذكاء الاصطناعي تفاسير السورة…', methode: 'ملخص كتبه الذكاء الاصطناعي من التفاسير المذكورة أدناه. كل رقم يفتح نص المفسّر.', references: 'التفاسير المقروءة', extraits: 'مقتطفات', credit: 'النص والخط من مجمع الملك فهد لطباعة المصحف الشريف بالمدينة المنورة. رواية حفص، وقد روجع النص حرفًا حرفًا.', verset: 'الآية {a}', deverset: 'الآيات {a} إلى {b}' },
  es: { fermer: 'Cerrar', sourates: 'Suras', titre: 'El Corán', sous: 'Mushaf de Medina, 604 páginas', ouvrir: 'Abrir el Corán', reprendre: 'Seguir en la página {p}', debut: 'Volver a la primera página', abrege: 'p.\u00a0{p}', page: 'Página {p}', pages: 'Páginas {a} y {b}',
    traduire: 'Traducir la página', masquer: 'Ocultar', savants: 'Explicación de los sabios', etiquette: 'Sabios', suivante: 'Página siguiente', precedente: 'Página anterior', geste: 'Desliza a la derecha para pasar la página',
    chercher: 'Buscar una sura', aller: 'Ir a la página', va: 'Ir', rien: 'Ninguna sura lleva ese nombre.', versets: '{n} versículos', langue: 'Idioma de la traducción', taille: 'Ampliar o reducir',
    attente: 'Cargando…', panne: 'La carga ha fallado. Comprueba tu conexión e inténtalo de nuevo.', altere: 'Esta página no coincide con el texto verificado, por eso no se muestra.', encore: 'Reintentar',
    sens: 'Traducción del sentido de los versículos por {t}. No sustituye al texto árabe.', simple: 'Explicación sencilla de los versículos: At-Tafsir Al-Muyassar, Complejo del Rey Fahd. No sustituye al texto del Corán.', source: 'Fuente: {s}', edition: '{s}, versión {v}', montrer: 'Versículo {n}, mostrar en la página', note: 'Nota del traductor',
    lecture: 'La IA lee los tafsires de la sura…', methode: 'Síntesis escrita por una IA a partir de los tafsires de abajo. Cada número abre el pasaje del sabio.', references: 'Tafsires leídos', extraits: 'extractos', credit: 'Texto y tipografía del Complejo Rey Fahd para la Impresión del Sagrado Corán, Medina. Lectura de Hafs, comprobada letra por letra.', verset: 'versículo {a}', deverset: 'versículos {a} a {b}' },
  pt: { fermer: 'Fechar', sourates: 'Suratas', titre: 'O Alcorão', sous: 'Mushaf de Medina, 604 páginas', ouvrir: 'Abrir o Alcorão', reprendre: 'Continuar na página {p}', debut: 'Voltar à primeira página', abrege: 'p.\u00a0{p}', page: 'Página {p}', pages: 'Páginas {a} e {b}',
    traduire: 'Traduzir a página', masquer: 'Ocultar', savants: 'Explicação dos sábios', etiquette: 'Sábios', suivante: 'Próxima página', precedente: 'Página anterior', geste: 'Deslize para a direita para virar a página',
    chercher: 'Buscar uma surata', aller: 'Ir para a página', va: 'Ir', rien: 'Nenhuma surata tem esse nome.', versets: '{n} versículos', langue: 'Idioma da tradução', taille: 'Ampliar ou reduzir',
    attente: 'Carregando…', panne: 'O carregamento falhou. Verifique sua conexão e tente novamente.', altere: 'Esta página não corresponde ao texto verificado, por isso não é exibida.', encore: 'Tentar novamente',
    sens: 'Tradução do sentido dos versículos por {t}. Ela não substitui o texto árabe.', simple: 'Explicação simples dos versículos: At-Tafsir Al-Muyassar, Complexo do Rei Fahd. Ela não substitui o texto do Alcorão.', source: 'Fonte: {s}', edition: '{s}, versão {v}', montrer: 'Versículo {n}, mostrar na página', note: 'Nota do tradutor',
    lecture: 'A IA está lendo os tafsires da surata…', methode: 'Síntese escrita por uma IA a partir dos tafsires abaixo. Cada número abre o trecho do sábio.', references: 'Tafsires lidos', extraits: 'trechos', credit: 'Texto e fonte do Complexo Rei Fahd para a Impressão do Sagrado Alcorão, Medina. Leitura de Hafs, conferida letra por letra.', verset: 'versículo {a}', deverset: 'versículos {a} a {b}' }
};
const LANGUES = { fr: 'Français', en: 'English', ar: 'العربية', es: 'Español', pt: 'Português' }, RANG_NOM = { fr: 2, en: 3, es: 4, pt: 5 };

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const lier = s => s.replace(/« /g, '«\u00a0').replace(/ (?=[»;:!?ﷺ])/g, '\u00a0');                      // la ponctuation ne passe jamais seule à la ligne ; les mots restent les mêmes
const dire = (s, v) => s.replace(/\{(\w)\}/g, (_, k) => v[k]);
const borne = (x, a, b) => Math.min(b, Math.max(a, x));
const nombre = i => String(i).padStart(2, '0');
const icone = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONES = {
  fermer: icone('<path d="M6 6l12 12M18 6 6 18"/>'), liste: icone('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
  langue: icone('<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M7 2h1M22 22l-5-10-5 10M14 18h6"/>'), livres: icone('<path d="m16 6 4 14M12 6v14M8 8v12M4 4v16"/>'),
  gauche: icone('<path d="m15 5-7 7 7 7"/>'), droite: icone('<path d="m9 5 7 7-7 7"/>'), loupe: icone('<path d="m21 21-4.3-4.3"/><circle cx="11" cy="11" r="7.5"/>')
};

// ── DONNÉES ───────────────────────────────────────
const memoire = new Map();
let index = null, debuts = [];
function lire(chemin, empreinte) {
  if (!memoire.has(chemin)) memoire.set(chemin, (async () => {
    const r = await fetch(new URL('assets/coran/' + chemin + (empreinte ? '?v=' + empreinte.slice(0, 12) : ''), BASE)); if (!r.ok) throw new Error('HTTP ' + r.status);      // ?v= : gardé un an par le navigateur (vercel.json)
    const o = await r.arrayBuffer();
    if (empreinte && globalThis.crypto?.subtle) {
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', o))].map(x => x.toString(16).padStart(2, '0')).join('');
      if (h !== empreinte) throw Object.assign(new Error('empreinte ' + chemin), { altere: true });
    }
    return JSON.parse(new TextDecoder().decode(o));
  })().catch(e => { memoire.delete(chemin); throw e; }));
  return memoire.get(chemin);
}
// Le site a peut-être été mis à jour depuis l'ouverture : les empreintes sont relues, une seule fois pour toutes les pages demandées ensemble
let relecture = null;
const relire = () => relecture ||= (memoire.delete('index.json'), lire('index.json')).then(ix => { index = ix; }).finally(() => { relecture = null; });
const blocs = new Map();                                   // blocs déjà arrivés, lisibles sans attendre
async function bloc(dossier, page) {
  const i = Math.ceil(page / PAR_BLOC), cle = dossier + '/' + nombre(i), chercher = () => lire(cle + '.json', index.empreintes[dossier]?.[i - 1]);
  if (!blocs.has(cle)) blocs.set(cle, await chercher().catch(e => { if (!e.altere) throw e; return relire().then(chercher); }));
  return blocs.get(cle);
}
const arrivee = (dossier, page) => blocs.get(dossier + '/' + nombre(Math.ceil(page / PAR_BLOC)))?.[(page - 1) % PAR_BLOC];
const sourateDe = rang => { let a = 0, b = 113; while (a < b) { const m = (a + b + 1) >> 1; debuts[m] <= rang ? a = m : b = m - 1; } return a + 1; };
const premierDe = page => (page > PAGES ? 6236 : index.premiers[page - 1]);

let prets = null;
// Police, sommaire et moteur du livre. Peut être appelé en avance, dès que le doigt approche du bouton.
export function preparer() {
  return prets ||= (async () => {
    const police = new FontFace(POLICE, `url(${new URL('assets/coran/UthmanicHafs-v-3.0.ttf', BASE)})`), url = new URL('coran.css', BASE).href;
    let style = [...document.querySelectorAll('link[rel=stylesheet]')].find(e => e.href === url); const prete = !!style?.sheet;      // le guide du Hajj a pu la charger avant
    if (!style) { style = document.createElement('link'); style.rel = 'stylesheet'; style.href = url; document.head.append(style); }
    const [, ix] = await Promise.all([
      police.load().then(f => document.fonts.add(f)), lire('index.json'),
      prete || new Promise((ok, non) => { style.addEventListener('load', ok); style.addEventListener('error', () => { style.remove(); non(new Error('coran.css')); }); })
    ]);
    index = ix; let n = 0; debuts = ix.sourates.map(s => (n += s.v) - s.v);
  })().catch(e => { prets = null; throw e; });
}

// ── LIVRE À PLAT ── pour les appareils sans 3D et pour qui préfère moins de mouvement
function creerPlat(toile, { peindre, H, double, pixels, surChange }) {
  const ctx = toile.getContext('2d', { alpha: false }), page = document.createElement('canvas'), pc = page.getContext('2d', { alpha: false });
  let l = 1, ht = 1, m = {}, p = 1, ouvert = false, x0 = null, u = 1, debord = 0, decale = 0, clair = null;
  const pages = () => (double ? [2 * p - 1, 2 * p] : [p]), max = double ? 302 : PAGES, de = n => borne(double ? Math.ceil(n / 2) : n, 1, max);
  const place = () => {
    const L = l - m.gauche - m.droite, libre = ht - m.haut - m.bas, lg = double ? 2.04 : 1.03, h = H / 1000;
    u = Math.max(Math.min(L / lg, libre / (h + .02)), Math.min(L / lg, m.mini || 0)); if (!ouvert) u *= .74;
    debord = Math.max(0, h * u - libre) / 2;
    return { x: m.gauche + (L - (double && ouvert ? 2 : 1) * u) / 2, y: m.haut + (libre - h * u) / 2 - decale, l: u, h: h * u };
  };
  const montrerPage = (cle, x, y, a) => {
    const k = u * pixels / 1000, w = Math.round(1000 * k), h = Math.round(H * k); if (page.width !== w || page.height !== h) { page.width = w; page.height = h; }
    peindre(pc, cle, k, clair?.page === cle && clair.versets); ctx.drawImage(page, x, y, a.l, a.h);
  };
  function tracer() {
    ctx.setTransform(pixels, 0, 0, pixels, 0, 0); ctx.fillStyle = '#D5DCD5'; ctx.fillRect(0, 0, l, ht);
    const a = place(), n = double && ouvert ? 2 : 1;
    ctx.save(); ctx.shadowColor = 'rgba(32,43,42,.34)'; ctx.shadowBlur = 34 * pixels; ctx.shadowOffsetY = 14 * pixels; ctx.fillStyle = '#24493F'; ctx.fillRect(a.x - 4, a.y - 4, a.l * n + 8, a.h + 8); ctx.restore();
    if (!ouvert) return montrerPage('couverture', a.x, a.y, a);
    pages().forEach((q, i) => montrerPage(q, a.x + (n === 2 && !i ? a.l : 0), a.y, a));
    if (n === 2) { const o = ctx.createLinearGradient(a.x + a.l * .93, 0, a.x + a.l * 1.07, 0); o.addColorStop(0, 'rgba(60,44,20,0)'); o.addColorStop(.5, 'rgba(60,44,20,.26)'); o.addColorStop(1, 'rgba(60,44,20,0)'); ctx.fillStyle = o; ctx.fillRect(a.x + a.l * .93, a.y, a.l * .14, a.h); }
  }
  const poser = q => { q = borne(q, 1, max); const c = q !== p || !ouvert; ouvert = true; p = q; clair = null; tracer(); if (c) { toile.animate?.([{ opacity: .35 }, { opacity: 1 }], 220); surChange(); } return c; };
  return {
    plat: true, arriver() { tracer(); }, async ouvrir(n) { poser(de(n)); return true; }, entrouvrir() {}, relacher: vite => false, montrer: n => poser(de(n)), aller: n => poser(de(n)), tourner: s => poser(p + s), inviter: () => false,
    saisir(x) { x0 = x; }, glisser(x) { if (x0 !== null) x0 = { d: x0.d ?? x0, x }; }, lacher() { const g = x0; x0 = null; if (g?.x !== undefined && Math.abs(g.x - g.d) > 40) poser(p + Math.sign(g.x - g.d)); },
    point(x, y) { const a = place(), X = (x - a.x) / a.l, Y = (y - a.y) / a.l * 1000; if (X < 0 || Y < 0 || Y > H || X > (double ? 2 : 1)) return null; return double ? { page: pages()[X < 1 ? 1 : 0], x: X % 1 * 1000, y: Y } : { page: p, x: X * 1000, y: Y }; },
    eclairer(n, b, v) { clair = b ? { page: n, versets: v } : null; tracer(); }, regarder() {}, repeindre: tracer, pages,
    decaler(px, libre) { place(); decale = borne(px, -debord, libre ? ht : debord); tracer(); },
    redimensionner(a, b, c) { l = a; ht = b; m = c; toile.width = a * pixels; toile.height = b * pixels; place(); decale = borne(decale, -debord, ht); tracer(); },
    get occupe() { return false; }, get ouvert() { return ouvert; }, get echelle() { place(); return u; }, get debord() { place(); return debord; }, get decalage() { return decale; }, dispose() {}
  };
}

// ── LECTEUR ───────────────────────────────────────
let E = null;                                              // lecteur ouvert

export async function ouvrirCoran({ langue = 'fr', toast = () => {} }) {
  if (E) return;
  const t = TXT[langue] || TXT.fr, rtl = langue === 'ar', rendreLeFocus = document.activeElement;
  const garder = (() => { try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; } })();
  const noter = o => { Object.assign(garder, o); try { localStorage.setItem(CLE, JSON.stringify(garder)); } catch (e) {} };
  const R = document.createElement('section');
  Object.assign(R, { id: 'coran', className: 'cr', dir: rtl ? 'rtl' : 'ltr', lang: langue }); R.setAttribute('role', 'dialog'); R.setAttribute('aria-modal', 'true'); R.setAttribute('aria-label', t.titre);
  R.style.cssText = 'position:fixed;inset:0;z-index:250;background:#D5DCD5';
  E = { R }; document.body.append(R);
  const autour = [...document.body.children].filter(e => e !== R && !e.inert && !/^(SCRIPT|STYLE|LINK)$/.test(e.tagName) && e.id !== 'toast');
  autour.forEach(e => { e.inert = true; });
  const teinte = document.querySelector('meta[name=theme-color]'), couleur = teinte?.content; if (teinte) teinte.content = '#D5DCD5';

  let livre = null, toile = null, format = null, observateur = null, vie = null, page = borne(garder.p | 0 || 1, 1, PAGES), vue = '', haut = false, choisi = -1, fini = false, mises = new Map();
  const $ = s => R.querySelector(s), nom = i => index.sourates[i - 1].n, sens = i => (RANG_NOM[langue] ? nom(i)[RANG_NOM[langue]] : '');

  function fermer() {
    if (fini) return; fini = true;
    removeEventListener('popstate', retour); removeEventListener('keydown', touche, true); observateur?.disconnect(); arretSavants?.abort(); vie?.abort();
    R.classList.remove('vu'); autour.forEach(e => { e.inert = false; }); if (teinte) teinte.content = couleur;
    setTimeout(() => { livre?.dispose(); R.remove(); E = null; }, 260);
    if (history.state?.coran) history.back();
    (rendreLeFocus?.getClientRects().length && rendreLeFocus !== document.body ? rendreLeFocus : document.querySelector('.menu-btn'))?.focus?.({ preventScroll: true });
  }
  // « Retour » du téléphone : ferme d'abord le panneau, puis le lecteur
  function retour() { if (vue) { history.pushState({ coran: 1 }, ''); panneau(''); } else fermer(); }
  history.pushState({ coran: 1 }, ''); addEventListener('popstate', retour);

  // ── Ossature ──
  async function demarrer() {
    vie?.abort(); vie = new AbortController();
    R.innerHTML = `<p class="cr-etat" style="position:absolute;inset:0;display:grid;place-content:center;color:#536460">${esc(t.attente)}</p>`; R.classList.add('vu');
    try { await preparer(); await Promise.all([bloc('texte', page), document.fonts.load('16px "Readex Pro"')]); } catch (e) { return panne(e); }
    if (fini) return;
    R.innerHTML = `
      <div class="cr-scene"></div>
      <header class="cr-haut">
        <button class="cr-b" data-cr="fermer">${ICONES.fermer}<span>${esc(t.fermer)}</span></button>
        <button class="cr-b cr-liste" data-cr="sourates" aria-expanded="false">${ICONES.liste}<span>${esc(t.sourates)}</span></button>
        <p class="cr-ou" aria-live="polite"><strong></strong><span></span></p>
      </header>
      <div class="cr-seuil"><h2>${esc(t.titre)}</h2><p>${esc(t.sous)}</p>
        <button class="cr-plein" data-cr="ouvrir">${esc(page > 1 ? dire(t.reprendre, { p: page }) : t.ouvrir)}</button>
        ${page > 1 ? `<button class="cr-discret" data-cr="debut">${esc(t.debut)}</button>` : ''}</div>
      <button class="cr-fleche cr-suiv" data-cr="suivante" aria-label="${esc(t.suivante)}" title="${esc(t.suivante)}">${ICONES.gauche}</button>
      <button class="cr-fleche cr-prec" data-cr="precedente" aria-label="${esc(t.precedente)}" title="${esc(t.precedente)}">${ICONES.droite}</button>
      <p class="cr-geste">${esc(t.geste)}</p>
      <nav class="cr-bas"><button class="cr-plein" data-cr="traduire" aria-expanded="false">${ICONES.langue}<span>${esc(t.traduire)}</span></button><button class="cr-clair" data-cr="savants" aria-expanded="false">${ICONES.livres}<span>${esc(t.savants)}</span></button></nav>
      <section class="cr-panneau" aria-labelledby="crTitre" inert><div class="cr-ptete"><button class="cr-poignee" data-cr="taille" aria-label="${esc(t.taille)}"></button><h2 id="crTitre" tabindex="-1"></h2><div class="cr-outils"></div><button class="cr-b" data-cr="masquer">${esc(t.masquer)}</button></div><div class="cr-corps"></div></section>
      <div class="cr-texte" lang="ar" dir="rtl"></div>`;
    monter(false); observateur = new ResizeObserver(ajuster); observateur.observe(R);
    gestes($('.cr-scene')); tirer($('.cr-ptete'));
    $('.cr-corps').addEventListener('scroll', suivreLecture, { passive: true });
    livre.arriver(); $('[data-cr=ouvrir]').focus({ preventScroll: true });
  }
  function panne(e) {
    if (fini) return; console.error('[coran]', e);
    livre?.dispose(); livre = toile = null; observateur?.disconnect(); arretSavants?.abort(); vue = ''; choisi = -1; E.ouvre = 0; R.className = 'cr vu';
    R.innerHTML = `<div class="cr-etat" style="position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;padding:32px;text-align:center"><p>${esc(e.altere ? t.altere : t.panne)}</p><button data-cr="relancer" style="min-height:48px;padding:0 22px;border:0;border-radius:10px;background:#32665C;color:#fff">${esc(t.encore)}</button><button data-cr="fermer" style="min-height:44px;padding:0 16px;border:0;background:none">${esc(t.fermer)}</button></div>`;
    $('button').focus();
  }

  // ── Livre ──
  // Deux pages côte à côte quand l'écran s'y prête, sinon une seule ; panneau sur le côté ou en bas
  function mesurer() {
    const l = R.clientWidth, h = R.clientHeight, cote = l >= 900 || (l > h && h < 560), double = l >= 1180 && l / h > 1.2 && h >= 560;
    const hb = $('.cr-haut').offsetHeight, bb = cote ? 22 : $('.cr-bas').offsetHeight;
    const H = double || cote ? 1420 : Math.round(borne((h - hb - bb) / l * 1030 - 12, 1380, 1750));
    return { l, h, cote, double, H, hb, bb };
  }
  function marges(f) {
    if (!livre?.ouvert && !E.ouvre) {
      const s = $('.cr-seuil');
      return f.cote ? { haut: f.hb, bas: 24, gauche: rtl ? 0 : s.offsetWidth, droite: rtl ? s.offsetWidth : 0 } : { haut: f.hb, bas: s.offsetHeight, gauche: 0, droite: 0 };
    }
    const p = f.cote && vue ? $('.cr-panneau').offsetWidth + 16 : 0, bord = !f.cote ? 0 : f.h < 560 ? 12 : 74;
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
    if (cle === 'couverture') return reliure(ctx, format.H, k);
    if (cle === 'relief') return reliure(ctx, format.H, k, true);
    if (cle === 'garde') return garde(ctx, format.H, k);
    const m = miseEnPage(ctx, cle);
    if (!m) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#FBF6E8'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); bloc('texte', cle).then(() => livre?.repeindre(), e => { if (e.altere) panne(e); }); return false; }
    dessiner(ctx, m, { nom: nom(sourateDe(m.premier))[0], juz: index.juz.findLastIndex(v => v <= m.premier) + 1, savants: t.etiquette, sourate: i => ({ nom: nom(i)[0], versets: index.sourates[i - 1].v }) }, k, eclaire);
  }
  function monter(rouvrir) {
    livre?.dispose(); toile?.remove(); mises.clear();
    format = mesurer(); R.classList.toggle('large', format.cote); R.classList.toggle('double', format.double);
    toile = document.createElement('canvas'); toile.setAttribute('aria-hidden', 'true'); $('.cr-scene').append(toile);
    const options = { peindre, page, H: format.H, double: format.double, pixels: Math.min(devicePixelRatio || 1, 3), surChange: tournee };
    livre = null;
    try { if (E.creer && !E.plat) livre = E.creer(toile, options); } catch (e) { E.plat = true; const c = document.createElement('canvas'); c.setAttribute('aria-hidden', 'true'); toile.replaceWith(c); toile = c; }
    livre ||= creerPlat(toile, options);
    const celle = toile;                                   // une toile remplacée perd aussi son contexte : seule compte celle qui est affichée
    celle.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!fini && celle === toile) { E.plat = true; monter(livre.ouvert || E.ouvre); } });
    livre.redimensionner(format.l, format.h, marges(format));
    if (rouvrir) { livre.montrer(page); livre.redimensionner(format.l, format.h, marges(format)); choisi >= 0 ? choisir(choisi, false) : enHaut(); }
  }
  function ajuster() {
    if (fini || !livre || R.contains(document.activeElement) && document.activeElement.matches('input')) return;      // le clavier est ouvert
    const f = mesurer(); if (f.l === format.l && f.h === format.h) return;
    if (f.double !== format.double || f.cote !== format.cote || Math.abs(f.H - format.H) > 45) { const o = livre.ouvert || E.ouvre; monter(o); if (vue) placerPanneau(); return; }
    Object.assign(format, f, { H: format.H }); livre.redimensionner(f.l, f.h, marges(f)); placerPanneau();
  }

  async function ouvrir(n = page) {
    if (livre.ouvert || E.ouvre === 1) return;
    await assurer(n); if (fini) return;
    page = n; const fin = livre.ouvrir(n); entree(); await fin; installer();
  }
  const enHaut = () => { if (livre.debord > 2) livre.decaler(-1e4); };       // page plus haute que l'écran : on commence par ses premières lignes
  // Le seuil s'efface et les commandes de lecture apparaissent
  function entree() { E.ouvre = 1; R.classList.add('ouvert'); $('.cr-seuil').inert = true; livre.redimensionner(format.l, format.h, marges(format), true); situer(); }
  function installer() {
    if (fini) return; livre.redimensionner(format.l, format.h, marges(format), true); enHaut(); situer();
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
    const v = visibles(); page = v[0]; noter({ p: page }); if (v.every(n => arrivee('texte', n))) voisins(page); else assurer(page).catch(() => {});
    if (choisi >= 0) { choisi = -1; livre.eclairer(0, null); }
    enHaut(); $('.cr-geste').classList.remove('vu'); situer(); if (vue === 'traduire') traduction(); else if (vue === 'savants') { $('.cr-chips')?.remove(); $('.cr-corps').insertAdjacentHTML('afterbegin', puces(E.savant)); }
  }
  const sourates = () => { const v = visibles(), a = sourateDe(premierDe(v[0])), b = sourateDe(premierDe(v[v.length - 1] + 1) - 1); return Array.from({ length: b - a + 1 }, (_, i) => a + i); };
  function situer() {
    const v = visibles(), s = sourates();
    $('.cr-ou strong').textContent = rtl ? nom(s[0])[0] : nom(s[0])[1]; $('.cr-ou span').textContent = v.length > 1 ? dire(t.pages, { a: v[0], b: v[1] }) : dire(t.page, { p: v[0] });
    $('.cr-suiv').disabled = v.includes(PAGES); $('.cr-prec').disabled = v.includes(1);
    $('.cr-texte').textContent = v.map(n => (arrivee('texte', n) || []).map(l => (l[0] === '#' ? 'سورة ' + nom(+l.slice(1))[0] : l === '*' ? 'بِسۡمِ ٱللَّهِ ٱلرَّحۡمَٰنِ ٱلرَّحِيمِ' : l)).join(' ')).join(' ');
  }
  async function aller(n) {
    n = borne(n | 0, 1, PAGES); if (!format.cote) panneau('');
    if (!livre.ouvert) { page = n; return ouvrir(n); }
    await assurer(n, true); livre.aller(n);
  }

  // ── Gestes ──
  function gestes(z) {
    let q = null;
    z.addEventListener('touchstart', e => { if (e.cancelable) e.preventDefault(); }, { passive: false });      // évite le « retour » du navigateur au bord de l'écran
    z.addEventListener('pointerdown', e => { if (e.button || q) return; try { z.setPointerCapture(e.pointerId); } catch (x) {} q = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, t: e.timeStamp, v: 0, axe: '', d: livre.decalage }; });
    z.addEventListener('pointermove', e => {
      if (!q) { if (e.pointerType === 'mouse' && !livre.ouvert) livre.regarder(e.clientX / format.l * 2 - 1, e.clientY / format.h * 2 - 1); return; }
      if (e.pointerId !== q.id) return;
      const dx = e.clientX - q.x0, dy = e.clientY - q.y0;
      if (!q.axe) {
        if (Math.hypot(dx, dy) < 7) return;
        q.axe = livre.ouvert && Math.abs(dy) > Math.abs(dx) * 1.2 && (livre.debord > 2 || q.d > 2) ? 'y' : 'x'; if (q.axe === 'x' && livre.ouvert) livre.saisir(q.x0, q.y0);
      }
      const dt = e.timeStamp - q.t; if (dt > 0) { q.v += ((e.clientX - q.x) / dt * 1000 - q.v) * Math.min(1, dt / 40); q.x = e.clientX; q.t = e.timeStamp; }
      if (q.axe === 'y') livre.decaler(q.d - dy, vue && !format.cote);
      else if (livre.ouvert) livre.glisser(e.clientX); else { livre.entrouvrir(page, dx / (format.l * .7)); livre.regarder(dx / format.l * 1.6, dy / format.h); }
    });
    const lever = e => {
      if (!q || e.pointerId !== q.id) return; const g = q; q = null; if (e.timeStamp - g.t > 90) g.v = 0;
      if (g.axe === 'x' && livre.ouvert) return livre.lacher(e.type === 'pointercancel' ? 0 : g.v);
      if (g.axe === 'x') { const f = livre.plat ? e.clientX - g.x0 > 40 && livre.ouvrir(page) : livre.relacher(g.v > 350); if (f) { entree(); f.then(installer); } return; }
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
    if (r) { choisir(r.verset, true); return; }
    if (x < format.l * .22) livre.tourner(1); else if (x > format.l * .78) livre.tourner(-1);
  }
  function touche(e) {
    if (e.key === 'Escape') { e.stopPropagation(); vue ? panneau('') : fermer(); return; }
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
    const b = e.target.closest('[data-cr]'), v = e.target.closest('.cr-v'); if (v && !b) { if (e.target.closest('.cr-note')) return; if (!getSelection().toString()) choisir(+v.dataset.v, true); return; } if (!b) return;
    const faire = { fermer, relancer: demarrer, ouvrir: () => ouvrir(), debut: () => ouvrir(1), suivante: () => livre.tourner(1), precedente: () => livre.tourner(-1), masquer: () => panneau(''),
      sourates: () => panneau(vue === 'sourates' ? '' : 'sourates'), traduire: () => panneau(vue === 'traduire' ? '' : 'traduire'), savants: () => panneau(vue === 'savants' ? '' : 'savants', sourates()[0]),
      taille: () => { haut = !haut; placerPanneau(); }, verset: () => choisir(+b.dataset.v, true), page: () => aller(+b.dataset.p), expliquer: () => panneau('savants', +b.dataset.s), citation: () => citer(b), encoretrad: traduction, encoresavants: () => savants(E.savant) }[b.dataset.cr];
    if (faire) Promise.resolve(faire()).catch(() => {});
  });

  // ── Panneau ──
  const BAS = .46; let cache = 0;                          // part du panneau rangée sous l'écran, sur téléphone
  function panneau(v, s) {
    const change = v !== vue; if (vue === 'savants' && v !== 'savants') arretSavants?.abort();
    vue = v; if (change) haut = v === 'sourates' || v === 'savants';
    for (const [c, n] of [['traduire', 'traduire'], ['savants', 'savants'], ['sourates', 'sourates']]) { const b = $(`.cr-haut [data-cr=${c}],.cr-bas [data-cr=${c}]`); b.setAttribute('aria-expanded', v === n); }
    const p = $('.cr-panneau'); p.inert = !v; R.classList.toggle('panneau', !!v);
    if (v) { p.dataset.vue = v; $('.cr-outils').innerHTML = ''; $('.cr-corps').scrollTop = 0; }
    if (v !== 'traduire') { choisi = -1; livre.eclairer(0, null); }
    placerPanneau(); if (livre.ouvert) livre.redimensionner(format.l, format.h, marges(format), true);
    if (!v) { livre.decaler(Math.min(livre.decalage, livre.debord)); if (change) $(livre.ouvert ? '[data-cr=traduire]' : '[data-cr=ouvrir]').focus({ preventScroll: true }); return; }
    if (v === 'traduire') traduction(); else if (v === 'savants') savants(s); else sommaire();
    if (change) $('#crTitre').focus({ preventScroll: true });
  }
  function placerPanneau() {
    const p = $('.cr-panneau'); p.style.setProperty('--y', !vue ? '100%' : haut ? '0%' : BAS * 100 + '%'); p.classList.toggle('haut', haut);
    R.style.setProperty('--hb', format.hb + 'px'); p.style.setProperty('--cache', (cache = format.cote || haut ? 0 : Math.round((format.h - format.hb) * BAS)) + 'px');
    if (choisi >= 0) recentrer();
  }
  // Sur téléphone, on tire le panneau par son en-tête : en haut pour lire en grand, en bas pour le ranger
  function tirer(z) {
    let q = null;
    z.addEventListener('pointerdown', e => { if (format.cote || e.target.closest('select,[data-cr=masquer]')) return; q = { id: e.pointerId, y: e.clientY, t: e.timeStamp, b: haut ? 0 : BAS, h: $('.cr-panneau').offsetHeight, d: 0 }; });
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
  const langues = () => Object.keys(index.traductions);
  const langueTrad = () => { const l = langues(); return [garder.l, langue, langue === 'ar' ? 'ar' : '', 'en'].find(x => l.includes(x)) || l[0]; };
  async function traduction() {
    const v = visibles(), l = langueTrad(), corps = $('.cr-corps'), info = index.traductions[l];
    $('#crTitre').textContent = v.length > 1 ? dire(t.pages, { a: v[0], b: v[1] }) : dire(t.page, { p: v[0] });
    if (!$('.cr-outils select')) {
      $('.cr-outils').innerHTML = `<label class="cr-choix"><span class="cr-cache">${esc(t.langue)}</span><select>${langues().map(k => `<option value="${k}"${k === l ? ' selected' : ''}>${LANGUES[k]}</option>`).join('')}</select></label>`;
      $('.cr-outils select').onchange = e => { noter({ l: e.target.value }); traduction(); };
    }
    if (!v.every(n => arrivee(l, n))) {
      corps.innerHTML = `<p class="cr-avis">${esc(t.attente)}</p>`;
      try { await Promise.all(v.map(n => bloc(l, n))); } catch (e) { console.error('[coran]', e); if (vue === 'traduire') corps.innerHTML = `<div class="cr-avis"><p>${esc(t.panne)}</p><button class="cr-plein" data-cr="encoretrad">${esc(t.encore)}</button></div>`; return; }
      if (fini || vue !== 'traduire' || visibles()[0] !== v[0] || langueTrad() !== l) return;
    }
    const sensLecture = l === 'ar' ? 'rtl' : 'ltr'; let h = '';
    v.forEach((n, k) => {
      const textes = arrivee(l, n), debut = premierDe(n);
      textes.forEach((x, i) => {
        // Le tafsir arabe explique parfois plusieurs versets d'un coup et répète alors son texte : il est écrit une seule fois, avec tous les numéros
        const groupe = l === 'ar'; if (groupe && i && textes[i - 1] === x) return;
        const r = debut + i, s = sourateDe(r), num = r - debuts[s - 1] + 1, [texte, note] = Array.isArray(x) ? x : [x]; let w = r; if (groupe) while (textes[w - debut + 1] === x) w++;
        const au = num + w - r, lu = lier(esc(texte)).replace(/^(\d+)[.,] /, (m, c) => (+c === num ? '' : m));                 // l'édition espagnole écrit le numéro du verset : il est dans le médaillon
        if (num === 1 || (!i && !k)) h += `<h3>${esc(l === 'ar' ? 'سورة ' + nom(s)[0] : nom(s)[1])}${l !== 'ar' ? `<small>${esc(nom(s)[RANG_NOM[l]])}</small>` : ''}</h3>`;
        h += `<article class="cr-v" data-v="${r}" data-w="${w}"><button class="cr-n${w > r ? ' plage' : ''}" data-cr="verset" data-v="${r}" aria-label="${esc(dire(t.montrer, { n: w > r ? num + '-' + au : num }))}">${num}${w > r ? '<i></i>' + au : ''}</button><div><p>${lu}</p>${note ? `<details class="cr-note"><summary>${esc(t.note)}</summary>${lier(esc(note)).replace(/\n/g, '<br>')}</details>` : ''}</div></article>`;
      });
    });
    corps.innerHTML = `<div class="cr-versets" lang="${l}" dir="${sensLecture}">${h}</div><p class="cr-credit">${esc(l === 'ar' ? t.simple : dire(t.sens, { t: info.nom }))}<br>${dire(esc(t.source), { s: dire(esc(t.edition), { s: `<a href="https://quranenc.com/${langue}/browse/${info.cle}" target="_blank" rel="noopener">QuranEnc.com</a>`, v: esc(info.version) }) })}</p>`;
    corps.scrollTop = 0; const p = premierDe(v[0]), fin = premierDe(v[v.length - 1] + 1);
    choisir(choisi >= p && choisi < fin ? choisi : p, choisi > p && choisi < fin);
  }
  const article = r => [...R.querySelectorAll('.cr-v')].find(a => r >= +a.dataset.v && r <= +a.dataset.w), plage = r => { const a = article(r); return a ? [+a.dataset.v, +a.dataset.w] : [r, r]; };
  // Le verset lu dans la traduction s'éclaire sur la page arabe
  function choisir(r, defiler) {
    const p = visibles().find(n => r >= premierDe(n) && r < premierDe(n + 1)), m = mises.get(p); if (!p || !m) return;
    choisi = r;
    if (vue !== 'traduire') { if (vue === 'savants' && !format.cote) return; panneau('traduire'); return; }
    R.querySelectorAll('.cr-v.on').forEach(e => e.classList.remove('on')); const a = article(r), l = plage(r); a?.classList.add('on');
    if (a && defiler) { const c = $('.cr-corps'); muet = performance.now() + 700; c.scrollTo({ top: a.offsetTop - (c.clientHeight - cache) * .12, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
    livre.eclairer(p, bandes(m, ...l), l); recentrer();
  }
  let muet = 0, trame = 0;
  function suivreLecture() {
    if (vue !== 'traduire' || trame || performance.now() < muet) return;
    trame = requestAnimationFrame(() => {
      trame = 0; const c = $('.cr-corps'), max = c.scrollHeight - c.clientHeight, vu = c.clientHeight - cache; if (vue !== 'traduire' || max < 4) return;
      const ligne = c.scrollTop + vu * borne(.12 + .8 * (c.scrollTop / max), 0, 1), l = [...c.querySelectorAll('.cr-v')], a = l.find(e => e.offsetTop + e.offsetHeight > ligne) || l[l.length - 1];
      if (a && a !== article(choisi)) choisir(+a.dataset.v, false);
    });
  }
  // Sur téléphone, la page glisse pour garder le verset choisi au-dessus du panneau
  function recentrer() {
    if (format.cote || !livre.ouvert || vue !== 'traduire') { if (livre.debord > 2 && choisi >= 0) viserVerset(format.hb, format.h - format.bb); return; }
    if (haut) return; viserVerset(format.hb, format.hb + (format.h - format.hb) * BAS);
  }
  function viserVerset(a, b) {
    const m = mises.get(visibles().find(n => choisi >= premierDe(n) && choisi < premierDe(n + 1))), z = m && bandes(m, ...plage(choisi)); if (!z?.length) return;
    const u = livre.echelle / 1000, milieu = (z[0].h + z[z.length - 1].b) / 2, haute = Math.min(milieu, z[0].h + (b - a) / u / 2), base = format.hb + (format.h - format.hb - format.bb) / 2 + (haute - format.H / 2) * u;
    const libre = b < format.h - format.bb - 2, basPage = format.hb + (format.h - format.hb - format.bb) / 2 + format.H / 2 * u;
    livre.decaler(borne(base - (a + b) / 2, -livre.debord, Math.max(livre.debord, basPage - b + 14)), libre);
  }

  // ── Sommaire ──
  function sommaire() {
    $('#crTitre').textContent = t.sourates;
    const s = sourates(), ligne = (x, i) => `<li data-n="${esc(simple(x.n.join(' ') + ' ' + (i + 1)))}"${s.includes(i + 1) ? ' class="ici"' : ''}><button class="cr-s" data-cr="page" data-p="${x.p}"><span class="cr-n">${i + 1}</span><span class="cr-noms"><b>${esc(rtl ? x.n[0] : x.n[1])}</b><small>${rtl ? '' : esc(sens(i + 1)) + ', '}${esc(dire(t.abrege, { p: x.p }))}</small></span>${rtl ? '' : `<span class="cr-ar" lang="ar" dir="rtl">${esc(x.n[0])}</span>`}</button><button class="cr-petit" data-cr="expliquer" data-s="${i + 1}" aria-label="${esc(t.savants + ', ' + x.n[1])}">${esc(t.etiquette)}</button></li>`;
    $('.cr-corps').innerHTML = `<div class="cr-cherche"><label class="cr-champ">${ICONES.loupe}<span class="cr-cache">${esc(t.chercher)}</span><input type="search" placeholder="${esc(t.chercher)}" autocomplete="off" enterkeyhint="search"></label>
      <form class="cr-saut"><label for="crPage">${esc(t.aller)}</label><input id="crPage" type="text" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="${page}"><button class="cr-petit">${esc(t.va)}</button></form></div><ul class="cr-sourates">${index.sourates.map(ligne).join('')}</ul><p class="cr-avis cr-rien" hidden>${esc(t.rien)}</p><p class="cr-credit">${esc(t.credit)}</p>`;
    const l = [...R.querySelectorAll('.cr-sourates li')];
    $('.cr-champ input').oninput = e => { const q = simple(e.target.value); let n = 0; for (const x of l) { x.hidden = !!q && !x.dataset.n.includes(q); n += !x.hidden; } $('.cr-rien').hidden = n > 0; };
    $('.cr-saut').onsubmit = e => { e.preventDefault(); const n = parseInt(chiffresLatins($('#crPage').value), 10); if (n >= 1 && n <= PAGES) { $('#crPage').blur(); aller(n).catch(() => {}); } else $('#crPage').focus(); };
    const ici = $('.cr-sourates .ici'); if (ici && livre.ouvert) $('.cr-corps').scrollTop = Math.max(0, ici.offsetTop - $('.cr-corps').clientHeight * .4);
  }

  // ── Explication des savants ──
  let arretSavants = null, citee = -1;                     // citee : rang du numéro dont le passage est ouvert
  // Les autres sourates de la page, à toucher : l'IA ne travaille que sur demande, jamais parce qu'on tourne la page
  function puces(s) {
    const l = [...new Set([s, ...sourates()])].sort((a, b) => a - b);
    return l.length > 1 ? `<div class="cr-chips">${l.map(i => `<button data-cr="expliquer" data-s="${i}" aria-pressed="${i === s}">${esc(rtl ? nom(i)[0] : nom(i)[1])}</button>`).join('')}</div>` : '';
  }
  async function savants(s) {
    const corps = $('.cr-corps'), autres = sourates().includes(s) ? puces(s) : '';
    arretSavants?.abort(); const arret = arretSavants = new AbortController(); E.savant = s; citee = -1; corps.scrollTop = 0;
    $('#crTitre').textContent = t.savants;
    corps.innerHTML = `${autres}<h3>${esc(rtl ? 'سورة ' + nom(s)[0] : nom(s)[1])}<small>${esc(rtl ? dire(t.versets, { n: index.sourates[s - 1].v }) : sens(s) + ', ' + dire(t.versets, { n: index.sourates[s - 1].v }))}</small></h3><p class="cr-attente" role="status">${esc(t.lecture)}</p><div class="cr-savants" lang="${langue}"></div>`;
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
  const lieu = (c, sources) => sources[c.s].nom + (rtl ? '، ' : ', ') + (c.a === c.b ? dire(t.verset, { a: c.a }) : dire(t.deverset, { a: c.a, b: c.b }));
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
    return h + (complet ? `<div class="cr-credit"><p>${esc(t.methode)}</p><p><b>${esc(t.references)}</b></p><ul>${sources.map(x => `<li>${esc(x.nom)}${x.extraits ? ' (' + esc(t.extraits) + ')' : ''}<br><small>${esc(x.version ? dire(t.edition, { s: x.source, v: x.version }) : x.source)}</small></li>`).join('')}</ul></div>` : '');
  }
  function citer(b) {
    const ouverte = b.nextElementSibling?.matches('.cr-citation') && b.nextElementSibling; R.querySelectorAll('.cr-citation').forEach(e => e.remove());
    citee = ouverte ? -1 : [...R.querySelectorAll('.cr-ref')].indexOf(b); if (ouverte) return;
    const c = E.citations[+b.dataset.k], x = document.createElement('span'); x.className = 'cr-citation';
    const passage = p => { const ar = /^[^\p{L}]*[\u0600-\u06ff]/u.test(p); return `<span dir="${ar ? 'rtl' : 'ltr'}"${ar ? ' lang="ar"' : ''}>${lier(esc(p))}</span>`; };           // un tafsir anglais cite aussi l'arabe
    x.innerHTML = `<b dir="${rtl ? 'rtl' : 'ltr'}">${esc(lieu(c, E.sources))}</b>${c.x.split('\n').map(passage).join('')}`; b.after(x);
  }

  E.creer = null;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moteur = calme ? null : import(new URL('assets/livre.js', BASE).href).then(m => m.creerLivre).catch(e => { console.error('[coran] 3D', e); return null; });
  E.creer = await moteur; if (!fini) await demarrer();
}

// Recherche sans accents ni signes, dans toutes les langues ; chiffres arabes acceptés
const chiffresLatins = s => s.replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660);
const simple = s => chiffresLatins(s).normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f\u0670]/g, '').replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');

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
