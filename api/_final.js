// api/_final.js — Avant l'affichage : la réponse répond-elle encore, et que lui manque-t-il ? Programme seul.
// Ce contrôle retrouve des mots, des repères et des liens entre phrases. Il ne garantit pas la justesse religieuse : ce qu'il ne sait pas juger est écrit dans « a_relire ».
import * as X from './_lexique.js';
import { bornes } from './_integrite.js';
import { controle4c } from './_version.js';
const { voit, plat } = X, REPERES = /\[\[[^\]\n]*\]\]/g, SOLIDES = ['direct', 'interpretation', 'divergence'];
const DIRECTE = /^[\s*_>-]*(?:reponse (?:directe|courte|breve)|en bref|en resume|en un mot|(?:direct|short|brief) answer|in short|respuesta (?:directa|breve)|en resumen|resposta (?:direta|curta)|em resumo|risposta (?:diretta|breve)|in breve|kurze antwort|direkte antwort|kurz gesagt|kort antwoord|direct antwoord|kortom|jawaban (?:langsung|singkat|ringkas)|kisa cevap|dogrudan cevap|jibu (?:fupi|la moja kwa moja)|amsa (?:a takaice|kai tsaye)|краткий ответ|прямой ответ|الجواب|الجواب المباشر|الخلاصه|مختصر جواب|خلاصہ|پاسخ کوتاه|সংক্ষিপ্ত উত্তর|संक्षिप्त उत्तर|简短回答|簡短回答|直接回答)/u;
// « J'ai compris que vous parlez de… » redit la question : ce n'est pas la réponse (phase 4C)
const REDITE = /(?:j.?ai (?:bien )?compris (?:que|votre)|je comprends que vous|vous (?:me )?demandez|votre question (?:porte|concerne)|i understand (?:that )?you|you are asking|your question (?:is|concerns)|(?:he entendido|entiendo) que|entendi que|ho capito che|ich verstehe,? dass|ik begrijp dat|saya (?:faham|paham|memahami)|فهمت|سوالك عن)/u;
const refusee = u => u.fautes?.length > 0 || (u.statut && u.statut !== 'sans_objet' && !SOLIDES.includes(u.statut));

// La phrase qui répond : celle que le texte annonce lui-même, sinon la première qui affirme quelque chose ou avoue une limite
export function essentielle(A) {
  const l = A.U.filter(u => !u.titre && !u.seul && !u.etiquette && !A.exempte?.(u.t.replace(REPERES, ' ')) && /\p{L}{3}/u.test(u.t.replace(REPERES, ' '))), dite = l.find(u => DIRECTE.test(plat(u.t)) && u.t.replace(REPERES, ' ').split(/\s+/).length > 5); const compte = u => u.fautes?.length || u.statut && u.statut !== 'sans_objet' || voit(X.LIMITE, u.t);
  if (dite && controle4c() && !compte(dite) && REDITE.test(plat(dite.t))) return l.slice(l.indexOf(dite) + 1).slice(0, 3).find(compte) || dite;
  if (dite) return dite;
  return l.slice(0, 6).find(compte) || null;
}
// La réponse essentielle refusée peut être reprise de l'autre brouillon si, là-bas, elle a été acceptée, avec sa preuve, et si elle se comprend seule
export function reprise(autre, renvoie) {
  const u = autre && essentielle(autre); if (!u || refusee(u) || u.depend?.length || u.levees?.length || renvoie(u.t, autre.lang) || !SOLIDES.includes(u.statut) || !u.reference || !autre.sources.has(u.source)) return null;
  return { u, texte: u.t.trim() + (u.reperes.length ? '' : ` [[${u.source}]]`) };
}
const STATUTS = ['établie', 'partiellement établie', 'clarification nécessaire', 'divergence documentée', 'information absente des textes consultés', 'relecture spécialisée nécessaire'];
// Un statut par sous-question, d'après les preuves restées dans la réponse et les phrases qui s'appuyaient dessus
export function statutSous(s, { cites = new Set(), fiches = [], bornes = [], demandes = [], sensible = '' } = {}) {
  const k = new Set([...s.preuves, ...s.contraires].map(x => (x.startsWith('h:') ? x : 'p:' + x.replace('/', ':')))), la = fiches.filter(f => k.has(f.passage)), oui = la.filter(f => /DIRECTEMENT|INTERPRÉTATION|DIVERGENCE/.test(f.statut) && !f.fautes.length), non = la.filter(f => !oui.includes(f)), dedans = [...k].some(x => cites.has(x.startsWith('p:') ? x.slice(2).replace(':', '/') : x.slice(2)));
  if (sensible && (oui.length || non.length)) return STATUTS[5]; if (!dedans && !oui.length) return demandes.length && !s.preuves.length ? STATUTS[2] : STATUTS[4];
  if (bornes.some(b => b.passage_ids.some(x => k.has(x)))) return STATUTS[1]; if (oui.some(f => /DIVERGENCE/.test(f.statut))) return STATUTS[3]; return non.length || !oui.length ? STATUTS[1] : STATUTS[0];
}
// Le bilan d'une réponse prête à partir. A : le texte jugé ; B : le texte final, relu.
export function controleFinalComplet(A, B, { regles = [], ecarts = [], manques = [], essentiel = '', defauts = [] } = {}) {
  const vus = new Set(B.U.map(u => u.t.trim())), reste = A.U.filter(u => vus.has(u.t.trim())), orphelines = B.U.filter((u, i) => u.seul && !B.U.some((v, j) => !v.seul && !v.titre && Math.abs(v.l - u.l) <= 4 && j !== i)).map(u => u.t.trim()), mortes = B.U.flatMap(u => u.reperes).filter(r => !B.sources.has(r.k === 'v' ? r.ref : r.k === 'h' ? 'h:' + r.ref : 'p:' + r.ref.replace('/', ':'))).map(r => r.brut);
  const generales = reste.filter(u => u.reference && bornes(u.t, A.lang).general && !bornes(u.t, A.lang).condition).map(u => u.t.trim()), points = { reponse_essentielle: essentiel, phrases_dependantes_perdues: defauts.filter(d => ['renvoi', 'antecedent'].includes(d.code)).length, regles_avec_limite_non_dite: regles.filter(r => r.missing_information.length).length, sens_change_par_la_correction: ecarts.filter(e => !e.leve).length, fautes_restantes: B.U.filter(u => u.fautes?.length).length, citations_orphelines: orphelines, references_non_ouvertes: mortes, phrases_generales: generales };
  const a_relire = [...regles.filter(r => r.missing_information.length).map(r => `limite du livre à comparer : « ${r.subject} »`), ...generales.map(t => `portée générale à confirmer : « ${t.slice(0, 160)} »`), ...reste.filter(u => u.statut === 'interpretation').slice(0, 6).map(u => `paraphrase à comparer au texte arabe : « ${u.t.trim().slice(0, 160)} »`), ...reste.filter(u => u.levees).map(u => `faute probable levée (${u.levees.join(', ')}) : « ${u.t.trim().slice(0, 160)} »`), ...manques.map(m => 'signalé par la relecture : ' + m)];
  return { points, coherent: !points.fautes_restantes && !mortes.length && !orphelines.length && !essentiel.startsWith('retirée'), a_relire, jamais_juge_par_programme: ['fidélité fine de la paraphrase', 'choix des preuves', 'poids d’une divergence', 'application au cas de la personne'] };
}
