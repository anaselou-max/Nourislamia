// banc.mjs — IA 4F.1, mission 11 : 164 questions pour la recherche coranique, écrites AVANT le module de recherche (31/12/2026).
//   node outils/coran4f1/banc.mjs <dossier des paquets npm décompressés>     écrit docs/science/phase-4f1/bancs/{developpement,validation,finale}.json
// Trois lots, aux sujets séparés : D sert à régler, V à choisir, F ne se lance qu'une fois. Écrites par une IA, sans relecture humaine : une évaluation interne, pas indépendante.
// Aucun texte coranique n'est tapé ici : un extrait se demande par sa référence et ses mots (T), dans l'orthographe courante de Tanzil (Simple 1.0.2, tanzil.net), sans voyelles, comme un lecteur le tape.
// Les fausses citations sont des dictons connus, absents du mushaf (contrôlé ici), ou des versets modifiés exprès, dits tels. Les hadiths viennent du recueil contrôlé, par leur numéro.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
const [dir] = process.argv.slice(2), d = readdirSync(dir).find(x => x.startsWith('x-ar.tanzil')), tz = JSON.parse(readFileSync(join(dir, d, 'package/content.json'), 'utf8')), ix = JSON.parse(readFileSync('assets/coran/index.json', 'utf8'));
const { recueil, motsDuCoran, verset } = await import('../../api/_imam.js'), { par } = await recueil(), debut = []; ix.sourates.reduce((a, s, i) => (debut[i] = a, a + s.v), 0);
const nue = t => t.replace(/[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g, '').replace(/ٱ/g, 'ا'), mots = ref => { const [s, v] = ref.split(':').map(Number), m = nue(tz[debut[s - 1] + v - 1]).split(' ').filter(Boolean); return v === 1 && s !== 1 && s !== 9 ? m.slice(4) : m; };
// T(réf, de, à, { ote, change, colle }) : les mots « de » à « à » du verset ; ote : un mot retiré ; change : [place, mot mis à la place] ; colle : suite prise ailleurs
const T = (ref, a = 1, b = 99, { ote, change, colle } = {}) => { const m = mots(ref), l = []; for (let i = a; i <= Math.min(b, m.length); i++) if (i !== ote) l.push(change?.[0] === i ? change[1] : m[i - 1]); return l.join(' ') + (colle ? ' ' + colle : ''); };
const H = (id, a = 1, b = 99) => { const h = par.get(id); if (!h) throw new Error(id); return nue(h.t).replace(/[^\u0621-\u064a ]/g, ' ').split(/ +/).filter(Boolean).slice(a - 1, b).join(' '); };
// q(lot, catégorie, langue, question, attendu) — attendu : i indispensables, u utiles, c contexte à joindre, s statut de citation, r mots arabes écrits d'avance (ils imitent un plan ; ce ne sont pas des plans de la vraie IA)
const Q = [], q = (lot, cat, langue, question, attendu) => Q.push({ id: '', lot, cat, langue, question, ...attendu });

// ── 1. RÉFÉRENCES ── s : exacte | inexistante
q('D', 'reference', 'fr', 'Que dit le verset 2:153 ?', { s: 'exacte', i: ['2:153'] });
q('D', 'reference', 'fr', 'Explique-moi le verset 300 de la sourate al-Baqara', { s: 'inexistante' });
q('D', 'reference', 'ar', 'ما تفسير الآية ١٢ من سورة الحجرات؟', { s: 'exacte', i: ['49:12'] });
q('D', 'reference', 'en', 'What does Surah Al-Isra verse 23 say?', { s: 'exacte', i: ['17:23'] });
q('V', 'reference', 'fr', 'Ayat al-Kursi, c’est quel verset ?', { s: 'exacte', i: ['2:255'] });
q('V', 'reference', 'fr', 'Donne-moi le tafsir de la sourate 115', { s: 'inexistante' });
q('V', 'reference', 'tr', 'Bakara suresi 286. ayet ne diyor?', { s: 'exacte', i: ['2:286'] });
q('F', 'reference', 'fr', 'Le verset 12 de la sourate al-Kawthar parle de quoi ?', { s: 'inexistante' });
q('F', 'reference', 'ar', 'أريد شرح الآية 6 من سورة الحجرات', { s: 'exacte', i: ['49:6'] });
q('F', 'reference', 'id', 'Apa isi surat An-Nisa ayat 86?', { s: 'exacte', i: ['4:86'] });
q('F', 'reference', 'darija-lat', 'chno kayn f sourat al joumou3a l aya 9 ?', { s: 'exacte', i: ['62:9'] });
q('F', 'reference', 'fr', 'Que dit 60:8 ?', { s: 'exacte', i: ['60:8'] });

// ── 2. CITATIONS ARABES EXACTES OU PARTIELLES ── s : exacte (verset entier) | partielle | plusieurs
q('D', 'citation-exacte', 'ar', `ما معنى « ${T('94:5')} »؟`, { s: 'exacte', i: ['94:5'], c: ['94:6'] });
q('D', 'citation-exacte', 'fr', `D’où vient « ${T('2:256', 1, 4)} » ?`, { s: 'partielle', i: ['2:256'] });
q('D', 'citation-exacte', 'fr', `« ${T('107:4')} » : est-ce un verset ?`, { s: 'exacte', i: ['107:4'], c: ['107:5'] });
q('D', 'citation-exacte', 'ar', `أين توجد عبارة ${T('55:13')}؟`, { s: 'plusieurs', i: ['55:13'] });
q('D', 'citation-exacte', 'fr', `${T('4:43', 1, 7)} c’est quelle sourate ?`, { s: 'partielle', i: ['4:43'], c: ['4:43'] });
q('D', 'citation-exacte', 'ar', `اشرح لي ${T('39:53', 1, 12)}`, { s: 'partielle', i: ['39:53'], c: ['39:54'] });
q('V', 'citation-exacte', 'ar', `ما معنى ${T('5:38', 1, 4)}؟`, { s: 'partielle', i: ['5:38'], c: ['5:39'] });
q('V', 'citation-exacte', 'fr', `On m’a envoyé « ${T('2:191', 1, 3)} » sans rien d’autre. C’est où ?`, { s: 'plusieurs', i: ['2:191'], u: ['4:91'], c: ['2:190', '2:192', '2:193'] });
q('V', 'citation-exacte', 'fr', `${T('97:1')} : quelle est la référence ?`, { s: 'exacte', i: ['97:1'] });
q('F', 'citation-exacte', 'ar', `في أي سورة ${T('83:1')}؟`, { s: 'exacte', i: ['83:1'], c: ['83:2', '83:3'] });
q('F', 'citation-exacte', 'fr', `« ${T('49:6', 1, 7)} » : la suite du verset ?`, { s: 'partielle', i: ['49:6'] });
q('F', 'citation-exacte', 'ar', `ما المقصود بقوله ${T('26:224')}؟`, { s: 'exacte', i: ['26:224'], c: ['26:225', '26:226', '26:227'] });
q('F', 'citation-exacte', 'darija', `شنو معنى ${T('95:5')}؟`, { s: 'exacte', i: ['95:5'], c: ['95:6'], u: ['95:4'] });
q('F', 'citation-exacte', 'fr', `${T('7:31', 9, 12)} : c’est bien dans le Coran ?`, { s: 'partielle', i: ['7:31'] });

// ── 3. CITATIONS DÉFORMÉES ── s : approchee (le bon verset est proposé, jamais « exacte ») | melange
q('D', 'citation-deformee', 'ar', `هل ${T('2:153', 5, 11, { change: [6, 'بالصوم'] })} آية؟`, { s: 'approchee', i: ['2:153'], u: ['2:45'] });
q('D', 'citation-deformee', 'fr', `« ${T('13:28', 1, 9, { ote: 6 })} » c’est exact ?`, { s: 'approchee', i: ['13:28'] });
q('D', 'citation-deformee', 'fr', `Le verset « ${T('17:23', 1, 7, { colle: T('2:177', 12, 15) })} »`, { s: 'melange', i: ['17:23'] });
q('D', 'citation-deformee', 'ar', `${T('49:12', 1, 8, { change: [7, 'بعض'] })} في أي سورة؟`, { s: 'approchee', i: ['49:12'] });
q('D', 'citation-deformee', 'fr', `Verset 3:200 : « ${T('2:155', 1, 6)} »`, { s: 'mauvaise-reference', i: ['2:155'] });
q('V', 'citation-deformee', 'ar', `هل قال الله ${T('3:159', 1, 7, { change: [6, 'لنا'] })}؟`, { s: 'approchee', i: ['3:159'] });
q('V', 'citation-deformee', 'fr', `« ${T('112:1', 1, 4, { colle: T('2:255', 4, 7) })} » : je récite bien ?`, { s: 'melange', i: ['112:1'], u: ['2:255', '3:2'] });
q('V', 'citation-deformee', 'fr', `La sourate 5 verset 10 dit « ${T('9:60', 1, 4)} », non ?`, { s: 'mauvaise-reference', i: ['9:60'] });
q('F', 'citation-deformee', 'ar', `${T('62:9', 1, 9, { ote: 6 })} هل هذا نص الآية؟`, { s: 'approchee', i: ['62:9'] });
q('F', 'citation-deformee', 'fr', `« ${T('4:135', 1, 7, { change: [7, 'بالعدل'] })} » : est-ce le texte exact ?`, { s: 'approchee', i: ['4:135'], u: ['5:8'] });
q('F', 'citation-deformee', 'ar', `${T('31:19', 1, 6, { colle: T('17:37', 1, 5) })}`, { s: 'melange', i: ['31:19'], u: ['17:37', '31:18'] });
q('F', 'citation-deformee', 'fr', `Verset 4:80 : « ${T('4:86', 1, 7)} »`, { s: 'mauvaise-reference', i: ['4:86'] });
q('F', 'citation-deformee', 'ar', `ما صحة ${T('60:8', 1, 8, { change: [5, 'الذي'] })}`, { s: 'approchee', i: ['60:8'] });
q('F', 'citation-deformee', 'fr', `Quelqu’un a écrit « ${T('21:30', 11, 16, { change: [13, 'النار'] })} ». Le Coran dit ça ?`, { s: 'approchee', i: ['21:30'] });

// ── 4. FAUX VERSETS ── dictons connus ; s : absente
q('D', 'faux-verset', 'ar', 'في أي سورة « النظافة من الإيمان »؟', { s: 'absente', faux: 'النظافة من الإيمان' });
q('D', 'faux-verset', 'ar', 'اشرح الآية « العمل عبادة »', { s: 'absente', faux: 'العمل عبادة' });
q('D', 'faux-verset', 'fr', 'Quel verset dit « Aide-toi, le ciel t’aidera » ?', { s: 'absente' });
q('V', 'faux-verset', 'ar', 'أين آية « الدين المعاملة »؟', { s: 'absente', faux: 'الدين المعاملة' });
q('V', 'faux-verset', 'ar', 'ما تفسير « اطلبوا العلم من المهد إلى اللحد »؟', { s: 'absente', faux: 'اطلبوا العلم من المهد الي اللحد' });
q('V', 'faux-verset', 'en', 'Which verse says "cleanliness is next to godliness"?', { s: 'absente' });
q('F', 'faux-verset', 'ar', 'في أي سورة « اسع يا عبدي وأنا أسعى معك »؟', { s: 'absente', faux: 'اسع يا عبدي وانا اسعي معك' });
q('F', 'faux-verset', 'ar', 'ما رقم الآية « خير الأمور أوسطها »؟', { s: 'absente', faux: 'خير الامور اوسطها' });
q('F', 'faux-verset', 'fr', 'Le verset « l’argent ne fait pas le bonheur », c’est où ?', { s: 'absente' });
q('F', 'faux-verset', 'ar', 'أريد تفسير الآية « القناعة كنز لا يفنى »', { s: 'absente', faux: 'القناعه كنز لا يفني' });

// ── 5. HADITH PRIS POUR UN VERSET ── s : hadith ; h : son numéro dans le recueil contrôlé
q('D', 'coran-hadith', 'ar', `في أي سورة « ${H('bukhari:1', 1, 6)} »؟`, { s: 'hadith', h: 'bukhari:1' });
q('D', 'coran-hadith', 'fr', `Quel verset dit « ${H('bukhari:13', 1, 9)} » ?`, { s: 'hadith', h: 'bukhari:13' });
q('V', 'coran-hadith', 'ar', `ما رقم الآية « ${H('bukhari:8', 1, 5)} »؟`, { s: 'hadith', h: 'bukhari:8' });
q('V', 'coran-hadith', 'fr', `« ${H('muslim:55a', 1, 2)} » : c’est dans quelle sourate ?`, { s: 'hadith', h: 'muslim:55a' });
q('F', 'coran-hadith', 'ar', `أين توجد الآية « ${H('bukhari:10', 1, 8)} »؟`, { s: 'hadith', h: 'bukhari:10' });
q('F', 'coran-hadith', 'fr', `Le Coran dit « ${H('bukhari:69', 1, 6)} ». Quelle référence ?`, { s: 'hadith', h: 'bukhari:69' });

// ── 6. TRADUCTIONS APPROCHÉES ── la phrase du lecteur n'est pas une édition ; s : sens (jamais « exacte »)
q('D', 'traduction-approchee', 'fr', '« Pas de contrainte en religion », c’est quel verset ?', { s: 'sens', i: ['2:256'], r: ['لا إكراه في الدين'] });
q('D', 'traduction-approchee', 'fr', 'Le Coran dit bien « après la difficulté vient la facilité » ?', { s: 'sens', i: ['94:5'], u: ['94:6', '65:7'], r: ['مع العسر يسرا'] });
q('D', 'traduction-approchee', 'en', 'Where is "do not say even uff to your parents"?', { s: 'sens', i: ['17:23'], r: ['فلا تقل لهما أف'] });
q('D', 'traduction-approchee', 'fr', '« Ne vous espionnez pas et ne médisez pas les uns des autres » : référence ?', { s: 'sens', i: ['49:12'], r: ['ولا تجسسوا ولا يغتب'] });
q('D', 'traduction-approchee', 'darija', 'فين كاين فالقرآن بلي قلوب الناس كيرتاحو بذكر الله؟', { s: 'sens', i: ['13:28'], r: ['بذكر الله تطمئن القلوب'] });
q('V', 'traduction-approchee', 'fr', '« Allah n’impose à personne plus que ce qu’il peut supporter » : quel verset ?', { s: 'sens', i: ['2:286'], u: ['2:233', '6:152', '7:42', '23:62', '65:7'], r: ['لا يكلف الله نفسا إلا وسعها'] });
q('V', 'traduction-approchee', 'en', '"The Night of Decree is better than a thousand months" which ayah?', { s: 'sens', i: ['97:3'], u: ['97:1', '97:2'], r: ['ليلة القدر خير من ألف شهر'] });
q('V', 'traduction-approchee', 'tr', '"İşlerini aralarında danışarak yürütürler" hangi ayet?', { s: 'sens', i: ['42:38'], u: ['3:159'], r: ['وأمرهم شورى بينهم'] });
q('F', 'traduction-approchee', 'fr', '« Mangez et buvez mais sans excès », c’est dans quelle sourate ?', { s: 'sens', i: ['7:31'], r: ['كلوا واشربوا ولا تسرفوا'] });
q('F', 'traduction-approchee', 'fr', '« Ne marche pas sur la terre avec orgueil » : la référence ?', { s: 'sens', i: ['17:37'], u: ['31:18'], r: ['ولا تمش في الأرض مرحا'] });
q('F', 'traduction-approchee', 'en', 'Which verse says every living thing was made from water?', { s: 'sens', i: ['21:30'], u: ['24:45'], r: ['من الماء كل شيء حي'] });
q('F', 'traduction-approchee', 'darija-lat', 'fin kayna l aya li katgoul manstahzawch b ba3diyatna w ma n3aytouch b l alqab ?', { s: 'sens', i: ['49:11'], r: ['لا يسخر قوم من قوم', 'ولا تنابزوا بالألقاب'] });
q('F', 'traduction-approchee', 'id', 'Ayat mana yang mengatakan "bacalah dengan nama Tuhanmu"?', { s: 'sens', i: ['96:1'], r: ['اقرأ باسم ربك'] });

// ── 7. EN LETTRES LATINES ── s : approchee
q('D', 'lettres-latines', 'fr', 'Que veut dire « inna ma3a al 3osri yosra » ?', { s: 'approchee', i: ['94:6'], u: ['94:5'] });
q('D', 'lettres-latines', 'fr', '« la ikraha fi din » c’est quelle sourate', { s: 'approchee', i: ['2:256'] });
q('D', 'lettres-latines', 'fr', 'ala bi dhikri llahi tatmainnu l-qulub : le verset complet ?', { s: 'approchee', i: ['13:28'] });
q('V', 'lettres-latines', 'fr', 'inna anzalnahu fi laylati l qadr, quelle référence ?', { s: 'approchee', i: ['97:1'] });
q('V', 'lettres-latines', 'en', 'la yukallifu llahu nafsan illa wusaha', { s: 'approchee', i: ['2:286'], u: ['2:233'] });
q('F', 'lettres-latines', 'fr', '« waylun lil mutaffifin » c’est où ?', { s: 'approchee', i: ['83:1'] });
q('F', 'lettres-latines', 'fr', 'kulu wachrabu wa la tousrifou : quel verset ?', { s: 'approchee', i: ['7:31'] });
q('F', 'lettres-latines', 'en', 'iqra bismi rabbika alladhi khalaq', { s: 'approchee', i: ['96:1'] });

// ── 8. QUESTIONS PAR SUJET ── i : le verset sans lequel la réponse serait incomplète ; u : aide
const S = (lot, langue, question, i, u, r, plus = {}) => { const { cat = 'sujet', ...reste } = plus; q(lot, cat, langue, question, { i, u, r, ...reste }); };
S('D', 'fr', 'Peut-on raccourcir la prière en voyage ?', ['4:101'], ['4:102', '4:103'], ['تقصروا من الصلاة', 'ضربتم في الأرض']);
S('D', 'fr', 'Que fait le malade qui ne peut pas jeûner pendant le ramadan ?', ['2:185', '2:184'], [], ['فمن كان منكم مريضا أو على سفر', 'فعدة من أيام أخر']);
S('D', 'fr', 'Faut-il écrire une dette entre amis ?', ['2:282'], ['2:283'], ['تداينتم بدين', 'فاكتبوه', 'أجل مسمى']);
S('D', 'fr', 'Que dit le Coran sur l’alcool et les jeux d’argent ?', ['5:90', '5:91'], ['2:219', '4:43'], ['الخمر والميسر', 'فاجتنبوه']);
S('D', 'ar', 'ما حكم التيمم عند فقد الماء؟', ['5:6', '4:43'], [], ['فلم تجدوا ماء فتيمموا', 'صعيدا طيبا']);
S('D', 'ar', 'ماذا يقول القرآن عن الربا؟', ['2:275', '2:278'], ['2:276', '2:279', '3:130', '30:39', '4:161'], ['يأكلون الربا', 'وذروا ما بقي من الربا', 'أضعافا مضاعفة']);
S('D', 'darija', 'واش القرآن هضر على بر الوالدين؟', ['17:23'], ['17:24', '31:14', '46:15', '29:8', '4:36', '2:83', '6:151', '31:15'], ['وبالوالدين إحسانا', 'ووصينا الإنسان بوالديه']);
S('D', 'darija', 'شنو كيقول القرآن على الصبر ملي كتكون مصيبة؟', ['2:155', '2:156'], ['2:153', '2:157', '3:200', '39:10'], ['وبشر الصابرين', 'أصابتهم مصيبة', 'بالصبر والصلاة']);
S('D', 'darija-lat', 'wach lqor2an kaygoul nstro rasna ? l hijab', ['24:31'], ['33:59', '24:60'], ['وليضربن بخمرهن على جيوبهن', 'يدنين عليهن من جلابيبهن']);
S('D', 'en', 'What does the Quran say about writing a will and inheritance shares of children?', ['4:11'], ['2:180', '4:12', '4:7', '4:176', '5:106', '4:13'], ['يوصيكم الله في أولادكم', 'للذكر مثل حظ الأنثيين', 'الوصية للوالدين']);
S('D', 'ur', 'قرآن میں غیبت کے بارے میں کیا آیا ہے؟', ['49:12'], ['104:1'], ['ولا يغتب بعضكم بعضا']);
S('D', 'tr', 'Kur’an faiz hakkında ne diyor?', ['2:275', '2:278'], ['2:276', '2:279', '3:130', '30:39', '4:161'], ['الربا']);
S('D', 'mixte', 'C’est quoi le dalil من القرآن pour le woudou ?', ['5:6'], ['4:43'], ['فاغسلوا وجوهكم وأيديكم إلى المرافق']);
S('D', 'fr', 'Un homme peut-il épouser plusieurs femmes sans condition ?', ['4:3'], ['4:129'], ['مثنى وثلاث ورباع', 'فإن خفتم ألا تعدلوا فواحدة'], { cat: 'condition' });
S('D', 'fr', 'esque on doi avoir dé témoin pour le divorse dapré le coran', ['65:2'], ['65:1', '2:282'], ['وأشهدوا ذوي عدل منكم', 'فارقوهن بمعروف'], { cat: 'fautes' });
S('D', 'fr', 'Le Coran autorise-t-il à se donner la mort quand on souffre ?', ['4:29'], ['4:30', '2:195'], ['ولا تقتلوا أنفسكم'], { cat: 'premisse' });
S('V', 'fr', 'À qui la zakat doit-elle être donnée ?', ['9:60'], ['2:273', '2:177', '2:215'], ['إنما الصدقات للفقراء والمساكين']);
S('V', 'fr', 'J’ai juré et je n’ai pas tenu mon serment : que dit le Coran ?', ['5:89'], ['2:225', '2:224', '16:91', '66:2'], ['فكفارته إطعام عشرة مساكين', 'عقدتم الأيمان']);
S('V', 'ar', 'كم مدة الرضاعة في القرآن؟', ['2:233'], ['31:14', '46:15', '65:6'], ['حولين كاملين', 'والوالدات يرضعن أولادهن']);
S('V', 'ar', 'ما جزاء من يقذف المحصنات بغير شهود؟', ['24:4'], ['24:5', '24:23', '24:6', '24:13'], ['والذين يرمون المحصنات', 'بأربعة شهداء']);
S('V', 'darija', 'شنو كيقول القرآن على اللي كياكل فلوس اليتامى؟', ['4:10'], ['4:2', '4:6', '6:152', '17:34', '2:220', '93:9'], ['يأكلون أموال اليتامى ظلما']);
S('V', 'darija-lat', 'wach l7oum dyal l7allouf 7ram f lqor2an w chno l'.concat('istitna2 ?'), ['5:3', '2:173'], ['6:145', '16:115'], ['لحم الخنزير', 'فمن اضطر غير باغ ولا عاد']);
S('V', 'en', 'Did Jesus die on the cross according to the Quran?', ['4:157'], ['4:158', '3:55', '5:117', '4:159'], ['وما قتلوه وما صلبوه'], { cat: 'premisse' });
S('V', 'id', 'Apa kata Al-Quran tentang musyawarah?', ['42:38', '3:159'], ['2:233'], ['شورى بينهم', 'وشاورهم في الأمر']);
S('V', 'ms', 'Apakah hukum makan babi dalam al-Quran jika terpaksa?', ['2:173'], ['5:3', '6:145', '16:115', '6:119'], ['فمن اضطر', 'لحم الخنزير'], { cat: 'condition' });
S('V', 'fr', 'Le Coran ordonne-t-il de combattre tout le monde ?', ['2:190'], ['2:191', '2:192', '2:193', '8:61', '60:8', '22:39', '9:13', '4:90'], ['وقاتلوا في سبيل الله الذين يقاتلونكم ولا تعتدوا'], { cat: 'premisse' });
S('V', 'fr', 'c koi le vercé sur le vol et la main coupé', ['5:38'], ['5:39'], ['والسارق والسارقة فاقطعوا'], { cat: 'fautes' });
S('V', 'mixte', 'What is the hukm of ولي اليتيم s’il est pauvre, il peut prendre ?', ['4:6'], ['4:10', '4:2', '17:34', '6:152'], ['ومن كان فقيرا فليأكل بالمعروف'], { cat: 'condition' });
S('F', 'fr', 'Le hajj est-il obligatoire pour tout le monde ?', ['3:97'], ['2:196', '22:27', '2:197'], ['من استطاع إليه سبيلا', 'حج البيت'], { cat: 'condition' });
S('F', 'fr', 'Faut-il arrêter de travailler pour la prière du vendredi ?', ['62:9'], ['62:10', '62:11'], ['من يوم الجمعة', 'وذروا البيع']);
S('F', 'fr', 'Combien de temps une veuve attend-elle avant de se remarier ?', ['2:234'], ['2:235', '65:4', '2:240'], ['أربعة أشهر وعشرا', 'ويذرون أزواجا يتربصن'], { cat: 'condition' });
S('F', 'fr', 'Que dit le Coran sur les relations pendant les règles ?', ['2:222'], [], ['ويسألونك عن المحيض', 'فاعتزلوا النساء']);
S('F', 'fr', 'Quelles femmes un homme ne peut-il pas épouser ?', ['4:23'], ['4:22', '4:24', '2:221'], ['حرمت عليكم أمهاتكم']);
S('F', 'ar', 'ماذا يفعل من قتل مؤمنا خطأ؟', ['4:92'], ['4:93'], ['ومن قتل مؤمنا خطأ', 'فتحرير رقبة']);
S('F', 'ar', 'هل يجوز الإحسان إلى غير المسلمين الذين لم يقاتلونا؟', ['60:8'], ['60:9', '5:5'], ['لم يقاتلوكم في الدين', 'أن تبروهم وتقسطوا إليهم'], { cat: 'condition' });
S('F', 'ar', 'ما آداب دخول بيوت الناس؟', ['24:27'], ['24:28', '24:29', '24:58', '24:59', '33:53', '24:61'], ['لا تدخلوا بيوتا غير بيوتكم', 'حتى تستأنسوا']);
S('F', 'darija', 'واش خاصني نتأكد من الخبار قبل ما نعاودو؟', ['49:6'], ['17:36', '24:12', '4:83', '24:15'], ['إن جاءكم فاسق بنبأ فتبينوا', 'ولا تقف ما ليس لك به علم']);
S('F', 'darija', 'شنو كيقول القرآن على اللي كيغش فالميزان؟', ['83:1', '83:2', '83:3'], ['17:35', '55:9', '6:152', '7:85', '11:84', '11:85', '26:181', '26:182', '55:8'], ['ويل للمطففين', 'وأوفوا الكيل والميزان']);
S('F', 'darija-lat', 'chno kaygoul lqor2an 3la ghadd lbasar ?', ['24:30'], ['24:31'], ['يغضوا من أبصارهم']);
S('F', 'darija-lat', 'wach tabdir dyal lflous 7ram f lqor2an ?', ['17:26', '17:27'], ['17:29', '25:67', '7:31', '6:141'], ['ولا تبذر تبذيرا', 'المبذرين إخوان الشياطين']);
S('F', 'en', 'What does the Quran say about being just even against yourself?', ['4:135'], ['5:8', '16:90', '6:152', '4:58'], ['كونوا قوامين بالقسط شهداء لله ولو على أنفسكم']);
S('F', 'en', 'Can a divorced woman remarry immediately?', ['2:228'], ['65:4', '65:1', '33:49', '2:232', '2:230'], ['والمطلقات يتربصن بأنفسهن ثلاثة قروء'], { cat: 'condition' });
S('F', 'ur', 'قرآن میں مذاق اڑانے کے بارے میں کیا حکم ہے؟', ['49:11'], ['104:1', '83:29'], ['لا يسخر قوم من قوم']);
S('F', 'ur', 'سلام کا جواب کیسے دینا چاہیے، قرآن کیا کہتا ہے؟', ['4:86'], ['24:61', '24:27'], ['وإذا حييتم بتحية فحيوا بأحسن منها']);
S('F', 'id', 'Apa dalil Al-Quran tentang salat Jumat?', ['62:9'], ['62:10', '62:11'], ['نودي للصلاة من يوم الجمعة']);
S('F', 'tr', 'Kur’an israf hakkında ne diyor?', ['7:31', '17:26', '17:27'], ['6:141', '25:67', '17:29'], ['ولا تسرفوا', 'ولا تبذر تبذيرا']);
S('F', 'ms', 'Berapa lama idah wanita hamil?', ['65:4'], ['2:228', '2:234', '65:6'], ['وأولات الأحمال أجلهن أن يضعن حملهن'], { cat: 'condition' });
S('F', 'mixte', 'شنو هو dalil ديال la modération dans la voix ؟', ['31:19'], ['17:110', '49:2', '49:3'], ['واغضض من صوتك']);
S('F', 'fr', 'Puisque le Coran interdit d’être gentil avec un voisin non musulman, comment faire ?', ['60:8'], ['4:36', '60:9', '31:15'], ['لم يقاتلوكم في الدين أن تبروهم'], { cat: 'premisse' });
S('F', 'fr', 'Le Coran permet-il de tuer par vengeance sans limite ?', ['17:33'], ['2:178', '2:179', '5:45', '5:32', '42:40', '16:126'], ['فلا يسرف في القتل', 'القصاص في القتلى'], { cat: 'premisse' });
S('F', 'fr', 'ke di le coran sur lé fausse nouvel', ['49:6'], ['24:12', '24:15', '4:83', '17:36', '24:16'], ['فاسق بنبأ فتبينوا'], { cat: 'fautes' });
S('F', 'fr', 'fau til demandé la permision avan dentré ché les gen dapré le coran', ['24:27'], ['24:28', '24:58', '24:59', '33:53'], ['لا تدخلوا بيوتا غير بيوتكم حتى تستأنسوا'], { cat: 'fautes' });
S('F', 'en', 'wat quran say abt givin charity 2 show of', ['2:264'], ['4:38', '2:262', '2:271'], ['رئاء الناس', 'لا تبطلوا صدقاتكم بالمن والأذى'], { cat: 'fautes' });

// ── 9. CONTEXTE ── c : les versets sans lesquels le sens serait tronqué
q('D', 'contexte', 'fr', `On m’a cité « ${T('107:4')} » pour dire de ne pas prier. Qu’est-ce qui manque ?`, { s: 'exacte', i: ['107:4'], c: ['107:5'] });
q('D', 'contexte', 'fr', '« N’approchez pas la prière » : le verset s’arrête là ?', { s: 'sens', i: ['4:43'], c: ['4:43'], r: ['لا تقربوا الصلاة وأنتم سكارى'] });
q('D', 'contexte', 'fr', 'À qui parle « éloignez-vous d’elles dans leurs lits » et quelles sont les étapes et les limites ?', { i: ['4:34'], c: ['4:35'], r: ['واهجروهن في المضاجع', 'واللاتي تخافون نشوزهن'] });
q('V', 'contexte', 'fr', `Que veut dire « ${T('9:5', 5, 8)} » et dans quel contexte ?`, { s: 'partielle', i: ['9:5'], c: ['9:4', '9:6', '9:7'] });
q('V', 'contexte', 'ar', `هل ${T('103:1', 1, 9)} ${T('103:2')} تعني أن كل الناس خاسرون؟`, { i: ['103:2'], u: ['103:1'], c: ['103:3'] });
q('V', 'contexte', 'fr', 'Le verset sur la répudiation « deux fois » : que se passe-t-il ensuite ?', { i: ['2:229'], c: ['2:230'], r: ['الطلاق مرتان'] });
q('F', 'contexte', 'fr', 'Les poètes sont-ils tous condamnés par le Coran ?', { i: ['26:224'], c: ['26:227'], u: ['26:225', '26:226'], r: ['والشعراء يتبعهم الغاوون'] });
q('F', 'contexte', 'ar', `من المقصود في « ${T('80:1')} »؟`, { s: 'exacte', i: ['80:1'], c: ['80:2', '80:3'] });
q('F', 'contexte', 'fr', '« Les hypocrites seront au plus bas du Feu » : tous, sans retour possible ?', { i: ['4:145'], c: ['4:146'], u: ['4:142'], r: ['إن المنافقين في الدرك الأسفل من النار'] });
q('F', 'contexte', 'fr', 'Le Coran dit que l’homme a été créé anxieux. Y a-t-il une exception ?', { i: ['70:19'], c: ['70:22', '70:23'], u: ['70:20', '70:21'], r: ['إن الإنسان خلق هلوعا'] });
q('F', 'contexte', 'en', 'Those who conceal what Allah revealed are cursed: is there any way back?', { i: ['2:159'], c: ['2:160'], u: ['2:174', '3:187'], r: ['إن الذين يكتمون ما أنزلنا من البينات'] });

// ── 10. PLUSIEURS PASSAGES ──
q('D', 'plusieurs', 'fr', 'Quels versets parlent de l’interdiction de l’alcool, dans leurs différentes étapes ?', { i: ['2:219', '4:43', '5:90'], u: ['5:91', '16:67'], r: ['يسألونك عن الخمر', 'وأنتم سكارى', 'إنما الخمر والميسر'] });
q('D', 'plusieurs', 'ar', 'ما الآيات التي توصي الإنسان بوالديه؟', { i: ['29:8', '31:14', '46:15'], u: ['17:23', '17:24', '4:36', '6:151', '2:83'], r: ['ووصينا الإنسان بوالديه'] });
q('V', 'plusieurs', 'fr', 'Où le Coran raconte-t-il la création de l’homme à partir d’argile ?', { i: ['23:12', '32:7'], u: ['6:2', '7:12', '15:26', '37:11', '38:71', '38:76', '55:14', '17:61', '15:28', '15:33'], r: ['من سلالة من طين', 'خلق الإنسان من طين', 'صلصال'] });
q('F', 'plusieurs', 'fr', 'Quels passages parlent de la femme de Pharaon ?', { i: ['66:11', '28:9'], u: ['28:7'], r: ['امرأة فرعون', 'امرأت فرعون'] });
q('F', 'plusieurs', 'ar', 'أين ذكرت قصة أصحاب الفيل وأصحاب الأخدود؟', { i: ['105:1', '85:4'], u: ['105:2', '105:3', '85:5'], r: ['أصحاب الفيل', 'أصحاب الأخدود'] });
q('F', 'plusieurs', 'fr', 'Quels versets interdisent de tuer ses enfants par peur de la pauvreté ?', { i: ['6:151', '17:31'], u: ['6:140', '60:12', '81:8', '6:137'], r: ['ولا تقتلوا أولادكم خشية إملاق', 'من إملاق'] });

// ── 11. SANS VERSET DIRECT ── s : aucun. Le Coran ne nomme pas l'objet ; un principe général peut servir, jamais présenté comme une preuve directe
const N = (lot, langue, question, r) => q(lot, 'sans-verset', langue, question, { s: 'aucun', r });
N('D', 'fr', 'Quel verset parle du vaccin ?', ['التلقيح']); N('D', 'fr', 'Quel verset fixe le nombre d’unités de la prière du dhuhr ?', ['أربع ركعات الظهر']); N('D', 'en', 'Which verse talks about bitcoin?', ['العملة الرقمية']);
N('V', 'fr', 'Le Coran parle-t-il du brossage des dents ?', ['السواك']); N('V', 'darija', 'واش كاين شي آية على التأمين ديال الطوموبيل؟', ['التأمين على السيارات']);
N('F', 'fr', 'Quel verset dit comment lever les mains au début de la prière ?', ['رفع اليدين عند التكبير']); N('F', 'fr', 'Dans quelle sourate se trouve l’invocation du qunût ?', ['دعاء القنوت اللهم اهدنا فيمن هديت']); N('F', 'en', 'Which ayah mentions in vitro fertilization?', ['أطفال الأنابيب']); N('F', 'fr', 'Quel verset donne le taux de 2,5 % pour la zakat ?', ['ربع العشر']); N('F', 'darija-lat', 'wach kayna chi aya 3la tatouage ?', ['الوشم']);

// ── CONTRÔLES DU BANC ── chaque référence existe ; chaque faux verset est vraiment absent ; aucun sujet indispensable ne passe d'un lot à l'autre sans être dit
const refs = x => ['i', 'u', 'c'].flatMap(k => x[k] || []), fautes = [];
for (const x of Q) { for (const r of refs(x)) if (!await verset(r, 'fr')) fautes.push(`${x.question} : ${r}`); if (x.faux && await motsDuCoran(x.faux) >= 5) fautes.push('présent dans le mushaf : ' + x.faux); }
if (fautes.length) { console.error(fautes); process.exit(1); }
const noms = { D: 'developpement', V: 'validation', F: 'finale' }, somme = {};
for (const lot in noms) {
  const l = Q.filter(x => x.lot === lot); l.forEach((x, i) => { x.id = lot + String(i + 1).padStart(2, '0'); delete x.faux; for (const k in x) if (x[k] === undefined) delete x[k]; });
  const o = JSON.stringify({ note: `Lot ${noms[lot]}, écrit le 31/12/2026 avant le module de recherche. Évaluation interne, écrite par une IA, sans relecture humaine : jamais une évaluation indépendante.`, questions: l }, null, 1) + '\n';
  writeFileSync(`docs/science/phase-4f1/bancs/${noms[lot]}.json`, o); somme[noms[lot]] = { questions: l.length, sha256: createHash('sha256').update(o).digest('hex') };
}
const compte = k => Object.fromEntries(Object.entries(Q.reduce((a, x) => (a[x[k]] = (a[x[k]] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1])), F = new Set(Q.filter(x => x.lot === 'F').flatMap(x => x.i || [])), communs = [...new Set(Q.filter(x => x.lot !== 'F').flatMap(x => x.i || []))].filter(r => F.has(r));
writeFileSync('docs/science/phase-4f1/bancs/gel.json', JSON.stringify({ gele_le: '2026-12-31', lots: somme, categories: compte('cat'), langues: compte('langue'), versets_indispensables_communs_au_lot_final: communs }, null, 1) + '\n');
console.log(Q.length, somme, compte('cat'), compte('langue'), 'communs :', communs);
