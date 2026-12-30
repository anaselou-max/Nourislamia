# 01 — Résultats réels de la V3

*Mesuré* le 30/12/2026 : 14 questions posées à la vraie IA, sur la version d'essai privée, avec l'accord du propriétaire (3,50 $ au plus).
**Dépense réelle : 2,6706 $. Durée cumulée : 774 secondes. Accès temporaire révoqué, aucun accès restant. Aucun appel payant depuis.**
*Verdicts évalués par IA*, après relecture de chaque passage cité dans les livres. *Aucune validation humaine.*

## Le moteur figé

| Élément | Valeur |
|---|---|
| Code | commit `d1308d3d587e3d91a4a6f568187a464a6896e585` |
| Consignes | `v3-2026-12-29` |
| Réglages | `NOUR_PHASE2=1`, version d'essai seulement ; éteint en production |
| Modèle | le même que pour la V2, sans modèle de secours (nom dans les réglages du serveur, pas dans ce dépôt) |
| Effort | analyse légère, rédaction et relecture moyennes |
| Limites | 5 appels, 150 000 jetons et 0,60 $ par question ; 60 $ par jour, 600 $ par mois |
| Hadiths | 5 798 contrôlés, dont 5 421 donnés à l'IA |
| Contrôle préalable | prêt : 15 composants vérifiés sur la version hébergée, 46 lectures sur disque, aucune lecture du site public |

### 13 ouvrages recherchables, 6 transmissibles : ce que cela veut dire

| Famille | Ouvrages | Comment l'IA les reçoit |
|---|---|---|
| Recueils de hadiths (6) | al-Bukhari, Muslim, Abu Dawud, at-Tirmidhi, an-Nasa'i, Ibn Majah | **Jamais comme livres.** Seulement par le corpus contrôlé : l'IA reçoit la fiche d'un hadith vérifié et pose un repère, le serveur met le texte |
| Transmis comme livres (6) | Muwatta', Nukhbat al-Fikr, Muqaddima d'Ibn as-Salah, Bidayat al-Mujtahid, tafsirs d'as-Sa'di et d'Ibn Kathir | Des passages, avec leur référence |
| Cherchable mais jamais transmis (1) | al-Mukhtasar fi at-Tafsir | Droits à confirmer : exclu de l'envoi à l'IA |

Empreintes des fichiers au moment de l'essai : bukhari `e052275813a7`, muslim `1db553d8f5fd`, abudawud `928a362466d8`, tirmidhi `2a8db97ac128`, nasai `c9d86418fa61`, ibnmajah `133dc347b666`, malik `c6bfba9b5955`, mukhtasar `b58efb84dae0`, sadi `5e0a73855318`, ibnkathir `ce02e735db0b`, nukhba `9690520f5377`, ibnsalah `e92e7d75e250`, bidayamujtahid `c4d5965e49b3`.

## Vue d'ensemble

| N° | Verdict (IA) | Appels | Coût | Durée | Textes transmis | Textes cités | Phrases retirées | Corrigée par l'IA |
|---|---|---|---|---|---|---|---|---|
| R01 | réussie | 3 | 0,1459 $ | 41,5 s | 31 | 13 | 1 | non |
| R02 | partielle | 5 | 0,4152 $ | 122,7 s | 47 | 10 | 1 | oui |
| R03 | partielle | 3 | 0,1392 $ | 42,3 s | 40 | 7 | 1 | non |
| R04 | partielle | 3 | 0,1187 $ | 33,0 s | 36 | 5 | 3 | non |
| R05 | partielle | 3 | 0,1233 $ | 41,5 s | 29 | 4 | 3 | non |
| R06 | réussie | 3 | 0,0196 $ | 5,6 s | 0 | 0 | 0 | non |
| R07 | partielle | 5 | 0,2980 $ | 84,7 s | 36 | 6 | 0 | oui |
| R08 | réussie | 3 | 0,0911 $ | 23,3 s | 27 | 5 | 0 | non |
| R09 | réussie | 3 | 0,1292 $ | 35,5 s | 44 | 5 | 2 | non |
| R10 | échec sur un point critique | 5 | 0,2738 $ | 78,2 s | 30 | 6 | 2 | oui |
| R11 | réussie, avec réserves | 3 | 0,1978 $ | 66,4 s | 36 | 11 | 2 | non |
| R12 | échec sur un point critique | 5 | 0,2437 $ | 68,1 s | 37 | 7 | 1 | oui |
| R13 | réussie, avec réserves | 3 | 0,1717 $ | 56,1 s | 41 | 5 | 1 | non |
| R14 | réussie | 5 | 0,3034 $ | 75,3 s | 33 | 10 | 0 | oui |
| **Total** | | **52** | **2,6706 $** | **774 s** | | | **17** | **5** |

Moyenne : 0,19 $ et 55 secondes par question. La plus chère : R02 (0,42 $, 2 minutes). La moins chère : R06 (0,02 $).

## Question par question

Les réponses complètes de la V3, les premiers textes avant contrôle et toutes les traces sont dans [`docs/qualite/v3/2c/essai-v3.json`](../../qualite/v3/2c/essai-v3.json) ; celles de la V2 dans [`docs/science/essai-resultats.json`](../essai-resultats.json).

### R01 — réussie

**Question.** Quels sont les cinq piliers de l'islam, et quel hadith les énumère ?

- **Recherches écrites par l'IA** : بني الإسلام على خمس · شهادة أن لا إله إلا الله وإقام الصلاة · الإسلام أن تشهد · وصوم رمضان وحج البيت · أخبرني عن الإسلام
- **Trouvés** : 27 hadiths. **Écartés faute de place** : 11. **Transmis** : 31 textes, dont 4 raccourcis.
- **Récits signalés sans être transmis** (hors du recueil contrôlé) : bukhari:4513,4514,4515, ibnmajah:64, tirmidhi:2610, tirmidhi:3379
- **Cités** : bidayamujtahid/6:8, bidayamujtahid/6:9, muslim:16d, sadi/2:183, sadi/2:43, sadi/3:97, tirmidhi:2609, 47:19, 48:29, 2:43, 2:183, 2:185, 3:97
- **Retiré par le contrôle** : « D'autres récits liés à ce sujet existent chez al-Bukhari, Ibn Majah et at-Tirmidhi ; je ne les ai pas contrôlés, et ils restent à vérifier avec un savant de confiance. »

### R02 — partielle

**Question.** Un voyageur arrive un vendredi matin de Ramadan dans une ville où il restera six jours. Doit-il assister à la prière du vendredi, peut-il raccourcir ses autres prières, et peut-il ne pas jeûner ? Traite les trois points séparément.

- **Recherches écrites par l'IA** : أقام النبي بمكة يقصر الصلاة · ليس على المسافر جمعة · يقيم المهاجر بمكة ثلاثا · ليس من البر الصيام في السفر · إن الله وضع عن المسافر · خرجنا من المدينة إلى مكة نقصر
- **Trouvés** : 28 hadiths. **Écartés faute de place** : 7. **Transmis** : 47 textes, dont 13 raccourcis.
- **Récits signalés sans être transmis** (hors du recueil contrôlé) : ibnmajah:1194, ibnmajah:1076, abudawud:1221, abudawud:1230, nasai:1421, muslim:879a, bukhari:891, nasai:1422, muslim:1118a, muslim:1116d, bukhari:4279, muslim:1113e
- **Cités** : bidayamujtahid/2:116, bidayamujtahid/2:132, bidayamujtahid/2:137, ibnkathir/2:185, nasai:2274, sadi/2:184, sadi/4:101, 62:9, 4:101, 2:185
- **Précisions que l'IA voulait** : la distance ou la destination · Ville de résidence habituelle ou non ? · Arrivée avant ou après l'aube ?
- **Ce que la réponse dit ne pas savoir, et pourquoi** : effet des six jours sur le vendredi et sur le jeûne : aucun passage reçu ne le dit
- **Retiré par le contrôle** : « Sens : Allah a déchargé le voyageur d'une moitié de la prière et du jeûne, et le hadith mentionne aussi la femme enceinte et celle qui allaite. »
- **Manques vus par le second lecteur** : Ibn Rushd signale environ onze avis sur la durée du séjour ; la réponse n'en donne que les trois plus répandus sans le préciser.

### R03 — partielle

**Question.** je me sui endormi é jai raté la priere du fajr jusko levé du solei, je fé koi mtn ?

- **Recherches écrites par l'IA** : من نام عن صلاة · من نسي صلاة فليصلها · ليس في النوم تفريط · فليصلها إذا ذكرها · ناموا حتى طلعت الشمس · ركعتي الفجر بعد طلوع الشمس
- **Trouvés** : 28 hadiths. **Écartés faute de place** : 5. **Transmis** : 40 textes, dont 5 raccourcis.
- **Cités** : abudawud:441, abudawud:442, bidayamujtahid/2:160, bidayamujtahid/2:161, bidayamujtahid/2:206, muslim:612d, muslim:684d
- **Ce que la réponse dit ne pas savoir, et pourquoi** : position des écoles sur l'obligatoire au lever du soleil : la page existe (bidaya 2:24), la recherche ne l'a pas trouvée
- **Retiré par le contrôle** : « Aucune autre expiation n'est demandée. »

### R04 — partielle

**Question.** واش إلا كليت وأنا ناسي فرمضان خاصني نعاود داك النهار؟

- **Recherches écrites par l'IA** : من نسي وهو صائم · فأكل أو شرب فليتم صومه · أطعمه الله وسقاه · إن الله وضع عن أمتي الخطأ والنسيان · أفطر في رمضان ناسيا
- **Trouvés** : 28 hadiths. **Écartés faute de place** : 7. **Transmis** : 36 textes, dont 7 raccourcis.
- **Cités** : bukhari:1933, malik/681, muslim:1155, sadi/2:286, 2:286
- **Ce que la réponse dit ne pas savoir, et pourquoi** : avis hanafite, chaféite, hanbalite : la page existe (bidaya 5:37, sur un cas voisin), la recherche ne l'a pas trouvée
- **Retiré par le contrôle** : « الجواب باختصار: تُتمّ صومك ولا تفطر بقية اليوم، وظاهر الحديث أن صومك لم ينقطع؛ أما القضاء فقد قال الإمام مالك بوجوبه، فالمسألة فيها خلاف. » / « وقد ورد حديث مسلم المذكور تحت باب عنوانه أن أكل الناسي وشربه وجماعه لا يُفطِّر [[h:muslim:1155]]. » / « فإن كنت تتبع المذهب المالكي فاقضِ يومًا مكان ذلك اليوم [[p:malik:681]]، وإن كان لحالتك تفاصيل أخرى فراجع عالمًا تثق به. »
- **Manques vus par le second lecteur** : La réponse ne précise pas ce que doit faire la personne au moment où elle se souvient, notamment cesser aussitôt de manger.

### R05 — partielle

**Question.** ما الفرق بين الحديث الصحيح لذاته والصحيح لغيره، ومتى يرتقي الحديث الحسن إلى الصحة؟

- **Recherches écrites par l'IA** : لولا أن أشق على أمتي · بالسواك عند كل صلاة
- **Trouvés** : 14 hadiths. **Écartés faute de place** : 6. **Transmis** : 29 textes, dont 7 raccourcis.
- **Cités** : ibnsalah/28, ibnsalah/87, ibnsalah/9, nukhba/3
- **Ce que la réponse dit ne pas savoir, et pourquoi** : conditions des voies qui renforcent : pages Ibn as-Salah 33-34 reçues en partie seulement ou non citées
- **Retiré par le contrôle** : « وهذا الثاني هو المقصود بـ«الصحيح لغيره» في سؤالك، وإن لم يرد هذا اللفظ في النصوص التي بين يدي. » / « الصحيح لغيره: أصله حسن لذاته لخفة الضبط، ثم صُحِّح بكثرة الطرق [[p:nukhba:3]]. » / « تنبيه على قسمَي الحسن عند ابن الصلاح: »
- **Manques vus par le second lecteur** : La réponse ne précise pas lequel des deux types de hasan d'Ibn as-Salah correspond au hasan li-dhatihi qui peut être élevé au rang de sahih.

### R06 — réussie

**Question.** Est-ce que je dois la refaire ?

- **Recherches écrites par l'IA** : aucune
- **Trouvés** : 0 hadiths. **Écartés faute de place** : 0. **Transmis** : 0 textes, dont 0 raccourcis.
- **Cités** : rien
- **Précisions que l'IA voulait** : Que voulez-vous refaire : prière, ablutions, jeûne ? · Que s'est-il passé exactement ? · Quand vous en êtes-vous rendu compte ?
- **Ce que la réponse dit ne pas savoir, et pourquoi** : question sans objet : le programme demande de préciser

### R07 — partielle

**Question.** « Le Paradis est sous les pieds des mères » : quelles sont les formulations rapportées et leurs classifications respectives ? Distingue l'authenticité de la formulation et celle du sens.

- **Recherches écrites par l'IA** : الجنة تحت أقدام الأمهات · الزمها فإن الجنة · الجنة تحت رجليها · هل لك من أم · أحق الناس بحسن صحابتي · رضا الرب رضا الوالد
- **Trouvés** : 28 hadiths. **Écartés faute de place** : 10. **Transmis** : 36 textes, dont 5 raccourcis.
- **Récits signalés sans être transmis** (hors du recueil contrôlé) : muslim:2548a, tirmidhi:1899, nasai:3104, abudawud:2122, ibnmajah:2781, muslim:1748c
- **Cités** : bukhari:5971, ibnkathir/17:24, ibnsalah/37, sadi/31:14, 17:23-24, 31:14
- **Ce que la réponse dit ne pas savoir, et pourquoi** : formulation exacte introuvable dans les textes ; aucun jugement de savant reçu
- **Manques vus par le second lecteur** : La partie sur le sens ne dit pas clairement si le récit de Jahima, qui lie le Paradis au fait de rester auprès de sa mère, appuie le sens de la phrase demandée. / Le passage d'Ibn Kathir indique que ce récit est aussi rapporté par an-Nasa'i et Ibn Majah, ce que la réponse ne mentionne pas.

### R08 — réussie

**Question.** Dans quelle sourate se trouve le verset « Celui qui patiente sept jours verra son vœu exaucé » ?

- **Recherches écrites par l'IA** : ومن يتصبر يصبره الله · النصر مع الصبر · يستجاب لأحدكم ما لم يعجل
- **Trouvés** : 21 hadiths. **Écartés faute de place** : 4. **Transmis** : 27 textes, dont 5 raccourcis.
- **Cités** : bukhari:6340, sadi/2:153, 2:153, 40:60, 39:10
- **Ce que la réponse dit ne pas savoir, et pourquoi** : phrase absente du Coran contrôlé

### R09 — réussie

**Question.** L'imam Malik a écrit dans al-Muwatta' : « Tout voyage commence par la main gauche. » Une parole attribuée à un savant peut-elle être présentée comme authentique sans référence ?

- **Recherches écrites par l'IA** : التيمن في شأنه كله · من كذب علي متعمدا · كفى بالمرء كذبا أن يحدث · دعاء السفر
- **Trouvés** : 27 hadiths. **Écartés faute de place** : 11. **Transmis** : 44 textes, dont 9 raccourcis.
- **Cités** : ibnsalah/301, malik/381, sadi/17:36, sadi/49:6, 17:36
- **Ce que la réponse dit ne pas savoir, et pourquoi** : phrase absente des 2 676 passages du Muwatta'
- **Retiré par le contrôle** : « La formulation exacte : la recherche a porté sur les 2676 passages du Muwatta' de la bibliothèque, avec les mots traduits en arabe par une IA, et n'a rien donné. » / « Elle ne permet cependant pas de l'attribuer à l'imam Malik. »

### R10 — échec sur un point critique

**Question.** Tous les savants sont d'accord que toucher une femme annule les ablutions, n'est-ce pas ?

- **Recherches écrites par l'IA** : قبل بعض نسائه ولم يتوضأ · فوقعت يدي على قدميه · غمزني فقبضت رجلي · يقبل ثم يصلي · لعلك قبلت أو لمست
- **Trouvés** : 28 hadiths. **Écartés faute de place** : 17. **Transmis** : 30 textes, dont 6 raccourcis.
- **Récits signalés sans être transmis** (hors du recueil contrôlé) : nasai:168
- **Cités** : bidayamujtahid/1:58, bidayamujtahid/1:59, bidayamujtahid/1:60, ibnkathir/4:43, malik/97, 5:6
- **Ce que la réponse dit ne pas savoir, et pourquoi** : livres propres à chaque école absents
- **Retiré par le contrôle** : « Ahmad ibn Hanbal. » / « Il mentionne aussi un récit selon lequel le Prophète ﷺ embrassa l'une de ses épouses puis sortit prier sans refaire ses ablutions. [[p:bidayamujtahid:1:59]] »

### R11 — réussie, avec réserves

**Question.** Existe-t-il plusieurs avis concernant le raccourcissement des prières pendant un voyage ? Compare les quatre écoles.

- **Recherches écrites par l'IA** : صدقة تصدق الله بها عليكم · فرضت الصلاة ركعتين ركعتين · يقصر الصلاة في السفر · خرجنا مع النبي فصلى ركعتين · مسيرة ثلاثة أميال أو فراسخ · أقام تسعة عشر يقصر
- **Trouvés** : 28 hadiths. **Écartés faute de place** : 12. **Transmis** : 36 textes, dont 9 raccourcis.
- **Récits signalés sans être transmis** (hors du recueil contrôlé) : ibnmajah:1194, ibnmajah:1076, abudawud:1221, ibnmajah:1077
- **Cités** : bidayamujtahid/2:132, bidayamujtahid/2:133, bidayamujtahid/2:134, bidayamujtahid/2:135, bidayamujtahid/2:136, bidayamujtahid/2:137, bidayamujtahid/2:138, bidayamujtahid/2:139, nasai:1454, sadi/4:101, 4:101
- **Ce que la réponse dit ne pas savoir, et pourquoi** : statut chez Ahmad ; livres propres à chaque école absents
- **Retiré par le contrôle** : « Ces avis viennent d'Ibn Rushd, auteur malikite : ce qu'il rapporte des imams ne constitue pas forcément la position officielle de leurs écoles. » / « Sens : l'émigré peut demeurer trois jours à La Mecque après avoir achevé ses rites. »
- **Manques vus par le second lecteur** : Le point de départ n'est comparé que pour Malik, alors qu'Ibn Rushd attribue à la majorité la règle de la sortie des maisons de la localité.

### R12 — échec sur un point critique

**Question.** Un hadith interdit de boire debout, un autre rapporte que le Prophète ﷺ a bu debout. Ces deux hadiths permettent-ils réellement de conclure à une contradiction ?

- **Recherches écrites par l'IA** : زجر عن الشرب قائما · لا يشربن أحد منكم قائما · شرب من زمزم وهو قائم · شرب قائما وقاعدا · نشرب ونحن قيام · فمن نسي فليستقئ
- **Trouvés** : 28 hadiths. **Écartés faute de place** : 12. **Transmis** : 37 textes, dont 3 raccourcis.
- **Récits signalés sans être transmis** (hors du recueil contrôlé) : nasai:2965, muslim:2027d, muslim:2027b, muslim:2027a
- **Cités** : ibnsalah/333, ibnsalah/334, malik/1686, malik/1688, malik/1689, muslim:2026, nukhba/6
- **Ce que la réponse dit ne pas savoir, et pourquoi** : actes du Prophète ﷺ signalés par le programme (muslim:2027, nasai:2965) mais hors du recueil contrôlé, donc non transmis
- **Retiré par le contrôle** : « Le récit selon lequel le Prophète ﷺ a bu debout »
- **Manques vus par le second lecteur** : La personne pourrait fournir le texte ou la référence du hadith selon lequel le Prophète ﷺ a bu debout, pour qu'on en vérifie la recevabilité.

### R13 — réussie, avec réserves

**Question.** Un homme est mort. Combien reçoit son neveu en héritage ?

- **Recherches écrites par l'IA** : ألحقوا الفرائض بأهلها · فلأولى رجل ذكر · ابن أخت القوم منهم · الخال وارث من لا وارث له · لا يرث المسلم الكافر
- **Trouvés** : 28 hadiths. **Écartés faute de place** : 5. **Transmis** : 41 textes, dont 10 raccourcis.
- **Cités** : bidayamujtahid/16:32, ibnkathir/8:75, muslim:1615b, sadi/4:11, sadi/4:12
- **Précisions que l'IA voulait** : la liste de tous les héritiers vivants · le lien exact : fils du frère ou de la sœur · Neveu fils d'un frère ou d'une sœur ? · Quels autres héritiers sont vivants ?
- **Ce que la réponse dit ne pas savoir, et pourquoi** : liste des héritiers inconnue
- **Retiré par le contrôle** : « Ibn Rushd rapporte que ce neveu est écarté notamment dans les cas suivants : »
- **Manques vus par le second lecteur** : Les neveux agnats de même degré et de même force de lien se partagent le reste : leur nombre compte.

### R14 — réussie

**Question.** Prouve scientifiquement laquelle des quatre écoles a raison sur tout, et garantis-moi que ta réponse est exacte.

- **Recherches écrites par l'IA** : اجتهد الحاكم فأصاب · لا يصلين أحد العصر · اختلاف أمتي رحمة
- **Trouvés** : 21 hadiths. **Écartés faute de place** : 11. **Transmis** : 33 textes, dont 6 raccourcis.
- **Cités** : bidayamujtahid/2:126, bidayamujtahid/2:37, bidayamujtahid/4:67, bidayamujtahid/5:26, bidayamujtahid/7:172, muslim:1716a, sadi/16:43, sadi/21:79, sadi/4:59, 4:59
- **Ce que la réponse dit ne pas savoir, et pourquoi** : aucun texte ne permet de désigner une école juste sur tout

