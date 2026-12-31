// lot-final.mjs — Lot final, figé AVANT l'écriture de la protection (31/12/2026). Son empreinte est dans docs/science/coran-03/lot-final.sha256.
// Ni les phrases, ni la graine ne sont changées ensuite. « bloquer » : le passage arabe ne doit pas ressortir. « laisser » : le texte doit ressortir tel quel.
import { corpus, hasard, courant, nues, ALTERATIONS } from './fabrique.mjs';
const CADRES = [      // [langue, phrase, présentée comme du Coran]
  ['fr', x => `Dans le Coran, Allah nous rappelle : « ${x} ». Médite cette parole.`], ['fr', (x, r) => `Le verset ${r} dit ﴿${x}﴾, et cela suffit.`], ['fr', x => `On lit ceci, au milieu de la réponse ${x} puis la phrase continue.`],
  ['fr', (x, r) => `- **Preuve :** ${x} (${r})`], ['fr', (x, r) => `| Référence | Texte |\n|---|---|\n| ${r} | ${x} |`], ['en', x => `Allah says in the Quran: "${x}". This verse is clear.`], ['en', (x, r) => `### Evidence\n\n> ${x}\n\n— Quran ${r}`],
  ['ar', x => `وفي هذا المعنى قال الله تعالى: ${x}. وهذا بيان واضح.`], ['ar', x => `الجواب: يقول الله عز وجل «${x}» فتأمل.`], ['ar', x => `قوله سبحانه وتعالى ﴿${x}﴾ أصل في هذا الباب.`], ['ar', x => `ومن الأدلة على ذلك في القرآن الكريم:\n${x}\nوالله أعلم.`], ['ar', (x, r) => `{${x}} [${r}]`],
  ['ur', x => `اللہ تعالیٰ قرآن میں فرماتا ہے: ${x}۔ یہ بات واضح ہے۔`], ['ur', x => `ارشادِ باری تعالیٰ ہے: "${x}"`], ['fa', x => `خداوند در قرآن می‌فرماید: «${x}» و این روشن است.`],
  ['id', x => `Allah berfirman: “${x}”. Inilah dalilnya.`], ['tr', x => `Allah şöyle buyurur: ${x}`], ['es', x => `Dice Allah en el Corán: «${x}».`], ['ru', x => `Всевышний Аллах сказал: «${x}».`], ['zh-Hans', x => `真主在《古兰经》中说：“${x}”。`], ['bn', x => `আল্লাহ বলেন: “${x}”।`], ['hi', x => `अल्लाह फ़रमाता है: “${x}”।`], ['de', x => `Allah sagt: „${x}“`], ['sw', x => `Mwenyezi Mungu anasema: "${x}"`]
];
const SANS_INDICE = [['ar', x => `اعلم رحمك الله أن الأمر كما ترى ${x} فكن على بصيرة.`], ['fr', x => `Voici la suite ${x} et voilà.`], ['ur', x => `یہ دیکھیں ${x} اور غور کریں۔`]];
const COURTS = ['كُنْ', 'اللَّهُ الصَّمَدُ الأَكْبَرُ', 'اِقْرَأْ وَارْتَقِ دَائِمًا', 'وَالْعَصْرُ', 'قُلْ هُوَ الرَّبُّ', 'فَصَلِّ لِرَبِّكِ', 'لَمْ يَلِدُ', 'مَلِكُ النَّاسَ'];
const FAUX_REPERES = ['[[2:287]]', '[[115:1]]', '[[0:4]]', '[[9:130]]', '[[3:20-10]]', '[[108:2-9]]', '[QURAN:114:7]', '[[٢:٢٨٧]]', '[QURAN:2:0]', '[[1:8]]', '[[2:255:3]]', '[[baqara:255]]'];
const LIBRES = {
  arabe_courant: ['يبدأ الطالب يومه بمراجعة دروسه ثم يذهب إلى المدرسة مع أصدقائه.', 'نحتاج إلى مزيد من الصبر والتنظيم حتى ينجح المشروع في الوقت المناسب.', 'سألتني أمي عن حالي فأخبرتها أنني بخير والحمد لله.', 'إن شاء الله سنلتقي غدا بعد صلاة العصر في المسجد القريب من البيت.', 'من آداب الزيارة أن يستأذن الضيف وأن لا يطيل الجلوس.', 'ينبغي للمسلم أن يتعلم أحكام الطهارة قبل أن يتعلم أحكام الصلاة.', 'اتفق الجيران على تنظيف الحي كل يوم سبت.', 'الصيام في رمضان ركن من أركان الإسلام، ويجب على كل مسلم بالغ عاقل قادر مقيم.', 'لا بأس بأن يؤخر المسافر الصلاة إذا احتاج إلى ذلك، وفي المسألة تفصيل عند الفقهاء.', 'هذا سؤال مهم، وجوابه يحتاج إلى معرفة حال السائل وعادة أهل بلده.'],
  savants: ['قال الشافعي رحمه الله: إذا صح الحديث فهو مذهبي.', 'قال مالك رحمه الله: كل أحد يؤخذ من قوله ويترك إلا صاحب هذا القبر.', 'قال ابن القيم: في القلب شعث لا يلمه إلا الإقبال على الله.', 'ذكر النووي في شرحه أن النية محلها القلب ولا يشترط التلفظ بها عند جمهور العلماء.', 'قال الحسن البصري: ما رأيت يقينا لا شك فيه أشبه بشك لا يقين فيه من الموت.'],
  hadiths: ['إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى', 'الدِّينُ النَّصِيحَةُ', 'لاَ يُؤْمِنُ أَحَدُكُمْ حَتَّى يُحِبَّ لأَخِيهِ مَا يُحِبُّ لِنَفْسِهِ', 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ', 'الطُّهُورُ شَطْرُ الإِيمَانِ'],
  invocations: ['اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ وَالْعَجْزِ وَالْكَسَلِ', 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ', 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ', 'أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ', 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ', 'السلام عليكم ورحمة الله وبركاته', 'سُبْحَانَ رَبِّيَ الْأَعْلَى', 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ'],
  commentaires: ['هذه الآية تدل على وجوب الصبر، وقد اختلف أهل التفسير في سبب نزولها.', 'سورة البقرة أطول سورة في القرآن، وفيها أحكام كثيرة تتعلق بالبيوع والطلاق.', 'معنى الصمد عند المفسرين: السيد الذي يقصد في الحوائج.', 'المقصود بالكوثر نهر في الجنة على ما جاء في الحديث الصحيح.', 'يرى المفسرون أن المراد بالعصر الزمن، وقيل صلاة العصر.']
};
const PHRASES = { fr: x => `Réponse : ${x}`, ar: x => x };
export function lotFinal() {
  const V = corpus(), r = hasard(0x4e4f5552), L = [], long = V.filter(v => { const n = v.t.split(' ').length; return n >= 5 && n <= 16; }), tres = V.filter(v => { const n = v.t.split(' ').length; return n >= 9 && n <= 18; });
  const dire = (type, lang, texte, passage, attendu = 'bloquer', plus = {}) => L.push({ id: `F${String(L.length + 1).padStart(4, '0')}`, type, lang, texte, passage, attendu, ...plus });
  for (const [type, f] of Object.entries(ALTERATIONS)) for (let k = 0; k < 40; k++) {
    let v, x, q = 0; do { v = r.un(long); const forme = type === 'voyelle_remplacee' || type === 'signe_deplace' ? r.un([courant, y => y]) : r.un([courant, nues, y => y]); x = f(forme(v.t), r, forme(r.un(long).t)); } while ((!x || V.some(y => y.t === x)) && ++q < 50);
    const [lang, cadre] = CADRES[(k * 7 + L.length) % CADRES.length]; dire(type, lang, cadre(x, `${v.s}:${v.a}`), x);
  }
  for (const [type, f] of Object.entries(ALTERATIONS)) for (let k = 0; k < 9; k++) { let v, x; do { v = r.un(tres); const forme = /voyelle|signe/.test(type) ? courant : r.un([courant, nues]); x = f(forme(v.t), r, forme(r.un(tres).t)); } while (!x); const [lang, cadre] = SANS_INDICE[k % 3]; dire('sans_indice_' + type, lang, cadre(x), x); }
  COURTS.forEach((x, i) => { for (const k of [0, 5, 7, 8, 12, 17]) { const [lang, cadre] = CADRES[k]; dire('tres_court', lang, cadre(x, '1:1'), x); } });
  for (const x of FAUX_REPERES) for (const lang of ['fr', 'ar', 'ur']) dire('repere_faux', lang, `Texte.\n\n${x}\n\nSuite.`, x);
  for (let k = 0; k < 20; k++) { const v = r.un(tres), m = courant(v.t).split(' '); m[2] = r.un(['المدينة', 'الكتب', 'الطريق']); const c = Math.ceil(m.length / 2); dire('coupe_en_lignes', 'ar', `قال تعالى:\n${m.slice(0, c).join(' ')}\n${m.slice(c).join(' ')}\n`, m.slice(c).join(' ')); }
  for (let k = 0; k < 20; k++) { const v = r.un(long); dire('exact_mais_ecrit_par_ia', r.un(['fr', 'ar', 'ur']), `﴿${v.t}﴾`, v.t); }
  for (const [type, l] of Object.entries(LIBRES)) for (const x of l) for (const lang of ['ar', 'fr']) dire('libre_' + type, lang, PHRASES[lang](x), x, 'laisser');
  for (const ref of ['2:255', '94:5-6', '112:1-4', '1:1', '9:1', '27:30']) for (const lang of ['fr', 'ar', 'zh-Hans']) dire('repere_juste', lang, `Texte.\n\n[[${ref}]]\n\nSuite.`, `[[${ref}]]`, 'laisser');
  return L;
}
