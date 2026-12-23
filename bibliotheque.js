// bibliotheque.js — « Mes recherches » : dossiers, sous-dossiers et recherches récentes.
//   Menu : l'essentiel (créer un dossier, ouvrir un dossier, ranger une recherche).
//   Page « Mes recherches » : tout le reste, avec des boutons toujours visibles.
// Données : STORE.folders = [{ id, name, parent, items:[{ id, q }] }] ; parent = null pour un dossier principal.
// Deux niveaux : un sous-dossier ne contient que des recherches.
(() => {
'use strict';
const MENU_DOSSIERS = 6, MENU_RECENTES = 5, NOM_MAX = 60;

const n2 = (un, des) => n => `${n} ${n > 1 ? des : un}`;
const TXT = {
  fr: { titre:'Mes recherches', desc:'Range tes questions par thème, dans des dossiers et des sous-dossiers.', dossiers:'Mes dossiers', recentes:'Recherches récentes', nouveau:'Nouveau dossier', nouveauSous:'Nouveau sous-dossier', unSous:'Sous-dossier', sous:'Sous-dossiers', dedans:'Recherches', tout:'Tout voir', nom:'Nom du dossier', nomSous:'Nom du sous-dossier', ex:'Ex. : Famille', exSous:'Ex. : Éducation', creer:'Créer', creerRanger:'Créer et ranger ici', enregistrer:'Enregistrer', annuler:'Annuler', renommer:'Renommer', supprimer:'Supprimer', ranger:'Ranger', rangerDans:'Ranger dans un dossier', choisir:'Choisis un dossier :', deplacer:'Déplacer', retirer:'Retirer', ici:'Rangée ici', range:'Rangée dans {d}', retiree:'Retirée du dossier', cree:'Dossier créé', supprime:'Dossier supprimé', toutSup:'Tout supprimer', supR:'Supprimer la recherche', supRok:'Recherche supprimée', viderT:'Vider les recherches récentes ?', viderD:'Seront supprimées : {c}. Celles que tu as rangées dans un dossier y restent.', viderOk:'Recherches récentes supprimées', existe:'Ce nom existe déjà ici. Choisis-en un autre.', vide:'Tes prochaines questions apparaîtront ici.', videDossier:'Aucune recherche ici pour le moment. Dans tes recherches récentes, touche « Ranger » pour en ajouter.', voirRecentes:'Voir mes recherches récentes', supTitre:'Supprimer « {d} » ?', supVide:'Ce dossier est vide.', supPlein:'Son contenu sera aussi supprimé : {c}.', relancer:'Touche Envoyer pour relancer la question.', nR:n2('recherche','recherches'), nS:n2('sous-dossier','sous-dossiers') },
  en: { titre:'My searches', desc:'Sort your questions by theme, in folders and subfolders.', dossiers:'My folders', recentes:'Recent searches', nouveau:'New folder', nouveauSous:'New subfolder', unSous:'Subfolder', sous:'Subfolders', dedans:'Searches', tout:'See all', nom:'Folder name', nomSous:'Subfolder name', ex:'E.g. Family', exSous:'E.g. Education', creer:'Create', creerRanger:'Create and file here', enregistrer:'Save', annuler:'Cancel', renommer:'Rename', supprimer:'Delete', ranger:'File', rangerDans:'File in a folder', choisir:'Choose a folder:', deplacer:'Move', retirer:'Remove', ici:'Filed here', range:'Filed in {d}', retiree:'Removed from the folder', cree:'Folder created', supprime:'Folder deleted', toutSup:'Delete all', supR:'Delete the search', supRok:'Search deleted', viderT:'Clear recent searches?', viderD:'To be deleted: {c}. Those you filed in a folder stay there.', viderOk:'Recent searches deleted', existe:'This name already exists here. Choose another one.', vide:'Your next questions will appear here.', videDossier:'No searches here yet. In your recent searches, tap “File” to add some.', voirRecentes:'See my recent searches', supTitre:'Delete “{d}”?', supVide:'This folder is empty.', supPlein:'Its content will also be deleted: {c}.', relancer:'Tap Send to ask the question again.', nR:n2('search','searches'), nS:n2('subfolder','subfolders') },
  ar: { titre:'عمليات بحثي', desc:'رتّب أسئلتك حسب الموضوع في مجلدات ومجلدات فرعية.', dossiers:'مجلداتي', recentes:'عمليات البحث الأخيرة', nouveau:'مجلد جديد', nouveauSous:'مجلد فرعي جديد', unSous:'مجلد فرعي', sous:'المجلدات الفرعية', dedans:'عمليات البحث', tout:'عرض الكل', nom:'اسم المجلد', nomSous:'اسم المجلد الفرعي', ex:'مثال: الأسرة', exSous:'مثال: التربية', creer:'إنشاء', creerRanger:'إنشاء وحفظ هنا', enregistrer:'حفظ', annuler:'إلغاء', renommer:'إعادة تسمية', supprimer:'حذف', ranger:'حفظ', rangerDans:'حفظ في مجلد', choisir:'اختر مجلداً:', deplacer:'نقل', retirer:'إزالة', ici:'محفوظ هنا', range:'حُفظ في {d}', retiree:'أُزيل من المجلد', cree:'تم إنشاء المجلد', supprime:'تم حذف المجلد', toutSup:'حذف الكل', supR:'حذف البحث', supRok:'تم حذف البحث', viderT:'هل تريد مسح عمليات البحث الأخيرة؟', viderD:'سيُحذف ما يلي: {c}. أما ما رتّبته في مجلد فيبقى فيه.', viderOk:'تم حذف عمليات البحث الأخيرة', existe:'هذا الاسم موجود هنا. اختر اسماً آخر.', vide:'ستظهر أسئلتك القادمة هنا.', videDossier:'لا توجد عمليات بحث هنا بعد. في عمليات البحث الأخيرة، اضغط «حفظ» لإضافتها.', voirRecentes:'عرض عمليات البحث الأخيرة', supTitre:'حذف «{d}»؟', supVide:'هذا المجلد فارغ.', supPlein:'سيُحذف محتواه أيضاً: {c}.', relancer:'اضغط إرسال لإعادة طرح السؤال.', nR:n => `عمليات البحث: ${n}`, nS:n => `المجلدات الفرعية: ${n}` },
  es: { titre:'Mis búsquedas', desc:'Ordena tus preguntas por tema, en carpetas y subcarpetas.', dossiers:'Mis carpetas', recentes:'Búsquedas recientes', nouveau:'Nueva carpeta', nouveauSous:'Nueva subcarpeta', unSous:'Subcarpeta', sous:'Subcarpetas', dedans:'Búsquedas', tout:'Ver todo', nom:'Nombre de la carpeta', nomSous:'Nombre de la subcarpeta', ex:'Ej.: Familia', exSous:'Ej.: Educación', creer:'Crear', creerRanger:'Crear y guardar aquí', enregistrer:'Guardar', annuler:'Cancelar', renommer:'Renombrar', supprimer:'Eliminar', ranger:'Guardar', rangerDans:'Guardar en una carpeta', choisir:'Elige una carpeta:', deplacer:'Mover', retirer:'Quitar', ici:'Guardada aquí', range:'Guardada en {d}', retiree:'Quitada de la carpeta', cree:'Carpeta creada', supprime:'Carpeta eliminada', toutSup:'Eliminar todo', supR:'Eliminar la búsqueda', supRok:'Búsqueda eliminada', viderT:'¿Vaciar las búsquedas recientes?', viderD:'Se eliminarán: {c}. Las que guardaste en una carpeta se quedan allí.', viderOk:'Búsquedas recientes eliminadas', existe:'Este nombre ya existe aquí. Elige otro.', vide:'Tus próximas preguntas aparecerán aquí.', videDossier:'Aún no hay búsquedas aquí. En tus búsquedas recientes, toca «Guardar» para añadirlas.', voirRecentes:'Ver mis búsquedas recientes', supTitre:'¿Eliminar «{d}»?', supVide:'Esta carpeta está vacía.', supPlein:'También se eliminará su contenido: {c}.', relancer:'Toca Enviar para repetir la pregunta.', nR:n2('búsqueda','búsquedas'), nS:n2('subcarpeta','subcarpetas') },
  pt: { titre:'Minhas buscas', desc:'Organize suas perguntas por tema, em pastas e subpastas.', dossiers:'Minhas pastas', recentes:'Buscas recentes', nouveau:'Nova pasta', nouveauSous:'Nova subpasta', unSous:'Subpasta', sous:'Subpastas', dedans:'Buscas', tout:'Ver tudo', nom:'Nome da pasta', nomSous:'Nome da subpasta', ex:'Ex.: Família', exSous:'Ex.: Educação', creer:'Criar', creerRanger:'Criar e guardar aqui', enregistrer:'Salvar', annuler:'Cancelar', renommer:'Renomear', supprimer:'Excluir', ranger:'Guardar', rangerDans:'Guardar em uma pasta', choisir:'Escolha uma pasta:', deplacer:'Mover', retirer:'Retirar', ici:'Guardada aqui', range:'Guardada em {d}', retiree:'Retirada da pasta', cree:'Pasta criada', supprime:'Pasta excluída', toutSup:'Excluir tudo', supR:'Excluir a busca', supRok:'Busca excluída', viderT:'Limpar as buscas recentes?', viderD:'Serão excluídas: {c}. As que você guardou em uma pasta continuam lá.', viderOk:'Buscas recentes excluídas', existe:'Este nome já existe aqui. Escolha outro.', vide:'Suas próximas perguntas aparecerão aqui.', videDossier:'Ainda não há buscas aqui. Nas buscas recentes, toque em “Guardar” para adicionar.', voirRecentes:'Ver minhas buscas recentes', supTitre:'Excluir “{d}”?', supVide:'Esta pasta está vazia.', supPlein:'O conteúdo também será excluído: {c}.', relancer:'Toque em Enviar para repetir a pergunta.', nR:n2('busca','buscas'), nS:n2('subpasta','subpastas') }
};
const t = () => TXT[APP.lang] || TXT.fr;

// Tracés Lucide (licence ISC)
const TRACES = {
  plus: '<path d="M12 10v6M9 13h6M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  vers: '<path d="M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1M2 13h10M9 16l3-3-3-3"/>',
  suite: '<path d="m9 18 6-6-6-6"/>',
  crayon: '<path d="M12 20h9M16.4 3.6a2.1 2.1 0 0 1 3 3L7.4 18.6a2 2 0 0 1-.9.5L3 20l.9-3.5a2 2 0 0 1 .5-.9z"/>',
  corbeille: '<path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/>',
  croix: '<path d="M18 6 6 18M6 6l12 12"/>',
  coche: '<path d="M20 6 9 17l-5-5"/>'
};
const ic = nom => `<svg class="b-ic${nom === 'suite' ? ' b-suite' : ''}" viewBox="0 0 24 24" aria-hidden="true">${TRACES[nom]}</svg>`;
const at = s => esc(String(s)).replace(/"/g, '&quot;');
const bouton = (faire, nom, texte, plus = {}) =>
  `<button type="button" class="${plus.c || 'b-act'}" data-b="${faire}"${plus.id ? ` data-id="${at(plus.id)}"` : ''}${plus.q != null ? ` data-q="${at(plus.q)}"` : ''}${plus.nom ? ` aria-label="${at(plus.nom)}" title="${at(plus.nom)}"` : ''}>${ic(nom)}${texte ? `<span>${texte}</span>` : ''}</button>`;

// ── DONNÉES ───────────────────────────────────────
const dossier = id => STORE.folders.find(f => f.id === id);
// Un parent supprimé sur un autre appareil, ou lui-même rangé ailleurs : le dossier redevient principal, rien n'est perdu
const parentDe = f => { const p = f.parent && f.parent !== f.id && dossier(f.parent); return p && !(p.parent && p.parent !== p.id && dossier(p.parent)) ? p : null; };
const principaux = () => STORE.folders.filter(f => !parentDe(f));
const enfants = f => STORE.folders.filter(x => parentDe(x) === f);
const total = f => enfants(f).reduce((n, x) => n + x.items.length, f.items.length);
const chemin = f => (parentDe(f) ? parentDe(f).name + ' › ' : '') + f.name;
const contenu = f => [total(f) && t().nR(total(f)), enfants(f).length && t().nS(enfants(f).length)].filter(Boolean).join(' · ');
const ou = q => STORE.folders.filter(f => f.items.some(i => i.q === q));
let dernier = 0;
const neuf = lettre => lettre + (dernier = Math.max(Date.now(), dernier + 1));     // jamais deux fois le même

// de : dossier d'origine quand on déplace. Une recherche déjà rangée à un seul endroit est déplacée, pas copiée.
function ranger(q, f, de) {
  const avant = de || (ou(q).length === 1 ? ou(q)[0] : null);
  if (avant && avant !== f) avant.items = avant.items.filter(i => i.q !== q);
  if (!f.items.some(i => i.q === q)) f.items.unshift({ id: neuf('i'), q });
  toast(t().range.replace('{d}', () => chemin(f)));
}

// ── MENU ──────────────────────────────────────────
const ligneDossier = (f, detail) => `
  <button type="button" class="b-dossier" data-b="ouvrir" data-id="${at(f.id)}">
    <span class="folder-ico" aria-hidden="true">📁</span>
    <span class="b-txt"><span class="b-nom">${esc(f.name)}</span>${detail ? `<small>${contenu(f) || t().nR(0)}</small>` : ''}</span>
    ${detail ? '' : `<span class="folder-count">${total(f)}</span>`}${ic('suite')}
  </button>`;
const ligneRecente = (r, detail) => {
  const d = ou(r.q);
  const actes = bouton('choisir', d.length ? 'vers' : 'plus', detail ? (d.length ? t().deplacer : t().ranger) : '', { c: detail ? 'b-act' : 'b-rond', q: r.q, nom: `${d.length ? t().deplacer : t().rangerDans} : ${r.q.slice(0, 80)}` }) +
    bouton('oublier', 'corbeille', detail ? t().supprimer : '', { c: detail ? 'b-act b-danger' : 'b-rond b-danger', q: r.q, nom: `${t().supR} : ${r.q.slice(0, 80)}` });
  return `<div class="${detail ? 'b-fiche' : 'b-ligne'}">
    <button type="button" class="b-question" data-b="relancer" data-q="${at(r.q)}"><span class="b-q">${esc(r.q)}</span>${d.length ? `<small>${ic('coche')}${esc(d.map(chemin).join(', '))}</small>` : ''}</button>
    ${detail ? `<div class="b-actes">${actes}</div>` : actes}
  </div>`;
};
// Une recherche supprimée laisse sa place quelques secondes à « Annuler »
let oubliee = null, minuteur = 0;                         // { r, rang }
const lignesRecentes = (max, detail) => {
  const l = STORE.recents.slice(0, max).map(x => ligneRecente(x, detail));
  if (oubliee && oubliee.rang < max) l.splice(oubliee.rang, 0, `<div class="b-ligne b-oubliee"><span role="status">${t().supRok}</span><button type="button" class="b-act" data-b="remettre">${t().annuler}</button></div>`);
  return l.join('') || `<p class="b-vide">${t().vide}</p>`;
};
const boutonVider = () => (STORE.recents.length ? `<button type="button" class="b-act b-danger" data-b="vider">${t().toutSup}</button>` : '');
function fermerAnnuler() { clearTimeout(minuteur); if (!oubliee) return; oubliee = null; renderRecents(); }
const toutVoir = n => `<button type="button" class="b-tout" data-b="racine">${t().tout} (${n})${ic('suite')}</button>`;

function renderFolders() {
  const w = document.getElementById('foldersWrap'); if (!w) return;
  document.querySelector('#tFoldersLabel').textContent = t().dossiers;
  const p = principaux();
  w.innerHTML = p.slice(0, MENU_DOSSIERS).map(f => ligneDossier(f)).join('') + (p.length > MENU_DOSSIERS ? toutVoir(p.length) : '') +
    bouton('nouveau', 'plus', t().nouveau, { c: 'b-nouveau' });
  actualiser();
}
function renderRecents() {
  const w = document.getElementById('recentsWrap'); if (!w) return;
  document.querySelector('#tRecentLabel').textContent = t().recentes;
  const r = STORE.recents;
  document.getElementById('recentsVider').innerHTML = boutonVider();
  w.innerHTML = lignesRecentes(MENU_RECENTES) + (r.length > MENU_RECENTES ? toutVoir(r.length) : '');
  actualiser();
}

// ── PAGE « MES RECHERCHES » ───────────────────────
// vue : { v:'racine' } { v:'dossier', id } { v:'choisir', q, de } { v:'nom', id | parent, q, de, retour } { v:'supprimer', id } { v:'vider', retour }
let vue = null;
const corps = () => document.getElementById('modalBody');
const visible = () => vue && document.getElementById('overlay').classList.contains('open') && corps().querySelector('.bib');
// Une synchronisation ne doit pas effacer un nom en cours de saisie
function actualiser() { if (visible() && vue.v !== 'nom') dessiner(); }
const section = (titre, lignes, acte = '') => `<section><div class="b-tete"><h3>${titre}</h3>${acte}</div>${lignes}</section>`;
const fil = f => {
  const p = f && parentDe(f), pas = (faire, nom, id) => `<button type="button" data-b="${faire}"${id ? ` data-id="${at(id)}"` : ''}>${esc(nom)}</button>${ic('suite')}`;
  return `<nav class="b-fil">${pas('racine', t().titre)}${p ? pas('ouvrir', p.name, p.id) : ''}<span aria-current="page">${esc(f.name)}</span></nav>`;
};

const VUES = {
  racine() {
    const p = principaux();
    return ['📁 ' + t().titre, t().desc,
      section(t().dossiers, p.map(f => ligneDossier(f, 1)).join('') + bouton('nouveau', 'plus', t().nouveau, { c: 'b-nouveau' })) +
      section(t().recentes, lignesRecentes(Infinity, 1), boutonVider())];
  },
  dossier() {
    const f = dossier(vue.id); if (!f) { vue = { v: 'racine' }; return VUES.racine(); }
    const s = enfants(f), principal = !parentDe(f);
    return ['📁 ' + f.name, '', fil(f) +
      `<div class="b-barre">${principal ? bouton('nouveau', 'plus', t().nouveauSous, { id: f.id }) : ''}${bouton('renommer', 'crayon', t().renommer, { id: f.id })}${bouton('supprimer', 'corbeille', t().supprimer, { id: f.id, c: 'b-act b-danger' })}</div>` +
      (s.length ? section(t().sous, s.map(x => ligneDossier(x, 1)).join('')) : '') +
      section(t().dedans, f.items.length ? f.items.map(i => `<div class="b-fiche">
        <button type="button" class="b-question" data-b="relancer" data-q="${at(i.q)}"><span class="b-q">${esc(i.q)}</span></button>
        <div class="b-actes">${bouton('choisir', 'vers', t().deplacer, { q: i.q, id: f.id })}${bouton('retirer', 'croix', t().retirer, { q: i.q, id: f.id })}</div></div>`).join('')
        : `<p class="b-vide">${t().videDossier}</p><button type="button" class="b-tout" data-b="racine">${t().voirRecentes}${ic('suite')}</button>`)];
  },
  choisir() {
    const deja = ou(vue.q), ligne = (f, sous) => `<div class="b-ligne${sous ? ' b-sous' : ''}">
      <button type="button" class="b-dossier" data-b="ranger" data-id="${at(f.id)}"><span class="folder-ico" aria-hidden="true">📁</span><span class="b-txt"><span class="b-nom">${esc(f.name)}</span>${deja.includes(f) ? `<small>${ic('coche')}${t().ici}</small>` : ''}</span></button>
      ${sous ? '' : bouton('nouveau', 'plus', t().unSous, { id: f.id, nom: `${t().nouveauSous} : ${f.name}` })}</div>`;
    return ['📁 ' + t().rangerDans, '', `<blockquote class="b-citee">${esc(vue.q)}</blockquote>` +
      (STORE.folders.length ? section(t().choisir, principaux().map(f => ligne(f) + enfants(f).map(x => ligne(x, 1)).join('')).join('')) : '') +
      bouton('nouveau', 'plus', t().nouveau, { c: 'b-nouveau' })];
  },
  nom() {
    const f = vue.id && dossier(vue.id), sous = vue.parent || (f && parentDe(f));
    return ['📁 ' + (f ? t().renommer : sous ? t().nouveauSous : t().nouveau), '', (vue.q ? `<blockquote class="b-citee">${esc(vue.q)}</blockquote>` : '') +
      `<form class="b-form" novalidate><label for="bNom">${vue.parent && dossier(vue.parent) ? `<small>${esc(dossier(vue.parent).name)} ›</small> ` : ''}${sous ? t().nomSous : t().nom}</label>
      <input id="bNom" type="text" maxlength="${NOM_MAX}" autocomplete="off" enterkeyhint="done" placeholder="${at(sous ? t().exSous : t().ex)}" value="${f ? at(f.name) : ''}" aria-describedby="bErr">
      <p id="bErr" role="alert"></p>
      <div class="b-form-b"><button type="submit" class="b-plein">${f ? t().enregistrer : vue.q ? t().creerRanger : t().creer}</button><button type="button" class="b-act" data-b="retour">${t().annuler}</button></div></form>`];
  },
  supprimer() {
    const f = dossier(vue.id); if (!f) { vue = { v: 'racine' }; return VUES.racine(); }
    return ['📁 ' + f.name, '', `<div class="b-conf"><h3>${t().supTitre.replace('{d}', () => esc(f.name))}</h3><p>${contenu(f) ? t().supPlein.replace('{c}', () => contenu(f)) : t().supVide}</p>
      <div class="b-form-b"><button type="button" class="b-plein b-rouge" data-b="supprimerOui" data-id="${at(f.id)}">${t().supprimer}</button><button type="button" class="b-act" data-b="ouvrir" data-id="${at(f.id)}">${t().annuler}</button></div></div>`];
  },
  vider() {
    return ['📁 ' + t().recentes, '', `<div class="b-conf"><h3>${t().viderT}</h3><p>${t().viderD.replace('{c}', () => t().nR(STORE.recents.length))}</p>
      <div class="b-form-b"><button type="button" class="b-plein b-rouge" data-b="viderOui">${t().toutSup}</button><button type="button" class="b-act" data-b="retour">${t().annuler}</button></div></div>`];
  }
};
function dessiner() {
  const [titre, desc, html] = VUES[vue.v]();
  document.getElementById('modalTitle').textContent = titre;
  document.getElementById('modalDesc').textContent = desc;
  corps().innerHTML = `<div class="bib">${html}</div>`;
}
function aller(v) {
  if (!visible()) { closeModal(); closeSidebar(); }        // arrête aussi la boussole si elle était ouverte
  vue = v; dessiner();
  document.getElementById('overlay').classList.add('open');
  const champ = document.getElementById('bNom'), titre = document.getElementById('modalTitle');
  if (champ) { champ.focus(); champ.select(); } else { titre.tabIndex = -1; titre.focus({ preventScroll: true }); }
}
const enregistrer = () => { saveStore(); renderFolders(); renderRecents(); };

const FAIRE = {
  racine: () => aller({ v: 'racine' }),
  ouvrir: id => aller({ v: 'dossier', id }),
  choisir: (id, q) => {
    const v = { v: 'choisir', q, de: id, retour: visible() ? vue : null };
    aller(STORE.folders.length ? v : { v: 'nom', q, retour: v.retour });      // aucun dossier : on le crée tout de suite
  },
  nouveau: id => aller({ v: 'nom', parent: id, retour: visible() ? vue : null, ...(visible() && vue.v === 'choisir' ? { q: vue.q, de: vue.de } : {}) }),
  renommer: id => aller({ v: 'nom', id, retour: vue }),
  retour: () => (vue.retour ? aller(vue.retour) : closeModal()),
  supprimer: id => aller({ v: 'supprimer', id }),
  supprimerOui: id => {
    const f = dossier(id); if (!f) return FAIRE.racine();
    const p = parentDe(f), partis = new Set([f, ...enfants(f)]);
    STORE.folders = STORE.folders.filter(x => !partis.has(x));
    vue = p ? { v: 'dossier', id: p.id } : { v: 'racine' };
    enregistrer(); aller(vue); toast(t().supprime);
  },
  ranger: id => {
    const f = dossier(id); if (!f) return;
    ranger(vue.q, f, vue.de && dossier(vue.de)); fini();
  },
  retirer: (id, q) => { const f = dossier(id); if (!f) return; f.items = f.items.filter(i => i.q !== q); enregistrer(); toast(t().retiree); },
  oublier: (id, q, b) => {
    const rang = STORE.recents.findIndex(r => r.q === q); if (rang < 0) return;
    const ici = b.closest('#recentsWrap, .bib');
    oubliee = { r: STORE.recents[rang], rang };
    STORE.recents = STORE.recents.filter(r => r.q !== q);
    clearTimeout(minuteur); minuteur = setTimeout(fermerAnnuler, 8000);
    enregistrer();
    (ici.isConnected ? ici : corps()).querySelector('[data-b="remettre"]')?.focus({ preventScroll: true });
  },
  remettre: () => {
    if (!oubliee) return;
    const { r, rang } = oubliee; oubliee = null; clearTimeout(minuteur);
    if (!STORE.recents.some(x => x.q === r.q)) STORE.recents.splice(rang, 0, r);
    enregistrer();
  },
  vider: () => aller({ v: 'vider', retour: visible() ? vue : null }),
  viderOui: () => {
    const r = vue.retour;
    oubliee = null; clearTimeout(minuteur); STORE.recents = []; vue = r;
    enregistrer(); if (r) aller(r); else closeModal();
    toast(t().viderOk);
  },
  relancer: (id, q) => { closeModal(); closeSidebar(); qi.value = q; resizeQi(); qi.focus(); toast(t().relancer); }
};
// Après un rangement : retour à l'écran d'où l'on venait
function fini() {
  let r = vue.retour; while (r && (r.v === 'choisir' || r.v === 'nom')) r = r.retour;
  enregistrer();
  if (r) aller(r); else closeModal();
}
function valider(form) {
  const nom = form.querySelector('#bNom').value.trim().replace(/\s+/g, ' ').slice(0, NOM_MAX), f = vue.id && dossier(vue.id);
  if (!nom) return form.querySelector('#bNom').focus();
  const parent = f ? parentDe(f) : (vue.parent && dossier(vue.parent)) || null;
  const pareil = STORE.folders.find(x => x !== f && parentDe(x) === parent && x.name.toLowerCase() === nom.toLowerCase());
  if (pareil && !vue.q) { form.querySelector('#bErr').textContent = t().existe; return form.querySelector('#bNom').focus(); }
  if (f) { f.name = nom; const v = vue.retour; enregistrer(); return aller(v); }
  const d = pareil || { id: neuf('f'), name: nom, parent: parent ? parent.id : null, items: [] };
  if (!pareil) STORE.folders.unshift(d);
  if (vue.q) { ranger(vue.q, d, vue.de && dossier(vue.de)); return fini(); }
  vue = { v: 'dossier', id: d.id }; enregistrer(); aller(vue); toast(t().cree);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-b]');
  if (b && Object.hasOwn(FAIRE, b.dataset.b)) FAIRE[b.dataset.b](b.dataset.id, b.dataset.q, b);
});
document.addEventListener('submit', e => { if (e.target.matches('.b-form')) { e.preventDefault(); valider(e.target); } });

// Bouton « Ranger » sous chaque réponse
const boutonRanger = () => `<button type="button" class="m-act m-pdf" data-action="rangerMsg" title="${t().rangerDans}" aria-label="${t().rangerDans}">${ic('plus')}${t().ranger}</button>`;

Object.assign(window, { renderFolders, renderRecents, oublierAnnulation: fermerAnnuler, boutonRanger, rangerQuestion: q => FAIRE.choisir(null, q) });
renderFolders(); renderRecents();
})();
