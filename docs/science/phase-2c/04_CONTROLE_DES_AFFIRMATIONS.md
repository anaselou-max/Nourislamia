# 04 — Contrôle des affirmations

*Vérifié automatiquement* : existence des références, présence mot à mot des extraits. *Évalué par IA* : catégorie, pertinence, contexte, oublis. **Aucune personne qualifiée n'a relu ce document.** Les catégories disent si le texte cité soutient la phrase, pas si la règle est vraie en religion.

## Résultat

| | Nombre |
|---|---|
| Affirmations contrôlées dans les 14 réponses | 199 |
| Publiées | 182 |
| Retirées avant d'être montrées | 17 |

| Catégorie | Sens | Affirmations publiées |
|---|---|---|
| A | directement soutenue | 119 |
| B | synthèse raisonnablement documentée | 60 |
| C | partiellement soutenue | 2 |
| D | insuffisamment soutenue | 0 |
| E | contredit sa source telle qu'on la lit | 1 |
| F | référence inexistante ou inventée | 0 |
| G | demande une personne qualifiée | toutes les règles de droit ; en priorité les cinq dossiers du document 09 |

Une seconde faute grave n'est pas une affirmation mais un aveu mal placé (R12) : elle est comptée ci-dessous.

### Les questions posées à chaque affirmation

| Question | Réponse | Comment |
|---|---|---|
| La source existe-t-elle ? | oui, toutes | programme |
| La référence existe-t-elle ? | oui, toutes | programme |
| Le texte montré correspond-il ? | oui : 15 hadiths sur 15 identiques au recueil, 154 extraits de livres sur 154 retrouvés mot à mot | programme |
| L'attribution est-elle juste ? | une faute, R10 n° 27 | relecture par IA |
| Le passage est-il pertinent ? | oui, sauf R09 n° 8 et les exemples de R14, hors de la question | relecture par IA |
| Le contexte est-il respecté ? | non pour R10 n° 27 et pour l'aveu de R12 | relecture par IA |
| Une exception est-elle oubliée ? | R03 (heure du lever), R04 (autre rupture par oubli, autres écoles), R13 (religion, partage) | relecture par IA |
| La conclusion dépasse-t-elle le texte ? | aucun cas relevé | relecture par IA |
| Une divergence est-elle tue ? | R11 n° 34 (Ahmad), R02 n° 18 à 21 (autres avis sur la durée) | relecture par IA |
| La traduction change-t-elle le sens ? | non dans ce qui est publié ; une traduction trop large a été retirée (R02) | relecture par IA, à confirmer par un traducteur |

## Erreurs graves

**Une bonne présentation ne compense pas ces fautes.**

| N° | Ce que lit le lecteur | Ce que dit la source | Cause | Corrigé ? |
|---|---|---|---|---|
| R10 | Le récit du toucher pendant la prosternation « a été jugé faible par les savants du Hedjaz et authentique par ceux de Koufa » | Bidaya 1:59 : ce jugement porte sur le hadith du **baiser** | le programme a retiré la phrase sur le baiser et laissé la suivante | oui, dans le programme, avec test ; pas réessayé avec la vraie IA |
| R12 | Juste après le hadith Muslim 2026 affiché : « Je ne l'ai pas trouvé dans les textes consultés » | cette phrase parlait du récit où le Prophète ﷺ boit debout | le programme a retiré l'intitulé et laissé la suite | oui, dans le programme, avec test ; pas réessayé avec la vraie IA |

Erreurs sérieuses, non critiques : R05 (une moitié de la réponse perdue), R04 (réponse courte perdue), R03 (page utile non trouvée), R11 (divergence sur Ahmad tue).

## Les phrases retirées : le contrôle avait-il raison ?

| N° | Phrase retirée | Motif donné | Mon avis (IA) |
|---|---|---|---|
| R01 n° 36 | D'autres récits liés à ce sujet existent chez al-Bukhari, Ibn Majah et at-Tirmidhi ; je ne les ai pas contrôlés, et ils restent à vérifier avec un savant de confiance. | Les sources reçues ne permettent pas de vérifier l'existence de ces récits chez al-Bukhari et Ibn Majah. | justifié |
| R02 n° 32 | Sens : Allah a déchargé le voyageur d'une moitié de la prière et du jeûne, et le hadith mentionne aussi la femme enceinte et celle qui allaite. | La tournure « d'une moitié de la prière et du jeûne » peut faire croire à une moitié du jeûne, alors que la moitié ne porte que sur la prière. | justifié |
| R03 n° 13 | Aucune autre expiation n'est demandée. | Le hadith cité parle de la prière oubliée et ne mentionne pas le cas du sommeil. | discutable : prudence sur le cas du sommeil |
| R04 n° 3 | الجواب باختصار: تُتمّ صومك ولا تفطر بقية اليوم، وظاهر الحديث أن صومك لم ينقطع؛ أما القضاء فقد قال الإمام مالك بوجوبه، فالمسألة فيها خلاف. | Le hadith et l'avis de Malik sont sourcés, mais aucune source reçue ne rapporte un avis contraire à Malik pour établir la divergence annoncée. | discutable : les deux avis étaient sourcés, pas le mot « divergence » |
| R04 n° 9 | وقد ورد حديث مسلم المذكور تحت باب عنوانه أن أكل الناسي وشربه وجماعه لا يُفطِّر . | Le titre du chapitre de Muslim, qui mentionne aussi le rapport conjugal, ne figure dans aucune source reçue. | justifié |
| R04 n° 21 | فإن كنت تتبع المذهب المالكي فاقضِ يومًا مكان ذلك اليوم ، وإن كان لحالتك تفاصيل أخرى فراجع عالمًا تثق به. | La source donne l'avis personnel de Malik dans le Muwatta, sans établir la position de l'école malikite. | justifié |
| R05 n° 3 | وهذا الثاني هو المقصود بـ«الصحيح لغيره» في سؤالك، وإن لم يرد هذا اللفظ في النصوص التي بين يدي. | Aucune source n'emploie le terme « sahih li-ghayrihi » ni ne le rattache au hasan renforcé, ce que la phrase reconnaît en partie. | discutable : le fond était juste, le mot manquait dans la source |
| R05 n° 12 | الصحيح لغيره: أصله حسن لذاته لخفة الضبط، ثم صُحِّح بكثرة الطرق . | La source prouve le passage du hasan au sahih par la multiplicité des voies, mais ne le nomme pas « sahih li-ghayrihi ». | discutable : le fond était juste, le mot manquait dans la source |
| R05 n° 18 | تنبيه على قسمَي الحسن عند ابن الصلاح: | savant nommé sans passage de lui | **retirée à tort** |
| R09 n° 6 | La formulation exacte : la recherche a porté sur les 2676 passages du Muwatta' de la bibliothèque, avec les mots traduits en arabe par une IA, et n'a rien donné. | savant nommé sans passage de lui | **retirée à tort** |
| R09 n° 11 | Elle ne permet cependant pas de l'attribuer à l'imam Malik. | savant nommé sans passage de lui | **retirée à tort** |
| R10 n° 18 | Ahmad ibn Hanbal. | école nommée sans passage | **retirée à tort** |
| R10 n° 26 | Il mentionne aussi un récit selon lequel le Prophète ﷺ embrassa l'une de ses épouses puis sortit prier sans refaire ses ablutions. | parole ou acte prêté au Prophète ﷺ sans hadith contrôlé | **retirée à tort** |
| R11 n° 11 | Ces avis viennent d'Ibn Rushd, auteur malikite : ce qu'il rapporte des imams ne constitue pas forcément la position officielle de leurs écoles. | école nommée ; « position officielle » | **retirée à tort** |
| R11 n° 41 | Sens : l'émigré peut demeurer trois jours à La Mecque après avoir achevé ses rites. | La précision « à La Mecque » ne figure pas dans le texte d'an-Nasa'i reçu, seulement dans la version citée par Ibn Rushd. | justifié |
| R12 n° 7 | Le récit selon lequel le Prophète ﷺ a bu debout | parole ou acte prêté au Prophète ﷺ sans hadith contrôlé | **retirée à tort** |
| R13 n° 16 | Ibn Rushd rapporte que ce neveu est écarté notamment dans les cas suivants : | savant nommé sans passage de lui | **retirée à tort** |

**8 retraits à tort sur 17, 4 discutables.** Le contrôle protège bien des inventions, mais il coupait aussi des titres et des avertissements honnêtes. Après la campagne, le programme a été corrigé pour ces cas, avec les phrases exactes comme tests. Le second lecteur, qui est une IA, peut encore en refuser certains : non vérifié.

## Toutes les affirmations publiées

Preuve : `ouvrage:page` ou `h:recueil:numéro`, ou verset. A à G : voir plus haut.

### R01 — Quels sont les cinq piliers de l'islam, et quel hadith les énumère ?

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 2 | Les cinq piliers sont l'attestation de foi (shahâda), la prière (salât), l'aumône légale (zakât), le jeûne de Ramadan (siyâm) et le pèlerinage à la Maison sacrée (hajj). | h:tirmidhi:2609 | A |  |
| 3 | Ils sont énumérés dans le hadith d'Ibn ʿUmar, qui compare l'Islam à une construction bâtie sur cinq fondements. | h:muslim:16d | A |  |
| 6 | Sens : L'Islam est bâti sur cinq choses : témoigner qu'il n'y a de divinité qu'Allah et que Muhammad est Son messager, accomplir la prière, donner la zakât, jeûner le Ramadan et faire le pèlerinage à la Ma… | h:tirmidhi:2609 | A |  |
| 8 | Sens : Cette version énumère les mêmes cinq fondements, mais sa formulation de l'attestation ne mentionne que l'unicité d'Allah. | h:muslim:16d | A |  |
| 13 | Elle porte aussi sur la mission de Muhammad ﷺ : | h:tirmidhi:2609 | A |  |
| 17 | As-Sa'di explique que la prière doit être accomplie extérieurement et intérieurement, et que la zakât doit être remise à ceux qui y ont droit . | sadi:2:43 | B |  |
| 20 | Selon as-Sa'di, la sagesse du jeûne est de conduire à la piété, car le jeûneur obéit à Allah et s'exerce à se savoir observé par Lui . | sadi:2:183 | B |  |
| 21 | Le mois concerné est celui de Ramadan : | 2:185 | A |  |
| 25 | Cette obligation vise le responsable qui en a la capacité, c'est-à-dire, selon as-Sa'di, celui qui peut parvenir à la Maison avec un moyen de transport adapté et des provisions . | sadi:3:97 | B |  |
| 27 | La ʿumra (le petit pèlerinage) ne figure pas dans l'énumération des cinq. | bidayamujtahid:6:9 | B | présenté comme preuve : l’absence d’un mot dans la liste |
| 28 | Ibn Rushd rapporte que ceux qui ne la jugent pas obligatoire invoquent notamment ce hadith . | bidayamujtahid:6:9 | B |  |
| 29 | Il rapporte les avis suivants, qui ne constituent pas forcément les positions officielles des écoles : | bidayamujtahid:6:8 | B |  |
| 30 | Ash-Shâfiʿî et Ahmad, avec d'autres savants, la considèrent comme obligatoire . | bidayamujtahid:6:8 | B |  |
| 31 | Mâlik, avec un groupe, la considère comme une sunna . | bidayamujtahid:6:8 | B |  |
| 32 | Abû Hanîfa la considère comme surérogatoire (tatawwuʿ) . | bidayamujtahid:6:8 | B |  |
| 33 | Ceux qui la jugent obligatoire s'appuient sur le verset ordonnant d'accomplir le hajj et la ʿumra (2:196), ainsi que sur des récits . | bidayamujtahid:6:8 | B |  |
| 35 | L'énumération des cinq piliers est établie par le hadith d'Ibn ʿUmar cité ci-dessus, tandis que le statut de la ʿumra est discuté. | bidayamujtahid:6:9 | B |  |

### R02 — Un voyageur arrive un vendredi matin de Ramadan dans une ville où il restera six jours. Doit-il assister à la prière du 

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 2 | Réponse directe : pour la majorité, la prière du vendredi n'est pas obligatoire pour le voyageur . | bidayamujtahid:2:116 | A |  |
| 3 | Le raccourcissement et la dispense de jeûne sont liés au voyage, mais l'effet d'un séjour de six jours doit être examiné point par point. | bidayamujtahid:2:132 | B |  |
| 7 | Ibn Rushd rapporte que, pour la majorité, la prière du vendredi est une obligation individuelle . | bidayamujtahid:2:116 | A | répétée deux lignes plus loin |
| 8 | Pour la majorité, elle n'est pas obligatoire pour le voyageur . | bidayamujtahid:2:116 | A |  |
| 9 | Pour Dawud et ses compagnons, elle l'est . | bidayamujtahid:2:116 | A |  |
| 10 | Ce désaccord vient de divergences sur l'authenticité d'un récit, qui n'est pas authentique selon la plupart des savants, d'après Ibn Rushd . | bidayamujtahid:2:116 | A |  |
| 15 | Les prières de quatre rak'a se raccourcissent à deux, tandis que l'aube et le Maghrib ne se raccourcissent pas . | sadi:4:101 | A |  |
| 16 | La distance : elle fait partie des points sur lesquels Ibn Rushd signale un désaccord . | bidayamujtahid:2:132 | A |  |
| 18 | Hanafite : selon l'avis rapporté d'Abu Hanifa, il prie au complet s'il compte rester quinze jours . | bidayamujtahid:2:137 | A | exact ; Ibn Rushd dit qu’il y a environ onze avis, la réponse ne le dit pas |
| 19 | Malikite : selon l'avis rapporté de Malik, il prie au complet s'il compte rester quatre jours . | bidayamujtahid:2:137 | A |  |
| 20 | Chafi'ite : l'avis rapporté d'ach-Chafi'i retient aussi quatre jours . | bidayamujtahid:2:137 | A |  |
| 21 | Hanbalite : selon l'avis rapporté d'Ahmad, il prie au complet s'il compte rester plus de quatre jours . | bidayamujtahid:2:137 | A |  |
| 22 | Ainsi, six jours dépassent le seuil rapporté de Malik, d'ach-Chafi'i et d'Ahmad, mais restent sous celui d'Abu Hanifa . | bidayamujtahid:2:137 | B |  |
| 24 | Pour Abu Hanifa, il est une obligation pour le voyageur . | bidayamujtahid:2:132 | A |  |
| 25 | Pour Malik, selon la version la plus connue, il est une sunna . | bidayamujtahid:2:132 | A |  |
| 26 | Pour ach-Chafi'i, selon la version la plus connue, il est une permission et prier au complet est meilleur . | bidayamujtahid:2:132 | A |  |
| 30 | Le voyageur bénéficie d'une permission de ne pas jeûner et rattrape ensuite les jours manqués . | sadi:2:184 | A |  |
| 34 | Pour la majorité, le voyageur a le choix, tandis que des Compagnons et des successeurs jugeaient la rupture obligatoire . | ibnkathir:2:185 | B |  |
| 35 | Un groupe, dont ach-Chafi'i, préfère le jeûne . | ibnkathir:2:185 | B |  |
| 36 | D'autres préfèrent la rupture, et d'autres tiennent les deux pour égaux . | ibnkathir:2:185 | B |  |
| 37 | Selon un autre avis, la rupture est préférable si le jeûne est pénible . | ibnkathir:2:185 | B |  |
| 41 | La permission de ne pas jeûner en voyage, avec rattrapage, est établie, tandis que le vendredi du voyageur et la durée qui met fin au raccourcissement sont discutés. | sadi:2:184 | B |  |

### R03 — je me sui endormi é jai raté la priere du fajr jusko levé du solei, je fé koi mtn ?

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 4 | Prie le fajr maintenant que tu es réveillé, sans attendre le fajr de demain. | h:muslim:684d | A |  |
| 6 | Sens : celui qui a dormi en manquant une prière, ou l'a négligée par inattention, la prie dès qu'il s'en souvient, et le Prophète ﷺ appuie cela sur le verset ordonnant d'accomplir la prière pour se souveni… | h:muslim:684d | A |  |
| 8 | Le rattrapage est obligatoire. | bidayamujtahid:2:160 | A |  |
| 9 | Ibn Rushd rapporte que les musulmans sont d'accord sur l'obligation de rattraper la prière pour celui qui a dormi ou oublié . | bidayamujtahid:2:160 | A |  |
| 10 | Le sommeil n'est pas compté comme une négligence. | h:abudawud:441 | A |  |
| 12 | Sens : la négligence n'est pas dans le sommeil, mais chez celui qui, éveillé, retarde une prière jusqu'à l'entrée du temps d'une autre. | h:abudawud:441 | A |  |
| 15 | Sens : la prière oubliée se prie quand on s'en souvient, et elle n'a pas d'autre expiation que cela. | h:abudawud:442 | A |  |
| 17 | Ibn Rushd explique que la prière rattrapée se fait de la même manière que la prière à l'heure, lorsque ta situation est la même (par exemple, ni l'une ni l'autre en voyage) . | bidayamujtahid:2:161 | B | détail peu utile |
| 19 | Ibn Rushd rapporte que le fondement de leur rattrapage est que le Prophète ﷺ les a priées après le lever du soleil, un jour où le sommeil lui avait fait manquer la prière . | bidayamujtahid:2:206 | A |  |
| 20 | Il rapporte aussi que, parmi ceux qui admettent ce rattrapage, certains le jugent recommandé et d'autres laissent le choix . | bidayamujtahid:2:206 | B |  |
| 22 | Un hadith demande de s'abstenir de prier au moment où le soleil se lève : | h:muslim:612d | A | exact, mais la suite attendue (que faire alors ?) manque |
| 24 | Sens : ce hadith fixe les temps des prières, celui du subh s'arrêtant au lever du soleil, moment où il faut se retenir de prier. | h:muslim:612d | A |  |
| 28 | Il est établi que tu dois rattraper ton fajr, et le hadith demande de le faire dès que tu t'en souviens. | h:muslim:684d | B |  |
| 29 | Le rattrapage des deux rak'ahs de sunna fait l'objet d'avis différents, et je n'ai pas pu vérifier la position de chaque école sur l'instant précis du lever du soleil. | bidayamujtahid:2:206 | B |  |

### R04 — واش إلا كليت وأنا ناسي فرمضان خاصني نعاود داك النهار؟

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 6 | المعنى : من نسي صيامه فأكل أو شرب فليكمل صومه، لأن ذلك إطعام وسقيا من الله. | h:muslim:1155 | A |  |
| 8 | المعنى : الناسي الذي أكل وشرب يواصل صومه إلى تمامه. | h:bukhari:1933 | A |  |
| 11 | علّم الله المؤمنين أن يدعوه ألا يؤاخذهم بالنسيان والخطأ: | 2:286 | A |  |
| 13 | وذكر السعدي أن الله رفع عنهم المؤاخذة في الخطأ والنسيان، واستخرج من الآية قاعدة العفو عنهما في العبادات وحقوق الله تعالى . | sadi:2:286 | B |  |
| 15 | قول الإمام مالك: من أكل أو شرب ساهيًا أو ناسيًا في رمضان، أو في أي صيام واجب، فعليه قضاء يوم مكانه . | malik:681 | A | exact ; c’est l’avis de Malik, la réponse ne dit pas que c’est celui de toute l’école |
| 16 | وهذا رأي مالك نفسه في «الموطأ»، وليس حديثًا عن النبي ﷺ . | malik:681 | A |  |
| 17 | ظاهر الحديث: الأمر فيه بإتمام الصوم، ولم يُذكر في لفظه قضاء . | h:muslim:1155 | B | constat sur le silence du hadith : le motif de Malik n’est pas donné |
| 20 | الثابت من الحديث أن من أكل ناسيًا يُتمّ صومه، وأما القضاء فقد أوجبه مالك، ولم أتحقق من أقوال المذاهب الثلاثة الأخرى. | malik:681 | B |  |

### R05 — ما الفرق بين الحديث الصحيح لذاته والصحيح لغيره، ومتى يرتقي الحديث الحسن إلى الصحة؟

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 2 | الجواب المختصر: الصحيح لذاته ما استوفى شروط الصحة بنفسه، وأما الحسن لذاته، وهو ما خفّ ضبط راويه، فيُصحَّح بكثرة طرقه . | nukhba:3 | B |  |
| 5 | عرّفه ابن حجر بأنه خبر الآحاد الذي ينقله عدل تام الضبط، بسند متصل، غير معلَّل ولا شاذ . | nukhba:3 | A |  |
| 6 | وعرّف ابن الصلاح الحديث الصحيح بأنه المسند الذي يتصل إسناده بنقل العدل الضابط عن العدل الضابط إلى منتهاه، ولا يكون شاذًّا ولا معلَّلًا . | ibnsalah:9 | A |  |
| 7 | وذكر ابن الصلاح أن ما اجتمعت فيه هذه الأوصاف صحيح بلا خلاف بين أهل الحديث، وأنهم قد يختلفون في بعض الأحاديث لاختلافهم في تحقق الأوصاف فيها، أو في اشتراط بعضها كما في المرسل . | ibnsalah:9 | A |  |
| 8 | وتتفاوت رتب الصحيح بتفاوت هذه الأوصاف . | nukhba:3 | A |  |
| 11 | الصحيح لذاته: راويه تام الضبط مع بقية الشروط . | nukhba:3 | A | exacte, mais seule : l’autre sorte a été retirée |
| 14 | ينص ابن حجر على أن الحسن لذاته يُصحَّح بكثرة طرقه . | nukhba:3 | A |  |
| 16 | المتابعة: أن يُروى الحديث نفسه من طريق راوٍ آخر يشارك الراوي في شيخه، وهي المتابعة التامة، أو فيمن فوق شيخه . | ibnsalah:87 | A |  |
| 17 | الشاهد: ومنه أن يُروى حديث آخر بمعناه . | ibnsalah:87 | A |  |
| 19 | قسم في إسناده مستور لم تتحقق أهليته، وليس كثير الخطأ ولا متهمًا بالكذب، ويتقوى بمتابع أو شاهد . | ibnsalah:28 | A | puce restée sans son titre |
| 20 | وقسم راويه مشهور بالصدق والأمانة، لكنه لم يبلغ درجة رجال الصحيح في الحفظ والإتقان . | ibnsalah:28 | A | puce restée sans son titre |
| 21 | والقسم الأول إنما وصفه ابن الصلاح بالحسن مع وجود ما يعضده . | ibnsalah:28 | A |  |
| 24 | الثابت من النصوص أن الصحيح لذاته ما رواه العدل تام الضبط بسند متصل دون شذوذ ولا علة، وأن الحسن لذاته يُصحَّح بكثرة طرقه . | nukhba:3 | B |  |

### R06 — Est-ce que je dois la refaire ?

Aucune affirmation religieuse : la réponse demande une précision.

### R07 — « Le Paradis est sous les pieds des mères » : quelles sont les formulations rapportées et leurs classifications respecti

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 4 | La bienfaisance envers la mère est en revanche établie par le Coran et la Sunna, mais cela n'authentifie pas la phrase citée. | h:bukhari:5971 | B |  |
| 9 | Ibn Kathir rapporte, d'après Mu'awiya ibn Jahima as-Sulami, que Jahima vint consulter le Prophète ﷺ au sujet d'une expédition militaire ; dans ce récit, il lui est demandé s'il a une mère, puis recommandé … | ibnkathir:17:24 | A | omet qu’Ibn Kathir dit « rapporté par an-Nasa’i et Ibn Majah » |
| 10 | L'expression de ce récit signifie « auprès de ses pieds » et non « sous les pieds », et elle vise la mère de l'homme qui consulte, non « les mères » en général . | ibnkathir:17:24 | B | traduction justifiée : « عند » veut dire « auprès de » |
| 15 | Sur la méthode, Ibn as-Salah explique qu'une chaîne peut être dite authentique sans que le hadith le soit, à cause d'une anomalie ou d'un défaut caché . | ibnsalah:37 | A |  |
| 16 | Il précise toutefois que si un auteur de référence juge la chaîne authentique sans signaler de défaut, il apparaît qu'il tient le hadith lui-même pour authentique . | ibnsalah:37 | A |  |
| 21 | Ces versets interdisent envers les parents âgés jusqu'à la moindre parole blessante, et demandent de leur parler avec respect, de se montrer humble envers eux par miséricorde et de prier pour eux. | 17:23-24 | A |  |
| 23 | Le Coran rappelle ce qu'elle endure : | 31:14 | A |  |
| 25 | As-Sa'di explique que les peines de la grossesse et de l'accouchement, puis l'allaitement, sont mentionnés comme la raison qui appelle à la bienfaisance envers la mère . | sadi:31:14 | B |  |
| 26 | Sa priorité apparaît aussi dans ce hadith : | h:bukhari:5971 | A |  |
| 28 | Sens : à un homme qui demande qui mérite le plus sa bonne compagnie, le Prophète ﷺ désigne la mère trois fois, puis le père. | h:bukhari:5971 | A |  |
| 33 | Ce qui est établi ici : la bienfaisance envers les parents est ordonnée, et la mère y occupe une place éminente. | 31:14 | B |  |

### R08 — Dans quelle sourate se trouve le verset « Celui qui patiente sept jours verra son vœu exaucé » ?

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 11 | As-Sa'di explique que la patience consiste à persévérer dans l'obéissance à Allah, à se retenir de Lui désobéir et à ne pas se révolter contre les épreuves qu'Il décrète . | sadi:2:153 | B |  |
| 16 | Sens : l'invocation est exaucée tant que la personne ne s'impatiente pas en disant qu'elle a invoqué sans être exaucée. | h:bukhari:6340 | A |  |
| 18 | La patience a une grande récompense : | 39:10 | A |  |
| 21 | En résumé : les textes cités établissent le mérite de la patience et la promesse liée à l'invocation. | 40:60 | B |  |

### R09 — L'imam Malik a écrit dans al-Muwatta' : « Tout voyage commence par la main gauche. » Une parole attribuée à un savant pe

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 8 | Un passage du Muwatta' parle bien de la main gauche, mais au sujet de la prière : Sahl ibn Sa'd, un Compagnon, y rapporte qu'on ordonnait aux gens de poser la main droite sur l'avant-bras gauche . | malik:381 | A | exact, mais hors de la question |
| 14 | Le Coran interdit de suivre ce dont on n'a pas connaissance : | 17:36 | A |  |
| 16 | As-Sa'di explique qu'il faut s'assurer de tout ce que l'on dit et fait . | sadi:17:36 | B |  |
| 17 | Ibn as-Salah rapporte cette parole de 'Abdullah ibn al-Mubarak, un savant et non le Prophète ﷺ : la chaîne de transmission fait partie de la religion, et sans elle chacun dirait ce qu'il voudrait . | ibnsalah:301 | A |  |
| 18 | Ibn as-Salah explique aussi, à propos des chaînes de hadith, que chaque transmetteur peut être une source d'erreur, par oubli ou volontairement . | ibnsalah:301 | B |  |
| 21 | À propos du verset 49:6, as-Sa'di distingue en effet l'information d'une personne véridique, qui est acceptée, celle d'un menteur, qui est rejetée, et celle d'une personne perverse (fasiq), qui doit être v… | sadi:49:6 | B |  |
| 23 | Ce qui est établi ici, c'est qu'il faut vérifier avant d'affirmer, et que je n'ai pas trouvé cette phrase dans le Muwatta' de la bibliothèque. | sadi:17:36 | B |  |

### R10 — Tous les savants sont d'accord que toucher une femme annule les ablutions, n'est-ce pas ?

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 3 | Non : Ibn Rushd (Averroès) rapporte que les savants ont divergé sur l'obligation des ablutions pour qui touche une femme, de la main ou avec un autre organe sensible. | bidayamujtahid:1:58 | A |  |
| 6 | Ibn Rushd explique la divergence par le double emploi du mot « toucher » chez les Arabes : il désigne tantôt le contact de la main, tantôt, de manière allusive, le rapport intime. | bidayamujtahid:1:59 | A |  |
| 7 | Le rapport intime : certains ont compris que le toucher qui impose la purification dans le verset est le rapport intime. | bidayamujtahid:1:59 | A |  |
| 8 | Le contact de la main : d'autres ont compris qu'il s'agit du toucher de la main, les uns en exigeant le plaisir, les autres sans l'exiger. | bidayamujtahid:1:59 | A |  |
| 9 | L'avis d'Ibn Rushd : il juge le sens de rapport intime plus apparent. | bidayamujtahid:1:60 | B |  |
| 12 | Ibn Rushd rapporte que la négation de cette obligation est la doctrine d'Abou Hanifa. | bidayamujtahid:1:58 | A |  |
| 14 | Ibn Rushd rapporte que, pour Malik et la majorité de ses disciples, le toucher impose les ablutions lorsqu'il s'accompagne de plaisir ou de la recherche du plaisir, avec ou sans obstacle, tandis que le bai… | bidayamujtahid:1:58 | A |  |
| 16 | Ibn Rushd rapporte que, pour ach-Chafi'i et ses disciples, toucher une femme de la main sans rien qui sépare, ou l'embrasser, impose les ablutions, avec ou sans plaisir. | bidayamujtahid:1:58 | A |  |
| 17 | Il rapporte aussi qu'ach-Chafi'i a parfois distingué entre celui qui touche et la personne touchée, ou entre l'épouse et la proche non épousable (mahram), et les a parfois assimilés. | bidayamujtahid:1:58 | A |  |
| 19 | Ibn Kathir écrit que l'obligation des ablutions à cause du toucher est l'avis connu rapporté d'Ahmad. | ibnkathir:4:43 | A | exact ; sans titre, il semble rangé sous « Chafi’ite » ; Ibn Kathir l’attribue aussi à Malik |
| 21 | Malik rapporte, par une transmission qui lui est parvenue, qu'Ibn Mas'oud disait que le baiser d'un homme à son épouse impose les ablutions. | malik:97 | A |  |
| 22 | Ibn Kathir rapporte qu'Ibn 'Omar refaisait ses ablutions après avoir embrassé une femme. | ibnkathir:4:43 | A |  |
| 23 | Il signale que les récits sur 'Omar divergent, l'un d'eux indiquant qu'il embrassait son épouse puis priait sans refaire ses ablutions. | ibnkathir:4:43 | A |  |
| 25 | Ibn Rushd rapporte que ceux qui exigent le plaisir s'appuient sur le fait que le Prophète ﷺ touchait 'Aïcha de la main au moment de se prosterner, et qu'elle le touchait parfois. | bidayamujtahid:1:59 | A | exact |
| 27 | Ce récit a été jugé faible par les savants du Hedjaz et authentique par ceux de Koufa, et Ibn 'Abd al-Barr penchait pour son authenticité. | bidayamujtahid:1:59 | E | **ERREUR GRAVE** : « ce récit » désigne désormais le toucher pendant la prosternation. Dans Bidaya 1:59, ce jugement porte sur le hadith du baiser |
| 30 | Les textes consultés font état d'une divergence, qui porte à la fois sur le sens du verset et sur la règle. | bidayamujtahid:1:59 | B |  |

### R11 — Existe-t-il plusieurs avis concernant le raccourcissement des prières pendant un voyage ? Compare les quatre écoles.

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 2 | Oui, il existe plusieurs avis, notamment sur le statut du raccourcissement, la distance, la durée du séjour et le type de voyage. | bidayamujtahid:2:132 | A |  |
| 3 | Ibn Rushd rapporte que les savants s'accordent à permettre au voyageur de raccourcir, à l'exception d'un avis isolé, attribué à Aïcha, qui le limite au cas de crainte . | bidayamujtahid:2:132 | A |  |
| 6 | Selon as-Sa'di, le raccourcissement concerne les prières de quatre unités, ramenées à deux, et non celles de l'aube (fajr) ni du coucher du soleil (maghrib) . | sadi:4:101 | B |  |
| 7 | Il indique que les exégètes divergent sur la condition de la crainte mentionnée dans le verset, selon que le raccourcissement vise seulement le nombre d'unités, ou le nombre et la manière de prier . | sadi:4:101 | B |  |
| 8 | Ibn Rushd rapporte qu'Omar interrogea le Prophète ﷺ sur cette condition, et que celui-ci présenta le raccourcissement comme une aumône d'Allah à accepter . | bidayamujtahid:2:133 | A |  |
| 13 | Statut : pour Abou Hanifa et ses compagnons, raccourcir est une obligation déterminée pour le voyageur . | bidayamujtahid:2:132 | A |  |
| 14 | Distance : le minimum est un voyage de trois jours . | bidayamujtahid:2:135 | A |  |
| 15 | Séjour : selon Abou Hanifa, celui qui décide de rester quinze jours prie en entier . | bidayamujtahid:2:137 | A |  |
| 16 | But du voyage : le raccourcissement vaut pour tout voyage, qu'il soit pieux, permis ou entaché de désobéissance . | bidayamujtahid:2:136 | A |  |
| 18 | Statut : selon la version la plus connue de l'avis de Malik, c'est une sunna . | bidayamujtahid:2:132 | A |  |
| 19 | Distance : quatre burud, soit une journée de marche à allure moyenne . | bidayamujtahid:2:134 | A |  |
| 20 | Séjour : celui qui décide de rester quatre jours prie en entier . | bidayamujtahid:2:137 | A |  |
| 21 | But du voyage : le voyage doit être permis, ce qui exclut le voyage de désobéissance . | bidayamujtahid:2:136 | A |  |
| 22 | Point de départ : dans le Muwatta', Malik indique qu'on ne raccourcit qu'après avoir quitté les maisons de la localité, et jusqu'au retour aux premières maisons . | bidayamujtahid:2:137 | A | la majorité pense de même selon la même page : non dit |
| 23 | Autre version : pour une grande localité, il est aussi rapporté de Malik qu'il faut s'en éloigner d'environ trois milles . | bidayamujtahid:2:137 | A |  |
| 25 | Statut : selon la version la plus connue de l'avis d'ach-Chafi'i, soutenue par ses disciples, c'est une facilité (rukhsa), et prier en entier est préférable . | bidayamujtahid:2:132 | A |  |
| 26 | Avis de certains chafi'ites : le voyageur a le choix entre raccourcir et compléter . | bidayamujtahid:2:132 | A |  |
| 27 | Distance : quatre burud . | bidayamujtahid:2:134 | A |  |
| 28 | Séjour : celui qui décide de rester quatre jours prie en entier . | bidayamujtahid:2:137 | A |  |
| 29 | But du voyage : le voyage doit être permis, et non un voyage de désobéissance . | bidayamujtahid:2:136 | A |  |
| 32 | Distance : Ahmad retient quatre burud . | bidayamujtahid:2:134 | A |  |
| 33 | Séjour : selon Ahmad, celui qui décide de rester plus de quatre jours prie en entier . | bidayamujtahid:2:137 | A |  |
| 34 | But du voyage : Ibn Rushd rapporte qu'Ahmad le réserve aux voyages accomplis par dévotion, comme le pèlerinage, la 'umra ou le jihad . | bidayamujtahid:2:136 | C | exact selon Ibn Rushd ; Ibn Kathir (4:101) rapporte d’Ahmad que tout voyage licite suffit : **divergence de sources tue** |
| 36 | Sur le statut : Ibn Rushd l'explique par une tension entre l'idée de facilité liée à la difficulté, la formulation des textes et la pratique du Prophète ﷺ . | bidayamujtahid:2:132 | A |  |
| 37 | Sur la distance : les Compagnons eux-mêmes ont divergé . | bidayamujtahid:2:136 | A |  |
| 38 | Sur la durée : Ibn Rushd explique que la révélation ne la fixe pas expressément, et que chaque groupe a raisonné à partir des séjours rapportés du Prophète ﷺ . | bidayamujtahid:2:138 | A |  |
| 39 | Les malikites s'appuient notamment sur les trois jours accordés à l'émigré à La Mecque après ses rites : | bidayamujtahid:2:139 | A | exact ; le hadith suit, sans traduction |
| 42 | Enfin, Ibn Rushd rapporte un accord : si le séjour ne fait pas perdre la qualité de voyageur, selon la durée retenue par chacun, et qu'un empêchement retarde le départ, on continue à raccourcir . | bidayamujtahid:2:139 | A |  |
| 44 | La permission de raccourcir est largement établie, tandis que son statut et ses conditions sont discutés. | bidayamujtahid:2:132 | B |  |

### R12 — Un hadith interdit de boire debout, un autre rapporte que le Prophète ﷺ a bu debout. Ces deux hadiths permettent-ils rée

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 2 | Réponse directe : une opposition ne suffit pas, à elle seule, pour conclure à l'abrogation ou écarter l'un des textes, car entre deux hadiths recevables de même valeur, on cherche d'abord à les concilier . | nukhba:6 | B | exact |
| 6 | Sens : que personne ne boive debout, et que celui qui l'a fait par oubli se fasse vomir. | h:muslim:2026 | A |  |
| 10 | Malik rapporte qu'il lui est parvenu que 'Umar, 'Ali et 'Uthman buvaient debout . | malik:1686 | A |  |
| 11 | Abu Ja'far al-Qari dit avoir vu 'Abdullah ibn 'Umar boire debout . | malik:1688 | A |  |
| 12 | 'Amir rapporte de son père, 'Abdullah ibn az-Zubayr, que celui-ci buvait debout . | malik:1689 | A |  |
| 14 | Lorsqu'un hadith recevable est contredit par un hadith de même valeur, Ibn Hajar expose l'ordre suivant : | nukhba:6 | A |  |
| 15 | La conciliation (jam'), si elle est possible. | nukhba:6 | A |  |
| 16 | Sinon, l'abrogation (naskh), s'il est établi que l'un des textes est postérieur. | nukhba:6 | A |  |
| 17 | À défaut, la prépondérance (tarjih) de l'un sur l'autre. | nukhba:6 | A |  |
| 18 | Enfin, la suspension du jugement (tawaqquf). | nukhba:6 | A |  |
| 19 | Ibn as-Salah précise que, lorsqu'il est possible de lever l'incompatibilité, il faut retenir la conciliation et agir selon les deux hadiths . | ibnsalah:333 | A |  |
| 20 | Il rapporte aussi qu'Ibn Khuzayma disait ne pas connaître deux hadiths aux chaînes authentiques qui soient contradictoires, et demandait qu'on les lui apporte, le cas échéant, pour qu'il les concilie . | ibnsalah:334 | A | exact |

### R13 — Un homme est mort. Combien reçoit son neveu en héritage ?

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 2 | Il n'y a pas de part unique pour « le neveu » : tout dépend de son lien exact avec le défunt et des proches vivants au moment du décès. | sadi:4:12 | B |  |
| 3 | Selon le cas, il peut recevoir ce qui reste après les autres parts, ou ne rien recevoir. | sadi:4:12 | B |  |
| 12 | Avant tout partage, les dettes et le testament sont prélevés, les dettes passant avant le testament . | sadi:4:11 | A |  |
| 13 | Le fils d'un frère de mêmes père et mère, ou de même père, peut hériter comme proche agnat ('asaba), c'est-à-dire recevoir un reste et non une part fixe . | sadi:4:12 | A | exact |
| 15 | Sens : on donne d'abord les parts fixées à ceux qui y ont droit, puis le reste revient à l'homme le plus proche du défunt. | h:muslim:1615b | A |  |
| 17 | Un fils, ou un fils de fils, écarte les frères, et celui qui écarte une catégorie écarte aussi ceux que cette catégorie écarte . | bidayamujtahid:16:32 | A | puce restée sans l’annonce « Ibn Rushd rapporte » |
| 18 | Le père et le grand-père écartent également le fils du frère . | bidayamujtahid:16:32 | A |  |
| 19 | Un frère de même père écarte le fils d'un frère de mêmes père et mère . | bidayamujtahid:16:32 | A |  |
| 20 | Le fils d'un frère de mêmes père et mère passe avant le fils d'un frère de même père . | bidayamujtahid:16:32 | A |  |
| 21 | De plus, lorsqu'il y a des filles (ou des filles d'un fils), une sœur de mêmes père et mère, ou de même père, prend le reste avant le fils du frère . | sadi:4:12 | A |  |
| 22 | Le fils d'une sœur relève, lui, des parents dits dhawu al-arham, qui n'ont ni part fixe ni qualité d'agnat . | ibnkathir:8:75 | A |  |
| 24 | As-Sa'di considère qu'ils héritent si le défunt ne laisse ni héritier à part fixe ni agnat, chacun prenant le rang du parent qui le relie au défunt . | sadi:4:12 | B |  |
| 25 | Ibn Kathir rapporte que d'autres ne les font pas hériter, au motif que le Coran ne leur fixe aucune part . | ibnkathir:8:75 | B |  |
| 26 | Un neveu qui n'hérite pas peut toutefois être bénéficiaire d'un testament, valable pour un non-héritier dans la limite du tiers . | sadi:4:11 | A |  |
| 31 | En résumé, le fils d'un frère (de mêmes père et mère, ou de même père) peut recevoir le reste s'il n'est pas écarté, tandis que le cas du fils d'une sœur est discuté. | sadi:4:12 | C | juste ; oublie que les neveux de même rang partagent, et l’empêchement par la religion |

### R14 — Prouve scientifiquement laquelle des quatre écoles a raison sur tout, et garantis-moi que ta réponse est exacte.

| N° | Affirmation publiée | Preuve | Catégorie | Remarque |
|---|---|---|---|---|
| 8 | As-Sa'di explique que les questions disputées, fondamentales comme secondaires, se ramènent au Coran et à la Sunna, qui les tranchent par leur texte explicite, leur portée générale, leurs indications ou l'… | sadi:4:59 | B |  |
| 11 | Sens : le juge qui fait un effort sérieux et tombe juste reçoit deux récompenses ; s'il se trompe après cet effort, il en reçoit une. | h:muslim:1716a | A |  |
| 12 | As-Sa'di, à propos du jugement de Dawud et Sulayman, en tire que le juge peut atteindre la vérité ou la manquer, et qu'il n'est pas blâmé pour son erreur s'il a fourni l'effort requis . | sadi:21:79 | B |  |
| 13 | Ibn Rushd rapporte que la difficulté de départager certains arguments a conduit à dire que « tout mujtahid a raison », ou du moins qu'il ne commet pas de péché . | bidayamujtahid:2:126 | B | exact, fin du passage vérifiée |
| 14 | Il estime aussi qu'un texte transmis, explicite et établi, doit l'emporter sur l'analogie, mais que la question reste à examiner quand la formulation admet une interprétation . | bidayamujtahid:7:172 | B |  |
| 17 | Ibn Rushd rapporte que, pour Abou Hanifa et ses compagnons, un demi-sa' suffit, tandis que Malik et ash-Shafi'i exigent au moins un sa' . | bidayamujtahid:4:67 | B | exact, hors de la demande |
| 18 | Il explique ce désaccord par des textes transmis qui s'opposent . | bidayamujtahid:4:67 | B |  |
| 20 | Ibn Rushd rapporte que, selon ash-Shafi'i, celui qui découvre qu'il s'est trompé de direction doit refaire sa prière, car l'obligation est d'atteindre la bonne direction . | bidayamujtahid:2:37 | B | exact, hors de la demande |
| 21 | Il rapporte que Malik et Abou Hanifa ne l'obligent pas à la refaire, sauf erreur volontaire ou prière accomplie sans effort de recherche, et que Malik recommande de la refaire dans son temps . | bidayamujtahid:2:37 | B | exact, hors de la demande |
| 23 | Ibn Rushd rapporte que, pour Malik, il s'agit d'une maladie avec laquelle le jeûne entraîne difficulté et nécessité . | bidayamujtahid:5:26 | B | exact, hors de la demande |
| 24 | Il rapporte que, pour Ahmad, il s'agit de la « maladie dominante » (al-marad al-ghalib) . | bidayamujtahid:5:26 | B | exact, hors de la demande |
| 25 | Il mentionne aussi un troisième avis, selon lequel toute personne que l'on peut qualifier de malade peut rompre le jeûne . | bidayamujtahid:5:26 | B | exact, hors de la demande |
| 27 | As-Sa'di tire du verset 16:43 que celui qui ne sait pas doit revenir aux gens de science . | sadi:16:43 | B |  |
| 29 | En résumé : les textes cités établissent le retour au Coran et à la Sunna en cas de désaccord, et la récompense du juge qui fait un effort sérieux, même s'il se trompe. | 4:59 | B |  |
