// api/_integrite.js — Le sens tient-il encore quand une phrase part, est réécrite ou traduite ? Programme seul, sans IA et sans dépense.
// Chaque phrase connaît celles dont elle dépend, par leur numéro. Après chaque changement, on vérifie que ce qui reste parle toujours de la même chose.
// Les mots des 20 langues servent à reconnaître un lien ; la décision, elle, se prend sur les numéros. Listes écrites par IA, sans relecture humaine.
import * as X from './_lexique.js';
const { plat, voit } = X, REPERES = /\[\[\s*([^\]\n]*?)\s*\]\]/g;
const net = s => (plat(s.replace(REPERES, ' ').replace(/[\u2066-\u2069*_>#]/g, '')).replace(/[’‘ʼ']/g, '').replace(/\s+/g, ' ').trim() + ' ');
// Un motif passe par la même forme que le texte, sans toucher à ses signes de recherche
const px = x => x.split(/(\\p\{\w\}|\\.)/).map((y, i) => (i % 2 ? y : plat(y))).join('');
const fin = '(?![\\p{L}\\p{M}])', mot = x => x.split('|').map(y => y + fin).join('|');
// Une table par langue : « il » est un pronom en français et un article en italien. Sans langue connue, le français.
const tete = d => (d ? '^(?:[\\s•-]|\\d+[.)] )*' : '(?<![\\p{L}\\p{M}])');
const parLangue = (o, debut, entier = true) => { const t = {}; for (const [k, v] of Object.entries(o)) for (const l of k.split(' ')) t[l] = new RegExp((debut || !/^(?:ar|ur|fa|bn|hi|zh)/.test(l) ? tete(debut) : '') + '(?:' + px(entier && !/^(?:ur|fa|bn|hi|zh|ar)/.test(l) ? mot2(v) : v) + ')', 'u'); return (s, lang) => (t[lang] || t[(lang || 'fr').split('-')[0]] || t.fr).exec(s); };
const mot2 = v => `(?:${v})${fin}`;

// ── CE QUI RENVOIE AILLEURS ──
const CHOSES = { fr: 'recits?|hadiths?|versions?|variantes?|lectures?|avis|opinions?|paroles?|formulations?|interpretations?|explications?|positions?|jugements?|affirmations?', en: 'reports?|hadiths?|narrations?|versions?|variants?|readings?|views?|opinions?|statements?|wordings?|interpretations?|explanations?|positions?|rulings?', es: 'relatos?|hadiz|hadices|narracion(?:es)?|version(?:es)?|opinion(?:es)?|dichos?|interpretacion(?:es)?|posicion(?:es)?', pt: 'relatos?|hadiths?|hadices|narrac(?:ao|oes)|versao|versoes|opiniao|opinioes|posicao|posicoes|ditos?', id: 'riwayat|hadis|hadits|hadith|pendapat|versi|pandangan', tr: 'rivayet\\p{L}*|hadis\\p{L}*|gorus\\p{L}*|soz\\p{L}*', sw: 'riwaya|hadithi|kauli|maoni|rai', ha: 'ruwaya|hadisi|hadisin|raayi|magana', ru: 'рассказ\\p{L}*|хадис\\p{L}*|мнени\\p{L}*|верси\\p{L}*|предани\\p{L}*|сообщени\\p{L}*', de: 'berichte?s?|hadithe?|uberlieferung(?:en)?|version(?:en)?|meinung(?:en)?|ansicht(?:en)?|aussagen?', nl: 'verhaal|verhalen|hadith|overlevering(?:en)?|versies?|mening(?:en)?|standpunt(?:en)?', it: 'raccont[oi]|hadith|narrazion[ei]|version[ei]|opinion[ei]|parer[ei]|dett[oi]', ar: '(?:ال)?(?:حديث|رواية|قول|راي|خبر|اثر|لفظ|مذهب)', ur: '(?:روايت|حديث|قول|راي|موقف)', fa: '(?:روايت|حديث|قول|نظر|ديدگاه)', bn: '(?:বর্ণনা|হাদিস|হাদীস|মত|উক্তি)', hi: '(?:रिवायत|हदीस|राय|क़ौल|मत)', zh: '(?:传述|傳述|圣训|聖訓|观点|觀點|主张|主張|说法|說法|意见|意見)(?!人|者)' }; CHOSES.ms = CHOSES.id;
const PERS = { fr: '|ecoles?|savants?|transmetteurs?', en: '|schools?|scholars?', es: '|escuelas?|sabios?', pt: '|escolas?|sabios?', id: '|mazhab|ulama', ms: '|mazhab|ulama', tr: '|mezhep\\p{L}*|alim\\p{L}*', ru: '|школ\\p{L}*|учен\\p{L}*', de: '|schulen?|gelehrten?', nl: '|scholen|school|geleerden?', it: '|scuol[ae]|sapient[ei]' };
const chose = parLangue(CHOSES), CE = { fr: 'cet?|cette|ces|(?:un|une|de) telle?s?', en: 'this|that|these|those|such an?|such', es: 'est[aeo]s?|es[ae]s?', pt: 'est[aes]+|ess[aes]+|dest[ae]s?|dess[ae]s?', tr: 'bu', ha: 'wannan|wadannan', ru: 'эт\\p{L}+', de: 'dies(?:e|er|es|en|em)?', nl: 'dit|deze|dat|die', it: 'quest[aeio]|quell[aeio]' };
// « … jugent ce récit faible » : le renvoi est au milieu
const milieu = parLangue({ ...Object.fromEntries(Object.entries(CE).map(([l, c]) => [l, `(?:${c}) (?:deux |meme |memes |two |same )?(?:${CHOSES[l]}${PERS[l] || ''})`])), 'id ms': `(?:${CHOSES.id}|mazhab) (?:ini|itu|tersebut)`, sw: `(?:${CHOSES.sw}) (?:hii|hiyo|haya|hayo|hizi)`, ar: `(?:هذا|هذه|ذلك|تلك|هذين) ${CHOSES.ar}`, ur: `(?:اس|ان|یہ) ${CHOSES.ur}`, fa: `(?:این|آن) ${CHOSES.fa}`, bn: `(?:এই|ওই|সেই) ${CHOSES.bn}`, hi: `(?:इस|यह|इन|ये) ${CHOSES.hi}`, zh: `[这這该該此](?:段|个|個|条|條|则|則|种|種)?${CHOSES.zh}` });
// « Le Compagnon visait… », « La différence tient à… » : un nom défini, sans complément, a été présenté avant
const SUITE = '(?! (?:d|de|du|des|qui|que|selon|sur|entre|parmi|dit |of|that|which|about|between|on|del|do|da|dos|que|sobre|entre|di|della|dello|tra|van|von|der|des|uber|zwischen|over|tussen)(?:$| )|(?: d[aeiou])|\\s*[;.,:]*\\s*$)';
const defini = parLangue({ fr: `(?:l[ea]s? |l)(?:memes? )?(?:${CHOSES.fr}|compagnons?|savants?|imams?|auteurs?|juristes?|transmetteurs?|ecoles?|differences?|divergences?|desaccords?|raisons?|causes?|consequences?|exceptions?|comparaisons?)${fin}${SUITE}|entre les deux|verdict`, en: `the (?:same )?(?:${CHOSES.en}|companions?|scholars?|imams?|authors?|jurists?|schools?|difference|disagreement|reason|cause|exception)${fin}${SUITE}|between the two`, es: `(?:el|la|l[oa]s) (?:mism[oa]s? )?(?:${CHOSES.es}|companero|sabio|imam|autor|jurista|escuela|diferencia|razon)${fin}${SUITE}`, pt: `(?:o|a|os|as) (?:mesm[oa]s? )?(?:${CHOSES.pt}|companheiro|sabio|imame?|autor|jurista|escola|diferenca|razao)${fin}${SUITE}`, it: `(?:il |la |lo |i |le |gli |l)(?:stess[oa] )?(?:${CHOSES.it}|compagno|sapiente|imam|autore|giurista|scuola|differenza|ragione)${fin}${SUITE}`, de: `(?:der|die|das|de[rn]selben?) (?:${CHOSES.de}|gefahrte|gelehrte|imam|autor|schule|unterschied|grund)${fin}${SUITE}`, nl: `(?:de|het|dezelfde|hetzelfde) (?:${CHOSES.nl}|metgezel|geleerde|imam|auteur|school|verschil|reden)${fin}${SUITE}`, ar: 'و?(?:الحديث|الرواية|الخبر|الامام|الصحابي|الفرق|السبب) (?:ضعيف|صحيح|حسن|هو|هنا|قال|يرى|في ذلك)' , ur: '(?:حدیث|روایت|امام) (?:ضعیف|صحیح)', 'id ms': `(?:${CHOSES.id}|imam|perbedaannya|perbezaannya|alasannya) (?:lemah|sahih|sama)|perbedaannya|perbezaannya|alasannya`, fa: '(?:حدیث|روایت) (?:ضعیف|صحیح)', bn: '(?:হাদিসটি|বর্ণনাটি)', hi: '(?:रिवायत|हदीस) (?:कमज़ोर|सहीह)', zh: '该|此|其', tr: 'aralar[ıi]ndaki fark|ayn[ıi] alim', ru: '(?:разница|тот же ученый|рассказ слаб\\p{L}*|хадис слаб\\p{L}*)', sw: 'tofauti yao|mwanazuoni huyo', ha: 'bambancin|malamin nan' }, true, false);
// L'app parle d'elle-même : « cette réponse n'est pas une fatwa » ne renvoie à rien d'autre
const soi = parLangue({ fr: 'cette (?:reponse|application|page)|ces textes consultes|ce (?:resume|message)', en: 'this (?:answer|response|app|summary)', es: 'esta (?:respuesta|aplicacion)', pt: 'esta (?:resposta|aplicacao)', 'id ms': 'jawaban ini|jawapan ini', tr: 'bu (?:cevap|yan[ıi]t|uygulama)', sw: 'jibu hili', ha: 'wannan amsa', ru: 'этот ответ', de: 'diese antwort', nl: 'dit antwoord', it: 'questa risposta', ar: 'هذا الجواب|هذه الاجابة', ur: 'یہ جواب', fa: 'این پاسخ', bn: 'এই উত্তর', hi: 'यह उत्तर|यह जवाब', zh: '[本这這](?:个|個)?回答' }, true);
// « je ne l'ai pas trouvé », « l'auteur y ajoute », « ce dernier », « contrairement au précédent », où qu'ils soient
const ailleurs = parLangue({ fr: '(?:je|nous|on) (?:ne )?(?:lai|lavons|la|les ai|le trouve|la trouve) pas|ne (?:le|la|les) (?:contien\\p{L}*|confirm\\p{L}*|mentionn\\p{L}*|rapport\\p{L}*|cit\\p{L}*)|y (?:ajoute|dit|ecrit|precise|explique)|ce dernier|cette derniere|ces derni\\p{L}+|(?:au|du|le|la) precedente?|celui-ci|celle-ci|ceux-ci|en (?:tirer|deduire|conclure|resulte|decoule|deduit|conclut)', en: '(?:did not|could not|cannot|have not) (?:find|found|verify) (?:it|them)|the latter|the former|the previous one', es: 'este ultimo|esta ultima|al anterior|no l[ao] (?:he )?encontr\\p{L}+', pt: 'este ultimo|esta ultima|nao [ao] encontrei|ao anterior', 'id ms': 'yang terakhir ini|yang sebelumnya|tidak menemukannya', tr: 'sonuncusu|oncekin\\p{L}+|onu bulamad\\p{L}+', sw: 'ya mwisho hii|sikuipata', ha: 'na karshen nan|ban same shi ba', ru: 'последн\\p{L}+ из них|в отличие от предыдущ\\p{L}+|я (?:его|ее) не наш\\p{L}+', de: 'der letztere|letztere\\p{L}?|dem vorherigen|(?:habe|konnte) (?:ihn|sie|es) nicht', nl: '(?:de )?laatstgenoemde|heb (?:het|die|hem) niet gevonden', it: 'questultimo|al precedente|non l(?:ho|a ho) trovat[oa]', ar: 'هذا الاخير|هذه الاخيرة|بخلاف السابق|لم اجده|لم اجدها|(?:و|ف)?(?:قد )?(?:ضعف|صحح|حسن|انكر|رد)(?:ه|ها|وه|وها)(?= |$)', ur: 'مؤخر الذکر|وہ مجھے نہیں ملی', fa: 'مورد اخیر|آن را نیافتم', bn: 'শেষোক্ত|এটি খুঁজে পাইনি', hi: 'आख़िरी वाला|यह मुझे नहीं मिली', zh: '后者|後者|前者|没有找到它|沒有找到它' });
const rang = parLangue({ fr: '(?:mais |et |or |quant au )?(?:l[ea] |au )(?:second|seconde|deuxieme|troisieme|quatrieme)|lautre|l[ea] derniere? (?:est|a|ne|nest|avis|recit|hadith)', en: '(?:but |and )?the (?:second|third|fourth|other|last)', es: '(?:el|la|lo) (?:segund[ao]|tercer[ao]?|otr[oa]|ultim[ao])', pt: '(?:o|a) (?:segund[ao]|terceir[ao]|outr[oa]|ultim[ao])', 'id ms': 'yang (?:kedua|ketiga|keempat|lain|terakhir)', tr: '(?:ikinci|ucuncu|diger|oteki|sonuncu)\\p{L}*', sw: '(?:ya|la|wa|cha) (?:pili|tatu|nne|mwisho)', ha: '(?:na|ta) (?:biyu|uku|karshe)', ru: '(?:втор|треть|последн)\\p{L}*', de: '(?:der|die|das) (?:zweite|dritte|andere|letzte)', nl: '(?:het|de) (?:tweede|derde|andere|laatste)', it: '(?:il|la) (?:second[oa]|terz[oa]|ultim[oa])|laltr[oa]', ar: 'و?ال(?:ثاني|ثالث|رابع|اخر |اخير)', ur: 'دوسر[ىےا]|تيسر[ىےا]', fa: 'دومی|سومی|دیگری', bn: 'দ্বিতীয়|তৃতীয়', hi: 'दूसर|तीसर', zh: '第二|第三|另一者' }, true);
const deux = parLangue({ fr: `(?:ces|les) deux(?: premiers| derniers)?(?: (?:${CHOSES.fr}|savants|ecoles))?|tous (?:les )?deux|toutes (?:les )?deux`, en: 'both|these two|the two', es: 'ambos|ambas|l[oa]s dos', pt: 'ambos|ambas|os dois|as duas', id: 'keduanya', ms: 'keduanya|kedua-dua', tr: 'her iki|her ikisi|ikisi de', sw: 'zote mbili|wote wawili', ha: 'duka biyu|dukansu', ru: 'оба|обе', de: 'beide', nl: 'beide|allebei', it: 'entramb[ie]', ar: 'كلاهما|هذان|هاتان', ur: 'دونوں', fa: 'هر دو', bn: 'উভয়', hi: 'दोनों', zh: '两者|兩者|二者|这两|這兩' });
// Le mot qui rattache une précision à la règle d'avant. FERME : sans elle, la phrase ne veut plus rien dire. SOUPLE : le mot peut partir, la phrase tient seule.
const ferme = parLangue({ fr: 'sauf|excepte|hormis|a lexception|a condition|pourvu|a defaut|a moins|seulement si|uniquement si', en: 'except|unless|provided|only if|failing that', es: 'excepto|salvo|a menos|a condicion|siempre que', pt: 'exceto|salvo|a menos|desde que', 'id ms': 'kecuali|dengan syarat|melainkan', tr: 'haric|yaln[ıi]zca', sw: 'isipokuwa|ila|kwa sharti', ha: 'sai dai idan|in ban da', ru: 'кроме|за исключением|при условии', de: 'au(?:ss|ß)er|es sei denn|vorausgesetzt', nl: 'behalve|tenzij|mits', it: 'eccetto|tranne|a meno|a condizione', ar: 'الا |بشرط|ما لم|سوي ', ur: 'سوائے|بشرطیکہ', fa: 'مگر اینکه|به شرط|جز ', bn: 'ব্যতীত|ছাড়া|যদি না', hi: 'सिवाय|बशर्ते', zh: '除非|除了|只要|只有' }, true);
const souple = parLangue({ fr: 'mais|toutefois|cependant|neanmoins|pourtant|or|en revanche|par contre', en: 'but|however|nevertheless|yet|on the other hand', es: 'pero|sin embargo|no obstante|en cambio', pt: 'mas|no entanto|porem|contudo|todavia', id: 'namun|tetapi|akan tetapi', ms: 'namun|tetapi|akan tetapi|walau bagaimanapun|walaupun demikian', tr: 'ancak|fakat|ama|bununla birlikte|ne var ki', sw: 'hata hivyo|lakini', ha: 'amma|sai dai|duk da haka', ru: 'однако|но|тем не менее|зато', de: 'allerdings|aber|jedoch|dennoch|doch|hingegen', nl: 'echter|maar|toch|niettemin', it: 'tuttavia|ma|pero', ar: 'ولكن|لكن|غير ان|بيد ان|ومع ذلك', ur: 'البتہ|لیکن|مگر|تاہم', fa: 'با این حال|اما|ولی|البته', bn: 'তবে|কিন্তু', hi: 'लेकिन|मगर|परंतु|हालाँकि', zh: '但是|但|然而|不过|不過' }, true);
const donc = parLangue({ fr: 'donc|ainsi|par consequent|en consequence|en conclusion|en resume|cest pourquoi|des lors|bref', en: 'therefore|thus|hence|so|consequently|in conclusion|in short', es: 'por lo tanto|por tanto|por consiguiente|asi que|asi|en resumen|en conclusion', pt: 'portanto|por isso|assim|logo|em resumo|em conclusao', id: 'oleh karena itu|oleh sebab itu|jadi|dengan demikian|maka', ms: 'oleh itu|oleh sebab itu|jadi|dengan demikian|maka', tr: 'dolay[ıi]s[ıi]yla|bu nedenle|oyleyse|o halde|sonuc olarak', sw: 'kwa hiyo|kwa hivyo|hivyo|kwa ufupi', ha: 'saboda haka|don haka|a takaice', ru: 'следовательно|поэтому|итак|таким образом|значит', de: 'daher|deshalb|also|folglich|somit|zusammenfassend', nl: 'daarom|dus|bijgevolg|kortom|samenvattend', it: 'quindi|dunque|pertanto|percio|in sintesi|in conclusione', ar: 'اذن|لذلك|ولذلك|وبالتالي|وعليه|والخلاصة', ur: 'لہٰذا|چنانچہ|اس لیے|پس ', fa: 'بنابراین|پس |در نتیجه|از این رو', bn: 'অতএব|সুতরাং|তাই ', hi: 'इसलिए|अतः|लिहाज़ा', zh: '因此|所以|于是|於是|总之|總之' }, true);
// Une phrase qui borne ou réfute ce qui précède, même sans mot de liaison
const borne = parLangue({ fr: 'ne vaut que|ne valent que|ne sapplique qu\\p{L}*|ne concerne que|nest vrai que|est fausse?|est refute|est rejete|est errone|est dispense|nest permis que|excepte|seuls?|autrement|ne sapplique(?:nt)? pas|pour cela|linverse|au contraire|ne (?:le|la|les) (?:suit|suivent|retient|retiennent|accepte|acceptent|partage|partagent) pas|(?:le |la )?(?:conteste|contredi|rejette|refute|refuse)\\p{L}*|en est prive|na pas ete retenue?', en: 'only applies|applies only|is false|is wrong|is refuted|is rejected|is exempt|does not apply|do not apply|otherwise|the opposite|on the contrary|disagrees?|rejects?|disputes?|not accepted|for this to', es: 'solo se aplica|es falso|no se aplica|lo contrario|al contrario|rechaza\\p{L}*', pt: 'so se aplica|e falso|nao se aplica|o contrario|rejeita\\p{L}*', 'id ms': 'hanya berlaku|dikecualikan|hanya terpakai|tidak berlaku|tidak terpakai|sebaliknya|menolak', tr: 'yaln[ıi]z\\p{L}* gecerli\\p{L}*|muaft[ıi]r', sw: 'inahusu tu|amesamehewa', ha: 'ya shafi kawai|an yafe', ru: 'только для|неверно|не относится|напротив|отверга\\p{L}*|освобожд\\p{L}*', de: 'gilt nur|ist falsch|ist befreit|gilt nicht|im gegenteil|lehnt\\p{L}* ab', nl: 'geldt alleen|is onjuist|is vrijgesteld|geldt niet|integendeel|verwerpt', it: 'vale solo|e falso|esentat[oa]|non si applica|al contrario|respinge', ar: 'لا يصح الا|باطل|مردود|معفو|لا ينطبق|لا يشمل|بخلاف|خالف|وردوا|بالعكس', ur: 'مستثنیٰ|غلط ہے', fa: 'معاف|نادرست', bn: 'ব্যতিক্রম', hi: 'छूट', zh: '免除|仅限|僅限' });
// « Trois conditions : », « sauf : » : la liste annoncée doit être entière
const compte = parLangue({ fr: 'deux|trois|quatre|cinq|six|sept|huit|dix|[2-9]', en: 'two|three|four|five|six|seven|eight|[2-9]', es: 'dos|tres|cuatro|cinco|seis|[2-9]', pt: 'dois|duas|tres|quatro|cinco|seis|[2-9]', 'id ms': 'dua|tiga|empat|lima|enam|[2-9]', tr: 'iki|uc|dort|bes|alt[ıi]|[2-9]', sw: 'mbili|tatu|nne|tano|wawili|watatu|[2-9]', ha: 'biyu|uku|hudu|biyar|[2-9]', ru: 'два|две|три|четыре|пять|шесть|[2-9]', de: 'zwei|drei|vier|funf|sechs|[2-9]', nl: 'twee|drie|vier|vijf|zes|[2-9]', it: 'due|tre|quattro|cinque|sei|[2-9]', ar: 'ثلاث|اربع|خمس|قولان|شرطان|نوعان|قسمان|[2-9]', ur: 'دو |تین|چار|پانچ|[2-9]', fa: 'دو |سه |چهار|پنج|[2-9]', bn: 'দুটি|দুই|তিন|চার|পাঁচ|[2-9]', hi: 'दो |तीन|चार|पाँच|[2-9]', zh: '[两兩三四五六2-9][个個种種条條项項点點]' });
const saufs = parLangue({ fr: 'sauf|excepte|conditions?|(?:l|d)?exceptions?|seulement si|que si|uniquement', en: 'except|unless|only if|only when|conditions?|exceptions?', es: 'excepto|salvo|condicion(?:es)?|excepcion(?:es)?', pt: 'exceto|salvo|condic\\p{L}+|excec\\p{L}+', 'id ms': 'kecuali|syarat', tr: 'haric|sart\\p{L}*', sw: 'isipokuwa|sharti|masharti', ha: 'sai dai|sharadi|sharudda', ru: 'кроме|услови\\p{L}*|исключени\\p{L}*', de: 'au(?:ss|ß)er|bedingung(?:en)?|ausnahmen?', nl: 'behalve|voorwaarden?|uitzondering(?:en)?', it: 'eccetto|tranne|condizion[ei]|eccezion[ei]', ar: 'الا |شرط|شروط', ur: 'سوائے|شرط|شرائط', fa: 'مگر|شرط', bn: 'ব্যতীত|শর্ত', hi: 'सिवाय|शर्त', zh: '除|条件|條件' });
// « Il », « elle » : la personne nommée avant. Une suite de « Il… Il… » renvoie à la même personne.
const personne = parLangue({ fr: 'il|elle|ils|elles', en: 'he|she|they', es: 'ella|ellos', pt: 'ele|ela|eles', 'id ms': 'dia|ia|beliau|mereka', tr: 'o|onlar', sw: 'yeye|wao', ha: 'shi|ita|su', ru: 'он|она|они', de: 'er|sie', nl: 'hij|zij|ze', it: 'egli|lui|essi', ar: '(?:و|ف)?(?:هو|هي|هم) ', ur: 'وہ |انہوں', fa: 'او |آنها', bn: 'তিনি|তারা', hi: 'वह |वे |उन्होंने', zh: '他|她' }, true);
const SIMPLES = { malik: /(?<!\p{L})malik(?!i|\p{L})/u, chafii: /(?<!\p{L})(?:s?ch|s|sy)afi(?:i|y)?(?!\p{L}|it)/u, ahmad: /(?<!\p{L})ah?med?(?!\p{L})|(?<!\p{L})ahmad(?!\p{L})/u, hanifa: /hanif/u, masud: /mas.?o?ud/u };
export const nomsDe = s => { const p = plat(X.ouvrirElision(s.replace(REPERES, ' '))) + ' ', n = [...Object.keys(X.NOMS).filter(k => k !== 'malik' && k !== 'ahmad' && k !== 'hanifa' && X.NOMS[k].test(p)), ...Object.keys(SIMPLES).filter(k => SIMPLES[k].test(p) || (X.NOMS[k] && X.NOMS[k].test(p)))]; return [...new Set(n)].sort(); };
export const ecolesDe = s => Object.keys(X.ECOLES).filter(k => voit(X.ECOLES[k], s.replace(REPERES, ' ')) && !(k === 'shafii' && SIMPLES.chafii.test(plat(s)) && !/ecole|madh|mazh|mazhab|mezh|ites?(?!\p{L})/u.test(plat(s))));
const nomme = s => nomsDe(s).length + ecolesDe(s).length > 0, propre = u => u.reperes?.some(r => r.k !== '?');
const libelle = u => /^\s*(?:[-*•]\s+)?\**[^*\[]{2,80}\*\*\s*$/.test(u.t);

// ── LIER ── pour chaque phrase, les numéros de celles dont elle dépend, et pourquoi
export function lier(A, renvoie) {
  const U = A.U, avant = i => { let j = i - 1; while (j >= 0 && U[j].seul) j--; const p = U[j]; return p && !p.titre && p.section === U[i].section ? p : null; };
  U.forEach((u, i) => {
    u.depend = []; u.precise = 0; u.liaison = ''; if (u.seul || u.titre || u.etiquette || soi(net(u.t), A.lang)) return;
    const p = avant(i), s = net(u.t), g = A.lang || 'fr', m = milieu(s, g), lie = (x, type) => { if (x && x !== u && !u.depend.some(d => d.id === x.id && d.type === type)) u.depend.push({ id: x.id, type }); };
    const h = u.reperes.some(r => r.k === 'h'), enTete = U.find(v => v.l === u.l && !v.seul), sujet = enTete && enTete !== u && libelle(enTete) ? enTete : null;
    if (sujet && !nomme(u.t)) lie(sujet, 'sujet');
    if (!p) return; const bon = p.etiquette ? null : p;
    if (bon) {
      if (deux(s, g) && nomsDe(u.t).length < 2) { lie(bon, 'comparaison'); let j = U.indexOf(bon), q = null; while (--j >= 0) if (!U[j].seul) { q = U[j]; break; } if (q && !q.titre && !q.etiquette && q.section === u.section) lie(q, 'comparaison'); }
      const pers = !!personne(s, g);
      if (pers && personne(net(bon.t), g) && !nomme(bon.t) && bon.depend?.some(d => d.type === 'personne')) for (const d of bon.depend.filter(d => d.type === 'personne')) u.depend.push({ ...d });
      else if (pers) lie(bon, 'personne');
      else if (renvoie(u.t, A.lang) && !h) lie(bon, 'renvoi');
      else if (renvoie(u.t, A.lang) && !(m && m.index < 4)) lie(bon, 'renvoi');
      if (m && !h && !chose(s.slice(0, m.index), g)) lie(bon, 'renvoi');
      if (ailleurs(s, g) || (defini(s, g) && !h)) lie(bon, 'renvoi');
      if (rang(s, g)) lie(bon, 'rang');
      // « Selon les transmetteurs, il est faible » : un degré sans dire de quel récit
      if (voit(X.DEGRE, u.t) && !h && !chose(s, g) && !voit(X.LIMITE, u.t) && !nomme(u.t)) lie(bon, 'renvoi');
    }
    const f = ferme(s, g), d = donc(s, g), c = souple(s, g);
    if (f) lie(p, 'exception'); else if (d) { lie(p, 'conclusion'); u.liaison = d[0]; } else if (c) { lie(p, 'contraste'); u.liaison = c[0]; }
    if (f || c || borne(s, g)) u.precise = p.id;
  });
  return A;
}
// Les liens que la seconde lecture a elle-même donnés, phrase par phrase : ils s'ajoutent à ceux du programme, sans en retirer
export function relier(A, liens) {
  A.relie = true; for (const { n, depend = [], precise = 0 } of liens) { const u = A.U.find(x => x.id === n); if (!u || u.seul || u.titre) continue; for (const id of depend) if (Number.isInteger(id) && id < n && A.U.some(x => x.id === id && !x.seul) && !u.depend.some(d => d.id === id)) u.depend.push({ id, type: 'lecture' }); if (!u.precise && Number.isInteger(precise) && precise > 0 && precise < n && A.U.some(x => x.id === precise && !x.seul && !x.titre)) u.precise = precise; }
  return A;
}
const motsForts = s => { const p = net(s); return new Set(/\p{Script=Han}/u.test(p) ? [...p.replace(/[^\p{Script=Han}]/gu, '')].map((c, i, l) => c + (l[i + 1] || '')) : p.split(/[^\p{L}\p{M}\p{N}]+/u).filter(w => w.length > 3)); };
const partage = (a, b) => [...a].filter(x => b.has(x)).length;

// Une liaison retirée : « Toutefois, le voyageur… » devient « Le voyageur… ». Rend null si la phrase ne peut pas être rendue autonome sans doute.
export function sansLiaison(u) {
  const n = u.liaison.trim().split(' ').length, m = /[\u0600-\u06ff\u0900-\u09ff\u3000-\u9fff]/.test(u.t) ? /^(\s*[\p{L}\p{M}\u200c]+(?:\s[\p{L}\p{M}\u200c]+){0,3})\s*[,،，]\s*/u.exec(u.t) : new RegExp(`^(\\s*(?:[\\p{L}\\p{M}'’-]+\\s*){${n}})[,\\s]\\s*`, 'u').exec(u.t);
  if (!m || net(m[1]).trim() !== u.liaison.trim()) return null; const r = u.t.slice(m[0].length); return r ? r[0].toLocaleUpperCase() + r.slice(1) : null;
}
// Une phrase se comprend seule si elle nomme son sujet, montre son propre verset ou hadith, ou ne fait que conseiller
const autonome = (u, limite, suivie) => !!(u.depend || []).length || nomme(u.t) || voit(X.PROPHETE, u.t) || voit(X.COMPAGNONS, u.t) || u.reperes.some(r => r.k === 'v' || r.k === 'h') || limite(u) || suivie || (!u.portee?.length && u.statut === 'sans_objet');      // un lien connu, et toujours là, vaut mieux qu'un doute
// Qui part avec les phrases refusées ? Rend { parti, reecrites, notes } ; notes : numéros après lesquels dire qu'une précision manque.
export function suites(A, parti, { limite = u => voit(X.LIMITE, u.t) } = {}) {
  const par = new Map(A.U.map(u => [u.id, u])), reecrites = new Map(); let change = false;
  const refus = [...parti].map(i => par.get(i)).filter(u => u && !u.seul && !u.titre).map(u => ({ u, m: motsForts(u.t) }));
  for (const u of A.U) {
    if (parti.has(u.id) || u.seul || u.titre) continue; const perdus = (u.depend || []).filter(d => parti.has(d.id));
    if (perdus.length) {
      const durs = perdus.filter(d => !['contraste', 'conclusion'].includes(d.type)); const t = durs.length || !u.liaison ? null : propre(u) || limite(u) ? sansLiaison(u) : null;
      if (t) reecrites.set(u.id, t); else { parti.add(u.id); change = true; continue; }
    }
    // Dans le doute : même paragraphe, juste après une phrase partie, et rien ne dit de qui ou de quoi elle parle. Sauf si la seconde lecture a donné ses propres liens.
    if (!A.relie && !u.etiquette && !parti.has(u.id)) { let j = A.U.indexOf(u) - 1; while (j >= 0 && A.U[j].seul) j--; const p = A.U[j]; if (p && p.l === u.l && parti.has(p.id) && !p.etiquette && !libelle(p) && !autonome(u, limite, !!A.U[A.U.indexOf(u) + 1]?.seul)) { parti.add(u.id); change = true; continue; } }
    // La même affirmation, redite plus loin sans preuve, part aussi
    if (!u.portee?.length && !u.etiquette && !limite(u)) { const m = motsForts(u.t); if (m.size >= 3 && refus.some(r => r.m.size >= 3 && partage(r.m, m) / r.m.size >= .8 && partage(r.m, m) / m.size >= .6 && nie(u.t) === nie(r.u.t))) { parti.add(u.id); change = true; } }
  }
  // « **Hanafite.** » dont tout le reste de la ligne est parti
  for (const u of A.U) if (!parti.has(u.id) && !u.titre && !u.seul && libelle(u)) { const l = A.U.filter(v => v.l === u.l && v !== u); if (l.length && l[0].id > u.id && l.every(v => parti.has(v.id))) { parti.add(u.id); change = true; } }
  return { change, reecrites };
}
const PUCE = /^\s*(?:[-*•|]|\d+[.)])\s/;
const avisDe = t => nomsDe(t).length || ecolesDe(t).length;
export function precisions(A, parti) {
  const notes = new Set(), par = new Map(A.U.map(u => [u.id, u]));
  for (const u of A.U) {
    if (!parti.has(u.id) || u.seul || u.titre) continue;
    if (u.precise && !parti.has(u.precise) && (propre(u) || u.portee?.length)) notes.add(u.precise);
    // Une phrase prouvée a dû partir au milieu d'un paragraphe : ce qui la précède peut être incomplet
    if (!u.precise && propre(u)) { let j = A.U.indexOf(u) - 1; while (j >= 0 && A.U[j].seul) j--; const p = A.U[j]; if (p && p.l === u.l && !p.titre && !p.etiquette && !parti.has(p.id) && !/^\s*\|/.test(A.lignes[u.l]) && !libelle(p)) notes.add(p.id); }
    // Une liste d'avis, un par école ou par savant : si l'un part, le lecteur croirait qu'il n'y a que les autres
    if (PUCE.test(A.lignes[u.l]) && avisDe(u.t)) { const l = A.U.filter(v => v.section === u.section && !v.seul && PUCE.test(A.lignes[v.l]) && avisDe(v.t)), r = l.filter(v => !parti.has(v.id)); if (l.length > 2 && r.length) { const d = r.at(-1).id; [...notes].filter(i => l.some(v => v.id === i)).forEach(i => notes.delete(i)); notes.add(d); continue; } }
    if (!PUCE.test(A.lignes[u.l])) continue; const a = [...A.U].reverse().find(v => v.id < u.id && !PUCE.test(A.lignes[v.l]) && !v.seul); if (!a || parti.has(a.id) || a.titre || !/[:：]\s*[*_]*\s*$/.test(a.t)) continue;
    const s = net(a.t); if (!compte(s, A.lang) && !saufs(s, A.lang) && !si(s, A.lang)) continue; const reste = A.U.filter(v => v.id > a.id && v.section === a.section && PUCE.test(A.lignes[v.l]) && !parti.has(v.id) && !A.U.some(w => w.id > a.id && w.id < v.id && !w.seul && !PUCE.test(A.lignes[w.l]))); if (reste.length) notes.add(reste.at(-1).id);
  }
  return [...notes].map(i => par.get(i));
}

// ── CE QU'UNE PHRASE DIT ── négation, condition, étendue, force, personnes : pour comparer deux écritures de la même phrase
const NEG = { fr: /(?<!\p{L})(?:ne (?!\p{L}+(?: \p{L}+)? que )|n(?=es[t ]|on[t ]|annul|en |y |a |ai |import|impliqu|entr|ex|ob|au|ab|in|ou)|sans )/gu, en: /(?<!\p{L})(?:not|no|never|without|cannot|doesnt|dont|isnt|nor|none|nothing|neither|un(?:less|necessary))(?!\p{L})/gu, ar: /(?<!\p{L})(?:و|ف)?(?:لا|ليس|ليست|لم|لن|غير|بلا|بدون|ما)(?!\p{L})/gu, es: /(?<!\p{L})(?:no|ni|nunca|sin|ningun\p{L}*|nada|tampoco)(?!\p{L})/gu, pt: /(?<!\p{L})(?:nao|nem|nunca|sem|nenhum\p{L}*|nada)(?!\p{L})/gu, id: /(?<!\p{L})(?:tidak|bukan|tanpa|belum|tak|tiada|jangan)(?!\p{L})/gu, ur: /نهين|نہیں|(?<!\p{L})(?:نه|بغير|بلا|غير)(?!\p{L})/gu, bn: /(?:না|নেই|নয়|ছাড়া|নি)(?![\p{L}\p{M}])/gu, ha: /(?<!\p{L})(?:ba|babu|ban|bai|bata|banda|kada)(?!\p{L})/gu, fa: /(?<!\p{L})(?:ن(?:مي|يست|كن|دار|شو|بايد)\p{L}*|نه|بدون|غير|هيچ|بي)/gu, hi: /नहीं|(?<!\p{L})(?:न|ना|बिना|मत)(?![\p{L}\p{M}])/gu, tr: /(?<!\p{L})(?:degil|yok\p{L}*|hicbir|asla|\p{L}+(?:maz|mez|mıyor|miyor|muyor|madı|medi|mamıs|memis|mayan|meyen|mazlar|mezler|madan|meden)\p{L}*)(?!\p{L})/gu, sw: /(?<!\p{L})(?:ha(?:i|li|ki|wa|zi|ya|tu|u|pa)\p{L}+i|si|bila|hakuna|hapana|sio|siyo|ha\p{L}+ku\p{L}+)(?!\p{L})/gu, ru: /(?<!\p{L})(?:не|нет|ни|без|никогда|нельзя|нич\p{L}+)(?!\p{L})/gu, de: /(?<!\p{L})(?:nicht|kein\p{L}*|nie|niemals|ohne|weder|nichts)(?!\p{L})/gu, nl: /(?<!\p{L})(?:niet|geen|nooit|zonder|niets|noch)(?!\p{L})/gu, it: /(?<!\p{L})(?:non|ne|mai|senza|nessun\p{L}*|nulla|niente)(?!\p{L})/gu, zh: /不|没|沒|无|無|非|未|别|勿/gu }; NEG.ms = NEG.id; NEG['zh-Hans'] = NEG['zh-Hant'] = NEG.zh;
const NEGA = Object.fromEntries(Object.entries(NEG).map(([k, r]) => [k, new RegExp(px(r.source), 'gu')]));
const NEG_FR = s => { const t = s.replace(REPERES, ' ').toLowerCase().replace(/[’ʼ‘]/g, "'").replace(/[*_]/g, ''), n = (t.match(/(?<!\p{L})(?:ne |n')/gu) || []).length, que = (t.match(/(?<!\p{L})(?:ne |n')\p{L}+(?: (?!pas |plus |jamais |rien |aucun|nullement |point |guere |guère )\p{L}+)? qu(?:e |')/gu) || []).length; return n - (/(?<!\p{L})(?:rien|aucune?|personne|nul|nulle) n/u.test(t) ? 0 : que) + (t.match(/(?<!\p{L})sans /gu) || []).length; };
export const negations = (s, lang = 'fr') => lang === 'fr' ? NEG_FR(s) : (net(s).match(NEGA[lang] || NEGA.fr) || []).length;
const nie = s => voit(X.NIE, s);
const si = parLangue({ fr: 'si|sil|sils|une fois|tant que|lorsqu\\p{L}*|quand|pourvu|condition|a moins', en: 'if|when|unless|provided|condition', es: 'si|cuando|condicion', pt: 'se|quando|condicao|caso', 'id ms': 'jika|kalau|apabila|bila|syarat', tr: 'eger|sart\\p{L}*', sw: 'ikiwa|kama|sharti', ha: 'idan|sharadi', ru: 'если|когда|условии', de: 'wenn|falls|sofern', nl: 'als|indien|wanneer|mits', it: 'se|qualora|quando', ar: 'اذا|ان كان|بشرط|شرط', ur: 'اگر|جب |شرط', fa: 'اگر|وقتی|شرط', bn: 'যদি|শর্ত', hi: 'अगर|यदि|शर्त', zh: '如果|若|条件|條件' });
const part = parLangue({ fr: 'certaine?s?|peut|peuvent|il arrive que|il peut arriver que|une partie|parfois|la plupart|majorite|quelques|souvent|seulement|uniquement|en general|plusieurs', en: 'some|may|might|sometimes|most|majority|often|only|usually|several', es: 'algun\\p{L}*|a veces|la mayoria|solo', pt: 'algun\\p{L}*|as vezes|a maioria|so', 'id ms': 'sebagian|sebahagian|kadang\\p{L}*|kebanyakan|hanya', tr: 'baz[ıi]\\p{L}*|cogu\\p{L}*|yaln[ıi]z\\p{L}*', sw: 'baadhi|wengi|tu', ha: 'wasu|yawancin|kawai', ru: 'некотор\\p{L}+|иногда|большинств\\p{L}+|только', de: 'einige|manche|manchmal|die meisten|nur', nl: 'sommige|soms|de meeste|alleen', it: 'alcun\\p{L}|talvolta|la maggior parte|solo', ar: 'بعض|احيانا|اكثر|جمهور|فقط', ur: 'بعض|کبھی|اکثر|صرف', fa: 'برخی|بعضی|گاه|بیشتر|فقط', bn: 'কিছু|কখনও|অধিকাংশ|শুধু', hi: 'कुछ|कभी|अधिकतर|केवल', zh: '有些|有时|有時|多数|多數|只|仅|僅' });
const tout = parLangue({ fr: 'tous|toutes|tout|toute|toujours|chaque|nimporte', en: 'all|every|always|any', es: 'todos|todas|todo|toda|siempre|cada', pt: 'todos|todas|todo|toda|sempre|cada', 'id ms': 'semua|seluruh|setiap|selalu|sentiasa', tr: 'butun|her|daima|tum', sw: 'wote|zote|kila|daima', ha: 'dukkan\\p{L}*|kowane|kullum', ru: 'все|всегда|кажд\\p{L}+', de: 'alle|immer|jede\\p{L}?', nl: 'alle|altijd|elke?|iedere?', it: 'tutti|tutte|ogni|sempre', ar: 'كل |جميع|دائما', ur: 'تمام|ہمیشہ|ہر ', fa: 'همه|همیشه|هر ', bn: 'সব|সকল|সর্বদা', hi: 'सब|सभी|हमेशा', zh: '所有|总是|總是|每' });
const R = l => new RegExp(l.map(px).join('|'), 'u');
const MODES = { obligatoire: R(['il faut |obligat|doit |doivent |mandatory|must |wajib|farz|fard|zorunlu|lazima|обязат|pflicht|verplicht|obbligat', 'واجب|فرض|يجب', 'ফরজ|ওয়াজিব', 'फ़र्ज़|वाजिब', '主命|必须|必須']), recommande: R(['vaut mieux|preferable|recommand|recommend|recomend|sunnah|sunna |mustahab|raccomand|empfohlen|aanbevolen|dianjurkan|digalakkan|рекоменд', 'مستحب|سنه|سنة', 'মুস্তাহাব|সুন্নত', 'मुस्तहब|सुन्नत', '嘉行|圣行|聖行']), interdit: R(['interdit|forbidden|prohibited|haram|prohibid|proibid|verboten|verboden|vietat|запре', 'حرام|محرم', 'হারাম', 'हराम', '非法|禁止']), permis: R(['permis|autorise|allowed|permitted|permitid|boleh|harus |caiz|halal|erlaubt|toegestaan|permess|разреш', 'جائز|مباح|يجوز', 'জায়েজ', 'जायज़', '允许|允許|许可|許可']) };
const modes = s => Object.keys(MODES).filter(k => MODES[k].test(net(s))).join('+'), CHIFFRE = s => (s.replace(REPERES, ' ').replace(/[٠-٩۰-۹]/g, c => c.charCodeAt(0) & 15).replace(/[০-৯]/g, c => c.charCodeAt(0) - 0x9e6).replace(/[०-९]/g, c => c.charCodeAt(0) - 0x966).match(/\d+/g) || []).sort();
const cles = s => [...s.matchAll(REPERES)].map(m => m[1].replace(/\s/g, '').toLowerCase()), egal = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const etendue = (s, g) => (tout(net(s), g) ? 'général' : part(net(s), g) ? 'partiel' : 'non précisée');
const CERTAIN = R(['il est (?:etabli|certain|prouve|evident)|sans (?:aucun )?doute|incontestabl|it is (?:certain|established|proven)|undoubtedly|sin duda|sem duvida|sudah pasti|ohne zweifel|zonder twijfel|senza dubbio|без сомнения', 'لا شك|من الثابت|بلا شبه']);
// Compare une phrase et sa nouvelle écriture, dans la même langue. Rend les différences de sens visibles par programme.
export function ecarts(a, b, lang = 'fr') {
  const d = [], dit = (code, detail = '') => d.push({ code, detail }), x = net(a), y = net(b);
  if ((negations(a, lang) + negations(b, lang)) % 2) dit('negation'); if (!si(x, lang) !== !si(y, lang)) dit('condition');
  if (part(x, lang) && !part(y, lang) || tout(y, lang) && !tout(x, lang)) dit('etendue'); if (modes(a) !== modes(b)) dit('force');
  if (nomsDe(a).some(n => !nomsDe(b).includes(n)) || nomsDe(b).some(n => !nomsDe(a).includes(n))) dit('personne'); if (voit(X.SAVANTS, a) !== voit(X.SAVANTS, b) && !d.some(z => z.code === 'personne')) dit('personne'); if (!egal(ecolesDe(a), ecolesDe(b))) dit('ecole');
  if (voit(X.CONSENSUS, b) && !voit(X.CONSENSUS, a) || CERTAIN.test(y) && !CERTAIN.test(x)) dit('accord'); if (!egal(CHIFFRE(a), CHIFFRE(b))) dit('nombre'); if (!saufs(x, lang) !== !saufs(y, lang) && !si(x, lang) !== !si(y, lang)) dit('exception');
  return d;
}
// Deux brouillons : chaque phrase acceptée du premier, comparée à celle qui lui ressemble le plus dans le second
export function comparerTextes(A, B, lang = 'fr', acceptee = () => true) {
  const l = B.U.filter(v => !v.seul && !v.titre).map(v => ({ v, m: motsForts(v.t) })), r = [];
  for (const u of A.U) { if (u.seul || u.titre || !acceptee(u)) continue; const m = motsForts(u.t); if (m.size < 4) continue; let best = null, n = 0; for (const x of l) { const p = partage(m, x.m) / Math.max(m.size, x.m.size); if (p > n) { n = p; best = x.v; } } if (best && n >= .7 && best.t.trim() !== u.t.trim()) { const d = ecarts(u.t, best.t, lang).filter(x => ['negation', 'condition', 'etendue', 'force', 'personne', 'ecole', 'accord'].includes(x.code)); if (d.length) r.push({ avant: u.id, apres: best.id, codes: d.map(x => x.code) }); } }
  return r;
}
// Une traduction garde les mêmes preuves dans le même ordre, les mêmes personnes, les mêmes écoles et ses négations. Ce contrôle ne dit pas que la traduction est bonne.
export function controleTraduction(source, trad, de = 'fr', vers = 'en') {
  const d = [], dit = (code, detail = '') => d.push({ code, detail }), a = cles(source), b = cles(trad); if (!egal(a, b)) dit('reperes', `${a.length} → ${b.length}`);
  const na = nomsDe(source), nb = nomsDe(trad), latin = !/[\u0600-\u06ff\u0900-\u09ff\u3000-\u9fff\u0400-\u04ff]/.test(trad); if (nb.some(n => !na.includes(n)) || latin && na.some(n => !nb.includes(n))) dit('personne'); const ea = ecolesDe(source), eb = ecolesDe(trad); if (eb.some(n => !ea.includes(n)) || latin && ea.some(n => !eb.includes(n))) dit('ecole');
  const ca = CHIFFRE(source), cb = CHIFFRE(trad); if (ca.some(n => !cb.includes(n)) && cb.some(n => !ca.includes(n))) dit('nombre');
  const la = source.split('\n').filter(l => l.trim()), lb = trad.split('\n').filter(l => l.trim()); if (la.length === lb.length) la.forEach((l, i) => { if (negations(l, de) && !negations(lb[i], vers)) dit('negation', 'ligne ' + (i + 1));
    // Signes à regarder, jamais bloquants : les langues ne disent pas toutes ces nuances avec les mêmes mots
    const x = net(l), y = net(lb[i]), signe = code => d.push({ code, detail: 'ligne ' + (i + 1), regarder: true }), ma = modes(l), mb = modes(lb[i]); if (part(x, de) && !tout(x, de) && tout(y, vers) && !part(y, vers)) signe('etendue'); if (ma && mb && !ma.split('+').some(z => mb.split('+').includes(z))) signe('force'); if (si(x, de) && !si(y, vers)) signe('condition'); }); else dit('lignes', `${la.length} → ${lb.length}`);
  return d;
}

// ── CONTRÔLE FINAL ── relit le texte prêt à partir et le compare à celui qui a été jugé. Rend les phrases à retirer, avec la raison.
const memes = s => net(s).replace(/[\s.:：。]+/g, '');
export function controleFinal(A, B, admises = []) {
  const reste = A.U.map(u => ({ u, m: memes(u.t) })), defauts = [], de = new Map(); let k = 0;
  const connues = admises.filter(Boolean).map(memes);
  for (const v of B.U) { const m = memes(v.t); let i = k; while (i < reste.length && !(reste[i].m === m && (!v.seul || v.reperes.map(r => r.ref).join() === reste[i].u.reperes.map(r => r.ref).join()))) i++; if (i < reste.length) { de.set(v, reste[i].u); k = i + 1; } else if (!connues.some(c => c === m || c.includes(m))) defauts.push({ id: v.id, code: 'texte', t: v.t }); }
  const present = new Set([...de.values()].map(u => u.id));
  for (const [i, v] of B.U.entries()) {
    const u = de.get(v); if (!u) continue; for (const d of u.depend || []) if (!present.has(d.id)) defauts.push({ id: v.id, code: 'renvoi', t: v.t });
    // Ce qui précède doit être ce qui précédait, quand la phrase y renvoie
    const p = u.depend?.find(d => d.type === 'renvoi' || d.type === 'rang'); if (p && present.has(p.id)) { let j = i - 1; while (j >= 0 && (B.U[j].seul || !de.has(B.U[j]))) j--; if (j < 0 || de.get(B.U[j]).id !== p.id) defauts.push({ id: v.id, code: 'antecedent', t: v.t }); }
  }
  for (const [i, v] of B.U.entries()) if (v.titre && (i === B.U.length - 1 || (B.U[i + 1].titre && B.U[i + 1].titre <= v.titre)) && !(A.U.at(-1)?.titre)) defauts.push({ id: v.id, code: 'titreVide', t: v.t });
  return defauts;
}

// Ce qui s'affiche dit-il la même chose que ce qui a été contrôlé ? Rend les phrases dont un morceau n'est plus là (un arabe remplacé par « … », un mot perdu)
export const nonAffichees = (B, montre) => { const c = s => s.replace(/[\u2066-\u2069\u200b-\u200f*_]/g, '').replace(/\s+/g, ' ').trim(), M = c(montre); return B.U.filter(u => !u.seul && u.t.split(REPERES).filter((x, i) => !(i % 2)).map(c).some(x => /\p{L}{2}/u.test(x) && !M.includes(x))).map(u => u.id); };

// ── REGISTRE ── chaque affirmation sous une forme qu'une personne ou un programme peut relire. Dans la trace d'un essai seulement, jamais au journal.
export function registre(A, { question_id = '', corpus = '', modele = '', sous = [], statut = u => u.statut || '' } = {}) {
  const id = n => `${question_id || 'q'}-${String(n).padStart(3, '0')}`, racine = (u, vus = new Set()) => { const d = u.depend?.find(d => ['renvoi', 'personne', 'rang', 'sujet'].includes(d.type)), v = d && A.U.find(x => x.id === d.id); return v && !vus.has(v.id) ? racine(v, vus.add(v.id)) : u; };
  return A.U.filter(u => !u.seul && !u.titre).map(u => {
    const S = (u.portee || []).map(k => A.sources?.get(k)).filter(Boolean), r = racine(u), sq = sous.find(q => (q.refs || []).some(k => (u.portee || []).includes(k))), s = net(u.t);
    return { claim_id: id(u.id), question_id, subquestion_id: sq?.id || '', subject_id: id(r.id), claim_type: u.nature || '', claim_text: u.t.trim(), source_ids: [...new Set(S.map(x => (x.k === 'v' ? 'coran' : x.k === 'h' ? x.cle.split(':')[1] : x.livre)))], passage_ids: S.map(x => x.cle),
      attribution: voit(X.PROPHETE, u.t) ? 'Prophète ﷺ' : voit(X.ALLAH, u.t) ? 'Allah' : voit(X.COMPAGNONS, u.t) ? 'Compagnon' : nomsDe(u.t).length ? 'savant' : ecolesDe(u.t).length ? 'école' : '', narrator: '', scholar: nomsDe(u.t).length ? nomsDe(u.t) : nomsDe(r.t), school: ecolesDe(u.t).length ? ecolesDe(u.t) : ecolesDe(r.t),
      scope: etendue(u.t, A.lang), conditions: !!si(s, A.lang), exceptions: !!saufs(s, A.lang) || !!u.precise, dependencies: (u.depend || []).map(d => ({ claim_id: id(d.id), type: d.type })), contradictions: u.contradiction || '', verification_status: u.fautes?.length ? 'refusée : ' + u.fautes.map(f => f.code).join(', ') : statut(u), corpus_version: corpus, model_version: modele };
  });
}
