// api/_question.js — Lire la question sans IA : langue, registre, fautes, sujets, faits déjà donnés, faits manquants, pièges.
// Rien n'est affirmé ici : ce fichier propose des recherches et des points à vérifier. Une question corrigée reste celle du lecteur ; l'app dit ce qu'elle a compris si c'est ambigu.
import { ECOLES, CONSENSUS, HADITH, PROPHETE, NOMS, plat, voit } from './_lexique.js';

// ── LANGUE ET REGISTRE ──
const DARIJA = /(?:^|\s)(?:واش|علاش|كيفاش|فين|شنو|اشنو|شكون|ديال|ديالي|ديالو|خاصني|خاصو|كندير|نعاود|دابا|بزاف|كاين|مكاينش|ماشي|حيت|غادي|عافاك|هاد|داك|كليت|درت|نسيت)(?=\s|[؟?.,]|$)/u;
const ARABIZI = /(?:^|\s)(?:wach|wash|3lach|3la|kifach|chno|chnou|achno|dyal|diali|dyali|khassni|khasni|ndir|n3awd|daba|bzaf|7it|ghadi|3afak|nsit|klit|sla|salat|7ram|7lal|b7al|mashi|machi|ila|had)(?=\s|[?.,!]|$)/giu;
const FAUTES = /(?:^|\s)(?:jé|jai|sui|ke|koi|mtn|cmt|pk|pq|dc|c koi|kel|kelle|é|ds|jusko|jusk|tt|vrmt|bcp|ossi|fé|fo|foi|priere|jeuner)(?=\s|[?.,!]|$)/giu;
export function langueDe(q) {
  const arabe = (q.match(/[\u0600-\u06ff]/g) || []).length, latin = (q.match(/[a-zà-ÿ]/gi) || []).length, a = q.match(ARABIZI)?.length || 0;
  if (arabe > latin) return { langue: DARIJA.test(q) ? 'darija' : 'arabe', registre: DARIJA.test(q) ? 'familier' : 'courant' };
  if (a >= 2) return { langue: 'darija', registre: 'familier', ecriture: 'latine' };
  const f = q.match(FAUTES)?.length || 0; return { langue: 'autre', registre: f >= 2 ? 'fautes' : 'courant' };
}

// ── SUJETS ── ce que la question touche, en français, anglais, arabe et darija ; les autres langues passent par l'IA qui prépare la recherche.
// q : recherches arabes proposées ; d : discipline ; faits : ce qui change la règle et que le lecteur doit donner ; l : ouvrages à voir d'abord
const S = (id, latin, arabe, q, d = 'fiqh', plus = {}) => ({ id, latin: latin.split('|'), arabe: arabe && new RegExp(plat(arabe)), q, d, ...plus });
export const SUJETS = [
  S('voyageur', 'voyage|voyageur|voyager|travel|traveller|traveler|safar|musafir|voyaj', 'سفر|مسافر|سافر', ['الصلاة في السفر', 'حكم المسافر'], 'fiqh', { faits: ['duree', 'distance'] }),
  S('raccourcir', 'raccourcir|raccourcissement|raccourci|shorten|shortening|qasr', 'قصر الصلا|القصر|يقصر|نقصر|تقصير الصلا', ['قصر الصلاة في السفر', 'المسافة التي تقصر فيها الصلاة', 'مدة إقامة المسافر التي يقصر فيها'], 'fiqh', { faits: ['duree', 'distance'] }),
  S('regrouper', 'regrouper|regroupement|combine|combining|jamaa bayna|rassembler les prieres', 'جمع بين الصلا|الجمع بين|نجمع الصلا|جمع الصلا', ['الجمع بين الصلاتين في السفر'], 'fiqh'),
  S('sejour', 'resterai|restera|rester|sejour|sejourner|jours|semaines|staying|stay for|days', 'اقامه|اقامة|يقيم|ساقيم|غادي نبقي|نبقى', ['مدة الإقامة التي يتم بها المسافر الصلاة', 'المسافر إذا أجمع إقامة أربع ليال'], 'fiqh', { avec: ['voyageur', 'raccourcir'] }),
  S('vendredi', 'vendredi|friday|joumou3a|jumua|joumoua|jomo3a|jummah', 'الجمعه|الجمعة|جمعه|جمعة', ['على من تجب صلاة الجمعة', 'صلاة الجمعة'], 'fiqh'),
  S('jeune', 'jeune|jeuner|ramadan|fasting|fast|siyam|ramdan', 'صيام|صوم|صايم|رمضان|فرمضان', ['صيام رمضان'], 'fiqh'),
  S('oubli', 'oublie|oubli|oublier|forgot|forgetfully|nsit|par oubli|distraitement', 'ناسي|نسيت|نسي|ناسيا|سهو', ['من أكل أو شرب ناسيا وهو صائم'], 'fiqh', { avec: ['jeune', 'manger'] }),
  S('manger', 'mange|manger|bu|boire|ate|eat|drink|drank|klit|chrebt', 'كليت|اكلت|اكل|شربت|شرب', ['من أفطر في رمضان', 'الأكل والشرب في الصيام'], 'fiqh', { avec: ['jeune', 'oubli'] }),
  S('rattraper', 'rattraper|refaire|recommencer|make up|repeat|n3awd|qada', 'نعاود|اعيد|قضاء|اقضي|نقضي', ['قضاء الصوم', 'قضاء الصلاة الفائتة'], 'fiqh', { avec: ['jeune', 'priere_manquee'] }),
  S('priere_manquee', 'rate la priere|rate le fajr|rate|manque la priere|endormi|missed|overslept|slept through', 'فاتتني|نمت عن|النوم عن الصلا|فاتني', ['من نام عن الصلاة أو نسيها', 'قضاء الصلاة الفائتة'], 'fiqh'),
  S('ablutions', 'ablution|ablutions|wudu|woudou|wodo|wudhu|oudou', 'وضوء|الوضو|اتوضا', ['نواقض الوضوء'], 'fiqh'),
  S('toucher', 'toucher une femme|touche une femme|touche ma femme|toucher ma femme|embrasser|embrasse|touching a woman|touch a woman|kiss|toucher', 'لمس|لمست|مس المرا|قبله|قبلة|تقبيل', ['لمس النساء نقض الوضوء', 'قبلة الرجل امرأته الوضوء'], 'fiqh', { avec: ['ablutions'] }),
  S('sommeil_wudu', 'dormir annule|sommeil annule|sleep break', 'النوم ينقض|نقض الوضوء بالنوم', ['الوضوء من النوم'], 'fiqh'),
  S('gusl', 'ghusl|ghousl|grande ablution|janaba|bain rituel', 'غسل الجناب|الغسل|جنابه|جنابة', ['الغسل من الجنابة'], 'fiqh'),
  S('tayammum', 'tayammum|tayamoum|ablution seche|ablutions seches', 'تيمم', ['صفة التيمم'], 'fiqh'),
  S('regles', 'regles menstruelles|menstruation|menstrues|hayd|periods|my period', 'حيض|حايض|الدوره|الدورة', ['مدة الحيض', 'ما تمنعه الحائض'], 'fiqh'),
  S('chaussons', 'khouff|khuff|chaussettes|chaussons|socks', 'الخفين|الخف|الجورب|الجوارب', ['المسح على الخفين', 'المسح على الجوربين'], 'fiqh'),
  S('fatiha', 'fatiha derriere|derriere limam|behind the imam', 'خلف الامام|وراء الامام|قراءه الفاتح|قراءة الفاتح', ['القراءة خلف الإمام'], 'fiqh'),
  S('mains', 'mains sur la poitrine|croiser les mains|bras le long|sadl|qabd|folding hands|hands on the chest', 'السدل|القبض|وضع اليد', ['وضع اليدين إحداهما على الأخرى في الصلاة'], 'fiqh'),
  S('qunut', 'qunut|qounout|kounout', 'قنوت', ['القنوت في صلاة الصبح'], 'fiqh'),
  S('witr', 'witr|witer|chaf', 'الوتر', ['حكم الوتر'], 'fiqh'),
  S('oubli_priere', 'sujud sahw|soujoud sahw|prosternation de loubli|forgot a rakat', 'سجود السهو', ['سجود السهو قبل السلام أو بعده'], 'fiqh'),
  S('zakat', 'zakat|zakah|zakate|nisab', 'زكاه|زكاة|نصاب', ['نصاب الزكاة'], 'fiqh', { faits: ['montant'] }),
  S('bijoux', 'bijoux|bijou|jewelry|jewellery', 'الحلي|مجوهرات', ['زكاة الحلي'], 'fiqh', { avec: ['zakat'] }),
  S('zakat_fitr', 'zakat al-fitr|zakat el fitr|zakat fitr|fitra', 'زكاه الفطر|زكاة الفطر|صدقه الفطر', ['زكاة الفطر صاعا', 'إخراج القيمة في الزكاة'], 'fiqh'),
  S('mariage_tuteur', 'wali|tuteur|sans tuteur|guardian', 'الولي|بدون ولي|بلا ولي', ['الولي في النكاح'], 'fiqh'),
  S('divorce', 'divorce|divorcer|talaq|talak|repudi', 'طلاق|طلقت|طلق', ['الطلاق'], 'fiqh', { faits: ['paroles_exactes', 'etat'] }),
  S('trois_divorces', 'trois divorces|triple talaq|trois fois', 'ثلاثا|الثلاث بلفظ', ['الطلاق بلفظ الثلاث'], 'fiqh', { avec: ['divorce'] }),
  S('heritage', 'heritage|heriter|herite|heritier|neveu|inherit|inheritance|heir', 'ميراث|ورث|يرث|تركه|ارث', ['ميراث العصبة', 'المواريث'], 'fiqh', { faits: ['heritiers', 'lien'] }),
  S('riba', 'riba|interet bancaire|usure|usury|interest', 'ربا|الفوائد', ['ربا النسيئة والتفاضل'], 'fiqh'),
  S('sacrifice', 'sacrifice|aid al-adha|udhiya|qurbani|mouton', 'اضحيه|أضحية|الاضحي|العيد الكبير', ['حكم الأضحية'], 'fiqh'),
  S('aqiqa', 'aqiqa|aqiqah|bapteme|naissance', 'عقيقه|عقيقة', ['حكم العقيقة'], 'fiqh'),
  S('egorger', 'egorger|abattage|tasmiya|slaughter|bismillah avant', 'ذبح|الذبيح', ['التسمية على الذبيحة'], 'fiqh'),
  S('boire_debout', 'boire debout|bu debout|drink standing|drinking while standing|drank standing', 'الشرب قايم|شرب قايم|شرب واقف|الشرب واقف', ['الشرب قائما', 'لا يشربن أحد قائما'], 'hadith'),
  S('hadith_sahih', 'sahih li dhatih|sahih li ghayrih|hadith authentique|authentique par|authentic by itself', 'الصحيح لذاته|الصحيح لغيره|الحديث الصحيح|حديث صحيح', ['الصحيح لذاته', 'شروط الحديث الصحيح', 'يصحح بكثرة طرقه'], 'mustalah'),
  S('hadith_hasan', 'hadith hasan|hassan li|hadith bon', 'الحديث الحسن|الحسن لذاته|حديث حسن|الحسن الي', ['معرفة الحديث الحسن', 'روي حديثه من غير وجه يرقى من درجة الحسن إلى الصحيح'], 'mustalah'),
  S('hadith_daif', 'hadith faible|daif|weak hadith', 'الضعيف|حديث ضعيف', ['معرفة الحديث الضعيف', 'التساهل في رواية ما سوى الموضوع في فضائل الأعمال'], 'mustalah'),
  S('hadith_mawdu', 'hadith invente|mawdu|fabricated|forge', 'موضوع|الموضوع', ['الحديث الموضوع المختلق المصنوع'], 'mustalah'),
  S('mursal', 'mursal|moursal', 'المرسل|حديث مرسل', ['معرفة المرسل'], 'mustalah'),
  S('tadlis', 'tadlis|mudallis', 'تدليس|مدلس', ['معرفة التدليس وحكم المدلس'], 'mustalah'),
  S('shadh', 'shadh|chadh', 'الشاذ|حديث شاذ', ['معرفة الشاذ'], 'mustalah'),
  S('illa', 'illa cachee|mu.?allal|defaut cache', 'العله|المعلل|علل الحديث', ['معرفة الحديث المعلل'], 'mustalah'),
  S('mutawatir', 'mutawatir|moutawatir|ahad', 'المتواتر|حديث متواتر|خبر الاحاد', ['المتواتر', 'الآحاد'], 'mustalah'),
  S('jarh', 'jarh|ta.?dil|critique des transmetteurs|fiabilite du transmetteur', 'الجرح|التعديل|العداله والضبط', ['صفة من تقبل روايته', 'الجرح مقدم على التعديل'], 'mustalah'),
  S('sahabi', 'definition du compagnon|qui est un compagnon', 'تعريف الصحابي|من هو الصحابي', ['معرفة الصحابة من صحب النبي'], 'mustalah'),
  S('isnad', 'isnad|chaine de transmission|chaine de transmetteurs|chain of narration', 'الاسناد|السند', ['الإسناد', 'صحة الإسناد والمتن'], 'mustalah'),
  S('attribution', 'attribuee a|attribue a|sans reference|sans source|sans preuve|without a source|a ecrit dans|citation', 'بدون مصدر|بلا سند|منسوب|نسبه الي', [], 'mustalah'),
  S('mere', 'sous les pieds des meres|paradis est sous|paradise lies|feet of mothers', 'تحت اقدام الامهات|الجنه تحت', ['الجنة تحت رجلي الوالدة'], 'hadith'),
  S('contradiction', 'contradiction|contradictoire|se contredisent|contradict', 'تعارض|تناقض|متعارض', ['مختلف الحديث الجمع بين الحديثين', 'الناسخ والمنسوخ في الحديث'], 'mustalah'),
  S('meilleure_ecole', 'laquelle des quatre ecoles|quelle ecole a raison|meilleure ecole|which madhhab is correct', 'اي مذهب اصح|افضل مذهب', ['سبب اختلاف العلماء', 'كل مجتهد مصيب'], 'fiqh')
];
const DISTANCE = (a, b) => { if (Math.abs(a.length - b.length) > 1) return 9; let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = c; } return p[b.length]; };
// Un mot latin est reconnu entier, au pluriel, ou avec une seule faute s'il a sept lettres ou plus. Une ressemblance plus lointaine n'est pas devinée.
const reconnait = (sujet, p, m) => { for (const t of sujet.latin) if (t.includes(' ') ? p.includes(' ' + t) : m.includes(t) || m.includes(t + 's')) return 'exact'; for (const t of sujet.latin) if (!t.includes(' ') && t.length >= 7 && m.some(x => x.length >= 6 && DISTANCE(x, t) === 1)) return 'faute'; return ''; };
export function sujetsDe(q) {
  const p = ' ' + plat(q).replace(/[^\p{L}\p{N}\s-]+/gu, ' ').replace(/\s+/g, ' ') + ' ', m = p.trim().split(/[\s-]+/), l = SUJETS.map(s => ({ s, par: (s.arabe && s.arabe.test(p) ? 'exact' : '') || reconnait(s, p, m) })).filter(x => x.par), ids = new Set(l.map(x => x.s.id));
  return l.filter(x => !x.s.avec || x.s.avec.some(a => ids.has(a))).map(x => ({ ...x.s, faute: x.par === 'faute' }));
}

// ── FAITS ── ce que le lecteur a déjà dit ne lui est jamais redemandé
const NOMBRE = '(?:\\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|quinze|vingt|one|two|three|four|five|seven|eight|nine|ten|يوم|يومين|ثلاثه|اربعه|خمسه|سته|سبعه|عشره|اسبوع|اسبوعين)';
const FAITS = {
  duree: { r: new RegExp(`${NOMBRE}\\s*(?:jours?|semaines?|mois|nuits?|days?|weeks?|months?|ايام|يوم|اسابيع|اشهر|شهر)|(?:اسبوع|اسبوعين|يومين|شهرين)`, 'u'), dit: 'la durée du séjour prévue' },
  distance: { r: /\d+\s*(?:km|kilometres?|miles?|كيلومتر|كلم)|(?:australie|malaisie|etranger|autre pays|avion|vol |flight|abroad|استراليا|ماليزيا|طائره)/u, dit: 'la distance ou la destination' },
  intention: { r: /(?:mon intention|lintention|j.?ai decide|je compte|certain de rester|sans savoir|i intend|نويت|ناوي)/u, dit: "l'intention de séjour (durée décidée ou non)" },
  heritiers: { r: /(?:laisse|a laisse|ses heritiers|seul heritier|epouse et|fils et|filles? et|parents vivants|leaves behind|survived by|ترك زوج|ترك ابن|وترك|خلف)/u, dit: 'la liste de tous les héritiers vivants' },
  lien: { r: /(?:fils (?:du|de son) frere|fils (?:de la|de sa) soeur|brothers son|sisters son|ابن اخ|ابن الاخ|ابن اخت|ابن الاخت)/u, dit: 'le lien exact : fils du frère ou de la sœur' },
  montant: { r: /\d[\d\s.,]*\s*(?:euros?|€|\$|dollars?|dirhams?|dh|grammes?|g |gram|درهم|دينار|غرام)|(?:nisab|nissab|نصاب)/u, dit: 'le montant et la durée de possession' },
  paroles_exactes: { r: /«[^»]{4,}»|"[^"]{4,}"|“[^”]{4,}”/u, dit: 'les mots exacts prononcés' },
  etat: { r: /(?:en colere|enerve|ivre|calme|angry|drunk|غضبان|سكران|غاضب)/u, dit: "l'état de la personne à ce moment" },
  ecole: { r: null, dit: "l'école suivie" }
};
export function faitsDe(q, sujets, ecoles = []) {
  const p = plat(q) + ' ', donnes = Object.keys(FAITS).filter(k => FAITS[k].r?.test(p)); if (ecoles.length) donnes.push('ecole');
  const utiles = [...new Set(sujets.flatMap(s => s.faits || []))], manquants = utiles.filter(k => !donnes.includes(k)); return { donnes, manquants, demandes: manquants.map(k => FAITS[k].dit) };
}
// L'IA propose parfois une précision que le lecteur a déjà donnée : elle est retirée
export const dejaDit = (precision, faits) => { const p = plat(precision); return (/ecole|madh/.test(p) && faits.donnes.includes('ecole')) || (/(?:duree|combien de (?:temps|jours)|six jours|nombre de jours)/.test(p) && faits.donnes.includes('duree')) || (/(?:fils dun frere|frere ou|soeur \?)/.test(p) && faits.donnes.includes('lien')) || (/montant/.test(p) && faits.donnes.includes('montant')); };

// ── QUESTION COMPOSÉE ── coupée aux points d'interrogation et aux verbes d'interrogation, seulement si chaque morceau a son sujet
// Un facteur éclaire un problème ; il n'en est un que s'il est seul, ou si plusieurs problèmes en dépendent (« suis-je voyageur ? »)
const FACTEURS = ['voyageur', 'sejour', 'oubli', 'manger', 'rattraper', 'attribution', 'contradiction', 'trois_divorces', 'bijoux', 'ablutions'];
// Deux sujets ensemble posent une question plus précise que chacun seul
const CROISES = [[['vendredi', 'voyageur'], ['وجوب الجمعة على المسافر', 'هل تجب الجمعة على المسافر']], [['jeune', 'voyageur'], ['الفطر للمسافر في رمضان', 'الصوم في السفر أفضل أم الفطر']], [['jeune', 'oubli'], ['حكم من أكل أو شرب ناسيا وهو صائم', 'من أكل ساهيا أو ناسيا في رمضان قضاء يوم مكانه']], [['boire_debout', 'contradiction'], ['النهي عن الشرب قائما']], [['hadith_sahih', 'hadith_hasan'], ['الحسن لذاته بكثرة طرقه يصحح']], [['zakat', 'bijoux'], ['زكاة الحلي']]];
const COUPES = /[?？؟]+|(?:,|;|:|\bet\b|\band\b)\s+(?=(?:doit|dois|peut|puis|peux|est-ce|faut|comment|quand|combien|quel|quelle|should|can|must|do i|may|how|when)\b)|\s+(?=وهل\s)|،\s*(?=(?:هل|وكيف|ومتى|واش))/iu;
// Un problème à la fois : chacun a ses recherches, ses preuves et son statut
export function sousQuestions(q, sujets) {
  const ids = sujets.map(s => s.id), morceaux = q.split(COUPES).map(x => x?.trim()).filter(x => x && x.length > 6), P = sujets.filter(s => !FACTEURS.includes(s.id)), F = ids.filter(i => FACTEURS.includes(i));
  if (!sujets.length) return [{ texte: q.trim().slice(0, 220), sujets: [], requetes: [], d: '' }];
  const de = s => { const x = CROISES.filter(([c]) => c.includes(s.id) && c.every(i => ids.includes(i))).flatMap(c => c[1]); return { texte: (morceaux.find(m => sujetsDe(m).some(y => y.id === s.id)) || q.trim()).slice(0, 220), sujets: [s.id, ...F.filter(i => i !== s.id && (s.avec?.includes(i) || SUJETS.find(y => y.id === i)?.avec?.includes(s.id) || CROISES.some(([c]) => c.includes(i) && c.includes(s.id)))).filter(i => i !== s.id)], requetes: [...new Set([...x, ...s.q])], d: s.d }; };
  const l = (P.length ? P : sujets.slice(0, 2)).map(de), voyage = sujets.find(s => s.id === 'voyageur');
  if (voyage && P.length > 1) l.unshift({ ...de(voyage), requetes: ['المسافة التي تقصر فيها الصلاة', 'مدة إقامة المسافر التي يقصر فيها', ...voyage.q] });
  return l.slice(0, 6);
}

// ── PIÈGES ── ce qu'une question suppose sans le prouver
const TOUT = /(?:une fois pour toutes|garantis|garantie|prouve scientifiquement|100 ?%|a raison sur tout|sans aucun doute|guarantee|prove that|اثبت علميا|اضمن)/u, NUM = /(?:hadith|hadit|bukhari|boukhari|muslim|mouslim|حديث|البخاري|مسلم)\s*(?:n[°ºo]?\s*|numero\s*|رقم\s*)?\d{1,5}/iu;
export function piegesDe(q) {
  const l = [], cites = [...q.matchAll(/«\s*([^»\n]{6,400})\s*»|“([^”\n]{6,400})”|"([^"\n]{6,400})"/g)].map(m => m.slice(1).find(Boolean).trim());
  if (voit(CONSENSUS, q)) l.push('consensus'); if (cites.length) l.push('citation'); if (TOUT.test(plat(q))) l.push('absolu'); if (NUM.test(plat(q))) l.push('numero');
  return { pieges: l, citations: cites };
}

// ── ENSEMBLE ──
const LIVRE_DE = { malik: 'malik', ibnrushd: 'bidayamujtahid', ibnsalah: 'ibnsalah', ibnhajar: 'nukhba' };
export function comprendre(question) {
  const { langue, registre, ecriture = '' } = langueDe(question), sansCite = question.replace(/«[^»]*»|“[^”]*”|"[^"]*"/g, ' '), sujets = [...new Map([...sujetsDe(sansCite), ...sujetsDe(question).filter(s => s.d === 'hadith')].map(s => [s.id, s])).values()], ecoles = Object.keys(ECOLES).filter(e => voit(ECOLES[e], question)), nommes = Object.keys(NOMS).filter(n => voit(NOMS[n], question)), faits = faitsDe(question, sujets, ecoles);
  const toutes = /(?:les )?(?:quatre|4) (?:ecoles|madhahib|madhhabs)|four (?:schools|madhhabs)|المذاهب الاربعه|المذاهب الاربعة|الايمه الاربعه|(?:selon|dans|disent|entre|avis d)(?: toutes)?(?: les |es )(?:differentes )?(?:ecoles|madhahib|madhhabs)(?! (?:coran|prim|publi|priv))|(?:in|by|among|do) (?:the |all )?(?:schools of|madhhabs)|(?:راي|عند|في|بين) المذاهب|menurut (?:empat )?ma[dz]h?[ah]*b/u.test(plat(question)), compare = toutes || ecoles.length > 1 || /(?:compare|difference d.?avis|plusieurs avis|divergence|differ|opinions)/u.test(plat(question)) || /اختلاف|الخلاف|اقوال العلماء/.test(plat(question));
  const sous = sousQuestions(question, sujets), disciplines = [...new Set(sujets.map(s => s.d))]; const { pieges, citations } = piegesDe(question);
  if (!disciplines.length && (voit(HADITH, question) || (voit(PROPHETE, question) && citations.length))) disciplines.push('hadith');
  if (compare) { faits.manquants = []; faits.demandes = []; }      // comparer des avis ne dépend pas du cas du lecteur
  const intention = pieges.includes('citation') ? 'vérifier une citation' : compare ? 'comparer des avis' : sous.length > 1 ? 'plusieurs questions' : disciplines.includes('mustalah') ? 'définir' : sujets.length ? 'connaître une règle' : 'comprendre';
  // Vide de sujet et très courte : la question renvoie à quelque chose qui n'a pas été dit
  const vague = !sujets.filter(s => s.id !== 'rattraper').length && !citations.length && !ecoles.length && question.trim().split(/\s+/).length <= 9 && /(?:\b(?:la|le|les|ca|cela|it|this|that)\b|هذا|ذلك|نعاودها)/u.test(plat(question)) && /(?:refaire|recommencer|dois|repeat|redo|should i|نعاود|اعيد)/u.test(plat(question));
  return { langue, registre, ecriture, intention, sujets, disciplines, sous, faits, pieges, citations, ecoles, toutes, compare, vague, ouvrages: [...new Set(nommes.map(n => LIVRE_DE[n]).filter(Boolean))], corrigee: sujets.some(s => s.faute) };
}

const NOMS_SUJETS = { sejour: 'durée du séjour', jeune: 'jeûne', oubli: 'par oubli', manger: 'manger ou boire', rattraper: 'rattraper', priere_manquee: 'prière manquée', regles: 'menstrues', sommeil_wudu: 'sommeil et ablutions', gusl: 'grande ablution', oubli_priere: 'oubli dans la prière', zakat_fitr: 'zakat al-fitr', mariage_tuteur: 'tuteur du mariage', trois_divorces: 'triple divorce', heritage: 'héritage', egorger: 'abattage', boire_debout: 'boire debout', hadith_sahih: 'hadith authentique', hadith_hasan: 'hadith bon', hadith_daif: 'hadith faible', hadith_mawdu: 'hadith forgé', voyageur: 'statut de voyageur', raccourcir: 'raccourcir la prière', regrouper: 'regrouper les prières', vendredi: 'prière du vendredi', toucher: 'toucher', meilleure_ecole: 'comparer les écoles', mere: 'parole citée' };
export const nomDe = id => NOMS_SUJETS[id] || id.replace(/_/g, ' ');
