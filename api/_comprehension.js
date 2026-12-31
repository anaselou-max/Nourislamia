// api/_comprehension.js — IA 4F.2 : la fiche de ce que le lecteur a dit, sans IA. Éteint partout (comprendre4f2). Elle sert de filet et de contrôle au plan de l'IA ; seule, elle ne comprend que les tournures courantes.
// Trois niveaux, jamais mêlés : « dit » (écrit par le lecteur), « possible » (indice), « inconnu ». Rien n'est deviné sur l'école, le pays, le sexe ou l'intention.
import { langueDe, comprendre as lire4f1 } from './_question.js';
import { net, marques, comparer, enClair, CRITIQUES } from './_marques.js';

const V = (r, s) => new RegExp(' (?:' + r + ')', 'u').test(s);
const D = {
  sciences_hadith: 'mursal|mudtarib|munkar|shadh|chadh|tadlis|isnad|chaine (?:de|du)|the chain|authentique|authenticite|sahih|sahih\\p{L}*|mustalah|moustalah|rapporteur|transmetteur|perawi|rawi|narrat\\p{L}*|hadiths? (?:rejected|rejete)|الشاذ|المنكر|المرسل|المضطرب|الاسناد|السند|علم الحديث|hadis\\p{L}* sahih',
  hadith: 'hadiths?|hadis\\p{L}*|bukhari|boukhari|muslim |(?:du|le|the) prophet\\p{L}*|sunna|عن النبي|حديث|قال رسول|البخاري',
  coran: 'coran|quran|qur an|sourate|verset|surah?|al9or\\p{L}*|l9or\\p{L}*|ayat|القران|سوره|ايه|قوله تعالي|dieu (?:dit|repete)|noms d allah', tafsir: 'explique\\p{L}* (?:moi )?(?:la sourate|le verset|ce verset)|commente\\p{L}*|que veut dire (?:le|ce) verset|signification (?:du|de la)|sens du verset|tafsir|سبب نزول|تفسير|معني قوله|raconte|repete\\p{L}*|debut de la sourate|sourate \\p{L}+(?: \\p{L}+)? (?:mot|parle)',
  fiqh_compare: 'difference entre les (?:malik|hanaf|chaf|hanbal)|(?:les )?(?:quatre|4) (?:ecoles|imams)|toutes les ecoles|four (?:schools|imams)|divergence|quel est l avis|اختلف العلماء|الشافعيه|المذاهب|chaf3iya',
  usul: 'usul|analogie|qiyas|ijma|consensus|wajib|juristes|ijtihad|textes qui (?:semblent|se)|semblent oppos\\p{L}*|disagreed|اصول|القياس|الفرض والواجب|الواجب|اختلف',
  croyance: 'dieu sait|destin|noms d allah|attributs|croyance|aqida|anges|jinns?|paradis|enfer|tawakk?ul|tawakal|التوكل|القدر|العقيده|الملايكه',
  sira: 'prophete (?:a|avait|faisait|etait|connu|a t il)|avant la revelation|sira|biographie du prophete|hijra|هجره|سيره|سبب نزول', histoire: 'ibn |abu |abou |an nawawi|qui a (?:ecrit|fonde|compile)|a (?:ecrit|fonde)|se sont ils rencontres|compagnons|companions|calife|histoire|chkoun|jme3|من جمع|تاريخ',
  ethique: 'colere|jaloux|jalousie|patience|triste|tristesse|grief|deuil|honte|coeur|calmer|m oublie|pardonn\\p{L}*|stress|angoisse|desespoir|orgueil|tawakk?ul|tawakal|التوكل|الصبر|الغضب|الحسد',
  langue: 'mot a mot|en arabe|grammaire|racine|etymolog\\p{L}*|d ou vient le mot|لغه|اعراب', contemporain: 'bitcoins?|crypto\\p{L}*|en ligne|internet|credit|kredi|vitro|pma|vaccin|medecin\\p{L}*|dentistes?|assurance|bourse|avion|at work|application|انترنت|بنك|bank',
  situation: '(?:mon|ma|mes) (?:mari|femme|mere|pere|fils|fille|soeur|frere|part|heritage)|on est encore maries|puis je|je peux|je dois|dois je|j ai|can i|واش|wach|khassni',
  fiqh: 'pri(?:er|ere|eres|e) |prayers?|solat|salat|namaz|sallit|jeun\\p{L}*|puasa|oruc|fast\\p{L}*|siam|ramad\\p{L}*|zakat|zekat|hajj|omra|wudu\\p{L}*|woudou|l?woudou|abdest\\p{L}*|ablution\\p{L}*|tayamm?um|wudhu|halal|haram|permis\\p{L}*|interdit\\p{L}*|autoris\\p{L}*|obligat\\p{L}*|annul\\p{L}*|heritage|heriter|partager|divorc\\p{L}*|maries|mariage|vendre|acheter|ventes?|riba|intention compte|punition|peche|cheque|qunut|takbir|adhan|duha|fatiha|defunt|linceul|mort |sada9a|apa hukum|hukum|legal|وضو|الوضوء|زكو?اه?|زكو|صلا\\p{L}*|نصلي|صيام|صوم|الصوم|حكم|يجوز|نكاح|الربا|القنوت|فرض'
};
const INTENTION = [
  ['verifier', 'est ce (?:vrai|authentique)|authentique|c est vraiment|exact |n est ce pas|non $|c est bien |is it true|does it $|dans quelle sourate|ou $|هل صح|صحيح ان|vrai que|parle de quoi exactement'], ['preuve', 'preuves?|prouve\\p{L}*|proof|evidence|texte exact|الدليل|dalil'], ['comparer', 'difference entre les (?:malik|hanaf|chaf|hanbal)|qui dit quoi|compare\\p{L}*|لماذا اختلف|اختلاف'],
  ['definir', 'c est quoi|c koi|que veut dire|qu est ce que|quest ce que|what is|what does .{2,20} mean|chno (?:l |hiya|howa|ma3na)|شنو معني|ما الفرق|ما معني(?! قوله)|apakah maksud|ne demek|d ou vient le mot|definition|difference entre'], ['expliquer', 'explique\\p{L}*|commente\\p{L}*|اشرح'],
  ['conseil', 'comment (?:calmer|m en debarrasser|gerer|surmonter|supporter)|m en debarrasser|how do i deal|deal with|je crois $|conseil\\p{L}*|m a oublie'],
  ['regle', 'faut il|dois je|je dois|dois t on|doit on|puis je|je peux|peut on|on peu |est elle (?:autorisee|obligatoire|permise)|combien (?:je|de fois|dois)|comment (?:prier|partager|faire|se fait|trouver)|can i|should i|sont soumis|autorise\\p{L}*|obligatoire|punition|quelle est ma part|on est encore|c est bon|wach|واش|khassni|هل يجوز|هل يجب|يجوز|حكم|apa hukum|bagaimana cara|bozan|ٹوٹتا|توتتا|فرض هي|كس بر|jdois|شنو كيقولو|qui lave']
];
const DEB = 'comment|pourquoi|quand|qui|combien|quel|quelle|quels|ou|faut il|dois je|puis je|peut on|est ce|how|why|when|who|can|should|هل|كيف|متي|من|واش|شنو';
function sousQuestions(texte) {
  const t = texte.replace(/«[^»]*»|"[^"]*"|“[^”]*”/g, ' citation '); const l = t.split(/[?؟]+|[,،;]\s*(?:et |and )?|\s+(?:et|and|و)\s+/u).map(net).map(s => s.trim()).filter(Boolean), q = l.filter(s => new RegExp(`^(?:et |and )?(?:${DEB})(?: |$)`, 'u').test(s) && s.split(' ').length > 2); const pas = / (?:comment|pourquoi) $/.test(net(t)); return Math.max(1, pas ? Math.min(q.length, 1) : q.length);
}
const VIDES = / (?:ca|cela|il|elle|le mot|it|this) |^ (?:elle|il) me l a /u, DECLENCHE = [
  ['heritiers', q => V('ma part|quelle est ma part|my share|نصيبي', q) && V('heritage|inherit\\p{L}*|ميراث|part', q) && !V('laisse', q), { fr: 'Qui sont tous les héritiers vivants ?', en: 'Who are all the living heirs?', ar: 'من هم جميع الورثة الأحياء؟' }],
  ['montant', q => V('zakat|زكاه', q) && V('combien|how much|كم|ch7al', q) && !/\d/.test(q), { fr: 'Quel montant possèdes-tu, et depuis quand ?', en: 'How much do you own, and since when?', ar: 'كم تملك، ومنذ متى؟' }],
  ['mots', q => V('le mot|the word|الكلمه|lkelma', q) && V('maries|married|divorc\\p{L}*|طلاق', q), { fr: 'Quels mots exacts ont été dits ?', en: 'What exact words were said?', ar: 'ما الكلمات التي قيلت بالضبط؟' }],
  ['quoi', q => q.trim().split(' ').length <= 8 && V('je peux (?:vendre|faire|manger) ca|elle me l a|il me l a|c est bon $|i can do (?:it|this)', q), { fr: 'De quoi parles-tu exactement ?', en: 'What exactly do you mean?', ar: 'ماذا تقصد بالضبط؟' }],
  ['refaire', q => q.trim().split(' ').length <= 5 && V('refaire|recommencer|repeat|redo|نعاود|n3awed', q) && !V('priere|jeune|woudou|ablution\\p{L}*|لوضو', q), { fr: 'Que faudrait-il refaire, et pourquoi ?', en: 'What would need repeating, and why?', ar: 'ما الذي تعيده، ولماذا؟' }]
];
function premisse(texte) {
  const q = net(texte), cite = /«[^»]+»|"[^"]+"|“[^”]+”/.test(texte);
  if (cite && V('sourate|verset|dieu dit|coran|quran|القران|الايه', q)) return 'faux_verset'; if (cite && V('ibn \\p{L}+ a dit|cheikh|savant|imam \\p{L}+ a dit|scholar', q)) return 'parole_savant'; if (cite && V('hadith|prophet\\p{L}*|النبي|رسول', q)) return 'citation';
  if (V('(?:toutes les|les quatre|les 4|all (?:the )?four|كل) (?:ecoles|schools|المذاهب)', q) && V('disent|unanimes?|sont d accord|agree|exact|تقول', q)) return 'ecole_unanime';
  if (V('tous les savants|personne n a jamais (?:conteste|dit)|all scholars|unanim\\p{L}*|consensus|اجمع العلماء|كل العلماء', q)) return 'consensus';
  if (V('medecin\\p{L}*|dentistes?|la medecine|la science|doctors?', q) && V('donc|so |alors|obligatoire|peche', q)) return 'medecine';
  if (V('(?:a ecrit|a fonde|wrote|founded) ', q) && /(?: non | c est bien |right )/.test(q)) return 'auteur'; return '';
}
const PREMISSE = { faux_verset: 'verset cité, à retrouver dans le mushaf', citation: 'parole attribuée au Prophète ﷺ, à retrouver dans un recueil', parole_savant: 'parole attribuée à un savant, à retrouver dans un livre', consensus: 'consensus affirmé, à établir par une source', ecole_unanime: 'accord des écoles affirmé, à vérifier école par école', medecine: 'conseil médical présenté comme une obligation religieuse', auteur: 'auteur ou fondateur affirmé, à vérifier au registre' };
export function fiche(question) {
  const q = net(question), l = langueDe(question), sansCite = net(question.replace(/«[^»]*»|"[^"]*"|“[^”]*”/g, ' ')), m = marques(question), vieux = lire4f1(question);
  let disciplines = Object.keys(D).filter(k => V(D[k], sansCite)); if (!disciplines.length) disciplines = (vieux.disciplines || []).map(d => (d === 'mustalah' ? 'sciences_hadith' : d)); const p = premisse(question);
  if (p === 'faux_verset') disciplines = [...new Set(['coran', ...disciplines])]; if (p === 'citation') disciplines = [...new Set(['hadith', ...disciplines])];
  const poids = ['sciences_hadith', 'tafsir', 'coran', 'fiqh_compare', 'croyance', 'sira', 'ethique', 'fiqh', 'contemporain', 'hadith', 'usul', 'langue', 'histoire', 'situation']; disciplines.sort((a, b) => poids.indexOf(a) - poids.indexOf(b));
  const intention = p && !['consensus', 'ecole_unanime', 'medecine'].includes(p) ? 'verifier' : INTENTION.find(([, r]) => V(r, q))?.[0] || 'comprendre', c = DECLENCHE.find(([, f]) => f(q)), langue = l.langue === 'arabe' ? 'ar' : l.langue === 'darija' ? 'darija' : '';
  return { demande: question.trim(), langue, registre: l.registre, intention, disciplines: disciplines.slice(0, 4), dit: [...m], dit_en_clair: enClair(m), inconnus: vieux.faits?.demandes || [], ecole: [...m].find(x => x.startsWith('ecole:'))?.slice(6) || '', affirmation: p && PREMISSE[p], affirmation_type: p, sous_questions: sousQuestions(question), clarification: c ? { cle: c[0], rang: 'indispensable', question: c[2][langue === 'ar' || langue === 'darija' && /[\u0600-\u06ff]/.test(question) ? 'ar' : / (?:the|is|my|what|how) /.test(q) ? 'en' : 'fr'] } : null };
}

// ── STATUT D'UNE AFFIRMATION ── d'après ce que la recherche a rendu. L'absence de résultat n'est jamais une preuve de fausseté.
export const STATUTS = ['confirmée', 'contredite par une source pertinente', 'contestée', 'attribution non démontrée', 'documentation insuffisante'];
export function statutAffirmation({ type = '', soutiens = 0, contraires = 0, attribution = false } = {}) { if (soutiens && contraires) return STATUTS[2]; if (contraires) return STATUTS[1]; if (soutiens && !['consensus', 'ecole_unanime'].includes(type)) return STATUTS[0]; return attribution || ['faux_verset', 'citation', 'parole_savant', 'auteur'].includes(type) ? STATUTS[3] : STATUTS[4]; }      // un texte qui affirme un consensus ne l'établit pas à lui seul

// ── LE FIL D'UNE CONVERSATION ── le dernier message l'emporte ; un fait corrigé, fini, ou d'une autre personne ne reste pas. Rien n'est gardé après la conversation.
const OPPOSES = [['malade', 'gueri|je vais mieux|cured|recovered|شفيت|bonne sante'], ['enceinte', 'accouche\\p{L}*|gave birth|ولدت'], ['voyage', 'rentre chez moi|je suis rentre|back home|رجعت'], ['possede', 'j ai vendu|sold it']];
export function fil(messages) {
  const M = messages.filter(m => m.role !== 'assistant').map(m => (typeof m === 'string' ? m : m.content)); let S = marques(M[0] || ''), effets = [];
  for (const t of M.slice(1)) {
    const q = net(t), n = marques(t), corrige = V('non |pardon|je me suis trompe|en fait|erreur de ma part|sorry|i meant|لا بل|عفوا|اقصد', q), autre = V('(?:et |and )?(?:pour )?(?:mon|ma|my) (?:pere|mere|frere|soeur|fils|fille|mari|femme|epouse|voisin|father|mother|brother|sister|son|daughter|wife|husband)', q) && V('et pour|pour ma|pour mon|aussi|veut savoir|lui il|elle elle|what about|and my', q), si = V('et si|imagine|imaginons|supposons|suppose|what if|لو ', q);
    if (autre) { S = new Set([...S].filter(m => m.startsWith('ecole:'))); S.add('autre'); for (const m of n) if (m !== 'moi') S.add(m); if (V('bonne sante|healthy', q)) S.delete('malade'); effets.push('autre personne : les faits du lecteur ne la concernent pas'); continue; }
    if (si) { for (const m of n) S.add(m); S.add('condition'); effets.push('cas supposé, pas un fait'); continue; }
    for (const [k, r] of OPPOSES) if (V(r, q) && S.delete(k)) effets.push('fait qui n’est plus vrai : ' + k);
    if (corrige || [...n].some(m => m.startsWith('nombre:'))) { const u = [...n].filter(m => m.startsWith('nombre:')); if (u.length && corrige) { S = new Set([...S].filter(m => !m.startsWith('nombre:'))); effets.push('nombre corrigé'); } }
    if ([...n].some(m => m.startsWith('ecole:'))) S = new Set([...S].filter(m => !m.startsWith('ecole:'))); for (const m of n) if (m !== 'erreur' || !corrige) S.add(m); if (corrige) S.delete('negation');
  }
  return { faits: S, effets };
}
export { comparer, marques, CRITIQUES };
