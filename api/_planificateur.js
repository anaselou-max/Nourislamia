// api/_planificateur.js — Le plan de recherche : ce que l'IA propose de chercher, avant toute réponse. Même appel que l'analyse, aucun appel de plus.
// Éteint partout sans NOUR_PLAN=1, et jamais allumé en production (_niveaux.js). Jamais essayé avec la vraie IA.
// Un concept proposé par l'IA est une hypothèse : il sert à chercher, jamais à prouver. Une référence ou une règle écrite dans un plan est retirée.
import * as C from './_corpus.js';
import * as A from './_arabe.js';
import { plat } from './_lexique.js';

const LIVRES = ['malik', 'nukhba', 'ibnsalah', 'bidayamujtahid', 'mughni', 'mabsut', 'umm'], TEXTES = { type: 'array', items: { type: 'string' } };
export const SCHEMA = {
  intention: { type: 'string', enum: ['définir', 'connaître une règle', 'comparer des avis', 'vérifier une parole', 'vérifier une affirmation', 'situation personnelle', 'comprendre'] }, sous_discipline: { type: 'string' },
  concepts: { type: 'array', items: { type: 'object', additionalProperties: false, required: ['nom', 'arabe', 'role'], properties: { nom: { type: 'string' }, arabe: { type: 'string' }, role: { type: 'string', enum: ['principal', 'secondaire'] } } } },
  faits: TEXTES, manquants: TEXTES, hypotheses: TEXTES, variantes: TEXTES, ouvrages: { type: 'array', items: { type: 'string', enum: LIVRES } }, contraires: TEXTES, clarifier: { type: 'string' }
};
export const CONSIGNE = `
Prépare aussi le plan de recherche. Il dit quoi chercher. Il ne répond pas, ne donne aucune règle, aucun numéro, aucune page, aucune référence.
- intention : ce que le lecteur veut. sous_discipline : la partie de la science concernée, en quelques mots.
- concepts : 4 au plus. « nom » en français, « arabe » le terme des livres, « role » principal ou secondaire. Un terme dont tu n'es pas sûr est utile aussi : il sera vérifié dans les livres.
- faits : ce que le lecteur a dit. manquants : ce qu'il n'a pas dit et qui changerait la réponse. hypotheses : ce que tu supposes pour comprendre la question.
- variantes : 4 autres façons, en arabe, dont un livre ancien nommerait le sujet. contraires : 3 recherches en arabe vers l'avis opposé, l'exception ou la condition.
- ouvrages : ceux de cette liste qui peuvent en parler : malik (Muwatta'), nukhba et ibnsalah (science du hadith), bidayamujtahid (comparaison des écoles), mughni (hanbalite), mabsut (hanafite), umm (chafi'ite).
- clarifier : une seule question courte, seulement si la réponse en dépend. Une chaîne vide sinon.`;

const ARABE = /[\u0621-\u064a]{2}/, LIEN = /https?:|www\.|\[\[|:\/\//i;
const REFERENCE = /(?:n ?[°ºo]\.? ?\d|\bpages?\b ?\d|\btome ?\d|\bvol(?:ume)?\.? ?\d|\bp\. ?\d|\bhadith ?\d|ج ?\d+|ص ?\d+|رقم ?\d+)|(?:bukhari|boukhari|muslim|mouslim|tirmidhi|nasa.?i|dawud|majah|malik|البخاري|مسلم|الترمذي|النسائي|داود|ماجه|احمد)[^\d]{0,12}\d{1,5}/iu;
const DEMANDE = /(?:demande|se demande|veut savoir|cherche a savoir|asks|wonders|يسال|هل )/, REGLE = /(?:\b(?:est|sont|cest|c est|is|are|its)\b.{0,12}(?:obligatoire|interdit|permis|haram|halal|recommande|invalide|valide|obligatory|forbidden|permissible|allowed)|(?:il faut|tu dois|vous devez|you must)|(?:^| )(?:يجب عليه|يجب|لا يجوز|يجوز|يحرم|حرام|واجب عليه)(?= |$))/u;
// Rend le plan propre, et la liste de ce qui a été retiré
export function nettoyer(brut) {
  const x = brut && typeof brut === 'object' ? brut : {}, retires = [], texte = (champ, v, { arabe = false, fait = false } = {}) => {
    if (typeof v !== 'string' || !v.trim()) return ''; const t = v.trim().replace(/\s+/g, ' ').slice(0, 200), p = plat(t).replace(/['’]/g, ' '), non = r => { retires.push({ champ, raison: r }); return ''; };
    if (LIEN.test(t) || REFERENCE.test(t) || REFERENCE.test(p)) return non('référence'); if (arabe && !ARABE.test(t)) return non('pas en arabe'); if (!fait && !arabe && REGLE.test(p) && !DEMANDE.test(p)) return non('règle'); return t; };
  const liste = (champ, n, o) => (Array.isArray(x[champ]) ? x[champ] : []).map(v => texte(champ, v, o)).filter(Boolean).slice(0, n);
  const concepts = (Array.isArray(x.concepts) ? x.concepts : []).map(c => ({ nom: texte('concepts', c?.nom), arabe: texte('concepts', c?.arabe, { arabe: true }), role: c?.role === 'secondaire' ? 'secondaire' : 'principal', statut: 'hypothèse' })).filter(c => c.nom && c.arabe).slice(0, 4);
  const ouvrages = (Array.isArray(x.ouvrages) ? x.ouvrages : []).filter(o => LIVRES.includes(o) || (retires.push({ champ: 'ouvrages', raison: 'inconnu' }), false));
  return { intention: SCHEMA.intention.enum.includes(x.intention) ? x.intention : 'comprendre', sous_discipline: texte('sous_discipline', x.sous_discipline), concepts, faits: liste('faits', 6, { fait: true }), manquants: liste('manquants', 4), hypotheses: liste('hypotheses', 4), variantes: liste('variantes', 4, { arabe: true }), ouvrages: [...new Set(ouvrages)], contraires: liste('contraires', 3, { arabe: true }), clarifier: texte('clarifier', x.clarifier), retires };
}

// ── DÉFINITION ── un terme que le dictionnaire ignore est cherché là où les livres définissent. On rend la phrase du livre, jamais celle de l'IA.
// Trois signes, du plus sûr au moins sûr : l'auteur consacre un chapitre au terme (« معرفة المرفوع »), et on prend sa première phrase qui le nomme ; « terme : وهو … » ; « … فهو terme »
export async function definir(plan, { livres = ['ibnsalah', 'nukhba', 'bidayamujtahid'] } = {}) {
  const r = [], choisis = livres.filter(l => plan.ouvrages?.includes(l)); if (choisis.length) livres = choisis;      // les livres que le plan désigne d'abord : « mursal » n'a pas le même sens en hadith et en droit
  for (const c of plan.concepts) {
    const nu = w => w.replace(/^[وف]?(?:بال|كال|ال|لل)/, ''), N = A.mots(c.arabe).map(nu), M = A.mots(c.arabe).map(A.radical); let meilleur = null; if (!M.length) continue;
    for (const id of livres) { if (!await C.generable(id)) continue; const L = await C.livre(id);
      for (const u of L.U) for (const s of u.t.split(/(?<=[.؟!\n])\s*/)) {
        const m = A.pliee(s).split(' '), tel = m.map(nu), i = tel.indexOf(N[0]); if (i < 0 || !N.every(x => tel.includes(x))) continue;      // le mot lui-même, pas un autre de la même racine
        const apres = m.slice(i + M.length, i + M.length + 3), avant = m.slice(Math.max(0, i - 2), i), titre = A.mots(u.titre).map(A.radical);
        const note = (/^(?:وهو|وهي|هو|هي|عباره)$/.test(apres[0] || '') ? 3 : 0) + (/^(?:فهو|فهي|يسمي|ويسمي|سمي)$/.test(avant.at(-1) || '') ? 3 : 0) + (M.every(x => titre.includes(x)) && /معرف[هة]|تعريف|(?:^| )حد /.test(A.pliee(u.titre)) && titre.length <= M.length + 4 ? (u.rang < 2 ? 10 : 2) : 0);
        if (note >= 3 && (!meilleur || note > meilleur.note)) meilleur = { note, passage: `${id}/${u.ref}`, livre: id, u, mots: s.trim() };
      } }
    r.push(meilleur ? { terme: c.arabe, etat: 'définition lue dans un livre', ...meilleur } : { terme: c.arabe, etat: 'aucune définition trouvée', passage: null, mots: '' });
  }
  return r;
}
