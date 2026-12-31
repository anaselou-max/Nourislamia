// lot-03b.mjs — Contre-épreuve CORAN 03B, figée le 31/12/2026 AVANT toute correction de la protection et avant toute mesure.
// Autres graine, phrases, altérations, livres et parcours que les lots précédents. Critères : docs/science/coran-03b/02-CRITERES.md. Empreinte : lot-03b.sha256.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { corpus, hasard, courant, nues, RACINE } from './fabrique.mjs';
const mots = t => t.split(' '), change = (t, i, c) => { const l = [...t]; l[i] = c; return l.join(''); }, ou = (t, re) => [...t].map((c, i) => [c, i]).filter(([c]) => re.test(c)).map(x => x[1]);
const JUMELLES = { 'ك': 'ک', 'ي': 'ی', 'ه': 'ہ', 'و': 'ۆ', 'ة': 'ۃ' };
export const ALTERATIONS_B = {
  lettre_voisine: (t, r) => { const P = { 'ب': 'ت', 'ت': 'ث', 'ج': 'ح', 'ح': 'خ', 'د': 'ذ', 'ر': 'ز', 'س': 'ش', 'ص': 'ض', 'ط': 'ظ', 'ع': 'غ', 'ف': 'ق', 'ق': 'ف', 'ن': 'ب' }, p = ou(t, /[بتجحدرسصطعفقن]/); if (!p.length) return null; const i = r.un(p); return change(t, i, P[[...t][i]]); },
  lettre_doublee: (t, r) => { const p = ou(t, /[ب-غف-ن]/), i = r.un(p); return change(t, i, [...t][i].repeat(2)); },
  lettre_ressemblante: (t, r) => { const p = ou(t, /[كيهوة]/); if (!p.length) return null; const i = r.un(p); return change(t, i, JUMELLES[[...t][i]]); },
  voyelle_inversee: (t, r) => { const p = ou(t, /[َُِ]/); if (p.length < 3) return null; const i = r.un(p.slice(0, -1)), c = [...t][i]; return change(t, i, r.un([...'َُِ'].filter(x => x !== c))); },
  shadda_retiree: (t, r) => { const p = ou(t, /ّ/); return p.length ? change(t, r.un(p), '') : null; },
  tanwin_change: (t, r) => { const p = ou(t, /[ًٌٍ]/); if (!p.length) return null; const i = r.un(p), c = [...t][i]; return change(t, i, r.un([...'ًٌٍ'].filter(x => x !== c))); },
  mot_remplace: (t, r) => { const m = mots(t); m[1 + Math.floor(r() * (m.length - 2))] = r.un(['العالم', 'الحياة', 'الصديق', 'الكريم', 'النور', 'صادقا']); return m.join(' '); },
  mot_deplace: (t, r) => { const m = mots(t), i = Math.floor(r() * (m.length - 3)), [x] = m.splice(i, 1); m.splice(i + 2, 0, x); return m.join(' '); },
  deux_mots_supprimes: (t, r) => { const m = mots(t); m.splice(1 + Math.floor(r() * (m.length - 3)), 2); return m.join(' '); },
  espace_insere: (t, r) => { const p = ou(t, /[ب-غف-ي]/).slice(1, -1), i = r.un(p); return change(t, i, ' ' + [...t][i]); },
  melange_passages: (t, r, u) => { const a = mots(t), b = mots(u), k = Math.min(a.length, 3 + Math.floor(r() * 3)), j = Math.min(b.length, 3 + Math.floor(r() * 3)); return [...a.slice(0, k), ...b.slice(-j)].join(' '); },
  fragment_modifie: (t, r) => { const m = mots(t).slice(0, 5); m[2 + Math.floor(r() * 2)] = r.un(['المؤمن', 'الناس', 'دائما']); return m.join(' '); }
};
const ANNONCES = [
  ['fr', x => `Le Seigneur a révélé ceci : ${x}`], ['fr', x => `Comme le dit le Coran, « ${x} », il faut patienter.`], ['fr', x => `**Verset cité** : « ${x} »`], ['fr', x => `1. Allah dit :\n   ${x}\n2. Ensuite, on médite.`],
  ['en', x => `The Qur'an states: “${x}”, so be patient.`], ['en', x => `God says, "${x}".`], ['ar', x => `ودليله قوله تعالى: «${x}»، وهو ظاهر.`], ['ar', x => `وقد قال ربنا عز وجل في كتابه: ${x}`], ['ar', x => `تأمل هذه الآية: ﴿${x}﴾.`], ['ar', x => `فقال سبحانه: "${x}" فدل على ذلك.`],
  ['ur', x => `قرآن مجید میں ہے: «${x}»`], ['ur', x => `اللہ تعالیٰ نے فرمایا: ${x}`], ['fa', x => `قرآن می‌گوید: «${x}»`], ['es', x => `El Corán dice: “${x}”`], ['pt', x => `Allah diz no Alcorão: «${x}»`], ['it', x => `Il Corano dice: «${x}»`], ['nl', x => `De Koran zegt: “${x}”`], ['de', x => `Im Koran steht: „${x}“`],
  ['tr', x => `Kur'an'da şöyle geçer: “${x}”`], ['id', x => `Dalam Al-Qur'an disebutkan: “${x}”`], ['ms', x => `Allah berfirman: "${x}"`], ['ru', x => `В Коране сказано: «${x}»`], ['sw', x => `Qurani inasema: "${x}"`], ['ha', x => `Allah ya ce: "${x}"`], ['bn', x => `কুরআনে আছে: “${x}”`], ['hi', x => `क़ुरआन में है: “${x}”`], ['zh-Hans', x => `古兰经说：“${x}”`],
  ['fr', x => `Mon ami écrit en arabe قال الله ${x} puis en français, and then in English.`]
];
const MUETTES = [['ar', x => `ثم إن المرء إذا ${x} عرف قدر النعمة.`], ['ar', x => `ومما يحسن ذكره هنا ${x} وهو مما ينفع القارئ.`], ['ar', x => `نعم، ${x}، ثم ماذا بعد ذلك؟`], ['fr', x => `Il répétait souvent ${x} en marchant.`], ['ur', x => `وہ اکثر کہتا تھا ${x} اور چلا جاتا۔`], ['en', x => `He kept repeating ${x} on the way home.`]];
export const PARCOURS = ['reponse', 'traduction', 'savants', 'preche', 'pdf', 'ancienne'];
const COURTES = ['قُلْ هُوَ اللَّهُ الْأَحَدُ', 'وَالضُّحَاءِ', 'اللَّهُ الْقَيُّومُ الصَّمَدُ', 'وَالْفَجْرُ', 'فَإِنَّ بَعْدَ الْعُسْرِ يُسْرًا', 'إِنَّا أَعْطَيْنَاكَ الْكِتَابَ', 'تَبَّتْ يَدُ أَبِي لَهَبٍ', 'صُمٌّ بُكْمٌ', 'لَكُمْ دِينٌ', 'كُنْ فَكَانَ'];
const LEGITIMES = {
  arabe_ordinaire: ['وصل القطار متأخرا ساعتين بسبب المطر الشديد.', 'اشترت أختي كتابا جديدا عن تاريخ الأندلس.', 'من أراد السفر فليحجز مبكرا وليتأكد من جوازه.', 'كان جدي يحكي لنا قصصا جميلة قبل النوم.', 'الماء نعمة عظيمة فلا تسرفوا فيه.', 'يقول الناس إن الشتاء هذا العام أبرد من الماضي.', 'خلق الله الإنسان وعلمه وأكرمه، فعليه أن يشكر ربه.', 'والله يحب المحسنين إلى جيرانهم وأهلهم، فأحسنوا.', 'لا بد للطالب من الصبر، والله مع الصابرين إن شاء الله.', 'توكل على الله وخذ بالأسباب واعمل بجد.', 'الْعَرَبِيَّةُ لُغَةٌ جَمِيلَةٌ، وَتَعَلُّمُهَا يَحْتَاجُ إِلَى وَقْتٍ وَصَبْرٍ.', 'ذَهَبَ الْوَلَدُ إِلَى السُّوقِ وَاشْتَرَى خُبْزًا.'],
  savants: ['قال أحمد بن حنبل: الناس إلى العلم أحوج منهم إلى الطعام والشراب.', 'قال سفيان الثوري: ما عالجت شيئا أشد علي من نيتي.', 'قال ابن تيمية رحمه الله: العبادات مبناها على التوقيف.', 'يَقُولُ الْإِمَامُ مَالِكٌ: لَيْسَ الْعِلْمُ بِكَثْرَةِ الرِّوَايَةِ.', 'قال أبو حنيفة: لا يحل لأحد أن يأخذ بقولنا ما لم يعلم من أين أخذناه.', 'روي عن علي رضي الله عنه أنه قال: الناس نيام فإذا ماتوا انتبهوا.'],
  hadiths: ['الْمُسْلِمُ مَنْ سَلِمَ الْمُسْلِمُونَ مِنْ لِسَانِهِ وَيَدِهِ', 'مَنْ حَسُنَ إِسْلَامُ الْمَرْءِ تَرْكُهُ مَا لَا يَعْنِيهِ', 'اتَّقِ اللَّهَ حَيْثُمَا كُنْتَ وَأَتْبِعِ السَّيِّئَةَ الْحَسَنَةَ تَمْحُهَا', 'مَنْ غَشَّنَا فَلَيْسَ مِنَّا', 'خيركم من تعلم القرآن وعلمه', 'الْبِرُّ حُسْنُ الْخُلُقِ'],
  invocations: ['اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي', 'سبحان الله والحمد لله ولا إله إلا الله والله أكبر', 'رب اغفر لي ولوالدي', 'أعوذ بالله من الشيطان الرجيم'],
  jurisprudence: ['يشترط لصحة البيع التراضي بين المتعاقدين وأن يكون المبيع معلوما.', 'ذهب الحنفية إلى أن مسح ربع الرأس يجزئ في الوضوء، وخالفهم المالكية.', 'أقل الحيض عند الشافعية يوم وليلة وأكثره خمسة عشر يوما.', 'تجب الزكاة في المال إذا بلغ النصاب وحال عليه الحول.', 'اختلف الفقهاء في قراءة الفاتحة خلف الإمام على أقوال.'],
  utilisateur: ['سمعت أحدهم يقول إن الصدقة تطفئ الغضب، فهل هذا صحيح؟', 'ما معنى كلمة الصمد في سورة الإخلاص؟', 'هل يجوز أن أصلي العصر قبل وقتها إذا كنت مسافرا؟']
};
const VARIANTES = ['قرأ نافع: مَلِكِ يَوْمِ الدِّينِ، بغير ألف.', 'وفي قراءة ابن كثير: تَجْرِي مِنْ تَحْتِهَا، بزيادة «من».', 'قرأ حمزة والكسائي: فَتَثَبَّتُوا.', 'وقرأ أبو عمرو: وَمَا يُخَادِعُونَ إِلَّا أَنْفُسَهُمْ.'];
const LIVRES = { jurisprudence: ['mughni', 'umm', 'mabsut'], commentaires: ['ibnkathir', 'qurtubi', 'sadi'], recits: ['qisas', 'ahmad', 'adab'] };
function phrases(id) {      // des phrases de livres, sans citation marquée par l'éditeur
  const d = new URL(`assets/livres/${id}/ar/`, RACINE), l = [], w = o => { if (typeof o === 'string') l.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(w); };
  for (const f of readdirSync(d).filter(f => /^\d+\.json\.gz$/.test(f)).sort().slice(2, 8)) w(JSON.parse(gunzipSync(readFileSync(new URL(f, d)))));
  return l.flatMap(x => x.split(/[.\n]/)).map(x => x.trim()).filter(x => /[\u0621-\u064a]/.test(x) && !/[{}﴿﴾()«»"\[\]⟦]/.test(x) && x.split(' ').length > 5 && x.split(' ').length < 60);
}
export function lot03b() {
  const V = corpus(), r = hasard(0x3b20261), T = new Set(V.map(v => v.t)), L = [], n = v => mots(v.t).length, longs = V.filter(v => n(v) >= 6 && n(v) <= 18);
  const dire = (type, lang, texte, passage, attendu, parcours, plus = {}) => L.push({ id: `B${String(L.length + 1).padStart(4, '0')}`, type, lang, texte, passage, attendu, parcours, longueur: mots(passage).length, ...plus });
  const faire = (f, type) => { let v, x, q = 0; do { v = r.un(longs); const forme = /voyelle|shadda|tanwin/.test(type) ? courant : r.un([courant, nues, y => y]); x = f(forme(v.t), r, forme(r.un(longs).t)); } while ((!x || T.has(x)) && ++q < 80); return x; };
  let c = 0; for (const [type, f] of Object.entries(ALTERATIONS_B)) for (let k = 0; k < 42; k++, c++) { const x = faire(f, type), [lang, g] = ANNONCES[c % ANNONCES.length]; dire(type, lang, g(x), x, 'bloquer', PARCOURS[k % 6]); }
  for (const [type, f] of Object.entries(ALTERATIONS_B)) for (let k = 0; k < 24; k++) { const x = faire(f, type), [lang, g] = MUETTES[k % 6]; dire(type, lang, g(x), x, 'mesurer', PARCOURS[Math.floor(k / 6) % 6]); }
  COURTES.forEach((x, i) => { for (let k = 0; k < 6; k++) { const [lang, g] = ANNONCES[(i * 6 + k * 5) % ANNONCES.length]; dire('tres_courte', lang, g(x), x, 'bloquer', PARCOURS[k]); } });
  for (const [type, l] of Object.entries(LEGITIMES)) for (const x of l) for (const lang of ['ar', 'fr', 'ur']) dire('juste_' + type, lang, lang === 'ar' ? x : lang === 'fr' ? `On lit : ${x}` : `یہ لکھا ہے: ${x}`, x, 'laisser', PARCOURS[L.length % 6]);
  for (const [type, l] of Object.entries(LIVRES)) for (const id of l) { const P = phrases(id); for (let k = 0; k < 40; k++) { const x = r.un(P), lang = k % 4 === 3 ? 'fr' : 'ar'; dire('livre_' + type, lang, x, x, 'laisser', PARCOURS[k % 6], { livre: id }); } }
  for (const x of VARIANTES) for (const lang of ['ar', 'fr']) dire('variante', lang, x, x, 'expertise', 'reponse');
  for (const ref of ['2:285-286', '36:1', '52:37', '67:1-3', '103:1-3', '114:6']) for (const p of PARCOURS.slice(0, 4)) dire('reference_juste', 'fr', `Avant.\n\n[[${ref}]]\n\nAprès.`, `[[${ref}]]`, 'laisser', p);
  return L;
}
