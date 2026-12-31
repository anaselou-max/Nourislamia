// api/_positions.js — Mettre côte à côte ce que les textes trouvés disent : chaque avis, son auteur, qui le rapporte, ses mots exacts. Et le statut de chaque affirmation d'une réponse.
// Relié à rien. Il ne choisit aucun avis, n'en donne aucun, et ne dit « divergence » que si un passage la dit. Programme seul : une lecture par motifs, à relire.
import * as A from './_arabe.js';

// Huit raisons pour lesquelles deux textes semblent ne pas s'accorder
export const CAS = {
  'formulations différentes': 'les mots changent, pas la règle', 'traditions différentes': 'ce sont deux récits distincts', 'contextes différents': 'chacun parle d’une situation différente', 'contradiction apparente': 'un passage donne lui-même la conciliation',
  'divergence juridique': 'un passage dit que des savants ne sont pas du même avis', 'information insuffisante': 'les textes trouvés ne permettent pas de le dire', exception: 'un cas est mis à part de la règle', 'différence de classification': 'les auteurs n’emploient pas le même terme'
};
const IMAMS = { hanafi: /(?:^| )(?:و|ف|ل)?(?:ابو|ابي|ابا) حنيفه(?= |$)|(?:^| )(?:الحنفيه|الاحناف)(?= |$)/, maliki: /(?:^| )(?:و|ف|ل)?مالك(?:ا)?(?= |$)|(?:^| )المالكيه(?= |$)/, shafii: /(?:^| )(?:و|ف|ل)?الشافعي(?:ه)?(?= |$)/, hanbali: /(?:^| )(?:و|ف|ل)?احمد(?= |$)(?! بن (?:محمد|يوسف|يونس))|(?:^| )الحنابله(?= |$)/, zahiri: /(?:^| )(?<!(?:ابو|ابي|ابا) )(?:و)?(?:داود|اهل الظاهر|الظاهريه)(?= |$)/ };
// Les imams qu'un texte nomme, même collés à « و » (« وأحمد »)
export const imamsNommes = t => Object.keys(IMAMS).filter(e => IMAMS[e].test(plie(t)));
const AUTEUR = { bidayamujtahid: 'Ibn Rushd', mughni: 'Ibn Qudama', mabsut: 'as-Sarakhsi', umm: 'ash-Shafi’i', ibnsalah: 'Ibn as-Salah', nukhba: 'Ibn Hajar', malik: 'Malik' }, plie = s => A.pliee(s).replace(/ة/g, 'ه').replace(/\s+/g, ' ');
const DIVERGE = /(?:اختلف|اختلفوا|خلاف|مذهبان|ثلاثه مذاهب|ثلاثه اقوال|قولان)/, SANS_DIVERGE = /(?:لا خلاف|بلا خلاف|من غير خلاف|لا اعلم .{0,12}خلاف)/, CONCILIE = /(?:مذهب الجمع|الجمع بين|جمع بين|حمل حديث|وجه الجمع|يجمع بين)/, HEURTE = /(?:تعارض|متعارض|معارض|تضاد)/, EXCEPTE = /(?:يستثني|استثناء|استثني|ما لم |الا اذا|الا ان )/, CLASSE = /(?:اصطلاح|يسميه|يسمونه|سماه|عدوه من|يطلق علي)/, SITUATION = /(?:هذا في |محمول علي|يعني اذا كان|في حق )/;
// « رواية مالك عن … » et « حدثني … عن مالك عن … » : un maillon de transmission, pas un avis
const CHAINE = /(?:روايه|حدثن[يا]|حدثنا|اخبرنا|اخبرني|عن) (?:يحيي عن )?(?:مالك|احمد(?: بن حنبل)?|الشافعي)(?:، ?| )(?:انه بلغه|عن|ان |عنه)|(?:و)?روايه \S+ (?:بن \S+ )?عن (?:مالك|احمد|الشافعي)(?= |،|\.|$)/g;
const propositions = t => t.split(/(?<=[.؛\n])\s*|(?= وقال )|(?= وهو عند )|(?= وذهب )|(?=، ?وهو قول)|(?=؛)/).map(x => x.trim()).filter(x => x.length > 8);
// Quel des huit cas les passages eux-mêmes signalent. L'ordre va du plus explicite au plus général.
export function rapprocher(P) {
  const T = P.map(p => plie(p.t)), voir = r => P.filter((p, i) => r.test(T[i])), rend = (cas, l) => ({ cas, dit: CAS[cas], appuis: l.map(p => p.cle).filter(Boolean) }); if (!P.length) return rend('information insuffisante', []);
  const c = P.filter((p, i) => CONCILIE.test(T[i]) && HEURTE.test(T[i])); if (c.length) return rend('contradiction apparente', c);
  const d = P.filter((p, i) => DIVERGE.test(T[i].replace(new RegExp(SANS_DIVERGE.source, 'g'), ' '))); if (d.length) return rend('divergence juridique', d); const k = voir(CLASSE); if (k.length) return rend('différence de classification', k); const e = voir(EXCEPTE); if (e.length) return rend('exception', e); const s = voir(SITUATION); if (s.length) return rend('contextes différents', s); return { cas: null, dit: '', appuis: [] };
}
export function positions(D) {
  const P = [...D.passages].filter(([, p]) => AUTEUR[p.livre]).map(([cle, p]) => ({ cle, ...p })), l = [];
  for (const p of P) for (const mots of propositions(p.t)) { const t = plie(mots).replace(CHAINE, ' '), qui = Object.keys(IMAMS).filter(e => IMAMS[e].test(t)); if (qui.length) l.push({ qui, mots, passage: p.cle, rapporte_par: AUTEUR[p.livre], conditions: /(?:^| )(?:اذا|ان كان|بشرط|ما لم)(?= )/.test(t), exception: EXCEPTE.test(t), statut: 'relevé par programme, à relire' }); }
  const r = rapprocher(P); return { positions: l, ...r, divergence_dite: P.some(p => DIVERGE.test(plie(p.t).replace(new RegExp(SANS_DIVERGE.source, 'g'), ' '))), sans_avis: Object.keys(IMAMS).filter(e => e !== 'zahiri' && !l.some(x => x.qui.includes(e))), regle: 'Donne chaque avis à son auteur, avec sa preuve. Ne choisis pas. N’oppose pas deux savants si aucun passage ne le fait.' };
}

// ── STATUTS D'UNE RÉPONSE ── d'où vient chaque affirmation. Aucun chiffre de confiance : une preuve se lit, elle ne se note pas.
export const STATUTS = { etabli: 'Établi par une source citée', rapporte: 'Rapporté par un auteur nommé', interprete: 'Interprétation, à partir d’un texte', insuffisant: 'Insuffisamment documenté', divergence: 'Avis divergents', inverifiable: 'Impossible à vérifier avec nos textes', clarification: 'Demande une précision', relecture: 'Demande une personne qualifiée' };
export function statutDe({ preuves = [], qui = [], statut = '', religieux = false, question = false, sensible = false, jugement = null }) {
  if (question) return 'clarification'; if (!preuves.length) return religieux ? 'inverifiable' : null; if (sensible && jugement) return 'relecture'; if (statut === 'divergence') return 'divergence'; if (['partiel', 'insuffisant', 'contradictoire', 'inverifiable'].includes(statut)) return statut === 'inverifiable' ? 'inverifiable' : 'insuffisant';
  if (statut === 'interpretation') return 'interprete'; const revele = preuves.some(p => /^(?:h:|\d)/.test(p)); return !revele || qui.length ? 'rapporte' : 'etabli';
}
