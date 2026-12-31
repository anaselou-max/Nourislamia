// api/_moteur.js — Le moteur de réponse V3 : dix-huit étapes, dans un ordre fixe. Le programme décide du déroulement ; l'IA prépare, écrit et relit, jamais plus de cinq appels.
// Éteint en production (api/_niveaux.js). Il réunit des preuves et dit ce qui manque ; il ne tranche rien et ne donne aucun avis.
import { comprendre, dejaDit, nomDe } from './_question.js';
import { enrichir } from './_concepts.js';
import { situation } from './_situations.js';
import { affirmations } from './_logique.js';
import { plat } from './_lexique.js';
import { definir } from './_planificateur.js';
import { formulations } from './_formulations.js';
import * as C from './_corpus.js';
import { chercherHybride } from './_hybride.js';
import { parPlan } from './_recherche.js';
import * as A from './_arabe.js';
import { recueil } from './_imam.js';
import { PROFONDEURS } from './_niveaux.js';
import { livresNommes, selection4d, applicable, preuves4d4 } from './_version.js';
import { sujetDe, qualifier, avertir } from './_applicabilite.js';
import { trieur, liee } from './_selection.js';
import { ouvrirLesNommes, avantCoupe, PLACE, RESERVE } from './_nommes.js';
import { trous, presqueEgales, enSuite, PLACE_SUITES } from './_suites.js';
import { fonde } from './_auditeur.js';
import { limitesDesPassages } from './_conditions.js';
import { statutSous } from './_final.js';

export const ETAPES = ['langue', 'intention', 'ambiguïtés', 'informations manquantes', 'sous-questions', 'disciplines', 'choix des sources', 'recherche des passages', 'contexte', 'preuves complémentaires', 'preuves contraires', 'divergences', 'conditions et exceptions', 'erreurs logiques', 'affirmations et preuves', 'limites', 'réponse', 'vérification'];
// Un déroulement que l'on peut relire : qui a fait quoi, et le résultat en chiffres. Aucun texte de la question n'y figure.
export function journal() { const l = ETAPES.map((nom, i) => ({ n: i + 1, nom, par: 'sans objet', resultat: '' })); return { l, fait(n, par, resultat = '') { l[n - 1].par = par; l[n - 1].resultat = String(resultat); } }; }

// Quels ouvrages voir d'abord. Rien n'est exclu : sans résultat, la recherche s'étend aux autres.
const PROPRE_LIVRE = .6;     // un livre d'école est vaste : au-dessous, la ressemblance n'est souvent qu'un mot partagé
const SANS_SUJET = .5;       // réglé sur 18 questions écrites pour cela : la plus faible bonne réponse utile est à .52, la plus forte ressemblance de hasard à .41
const PAR_DISCIPLINE = { mustalah: ['ibnsalah', 'nukhba'], fiqh: ['bidayamujtahid', 'malik'], hadith: ['malik', 'ibnsalah', 'nukhba'] };
const EXPOSE_CONTRE = ['divergence', 'exception', 'refute', 'cause'], NOMS_ECOLES = { hanafi: 'hanafite', maliki: 'malikite', shafii: "chafi'ite", hanbali: 'hanbalite' };
// Réglé sur les hadiths réellement cités dans les 17 essais du 29/12/2026 : aucun des 19 n'est perdu, un tiers de la liste hors sujet part
// Une phrase citée n'est dite « proche » que si presque tous ses mots y sont
const CITATION_PROCHE = .75;
const HADITH_PROCHE = .35;
const PAR_PLAN = 6;           // passages du plan remis à l'IA, les mieux placés d'abord : en phase 3C, 88 questions sur 90 avaient le leur dans les cinq premiers
const PAR_PRIVE = 3, PLACE_PRIVE = 9000;      // par livre ouvert en privé ; pour tous ensemble, en caractères
const cleDe = (L, u) => `${L}/${u.ref}`;

// Les sous-questions de l'IA et celles du programme : réunies quand elles cherchent la même chose
export function reunir(programme, ia = []) {
  const l = programme.filter(s => s.requetes.length || !ia.length).map(s => ({ ...s, requetes: [...s.requetes] })), R = r => new Set(r.flatMap(A.mots).map(A.radical));
  for (const s of ia.slice(0, 5)) {
    const recherches = (s.recherches || []).filter(q => typeof q === 'string' && /[\u0621-\u064a]/.test(q)).slice(0, 4), b = R(recherches); if (!s.texte) continue;
    const proche = l.map(x => { const r = [...R(x.requetes)], n = r.filter(m => b.has(m)).length; return [x, n, n / Math.max(1, r.length)]; }).sort((x, y) => y[1] - x[1] || y[2] - x[2])[0];      // à égalité, le sujet dont la plus grande part est commune
    if (proche && proche[1] >= 2 && !proche[0].ia) Object.assign(proche[0], { texte: s.texte.slice(0, 220), requetes: [...new Set([...recherches, ...proche[0].requetes])], ia: true }); else if (l.length < 6) l.push({ texte: s.texte.slice(0, 220), sujets: [], requetes: recherches, d: PAR_DISCIPLINE[s.discipline] ? s.discipline : '', ia: true });
  }
  return l.map((s, i) => ({ ...s, id: i + 1 }));
}

// Ce que l'on peut dire de l'auteur d'un avis, d'après le seul passage. Rien de plus fort n'est jamais écrit.
const IMAM_DE = { hanafi: /(?:ابو|ابي|ابا) ?حنيفه/, maliki: /(?:^| )(?:مالك|مالكا)(?= |$)/, shafii: /الشافعي/, hanbali: /(?:^| )احمد(?= |$)/ };
// Les livres d'école : qui parle, et ce que son livre ne prouve pas
const AUTEURS_ECOLE = {
  mabsut: ['hanafi', "lu chez as-Sarakhsi, auteur hanafite, dans son propre livre ; ce n'est pas forcément l'avis retenu par l'école ensuite"],
  umm: ['shafii', "lu chez ash-Shafi'i, fondateur, dans son propre livre ; ce n'est pas forcément l'avis retenu par l'école ensuite"],
  mughni: ['hanbali', "lu chez Ibn Qudama, auteur hanbalite, dans son propre livre ; ce n'est pas forcément l'avis retenu par l'école ensuite"]
};
const LIVRE_DE = Object.fromEntries(Object.entries(AUTEURS_ECOLE).map(([l, [e]]) => [e, l]));
export function statutAvis(e, livre, t) {
  const n = A.pliee(t).replace(/ة/g, 'ه');
  if (AUTEURS_ECOLE[livre]) { const [ecole, dit] = AUTEURS_ECOLE[livre], autres = Object.keys(IMAM_DE).filter(x => x !== ecole && IMAM_DE[x].test(n)); return e !== ecole ? 'non vérifié' : dit + (autres.length ? ` ; ce passage rapporte aussi un avis ${autres.map(x => NOMS_ECOLES[x]).join(', ')} : ne le confonds pas avec le sien` : ''); }
  if (livre === 'malik') return e === 'maliki' ? "avis de Malik, fondateur, transmis dans son propre livre ; ce n'est pas forcément l'avis retenu par l'école ensuite" : 'non vérifié';
  if (e === 'maliki' && /(?:المشهور (?:عن|من) مالك|المشهور في المذهب)/.test(n)) return 'dit connu dans l’école par Ibn Rushd'; if (/(?:^| )(?:وعن|عن|روايتان عن|روي عن|روايه عن) (?:مالك|احمد|الشافعي|ابي حنيفه)/.test(n) && /روايتان|رواي|روي عن/.test(n)) return "avis rapporté, avec plusieurs versions, par un auteur malikite (Ibn Rushd)";
  return IMAM_DE[e].test(n) ? 'avis du fondateur, rapporté par un auteur malikite (Ibn Rushd)' : "avis rapporté de l'école par un auteur malikite (Ibn Rushd)";
}

const dits = u => C.NATURES[u.nature] || u.nature;
// Un passage prêt à être donné à l'IA et relu : son texte exact, et une étiquette qui dit ce qu'il est
export async function passage(L, U, role) {
  const f = L.fiche, t = U.map(u => u.t).join(f.forme === 'transmission' ? ' ' : '\n'), ecoles = [...new Set(U.flatMap(u => u.imams))].filter(e => NOMS_ECOLES[e]), natures = [...new Set(U.map(u => u.nature))];
  const quoi = f.renfort ? `livre d'un auteur ${NOMS_ECOLES[f.ecole]}${f.completude.startsWith('complet') ? '' : f.completude.startsWith('incomplet') ? ', texte incomplet ici' : ', intégralité non établie'} ; il cite aussi des avis d'autres écoles pour y répondre : ne les attribue pas à la sienne` : f.compare ? 'ouvrage de comparaison : Ibn Rushd y rapporte les avis des autres, ce ne sont pas les positions officielles des écoles' : f.forme === 'transmission' ? natures.map(n => C.NATURES[n]).join(' ; ') + (f.completude.startsWith('incomplet') ? ' ; livre incomplet ici, une absence n’y prouve rien' : '') : 'définitions de la science du hadith';
  return { nom: f.titres_autres[0] || f.titre, livre: L.id, ouvrage: true, ecole: (f.compare && !f.renfort) || f.ecole === 'inconnu' ? '' : f.ecole, ecoles, natures, compare: f.compare, role, titre: U[0].titre, t,
    etiquette: `${f.titres_autres[0] || f.titre}, ${f.auteur_affiche} (m. ${f.mort} H) [${quoi}]${U[0].titre ? `, chapitre « ${U[0].titre} »` : ''}`,
    montre: f.forme === 'transmission' && U.length > 1 ? U.map(u => `\n   (${dits(u)}) ${u.t}`).join('') : t };
}

// ── RÉUNIR LES PREUVES ── sans IA. plan : ce que l'IA a préparé ; hadiths : la liste contrôlée ; rend le dossier de la question
export async function documenter({ question, plan = {}, hadiths = new Map(), compris: lu = comprendre(question), concepts = true, J = journal(), profondeur = 'essentiel', planifie = false, fondue = false }) {
  // Le dictionnaire aide à chercher ; s'il manque, la recherche d'avant sert seule
  let compris = lu; if (concepts) try { compris = enrichir(lu, question); } catch (e) { console.error('[concepts]', e.message); }
  // Une situation racontée : on cherche les passages des cas possibles, et l'on dit ce qui manque. Une demande de comparaison n'en dépend pas.
  const cas = compris.compare || !concepts ? null : situation(question);
  if (cas) { const s = compris.sous.find(x => x.d === 'fiqh') || compris.sous[0], neuf = { ...(s || { texte: question.trim().slice(0, 220), sujets: [] }), d: s?.d || 'fiqh', requetes: [...new Set([...cas.requetes, ...(s?.requetes || [])])] }; compris = { ...compris, vague: false, situation: cas, sous: [neuf, ...compris.sous.filter(x => x !== s)], faits: { ...compris.faits, demandes: cas.question ? [cas.question] : cas.faits.length ? [] : compris.faits.demandes } }; }
  const etude = planifie ? plan.etude : null, entier = etude?.sous_questions?.length ? etude : null, P = PROFONDEURS[profondeur], sous = reunir(compris.sous, entier ? entier.sous_questions.map(s => ({ ...s, discipline: entier.discipline })) : plan.sous_questions), passages = new Map(), livres = await C.ouvrages('generation'), permis = []; for (const id of livres) if (await C.generable(id)) permis.push(id);
  J.fait(1, 'programme', `${compris.langue}, ${compris.registre}`); J.fait(2, 'programme', compris.intention); J.fait(3, 'programme', compris.vague ? 'question à préciser' : compris.corrigee ? 'un mot corrigé' : 'aucune');
  const precisions = [...(plan.precisions || []), ...(entier?.manquants || [])].filter(x => typeof x === 'string' && !dejaDit(x, compris.faits)).slice(0, 3), demandes = [...new Set([...compris.faits.demandes, ...precisions])].slice(0, 4);
  J.fait(4, plan.precisions ? 'programme et IA' : 'programme', `${demandes.length} manquante(s), ${compris.faits.donnes.length} déjà donnée(s)`); J.fait(5, plan.sous_questions ? 'programme et IA' : 'programme', sous.length);
  const disciplines = [...new Set([...compris.disciplines, ...sous.map(s => s.d).filter(Boolean)])]; J.fait(6, 'programme', disciplines.join(', ') || 'non reconnue');
  const nommes = compris.ouvrages.filter(o => permis.includes(o)); J.fait(7, 'programme', `${permis.length} ouvrage(s) permis${nommes.length ? `, ${nommes.length} nommé(s) par le lecteur` : ''}`);

  // Le plan proposé par l'IA ajoute des recherches et des définitions ; il n'enlève rien et ne prouve rien
  if (etude && sous[0]) sous[0].requetes = [...new Set([...sous[0].requetes, ...etude.concepts.filter(c => c.role === 'principal').map(c => c.arabe), ...etude.variantes])].slice(0, 10);
  const memo = new Map(), pris = new Set(), aPart = new Set(), recherches = [], etendus = { avant: 0, apres: 0, coupes: 0 };
  // Étape B (phase 4D) : un passage trouvé ne part que s'il répond à une recherche précise du plan. Il est jugé à l'entrée et retiré à la fin : sa place reste vide, car ce qui la prenait était presque toujours hors sujet (11 sur 12).
  const tri = entier && selection4d() ? await trieur(entier, { autres: (plan.sous_questions || []).flatMap(s => s.recherches || []) }) : null, ecartes4d = new Map();
  // Un passage entre avec son contexte : chaque unité garde son propre repère
  const ajouter = async (x, role, s, { place = P.total, page = false } = {}) => {      // page : un livre nommé par le plan. Il a sa place à lui ; ni lui ni les étapes suivantes (limites, écoles) ne se prennent la leur
    const L = await C.livre(x.livre), { unites, avant, apres } = C.contexte(L, x.u, { longueur: P.contexte }), coupee = page && unites[0] === x.u && avantCoupe(L, x.u); if (coupee) unites.unshift(coupee); const par = new Map(); for (const u of unites) (par.get(u.ref) || par.set(u.ref, []).get(u.ref)).push(u); let total = [...passages].reduce((n, [k, p]) => n + (aPart.has(k) === page ? p.t.length : 0), 0);
    for (const [ref, U] of [[x.u.ref, par.get(x.u.ref)], ...[...par].filter(([r]) => r !== x.u.ref)]) {
      const k = `${x.livre}/${ref}`, voisin = ref !== x.u.ref; let j = null;
      if (tri) { j = tri.juger(L, U[0], { role: voisin ? 'contexte' : role, texte: U.map(u => u.t).join(' ') }); if (!j.garde && voisin && !ecartes4d.has(`${x.livre}/${x.u.ref}`) && (U[0].i > x.u.i ? liee(U[0], 1, x.u) && U[0].i === x.u.i + 1 : liee(U.at(-1), -1, x.u) && U.at(-1).i === x.u.i - 1)) j = { ...j, garde: true, fonction: 'suite d’un passage' };
        if (!j.garde && !passages.has(k)) ecartes4d.set(k, { passage: k, cause: j.cause, couverture: j.couverture }); if (j.garde && ecartes4d.delete(k) && passages.has(k)) Object.assign(passages.get(k), { fonction: j.fonction, repond: j.sous }); }
      if (passages.has(k)) { passages.get(k).sous.push(s.id); continue; } const p = { ...await passage(L, U, voisin ? 'contexte' : role), ...(j && { fonction: j.fonction, repond: j.sous }) }; if (total + p.t.length > place) { etendus.coupes++; continue; }
      total += p.t.length; if (page) aPart.add(k); passages.set(k, { ...p, sous: [s.id], pertinence: ref === x.u.ref ? x.pertinence : null, coupe: (avant && U.includes(unites[0])) || (apres && U.includes(unites.at(-1))) }); if (ref !== x.u.ref) U[0].i < x.u.i ? etendus.avant++ : etendus.apres++;
    }
    pris.add(`${x.livre}/${x.u.i}`); return `${x.livre}/${x.u.ref}`;
  };
  let trouves = 0, complementaires = 0, contraires = 0, exceptions = 0, duPlan = [];
  // Architecture D : les recherches du plan passent d'abord, sans seuil. Un sujet que le plan dit récent : ce qui ressemble est une analogie, jamais une preuve.
  if (entier) { duPlan = await parPlan(entier, permis); for (const { cle, q } of duPlan.slice(0, PAR_PLAN)) { const [livre, ...x] = cle.split('/'), u = (await C.livre(livre)).U.find(u => u.ref === x.join('/')), s = sous.find(s => s.requetes.includes(q)) || sous[0]; (s.duPlan ||= []).push(await ajouter({ livre, u, pertinence: null }, entier.recent ? 'analogie' : 'preuve', s)); } trouves += Math.min(PAR_PLAN, duPlan.length); }
  for (const s of sous) {
    s.preuves = [...(s.duPlan || [])]; s.contraires = []; s.signales = []; if (!s.requetes.length) { s.requetes = (plan.recherches || []).slice(0, 4); if (!s.requetes.length) continue; }
    const premiers = [...new Set([...nommes, ...(PAR_DISCIPLINE[s.d] || permis)])].filter(i => permis.includes(i)); // Discipline inconnue : aucun de ces ouvrages n'est attendu, sauf s'il est nommé. Une ressemblance de mots y serait un hasard.
    const ailleurs = !s.d && !nommes.length; let r = ailleurs ? { pris: [], ecartes: [], livres: [] } : await C.chercher(s.requetes, { memo, livres: premiers, max: P.preuves });
    // Une question arabe dont le sujet n'est pas reconnu : la recherche est faite, mais seule une ressemblance très forte compte, et sur au moins deux mots pleins
    if (ailleurs && /[\u0621-\u064a]{3}/.test(question) && s.requetes.length) { r = await C.chercher(s.requetes, { memo, livres: permis, seuil: SANS_SUJET, max: 4 }); r.pris = r.pris.filter(x => x.par.some(q => A.mots(q).length >= 2)); s.deduit = r.pris.length > 0; }
    if (!ailleurs && !r.pris.length && premiers.length < permis.length) { r = await C.chercher(s.requetes, { memo, livres: permis.filter(i => !premiers.includes(i)), max: 2 }); r.livres = permis; }
    recherches.push({ sous: s.id, livres: r.livres, trouves: r.pris.length, meilleur_ecarte: r.pris.length ? null : Math.round((r.ecartes[0]?.pertinence || 0) * 100) / 100 }); trouves += r.pris.length;
    for (const x of r.pris) s.preuves.push(await ajouter(x, 'preuve', s));
    // Mots et racines fondus, sans seuil : ce que le seuil avait jeté. Seulement si le sujet est reconnu, sinon plus rien ne saurait se taire.
    if (fondue && s.d) { const h = await chercherHybride(s.requetes, { livres: premiers, max: 8 }); let n = 0; for (const { cle, livre } of h.pris) { if (n >= 2) break; if (passages.has(cle)) continue; const u = (await C.livre(livre)).U.find(u => `${livre}/${u.ref}` === cle); s.preuves.push(await ajouter({ livre, u, pertinence: null }, 'proche', s)); n++; } trouves += n; }
  }
  let definitions; if (etude && sous[0]) { definitions = []; for (const d of await definir(etude)) { if (d.passage) sous[0].preuves.push(await ajouter({ livre: d.livre, u: d.u, pertinence: 1 }, 'définition', sous[0])); definitions.push({ terme: d.terme, etat: d.etat, passage: d.passage && passages.has(d.passage) ? d.passage : null }); }
    const limites = [...etude.contraires, ...(entier?.conditions || []), ...(entier?.exceptions || [])]; if (limites.length) for (const x of (await C.chercher(limites, { memo, livres: permis, max: 2 })).pris) sous[0].contraires.push(await ajouter(x, 'limite', sous[0])); }
  // Les livres que le plan nomme sont ouverts pour de bon, avec leur propre place. Un livre fermé ou muet est écrit dans la trace, avec la raison.
  let nommesPar = []; if (entier && livresNommes()) { const { choix, trace } = await ouvrirLesNommes(entier); nommesPar = trace;
    const donner = async (x, place) => { const s = sous.find(s => s.requetes.includes(x.q)) || sous[0], k = await ajouter(x, entier.recent ? 'analogie' : 'livre nommé', s, { place, page: true }); if (!passages.has(k)) return false; x.trace.transmis.push(k); (s.nommes ||= []).push(k); s.preuves.push(k); trouves++; return true; }, dehors = [];
    for (const x of choix) if (!await donner(x, PLACE)) dehors.push(x);
    const pris4b = [...aPart].reduce((n, k) => n + passages.get(k).t.length, 0); for (const x of dehors) if (!x.exacte || !await donner(x, pris4b + RESERVE)) x.trace.rejets.push({ passage: x.cle, cause: 'faute de place' }); }
  // Livres possédés ouverts en privé (_corpus.js, ETUDIES) : d'après la discipline du plan, peu de passages, dans une place à part. Ils ne chassent rien et ne comptent comme l'avis d'aucune école.
  const caches = entier ? (await C.prives(entier.discipline)).filter(id => !(entier.ouvrages || []).includes(id)) : []; if (caches.length) { const { choix, trace } = await ouvrirLesNommes({ ...entier, ouvrages: caches }, { parLivre: PAR_PRIVE }), base = [...aPart].reduce((n, k) => n + passages.get(k).t.length, 0); nommesPar.push(...trace);
    for (const x of choix) { const s = sous.find(s => s.requetes.includes(x.q)) || sous[0], k = await ajouter(x, entier.recent ? 'analogie' : 'livre ouvert en privé', s, { place: base + PLACE_PRIVE, page: true }); if (!passages.has(k)) { x.trace.rejets.push({ passage: x.cle, cause: 'faute de place' }); continue; } x.trace.transmis.push(k); s.preuves.push(k); trouves++; } }
  J.fait(8, 'programme', `${trouves} passage(s) retenu(s)`);
  // Le livre nommé par le lecteur est cherché en entier avant de dire qu'on n'y a rien trouvé
  const proche = x => !!plan.citation_ar && x.par.includes(plan.citation_ar) && x.pertinence >= CITATION_PROCHE;
  for (const id of nommes) { const L = await C.livre(id), q = [...new Set([...(plan.citation_ar ? [plan.citation_ar] : []), ...sous.flatMap(s => s.requetes)])].slice(0, 8), r = await C.chercher(q, { memo, livres: [id], max: 2 }); for (const x of r.pris) if (!pris.has(`${id}/${x.u.i}`) && proche(x)) sous[0].preuves.push(await ajouter(x, 'preuve', sous[0])); recherches.push({ nomme: id, titre: L.fiche.titres_autres[0], unites: L.U.length, complet: L.fiche.completude.startsWith('complet'), citation: !!plan.citation_ar, trouves: plan.citation_ar ? r.pris.filter(proche).length : r.pris.length }); }
  J.fait(9, 'programme', `${etendus.avant} avant, ${etendus.apres} après, ${etendus.coupes} laissé(s) faute de place`);

  // Hadiths contrôlés : ceux qui ne parlent d'aucune recherche sont écartés ; les autres sont rattachés à leur sous-question
  const H = new Map(), toutes = [...new Set([...(plan.recherches || []), ...sous.flatMap(s => s.requetes)])].slice(0, 24), cites = new Set(plan.references || []);
  if (hadiths.size) { const n = await C.pertinenceHadiths([...hadiths.keys()], toutes); for (const [i, h] of hadiths) if (cites.has(i) || n.get(i).pertinence >= HADITH_PROCHE) { H.set(i, h); for (const s of sous) if (n.get(i).par.some(q => s.requetes.includes(q))) s.preuves.push('h:' + i); } complementaires = H.size; }
  // Récits non contrôlés : le programme dit seulement qu'ils existent
  for (const s of sous) if (s.requetes.length && (s.d === 'hadith' || (s.d === 'fiqh' && !s.preuves.some(k => k.startsWith('h:'))))) s.signales = (await C.signaler(s.requetes, { natures: ['acte', 'approbation', 'mention'] })).filter(x => !H.has(x.ref));
  // Une parole citée par le lecteur : tous ses mots doivent s'y trouver
  if (compris.pieges.includes('citation') && !nommes.length && !/verset|sourate|verse|surah|ايه|سوره/.test(plat(question))) { const l = await C.signaler([plan.citation_ar, ...(plan.recherches || [])].filter(Boolean), { natures: ['parole', 'acte', 'mention'], seuil: .98 }); sous[0].signales = [...l, ...sous[0].signales].filter((x, i, t) => !H.has(x.ref) && t.findIndex(y => y.ref === x.ref) === i).slice(0, 4); }
  J.fait(10, 'programme', `${complementaires} hadith(s) gardé(s) sur ${hadiths.size}, ${sous.reduce((n, s) => n + s.signales.length, 0)} récit(s) signalé(s)`);
  const F = plan.citation_ar && !/verset|sourate|verse|surah|ايه|سوره/.test(plat(question)) ? await formulations(plan.citation_ar) : null; if (F?.exactes.length) { const { par } = await recueil(); for (const x of F.exactes.slice(0, 3)) { H.set(x.ref, par.get(x.ref)); sous[0].preuves.push('h:' + x.ref); } }
  // Ce qui limite, contredit ou exclut : cherché pour chaque sous-question, jamais fabriqué
  for (const s of sous) if (s.preuves.length && s.requetes.length && (s.d || nommes.length)) { const r = await C.chercher(s.requetes, { memo, livres: permis, max: 6, parLivre: 6, filtre: u => u.marques.some(m => EXPOSE_CONTRE.includes(m)) }); for (const x of r.pris) { if (s.contraires.length >= P.contraires) break; if (pris.has(`${x.livre}/${x.u.i}`)) { s.contraires.push(cleDe(x.livre, x.u)); continue; } s.contraires.push(await ajouter(x, 'limite', s)); contraires++; } }
  J.fait(11, 'programme', contraires ? `${contraires} passage(s) ajouté(s)` : 'rien de plus au-dessus du seuil');

  // Les écoles : une recherche par école, séparée des autres. Une école sans passage est dite « insuffisamment documentée », jamais devinée.
  const ecoles = {}, avis = sous.some(s => s.d === 'fiqh' && !s.sujets.includes('meilleure_ecole')) && (compris.compare || compris.ecoles.length || compris.pieges.includes('consensus') || plan.difficile);
  if (avis) for (const e of Object.keys(NOMS_ECOLES)) {
    const q = [...new Set(sous.filter(s => s.d !== 'mustalah').flatMap(s => s.requetes))].slice(0, 6), r = await C.chercher(q, { memo, livres: permis, max: 4, parLivre: 2, filtre: u => u.imams.includes(e) }), l = [];
    for (const x of r.pris) { const k = pris.has(`${x.livre}/${x.u.i}`) || passages.has(cleDe(x.livre, x.u)) ? cleDe(x.livre, x.u) : l.length < P.ecoles ? await ajouter(x, 'école', sous.find(s => s.d !== 'mustalah') || sous[0]) : null; if (k && passages.has(k) && !l.some(y => y.passage === k)) l.push({ passage: k, statut: statutAvis(e, x.livre, x.u.t) }); }
    // Le propre livre de l'école, quand l'app en a un dont les droits sont établis : un passage au plus, avant les avis rapportés par un autre
    const id = LIVRE_DE[e]; let propre = false; if (id && (await C.renforts()).includes(id) && await C.generable(id)) { const y = (await C.chercher(q, { memo, livres: [id], seuil: PROPRE_LIVRE, max: 1 })).pris[0]; if (y) { const k = await ajouter(y, 'école', sous.find(s => s.d !== 'mustalah') || sous[0]); if (passages.has(k)) { l.unshift({ passage: k, statut: statutAvis(e, id, y.u.t) }); propre = true; } } }
    if (id) for (const k of sous.flatMap(s => s.nommes || [])) if (k.startsWith(id + '/') && passages.get(k).ecoles.includes(e) && !l.some(y => y.passage === k) && l.length < 3) { l.push({ passage: k, statut: statutAvis(e, id, passages.get(k).t) }); propre = true; }
    ecoles[e] = { nom: NOMS_ECOLES[e], etat: l.length ? 'avis rapporté' : 'insuffisamment documentée', avis: l.slice(0, 3), livre_de_l_ecole: e === 'maliki' || propre };
  }
  // Le tri : ce qui a été écarté sort partout à la fois, pour qu'aucune école, aucun livre nommé, aucune définition ne renvoie à un texte non transmis
  const retires = []; if (tri) { for (const e of ecartes4d.values()) if (passages.delete(e.passage)) retires.push(e); const la = k => passages.has(k);
    for (const e of Object.values(ecoles)) { e.avis = e.avis.filter(a => la(a.passage)); if (!e.avis.length) e.etat = 'insuffisamment documentée'; } for (const t of nommesPar) { for (const k of t.transmis.filter(k => !la(k))) t.rejets.push({ passage: k, cause: ecartes4d.get(k)?.cause || 'non transmis' }); t.transmis = t.transmis.filter(la); } for (const d of definitions || []) if (d.passage && !la(d.passage)) d.passage = null; }
  // Un passage proche d'un autre acte ou sans la notion demandée reste transmis, avec ce doute écrit sur son étiquette
  if (entier && applicable()) { const S = sujetDe(entier); for (const [k, p] of passages) { const j = qualifier(S, { titre: p.titre, texte: p.t, livre: k.split('/')[0], fonction: p.fonction }); if (j.doutes.length) { p.doutes = j.doutes.map(d => d.quoi); p.etiquette += avertir(j); } } }
  // Phase 4D.4 : un propos coupé se lit en entier (_suites.js). Après le tri, dans une place à part : rien d'autre ne bouge.
  let suites; if (entier && preuves4d4()) { let place = PLACE_SUITES; const mettre = async (x, cause) => { const k = `${x.livre}/${x.ref}`, p = { ...await passage(x.L, x.U, 'contexte'), fonction: 'suite d’un passage', repond: [], cause }; if (passages.has(k) || p.t.length > place) return; place -= p.t.length; passages.set(k, { ...p, sous: [sous[0].id], pertinence: null, coupe: true }); if (x.q) { const s = sous.find(s => s.requetes.includes(x.q)) || sous[0]; if (!x.suite) { passages.get(k).fonction = 'preuve'; passages.get(k).role = 'livre ouvert en privé'; passages.get(k).sous = [s.id]; } s.preuves.push(k); } };
    for (const x of await presqueEgales(entier, caches, passages)) await mettre(x, 'expression du plan, presque à égalité'); for (const x of await trous(passages)) await mettre(x, `page sautée entre ${x.entre.join(' et ')}`); suites = await enSuite(passages); }
  const T = [...passages.values()], divergent = T.filter(p => /اختلف|خلاف/.test(A.pliee(p.t))).length, accord = T.filter(p => /اتفق|اجمع|الاجماع|لا خلاف/.test(A.pliee(p.t))).length; exceptions = T.filter(p => /(?:^| )(?:الا|استثن|ما لم)/.test(A.pliee(p.t))).length;
  J.fait(12, 'programme', `${divergent} passage(s) qui parlent de divergence, ${accord} d'accord${avis ? `, ${Object.values(ecoles).filter(e => e.avis.length).length} école(s) sur 4` : ''}`); J.fait(13, 'programme', `${exceptions} passage(s) avec une condition ou une exception`);
  J.fait(14, 'programme', compris.pieges.join(', ') || 'aucune supposition repérée');
  // Un passage qui couvre une recherche d'une sous-question lui est rattaché : la moitié des passages de la 4C n'étaient reliés à aucune
  if (tri) for (const [k, p] of passages) if (p.fonction === 'preuve') for (const i of p.repond) for (const s of sous) if (s.requetes.includes(entier.sous_questions[i - 1].recherches[0])) s.preuves.push(k);
  for (const s of sous) { s.preuves = [...new Set(s.preuves)].filter(k => k.startsWith('h:') || passages.has(k)); if (tri) s.contraires = [...new Set(s.contraires)].filter(k => passages.has(k)); s.etat = s.preuves.length ? 'textes proches trouvés' : s.signales.length ? 'récits signalés seulement' : 'aucun texte trouvé'; }
  J.fait(15, 'programme', `${sous.filter(s => s.preuves.length).length} sous-question(s) sur ${sous.length} avec un texte`);
  J.fait(16, 'programme', `${sous.filter(s => !s.preuves.length).length} sans texte`);
  return { question, compris, sous, passages, nommes: nommesPar, hadiths: H, ecartes: Math.max(0, hadiths.size - H.size), ecoles, recherches, demandes, formulations: F, J, profondeur, ...(entier && { etude: entier, duPlan: duPlan.map(x => x.cle) }), ...(definitions && { definitions }), ...(tri && { ecartes_4d: retires }), ...(suites && { suites }) };
}

const RECUEILS = { bukhari: 'al-Bukhari', muslim: 'Muslim', abudawud: 'Abu Dawud', tirmidhi: 'at-Tirmidhi', nasai: "an-Nasa'i", ibnmajah: 'Ibn Majah' }, r0 = l => 'dans ' + [...new Set(l.map(r => RECUEILS[r.ref.split(':')[0]]))].join(', ');
const APPOINT = ['appoint', 'suite d’un passage'];
// ── LE DOSSIER DONNÉ À L'IA ── ce qui a été cherché, trouvé et pas trouvé, écrit par programme
export function dossier(D) {
  const l = ['DOSSIER DE LA QUESTION (préparé par un programme, à suivre)'], c = D.compris;
  if (c.vague) return l.concat("- La question renvoie à quelque chose qui n'a pas été dit. Ne suppose rien : écris une phrase d'ouverture et pose une seule question de précision, sans aucune règle religieuse.").join('\n');
  if (c.registre === 'fautes' || c.langue === 'darija' || c.corrigee) l.push(`- ${c.langue === 'darija' ? 'Le lecteur écrit en darija marocaine.' : "La question contient des fautes d'écriture."} Dis en une phrase simple comment tu l'as comprise, sans remarque sur l'écriture.`);
  const cas = c.situation; if (cas) {
    if (cas.faits.length) l.push(`- Situation racontée (${cas.titre}). Fait donné par le lecteur : ${cas.faits.map(f => f.dit).join(' ; ')}. Réponds d'abord pour ce cas-là.${cas.faits.some(f => f.sans) ? ` Aucun passage repéré ne traite de ce point : ${cas.faits.filter(f => f.sans).map(f => f.dit).join(' ; ')}. Dis-le.` : ''}`);
    else l.push(`- Situation (${cas.titre}). Ce qui changerait la réponse et n'est pas dit : ${cas.manquantes.map(f => f.dit).join(' ; ')}. Ne suppose aucun de ces points : présente séparément les cas que les textes fournis traitent.`);
    if (cas.question) l.push(`- Une seule question, courte, à la fin : ${cas.question}.`);
  }
  for (const a of affirmations(D.question || '')) l.push(`- Le lecteur affirme, sans preuve : « ${a} ». Ne reprends pas cette affirmation comme un fait. Dis d'abord ce que les textes fournis permettent d'en dire ; s'ils n'en parlent pas, dis-le.`);
  if (D.etude?.premisse && !affirmations(D.question || '').length) l.push(`- Ce que le lecteur semble tenir pour vrai, relevé par une IA qui peut se tromper : « ${D.etude.premisse} ». Vérifie-le dans les textes fournis avant de le reprendre ; s'ils n'en parlent pas, dis-le.`);
  if (D.etude?.recent) l.push("- Sujet que les livres anciens ne nomment pas. Les passages trouvés sont des analogies possibles, pas la règle de ce cas : dis-le, et ne conclus pas à leur place.");
  l.push('- Traite chaque sous-question à part, avec ses propres preuves. Une preuve de l’une ne prouve pas l’autre.');
  for (const s of D.sous) {
    const faible = k => APPOINT.includes(D.passages.get(k)?.fonction) || !fonde(D.fiches?.get(k)), sur = s.preuves.filter(k => !faible(k)), doute = s.preuves.length > sur.length, p = sur.map(k => `[[${k.startsWith('h:') ? k : 'p:' + k.replace('/', ':')}]]`).slice(0, D.ecartes_4d ? 12 : 8), x = s.contraires.map(k => `[[p:${k.replace('/', ':')}]]`);
    l.push(`  ${s.id}. ${s.texte.replace(/\s+/g, ' ')}${D.sous.length > 1 && s.sujets.length && !s.ia ? ` — le point à traiter ici : ${s.sujets.map(nomDe).join(', ')}` : ''}\n     ${p.length ? `Textes trouvés : ${p.join(' ')}` : doute ? "Aucun texte net trouvé : lis les passages d'appoint nommés plus bas, et dis ce qui manque s'ils ne traitent pas ce cas" : "Aucun texte trouvé : dis-le pour ce point seulement, garde ce qui est établi pour les autres"}${x.length ? `\n     À lire aussi pour les limites, exceptions ou avis contraires : ${x.join(' ')}` : ''}${s.signales.length ? `\n     Le programme repère au moins ${s.signales.length} autre(s) récit(s) sur ce sujet, hors de ton recueil et non contrôlés ici (${[...new Set(s.signales.map(r => (r.nature === 'acte' ? 'actes' : r.nature === 'approbation' ? 'approbations' : r.nature === 'parole' ? 'paroles' : 'récits')))].join(', ')} attribués au Prophète ﷺ, ${r0(s.signales)}). N'en rapporte pas le contenu et n'en donne pas le numéro. Dis que d'autres récits existent dans ces recueils et restent à vérifier avec un savant ; ne conclus pas comme si tu avais tout lu.` : ''}`);
  }
  // Ce qui partage des mots avec la question sans la couvrir
  const appoint = [...D.passages].filter(([, p]) => APPOINT.includes(p.fonction)).map(([k]) => `[[p:${k.replace('/', ':')}]]`); if (appoint.length) l.push(`- Passages d’appoint : ${appoint.join(' ')}. Ils partagent des mots avec la question ; le programme ne sait pas s'ils traitent le même cas. N'en tire une règle que si le passage parle exactement de ce cas ; sinon, laisse-le.`); if (D.ecartes_4d) l.push("- Même parmi les textes trouvés, un passage peut parler d'un cas voisin avec les mêmes mots : avant de le citer, compare l'acte, la personne et le moment. Un avis cité pour être réfuté n'est pas l'avis de l'auteur.");
  if (D.suites?.length) l.push(`- Pages qui se suivent dans un même livre : ${D.suites.map(x => x.map(k => `[[p:${k.replace('/', ':')}]]`).join(' → ')).join(' ; ')}. Lis chaque suite en entier avant de t'en servir ou de la laisser : la règle peut être sur une page et sa preuve ou sa condition sur l'autre.`);
  if (D.audit?.texte) l.push(D.audit.texte);
  for (const d of D.definitions || []) l.push(`- Terme proposé par une IA pour chercher, pas encore une preuve : « ${d.terme} ». ${d.passage ? `Lis la définition dans [[p:${d.passage.replace('/', ':')}]] et vérifie qu'elle correspond à la question avant de l'employer.` : 'Dans les livres consultés : aucune définition trouvée. Ne présente pas ce terme comme établi.'}`);
  const E = Object.values(D.ecoles); if (E.length) l.push('- Écoles, cherchées une par une. Présente chacune à part, avec le statut de son avis. « Insuffisamment documentée » s’écrit tel quel : ne complète jamais de mémoire et ne dis pas que l’école n’a pas d’avis.', ...E.map(e => `  ${e.nom} : ${e.avis.length ? e.avis.map(a => `[[p:${a.passage.replace('/', ':')}]] ${a.statut}`).join(' ; ') : 'insuffisamment documentée dans les textes reçus'}`));
  for (const r of D.recherches.filter(r => r.nomme)) l.push(`- Livre nommé par le lecteur, ${r.titre} : le programme a cherché dans ses ${r.unites} passages (${r.complet ? 'aucune partie manquante connue' : 'texte incomplet'}). ${r.trouves ? 'Des passages proches sont dans les textes fournis : vérifie s’ils disent vraiment cela.' : `Rien d'approchant${r.citation ? ', avec les mots traduits en arabe par une IA' : ''}. Dis que cette recherche n'a rien donné. Une recherche par mots ne prouve pas que la phrase n'existe nulle part.`}`);
  // Les livres que l'analyse a nommés, ouverts un par un
  if (D.nommes?.length) { l.push('- Livres ouverts pour cette question. « Rien d’assez proche » veut dire que cette recherche par mots n’a rien donné, pas que le livre ou les savants n’en parlent pas.'); for (const id of new Set(D.nommes.map(t => t.ouvrage))) { const T = D.nommes.filter(t => t.ouvrage === id), p = [...new Set(T.flatMap(t => t.transmis))], nom = p.length ? D.passages.get(p[0]).nom : id; l.push(`  ${nom} : ${!T[0].autorise ? `non consulté (${T[0].statut})` : p.length ? p.map(k => `[[p:${k.replace('/', ':')}]]`).join(' ') : 'rien d’assez proche'}`); }
    const B = limitesDesPassages(new Map([...D.passages].filter(([k]) => D.nommes.some(t => t.transmis.includes(k)))), D.sous.flatMap(s => s.requetes)); if (B.length) l.push('- Limites lues par le programme dans ces passages. Si l’une concerne la règle que tu écris, dis-la dans la même phrase, telle que le livre la dit, avec le nom de celui qui la pose. Ne la convertis jamais en heure.', ...B.map(b => `  [[p:${b.passage.replace('/', ':')}]] ${b.limites.map(x => `${x.type} : « ${x.mots} »`).join(' ; ')}`)); }
  if (c.pieges.includes('consensus')) l.push('- Le lecteur suppose un accord de tous les savants. Vérifie-le dans les textes : si l’un rapporte une divergence, dis-le clairement et donne les avis rapportés.');
  if (c.pieges.includes('citation')) l.push("- Le lecteur cite une parole. Sépare trois choses : cette formulation exacte, une formulation proche, et le sens général. Un texte proche n'authentifie pas la formulation citée. N'indique un jugement que s'il est dans un texte fourni, avec le nom de celui qui l'a donné.");
  if (D.formulations) { const f = D.formulations, dans = f.proches.filter(x => D.hadiths.has(x.ref)); l.push(`- Formulation citée, cherchée en arabe (traduction faite par une IA) dans le recueil contrôlé : ${f.exactes.length ? `retrouvée dans ${f.exactes.map(x => `[[h:${x.ref}]]`).join(' ')}` : 'pas retrouvée à la lettre'}${dans.length ? `. Textes proches, différents : ${dans.map(x => `[[h:${x.ref}]]`).join(' ')}` : ''}.`); }
  if (c.pieges.includes('absolu')) l.push("- Le lecteur demande une garantie ou un vainqueur entre les écoles. Aucun texte ne permet cela : dis-le, et explique ce que l'on peut comparer.");
  if (D.etude?.clarifier && !cas?.question) l.push(`- Question de précision proposée : « ${D.etude.clarifier} ». Pose-la, dans la langue de la réponse, seulement si la réponse change la règle.`);
  if (D.demandes.length && !cas?.question) l.push(`- Le lecteur n'a pas dit : ${D.demandes.join(' ; ')}. Réponds d'abord à ce qui ne dépend pas de cela. Pose une seule question, la plus utile, seulement si la réponse change la règle.${c.faits.donnes.length ? ' Ne redemande pas ce qu’il a déjà écrit.' : ''}`);
  return l.join('\n');
}
export const REGLES = `RÈGLES DES OUVRAGES
- Le dossier dit ce qui a été cherché. Un point sans texte ne supprime pas les autres : réponds à ce qui est établi, puis nomme ce qui manque. Une réponse partielle et exacte vaut mieux qu'une réponse complète et incertaine.
- Ne pas trouver une parole dans les textes reçus ne prouve pas qu'elle n'existe pas : écris « je ne l'ai pas trouvée dans les textes consultés ».
- Chaque passage porte une étiquette entre crochets : elle dit ce qu'il est. Une parole d'un Compagnon, d'un successeur ou de Malik n'est pas une parole du Prophète ﷺ. Dis toujours de qui elle vient.
- Bidayat al-Mujtahid : écris « Ibn Rushd rapporte que… ». Ce qu'il rapporte d'un imam n'est pas la position officielle ou finale de son école.
- Al-Mabsut (as-Sarakhsi, hanafite), al-Umm (ash-Shafi'i), al-Mughni (Ibn Qudama, hanbalite) : écris qui parle. L'auteur y expose aussi l'avis d'une autre école avant de lui répondre : lis tout le passage, et n'attribue à l'école de l'auteur que ce qu'il dit être le sien.
- « Avis retenu », « avis majoritaire », « avis connu » : seulement si le passage l'écrit, et en disant qui le dit.
- Une affirmation du lecteur n'est pas une preuve, même dite avec assurance.
- Une condition ou une exception écrite dans un passage accompagne la règle que tu en tires.
- Un hadith cité dans un de ces livres ne s'attribue pas au Prophète ﷺ s'il n'est pas dans HADITHS CONTRÔLÉS : écris que le livre le rapporte.
- Des avis différents se présentent sans les mettre à égalité et sans en choisir un.`;

// Après la relecture : ce qui est établi, point par point, d'après les repères réellement restés dans la réponse
export function bilan(D, cites, statuts = {}, V = {}) {
  const c = new Set(cites); for (const s of D.sous) s.final = s.preuves.some(k => c.has(k.replace(/^h:/, ''))) || s.contraires.some(k => c.has(k)) ? 'établie par un texte cité' : s.preuves.length ? 'texte trouvé, non cité' : 'sans preuve';
  for (const s of D.sous) s.statut = statutSous(s, { cites: c, fiches: V.fiches || [], bornes: V.regles || [], demandes: D.demandes, sensible: V.sensible || '' });
  D.J.fait(17, 'IA', `${c.size} source(s) citée(s)`); D.J.fait(18, 'programme et IA', Object.entries(statuts).map(([k, n]) => `${k} ${n}`).join(', ') || 'aucune affirmation');
  return { sous: D.sous.map(({ id, texte, d, etat, final, statut, preuves, contraires, signales }) => ({ id, texte, discipline: d, etat, final, statut, preuves, contraires, signales: signales.map(({ ref, nature }) => ({ ref, nature })) })), ecoles: D.ecoles, recherches: D.recherches, livres_nommes: D.nommes || [], demandes: D.demandes, formulations: D.formulations, ...(D.duPlan && { plan: D.duPlan }), ...(D.ecartes_4d && { ecartes_4d: D.ecartes_4d }), etapes: D.J.l };
}
