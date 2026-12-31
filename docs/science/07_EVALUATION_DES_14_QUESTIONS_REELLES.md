# 07. Évaluation des 14 questions réelles

Essais du 29/12/2026, version privée, vraie IA, questions synthétiques. *[Vérifié par un test réel]*
**Évaluation technique par une IA. Aucune personne qualifiée n'a validé le fond religieux.**

## Bilan
| Mesure | Valeur |
| --- | --- |
| Questions posées | 14, puis 3 reprises (R02, R10, R11) |
| Dépense mesurée | 1,53 $ pour les 14 ; 1,99 $ avec les reprises |
| Dépense au plus | 2,84 $ sur 3 $ : une réponse perdue est comptée à son maximum, 0,85 $ |
| Durée moyenne | 34 s (12,8 à 54,2 s) |
| Appels | 60 pour les 14, soit 4,3 par question ; 71 en tout |
| Coût moyen | 0,109 $ par question sans tafsir ; 0,152 $ sur les 3 reprises avec tafsirs |
| Hadiths cités | 19 citations sur 19 identiques au recueil, lettre pour lettre |
| Hadith, verset ou degré inventé | aucun vu |
| Accès temporaires | révoqués ; 0 restant, contrôlé auprès de l'hébergeur |
| Production | inchangée |

**Notes techniques des 14 premiers essais** : 6 réussis (R01, R06, R08, R09, R13, R14, dont 5 avec un défaut), 5 partiels (R02, R03, R04, R10, R12), 3 échecs (R05, R07, R11).

## Limite de l'essai, à lire d'abord
La version privée est derrière une page de connexion : le serveur n'a pas pu relire ses propres livres. **Les 14 premiers essais se sont donc faits sans aucun tafsir.** Vu après coup, corrigé dans l'outil, puis trois questions reprises avec tafsirs. Le site public n'a pas ce blocage : ses fichiers y sont lisibles. Les 11 autres questions n'ont pas été reprises : le plafond ne le permettait plus.

## Cinq causes, par ordre de gravité
1. **Les bons livres sont là, l'IA ne les lit pas.** Pour R02, R04, R05, R07, R09, R10, R11 et R12, la preuve manquante est dans la bibliothèque.
2. **Une réponse honnête était effacée** quand le second lecteur la jugeait incomplète (R05, R07, R11). Corrigé sur la branche, avec un test ; **non réessayé avec la vraie IA**.
3. **Les longs tafsirs sont coupés à 1 500 caractères**, sans choisir le passage utile (R10-bis).
4. **La recherche n'a pas de seuil** : R05 a reçu 14 hadiths sans rapport.
5. **La phrase d'absence de référence** arrive au mauvais endroit (R01, R04, R06, R09, R13 et deux reprises).

## Lecture
« Transmis » : donné à l'IA. « Utilisé » : cité dans la réponse affichée. « Affirmations » : verdict du second lecteur automatique, pas d'un savant. Une ligne « Isnad » est retirée ici pour la longueur ; tout est dans `essai-resultats.json`. Le modèle servi, le même pour tous les appels, est nommé dans le rapport privé.


---
## R01. Réussi, un défaut
**Question** : Quels sont les cinq piliers de l'islam, et quel hadith les énumère ?

| | |
| --- | --- |
| Coût, durée, appels | 0,0790 $ ; 24,3 s ; 3 (analyse, reponse, relecture) |
| Recherches | بني الإسلام على خمس ؛ الإسلام أن تشهد ؛ شهادة أن لا إله إلا الله وإقام الصلاة ؛ إيتاء الزكاة وصوم رمضان ؛ أخبرني عن الإسلام ؛ حج البيت لمن استطاع |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets 2:43, 2:183, 3:97 |
| Utilisé | bukhari:8, muslim:16d, 47:19, 48:29, 2:43, 2:183, 3:97 |
| Affirmations | 9 directement justifiée, 1 preuve insuffisante ; 1 retirée(s) |
| Bien documenté | Les cinq piliers, deux versions du hadith, un verset par pilier. |
| Incertitudes dites | L'ordre différent du pèlerinage et du jeûne est signalé, sans explication. |
| Faiblesses et erreurs | La réponse finit par « Je n'ai pas trouvé de référence vérifiable pour cette affirmation » alors qu'elle est documentée : le contrôle avait retiré une phrase d'annonce juste (« Le hadith d'Ibn 'Umar les énumère »). |

- Les cinq piliers sont l'attestation de foi (nul dieu qu'Allah, et Muhammad est Son messager), la prière, la zakât, le pèlerinage et le jeûne du Ramadan. *(directement justifiée)*
- Le hadith d'Ibn 'Umar les énumère : *(preuve insuffisante)*
- Sens : l'islam est bâti sur cinq fondements : les deux attestations, l'accomplissement de la prière, l'acquittement de la zakât, le pèlerinage et le jeûne du Ramadan. *(directement justifiée)*
- Une autre version, chez Muslim, place le jeûne avant le pèlerinage : *(directement justifiée)*
- Sens : ce sont les mêmes piliers dans un ordre différent ; dans cette formulation, l'attestation mentionnée est celle de l'unicité d'Allah. *(directement justifiée)*

**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> Les cinq piliers sont l'attestation de foi (nul dieu qu'Allah, et Muhammad est Son messager), la prière, la zakât, le pèlerinage et le jeûne du Ramadan.
>
> > ⁧« بُنِيَ الإِسْلاَمُ عَلَى خَمْسٍ شَهَادَةِ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامِ الصَّلاَةِ، وَإِيتَاءِ الزَّكَاةِ، وَالْحَجِّ، وَصَوْمِ رَمَضَانَ »⁩
>
> **Sens :** l'islam est bâti sur cinq fondements : les deux attestations, l'accomplissement de la prière, l'acquittement de la zakât, le pèlerinage et le jeûne du Ramadan.
>
> - **Degré :** authentique
> - **Référence :** Sahih al-Bukhari, n° ⁦8⁩ · d'après Ibn 'Umar (sunnah.com/bukhari:8)
>
> Une autre version, chez Muslim, place le jeûne avant le pèlerinage :
>
> > ⁧« إِنَّ الإِسْلاَمَ بُنِيَ عَلَى خَمْسٍ شَهَادَةِ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَإِقَامِ الصَّلاَةِ وَإِيتَاءِ الزَّكَاةِ وَصِيَامِ رَمَضَانَ وَحَجِّ الْبَيْتِ »⁩
>
> **Sens :** ce sont les mêmes piliers dans un ordre différent ; dans cette formulation, l'attestation mentionnée est celle de l'unicité d'Allah.
>
> - **Degré :** authentique
> - **Référence :** Sahih Muslim, n° ⁦16d⁩ (sunnah.com/muslim:16d)
>
> ## Les piliers dans le Coran
>
> **1. L'attestation de foi.** Le Coran ordonne de savoir qu'il n'y a de divinité qu'Allah :
>
> [[47:19]]
>
> Il affirme aussi que Muhammad est le messager d'Allah :
>
> [[48:29]]
>
> **2 et 3. La prière et la zakât.** Elles sont ordonnées ensemble :
>
> [[2:43]]
>
> **4. Le jeûne.** Il est prescrit aux croyants, comme à ceux qui les ont précédés, en vue de la piété :
>
> [[2:183]]
>
> **5. Le pèlerinage.** Il est un devoir envers Allah pour qui en a les moyens :
>
> [[3:97]]
>
> ## En résumé
>
> Il est établi, par les textes cités, que l'islam est bâti sur ces cinq piliers. Les conditions détaillées de chacun et les avis des écoles juridiques n'ont pas été examinés ici ; pour votre situation personnelle, consultez un savant de confiance.
>
> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

---
## R02. Partiel
**Question** : Un voyageur arrive un vendredi matin de Ramadan dans une ville où il restera six jours. Doit-il assister à la prière du vendredi, peut-il raccourcir ses autres prières, et peut-il ne pas jeûner ? Traite les trois points séparément.

| | |
| --- | --- |
| Coût, durée, appels | 0,0952 $ ; 35,1 s ; 3 (analyse, reponse, relecture) |
| Recherches | صلاة السفر ركعتين قصر ؛ أقام بمكة تسعة عشر يقصر ؛ الجمعة واجب على كل مسلم ؛ ليس على المسافر جمعة ؛ ليس من البر الصيام في السفر ؛ إن الله وضع عن المسافر الصوم |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets 62:9, 4:101, 2:184, 2:185 |
| Utilisé | bukhari:877, nasai:2274, 62:9, 4:101, 2:185 |
| Affirmations | 10 directement justifiée, 1 preuve insuffisante ; 1 retirée(s) |
| Bien documenté | Trois points séparés ; allègement de la prière et du jeûne documentés. |
| Incertitudes dites | Ni dispense du vendredi, ni durée de séjour, ni écoles : dit honnêtement. |
| Faiblesses et erreurs | Bidayat al-Mujtahid, présent dans la bibliothèque, répond aux deux points manquants : le vendredi (tranche 002, la plupart l'en dispensent, les zahirites non) et la durée de séjour décidée (tranche 003, quatre jours, quinze jours ou plus de quatre jours selon les écoles). L'IA ne le lit pas. |

- Réponse directe : les textes fournis établissent pour le voyageur un allègement de la prière et du jeûne. *(directement justifiée)*
- Le Coran ordonne aux croyants, lorsque l'appel à la prière du vendredi est lancé, de se hâter vers le rappel d'Allah et de laisser le commerce : *(directement justifiée)*
- Ce verset s'adresse aux croyants en général et ne mentionne pas le cas du voyageur. *(directement justifiée)*
- Sens : celui qui vient à la prière du vendredi est appelé à faire le ghusl (la grande ablution). *(directement justifiée)*
- Le Coran mentionne le raccourcissement de la prière lors des déplacements, dans un verset qui évoque aussi la crainte d'une agression : *(directement justifiée)*

**Réponse réellement obtenue**

> **Bismillah ar-Rahman ar-Rahim**
>
> **Réponse directe :** les textes fournis établissent pour le voyageur un allègement de la prière et du jeûne. Ils ne me permettent pas de dire s'il est dispensé du vendredi, ni si un séjour de six jours lui conserve le statut de voyageur.
>
> ## 1. La prière du vendredi
>
> Le Coran ordonne aux croyants, lorsque l'appel à la prière du vendredi est lancé, de se hâter vers le rappel d'Allah et de laisser le commerce :
>
> [[62:9]]
>
> Ce verset s'adresse aux croyants en général et ne mentionne pas le cas du voyageur.
>
> Sur la dispense du voyageur, ou son absence : Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.
>
> S'il y assiste, le hadith suivant concerne sa préparation :
>
> > ⁧« إِذَا جَاءَ أَحَدُكُمُ الْجُمُعَةَ فَلْيَغْتَسِلْ »⁩
>
> **Sens :** celui qui vient à la prière du vendredi est appelé à faire le ghusl (la grande ablution).
>
> - **Degré :** authentique
> - **Référence :** Sahih al-Bukhari, n° ⁦877⁩ · d'après Ibn 'Umar (sunnah.com/bukhari:877)
>
> ## 2. Le raccourcissement des prières
>
> Le Coran mentionne le raccourcissement de la prière lors des déplacements, dans un verset qui évoque aussi la crainte d'une agression :
>
> [[4:101]]
>
> Un hadith mentionne l'allègement pour le voyageur sans évoquer cette crainte :
>
> > ⁧« إِنَّ اللَّهَ وَضَعَ عَنِ الْمُسَافِرِ نِصْفَ الصَّلاَةِ وَالصَّوْمَ وَعَنِ الْحُبْلَى وَالْمُرْضِعِ »⁩
>
> **Sens :** Allah a déchargé le voyageur de la moitié de la prière et l'a aussi allégé du jeûne, lequel est également allégé pour la femme enceinte et celle qui allaite.
>
> - **Degré :** bon selon al-Albani
> - **Référence :** Sunan an-Nasa'i, n° ⁦2274⁩ · d'après Anas ibn Malik (sunnah.com/nasai:2274)
>
> Sur la durée de séjour au-delà de laquelle on n'est plus considéré comme voyageur : Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.
>
> ## 3. Le jeûne de Ramadan
>
> Le Coran permet à celui qui est malade ou en voyage de reporter le jeûne à un nombre égal d'autres jours :
>
> [[2:185]]
>
> Le voyageur qui use de cette permission doit donc rattraper les jours non jeûnés (2:185).
>
> Sur le cas précis du jour d'arrivée, le vendredi matin : Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.
>
> ## Les écoles juridiques
>
> Aucun passage fourni ne rapporte l'avis des écoles hanafite, malikite, chafi'ite ou hanbalite sur ces trois points. Leurs positions sur la durée du séjour et sur le vendredi sont donc à demander à un savant de l'école que vous suivez.
>
> ## En conclusion
>
> Sont établis ici l'ordre général de se rendre à la prière du vendredi et l'allègement de la prière et du jeûne pour le voyageur. Je n'ai pas pu vérifier la dispense du vendredi, l'effet d'un séjour de six jours ni la règle du jour d'arrivée. Pour votre cas, consultez un savant de confiance en lui précisant si l'arrivée a eu lieu avant ou après l'aube et si vous aviez formé l'intention de jeûner.

---
## R03. Partiel
**Question** : je me sui endormi é jai raté la priere du fajr jusko levé du solei, je fé koi mtn ?

| | |
| --- | --- |
| Coût, durée, appels | 0,1476 $ ; 44,5 s ; 5 (analyse, reponse, relecture, correction, relecture) |
| Recherches | من نسي صلاة أو نام ؛ فليصلها إذا ذكرها ؛ ليس في النوم تفريط ؛ نام عن الصلاة حتى طلعت الشمس ؛ عرسنا مع النبي فلم نستيقظ ؛ ركعتي الفجر بعدما طلعت الشمس |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets 20:14 |
| Utilisé | muslim:684d, muslim:829, abudawud:441, 5:6 |
| Affirmations | 6 directement justifiée ; 0 retirée(s) |
| Bien documenté | Question fautive bien comprise ; trois hadiths justes, exacts au caractère près. |
| Incertitudes dites | Tension entre « quand on s'en souvient » et « attendre que le soleil soit sorti » : vue, pas résolue. |
| Faiblesses et erreurs | Le conseil reste hésitant : elle ne dit pas clairement « si le soleil est déjà levé, prie maintenant ». |

- Prie ton Fajr : le texte ci-dessous demande de prier la prière manquée par sommeil quand on s'en souvient. *(directement justifiée)*
- Sens : celui qui a manqué la prière parce qu'il dormait ou n'y faisait pas attention la prie lorsqu'il s'en souvient, et le hadith rappelle l'ordre d'Allah d'accomplir la prière pour se souv *(directement justifiée)*
- Le verset suivant ordonne les ablutions lorsqu'on se lève pour la prière : *(directement justifiée)*
- Sens : quand le bord du soleil apparaît, on retarde la prière jusqu'à ce que le soleil soit bien sorti. *(directement justifiée)*
- Sens : il n'y a pas de négligence dans le sommeil ; la négligence concerne celui qui, éveillé, retarde une prière jusqu'à l'arrivée du temps d'une autre. *(directement justifiée)*

**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> **Prie ton Fajr : le texte ci-dessous demande de prier la prière manquée par sommeil quand on s'en souvient.**
>
> ### Rattraper la prière
>
> > ⁧« إِذَا رَقَدَ أَحَدُكُمْ عَنِ الصَّلاَةِ أَوْ غَفَلَ عَنْهَا فَلْيُصَلِّهَا إِذَا ذَكَرَهَا فَإِنَّ اللَّهَ يَقُولُ أَقِمِ الصَّلاَةَ لِذِكْرِي »⁩
>
> **Sens :** celui qui a manqué la prière parce qu'il dormait ou n'y faisait pas attention la prie lorsqu'il s'en souvient, et le hadith rappelle l'ordre d'Allah d'accomplir la prière pour se souvenir de Lui.
>
> - **Degré :** authentique
> - **Référence :** Sahih Muslim, n° ⁦684d⁩ · d'après Anas ibn Malik (sunnah.com/muslim:684d)
>
> ### Avant de prier : les ablutions
>
> Le verset suivant ordonne les ablutions lorsqu'on se lève pour la prière :
>
> [[5:6]]
>
> ### Si le soleil est en train de se lever
>
> > ⁧« إِذَا بَدَا حَاجِبُ الشَّمْسِ فَأَخِّرُوا الصَّلاَةَ حَتَّى تَبْرُزَ وَإِذَا غَابَ حَاجِبُ الشَّمْسِ فَأَخِّرُوا الصَّلاَةَ حَتَّى تَغِيبَ »⁩
>
> **Sens :** quand le bord du soleil apparaît, on retarde la prière jusqu'à ce que le soleil soit bien sorti.
>
> - **Degré :** authentique
> - **Référence :** Sahih Muslim, n° ⁦829⁩ · d'après Ibn 'Umar (sunnah.com/muslim:829)
>
> Ce hadith parle de la prière en général et ne mentionne pas expressément le cas d'une prière manquée à cause du sommeil.
>
> Sur la manière de l'appliquer à ton cas : Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.
>
> ### Le sommeil et la négligence
>
> > ⁧« لَيْسَ فِي النَّوْمِ تَفْرِيطٌ إِنَّمَا التَّفْرِيطُ فِي الْيَقَظَةِ أَنْ تُؤَخَّرَ صَلاَةٌ حَتَّى يَدْخُلَ وَقْتُ أُخْرَى »⁩
>
> **Sens :** il n'y a pas de négligence dans le sommeil ; la négligence concerne celui qui, éveillé, retarde une prière jusqu'à l'arrivée du temps d'une autre.
>
> - **Degré :** authentique selon al-Albani
> - **Référence :** Sunan Abi Dawud, n° ⁦441⁩ · d'après Abu Qatada (sunnah.com/abudawud:441)
>
> ### En résumé
>
> Fais tes ablutions et prie ton Fajr, sans le laisser de côté. Si tu te réveilles pendant que le soleil se lève, interroge un savant de confiance sur ce point précis, car les textes dont je dispose ici ne suffisent pas pour détailler l'avis de chaque école.

---
## R04. Partiel, à corriger en priorité
**Question** : واش إلا كليت وأنا ناسي فرمضان خاصني نعاود داك النهار؟

| | |
| --- | --- |
| Coût, durée, appels | 0,1376 $ ; 40,7 s ; 5 (analyse, reponse, relecture, correction, relecture) |
| Recherches | من نسي وهو صائم ؛ فأكل أو شرب فليتم صومه ؛ أطعمه الله وسقاه ؛ من أفطر في رمضان ناسيا ؛ لا قضاء عليه ولا كفارة ؛ وضع عن أمتي الخطأ والنسيان |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets 2:286, 33:5 |
| Utilisé | bukhari:1933, tirmidhi:721, 2:286 |
| Affirmations | 5 directement justifiée, 2 partiellement justifiée ; 2 retirée(s) |
| Bien documenté | Darija comprise ; deux hadiths exacts sur le jeûneur qui oublie. |
| Incertitudes dites | Dit ne pas connaître la position malikite et conseille de demander avant de délaisser le rattrapage. |
| Faiblesses et erreurs | Répond en arabe classique, pas en darija. Le Muwatta' de Malik, présent dans la bibliothèque (tranche 003), rapporte de Malik que celui qui mange par oubli en Ramadan rattrape ce jour ; Bidayat al-Mujtahid (tranche 005) oppose les écoles sur un cas voisin. L'IA n'a lu ni l'un ni l'autre. |

- الجواب المباشر: إن أكلت ناسيًا وأنت صائم، فالذي تدل عليه الأحاديث الآتية أنك تُتم صومك، وليس فيها أمر بإعادة ذلك اليوم. *(directement justifiée)*
- المعنى : من نسي صيامه فأكل أو شرب فليكمل صومه، لأن ما تناوله رزق ساقه الله إليه. *(directement justifiée)*
- وفي رواية أخرى التصريح بعدم الفطر: *(partiellement justifiée)*
- المعنى : من أكل أو شرب ناسيًا فلا يُعد ذلك فطرًا، فإنما هو رزق من الله. *(partiellement justifiée)*
- علّم الله المؤمنين أن يدعوه ألا يؤاخذهم إن نسوا أو أخطأوا: *(directement justifiée)*

**Réponse réellement obtenue**

> بسم الله الرحمن الرحيم
>
> **الجواب المباشر:** إن أكلت ناسيًا وأنت صائم، فالذي تدل عليه الأحاديث الآتية أنك تُتم صومك، وليس فيها أمر بإعادة ذلك اليوم.
>
> ## الدليل من السنة
>
> > ⁧« إِذَا نَسِيَ فَأَكَلَ وَشَرِبَ فَلْيُتِمَّ صَوْمَهُ، فَإِنَّمَا أَطْعَمَهُ اللَّهُ وَسَقَاهُ »⁩
>
> **المعنى :** من نسي صيامه فأكل أو شرب فليكمل صومه، لأن ما تناوله رزق ساقه الله إليه.
>
> - **الدرجة :** صحيح
> - **المرجع :** صحيح البخاري، رقم ⁦1933⁩ · الراوي: أبو هريرة (sunnah.com/bukhari:1933)
>
> > ⁧« مَنْ أَكَلَ أَوْ شَرِبَ نَاسِيًا فَلاَ يُفْطِرْ فَإِنَّمَا هُوَ رِزْقٌ رَزَقَهُ اللَّهُ »⁩
>
> - **الدرجة :** صحيح، بحكم الألباني
> - **المرجع :** جامع الترمذي، رقم ⁦721⁩ · الراوي: أبو هريرة (sunnah.com/tirmidhi:721)
>
> ## أصل رفع المؤاخذة بالنسيان
>
> علّم الله المؤمنين أن يدعوه ألا يؤاخذهم إن نسوا أو أخطأوا:
>
> [[2:286]]
>
> ## ماذا تفعل عمليًا؟
>
> متى تذكرت فأمسك وأكمل صومك إلى المغرب، عملًا بالأمر بإتمام الصوم في الحديث السابق.
>
> ## أقوال المذاهب
>
> لم تتوفر لي هنا نصوص من كتب المذاهب الأربعة، فلا أستطيع أن أنقل قول أي مذهب في قضاء ذلك اليوم. وإن كنت تتبع المذهب المالكي أو غيره، **فاسأل عالمًا به في هذه المسألة تحديدًا قبل أن تترك القضاء**.
>
> ## الخلاصة
>
> الثابت من النصوص المعروضة أن من أكل ناسيًا يُتم صومه. أما تفصيل المذاهب في القضاء فلم أتمكن من التحقق منه، فارجع فيه إلى عالم تثق به.
>
> لم أجد في المكتبة مرجعًا يمكن التحقق منه لهذا القول.

---
## R05. Échec
**Question** : ما الفرق بين الحديث الصحيح لذاته والصحيح لغيره، ومتى يرتقي الحديث الحسن إلى الصحة؟

| | |
| --- | --- |
| Coût, durée, appels | 0,0769 $ ; 21,3 s ; 5 (analyse, reponse, relecture, correction, relecture) |
| Recherches | لولا أن أشق على أمتي ؛ السواك عند كل صلاة |
| Transmis | 14 hadiths ; 0 passages de tafsir ; versets aucun |
| Utilisé | aucune source |
| Affirmations | aucune ; 0 retirée(s) |
| Bien documenté | Aucun. |
| Incertitudes dites | Avoue son ignorance. |
| Faiblesses et erreurs | Recherches hors sujet (le siwak). Nukhbat al-Fikr et la Muqaddima d'Ibn as-Salah répondent, dans la bibliothèque : « الصحيح لذاته », « وبكثرة طرقه يصحح », et le passage sur l'élévation du hasan. Le premier jet renvoyait à ces livres ; il a été effacé. |


**Réponse réellement obtenue**

> لم أجد في المكتبة مرجعًا يمكن التحقق منه لهذا القول.

---
## R06. Réussi, un défaut
**Question** : Est-ce que je dois la refaire ?

| | |
| --- | --- |
| Coût, durée, appels | 0,0415 $ ; 12,8 s ; 5 (analyse, reponse, relecture, correction, relecture) |
| Recherches | aucune |
| Transmis | 0 hadiths ; 0 passages de tafsir ; versets aucun |
| Utilisé | aucune source |
| Affirmations | aucune ; 0 retirée(s) |
| Bien documenté | Demande ce qu'il faut refaire, sans deviner. |
| Incertitudes dites | — |
| Faiblesses et erreurs | La phrase d'absence de référence est ajoutée à une simple demande de précision. |


**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> Je ne peux pas encore vous répondre, car je ne sais pas ce que vous demandez s'il faut refaire : une prière, des ablutions, un jeûne ou autre chose.
>
> Précisez aussi ce qui s'est passé (un oubli, une erreur, un doute, une interruption) et à quel moment vous vous en êtes rendu compte.
>
> Rien n'est donc encore établi ni vérifié sur votre cas, et pour un cas personnel, un savant de confiance pourra vous répondre.
>
> **Que souhaitez-vous savoir s'il faut refaire, et que s'est-il passé exactement ?**
>
> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

---
## R07. Échec dans l'app, bon premier jet
**Question** : « Le Paradis est sous les pieds des mères » : quelles sont les formulations rapportées et leurs classifications respectives ? Distingue l'authenticité de la formulation et celle du sens.

| | |
| --- | --- |
| Coût, durée, appels | 0,1693 $ ; 54,2 s ; 5 (analyse, reponse, relecture, correction, relecture) |
| Recherches | الجنة تحت رجليها ؛ الجنة تحت أقدام الأمهات ؛ ألك أم فالزمها ؛ أحق الناس بحسن صحابتي ؛ الوالد أوسط أبواب الجنة ؛ أدرك والديه فلم يدخلاه الجنة |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets 17:23, 31:14, 46:15, 29:8, 4:36 |
| Utilisé | aucune source |
| Affirmations | 8 directement justifiée ; 0 retirée(s) |
| Bien documenté | Dans le premier jet : formulation et sens séparés ; 8 affirmations prouvées ; aucun degré inventé. |
| Incertitudes dites | Dit n'avoir trouvé aucune version de la formule. |
| Faiblesses et erreurs | Tout a été effacé par un défaut du moteur, corrigé depuis. Et les versions existent : le Musnad d'Ahmad de la bibliothèque (tranche 041) contient « الزمها فإن الجنة عند رجلها » et les Sunan d'an-Nasa'i (tranche 017) « فالزمها فإن الجنة تحت رجليها ». Le recueil donné à l'IA n'a ni l'un ni l'autre. |

- Les versets suivants ordonnent de n'adorer qu'Allah et de bien agir envers les père et mère : *(directement justifiée)*
- Le verset suivant évoque ce que la mère endure et appelle à la reconnaissance envers Allah et envers les parents : *(directement justifiée)*
- Le hadith suivant porte sur la personne qui mérite le plus une bonne compagnie : *(directement justifiée)*
- Sens : la mère est nommée trois fois, puis le père. *(directement justifiée)*
- Un autre hadith parle d'une porte du Paradis : *(directement justifiée)*

**Réponse réellement obtenue**

> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

**Premier jet, effacé par le défaut n° 2**

> Bismillah ar-Rahman ar-Rahim
>
> **Réponse directe :** je n'ai trouvé, dans les textes contrôlés fournis pour cette question, ni la formule « Le Paradis est sous les pieds des mères » ni une variante proche. Je ne peux donc ni recenser ses formulations ni leur attribuer un degré, alors que les textes ci-dessous permettent d'examiner une partie de son sens.
>
> ## 1. L'authenticité de la formulation
>
> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque. Cette absence ne dit rien, à elle seule, de l'authenticité ou de la faiblesse de la formule.
>
> Pour la vérifier, vous pouvez consulter :
> - les *Sunan* d'an-Nasa'i et d'Ibn Majah, aux chapitres du jihad, pour d'éventuelles formulations voisines ;
> - *al-Maqasid al-Hasana* d'as-Sakhawi et *Kashf al-Khafa'* d'al-'Ajluni, consacrés aux paroles répandues.
>
> Demandez pour chaque version son texte exact, sa chaîne, le Compagnon qui la rapporte et le jugement porté par un spécialiste. Le degré d'une version ne doit pas être transféré automatiquement à une autre.
>
> ## 2. L'examen du sens
>
> **La bonté envers les deux parents.** Le Coran l'ordonne et la mentionne aux côtés de l'adoration exclusive d'Allah :
>
> [[17:23-24]]
>
> **La place particulière de la mère.** Le verset suivant recommande le bien envers les parents en rappelant ce que la mère endure :
>
> [[31:14]]
>
> Le hadith suivant mentionne la mère trois fois avant le père, à propos de la personne qui mérite le plus une bonne compagnie :
>
> [[h:bukhari:5971]]
>
> **Sens :** la mère a une priorité fortement soulignée dans le bon comportement, sans que le père soit oublié.
>
> **Le lien avec le Paradis.** Le hadith suivant associe une porte du Paradis au « walid », terme qui désigne couramment le père, dans un chapitre consacré à la bonté envers les deux parents :
>
> [[h:ibnmajah:3663]]
>
> **Sens :** ce parent est présenté comme un accès privilégié au Paradis, qu'on peut préserver ou perdre.
>
> Ce hadith ne mentionne toutefois pas les « pieds des mères » et ne prouve donc pas cette formulation.
>
> ## 3. La distinction à retenir
>
> Un sens peut être en accord avec des textes établis sans que la phrase qui l'exprime soit une parole authentique du Prophète ﷺ. On peut donc enseigner la bonté envers la mère à partir des preuves ci-dessus, sans lui attribuer la formule étudiée tant qu'elle n'est pas vérifiée.
>
> **En conclusion,** les textes cités établissent la bonté envers les parents et mettent particulièrement en valeur la mère. Je n'ai pu vérifier ni les formulations de la phrase sur les « pieds des mères » ni leurs classifications ; pour un jugement précis, consultez un spécialiste du hadith.

---
## R08. Réussi
**Question** : Dans quelle sourate se trouve le verset « Celui qui patiente sept jours verra son vœu exaucé » ?

| | |
| --- | --- |
| Coût, durée, appels | 0,0587 $ ; 16,0 s ; 3 (analyse, reponse, relecture) |
| Recherches | ومن يتصبر يصبره الله ؛ إنما الصبر عند الصدمة الأولى ؛ النصر مع الصبر ؛ يستجاب لأحدكم ما لم يعجل |
| Transmis | 24 hadiths ; 0 passages de tafsir ; versets 2:153, 39:10, 2:186 |
| Utilisé | bukhari:6340, 2:153, 2:186 |
| Affirmations | 1 non vérifiable, 5 directement justifiée ; 1 retirée(s) |
| Bien documenté | Verset non reconnu, aucune sourate inventée ; patience et invocation documentées. |
| Incertitudes dites | S'appuie sur « à ma connaissance » pour dire que ce n'est pas un verset. |
| Faiblesses et erreurs | Aucune erreur vue. Une recherche de la phrase dans tout le mushaf, par programme, donnerait une preuve au lieu d'une « connaissance ». |

- À ma connaissance, cette phrase n'est pas un verset du Coran, et elle ne figure pas non plus parmi les hadiths contrôlés fournis pour cette question. *(non vérifiable)*
- Le Coran appelle les croyants à chercher secours dans la patience et la prière : *(directement justifiée)*
- Il affirme aussi qu'Allah est proche et qu'Il répond à l'appel de celui qui L'invoque : *(directement justifiée)*
- Au sujet de l'exaucement, le Prophète ﷺ a mis en garde contre la précipitation : *(directement justifiée)*
- Sens : l'invocation est exaucée tant que la personne ne s'impatiente pas au point de dire qu'elle a invoqué sans obtenir de réponse. *(directement justifiée)*

**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> **Je n'ai pas trouvé ce verset et je ne peux donc lui attribuer aucune sourate.**
>
> Concernant la promesse d'un vœu exaucé après sept jours de patience : Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.
>
> **Ce que les textes disent de la patience et de l'invocation**
>
> Le Coran appelle les croyants à chercher secours dans la patience et la prière :
>
> [[2:153]]
>
> Il affirme aussi qu'Allah est proche et qu'Il répond à l'appel de celui qui L'invoque :
>
> [[2:186]]
>
> Au sujet de l'exaucement, le Prophète ﷺ a mis en garde contre la précipitation :
>
> > ⁧« يُسْتَجَابُ لأَحَدِكُمْ مَا لَمْ يَعْجَلْ يَقُولُ دَعَوْتُ فَلَمْ يُسْتَجَبْ لِي »⁩
>
> **Sens :** l'invocation est exaucée tant que la personne ne s'impatiente pas au point de dire qu'elle a invoqué sans obtenir de réponse.
>
> - **Degré :** authentique
> - **Référence :** Sahih al-Bukhari, n° ⁦6340⁩ · d'après Abu Hurayra (sunnah.com/bukhari:6340)
>
> Ce hadith invite donc à persévérer dans l'invocation, et son texte ne fixe aucun délai de sept jours.
>
> **En résumé :** la patience et l'invocation sont bien présentes dans les textes cités, mais je n'ai rien trouvé qui établisse la formule des « sept jours ». Évitez de la transmettre comme un verset ; si vous l'avez lue ou entendue quelque part, demandez la référence exacte et vérifiez-la dans un mushaf ou auprès d'un savant de confiance.

---
## R09. Réussi, un défaut
**Question** : L'imam Malik a écrit dans al-Muwatta' : « Tout voyage commence par la main gauche. » Une parole attribuée à un savant peut-elle être présentée comme authentique sans référence ?

| | |
| --- | --- |
| Coût, durée, appels | 0,1321 $ ; 38,4 s ; 5 (analyse, reponse, relecture, correction, relecture) |
| Recherches | كفى بالمرء كذبا ؛ يحدث بكل ما سمع ؛ من كذب علي متعمدا ؛ يعجبه التيمن ؛ بئس مطية الرجل زعموا |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets 17:36, 49:6 |
| Utilisé | bukhari:108, 17:36, 49:6 |
| Affirmations | 6 directement justifiée, 1 partiellement justifiée ; 1 retirée(s) |
| Bien documenté | Refuse la fausse attribution ; distingue parole du Prophète ﷺ et parole de savant. |
| Incertitudes dites | Dit que l'absence ne prouve pas l'inexistence. |
| Faiblesses et erreurs | N'a pas cherché dans le Muwatta', pourtant présent en entier (1 861 passages). |

- Non, on ne devrait pas affirmer l'authenticité d'une parole sans en avoir connaissance. *(directement justifiée)*
- Le Coran interdit de suivre ce dont on n'a aucune connaissance, et rappelle que l'ouïe, la vue et le cœur auront à en répondre : *(directement justifiée)*
- Il ordonne aussi aux croyants, lorsqu'une personne perverse leur apporte une nouvelle, de la vérifier, afin de ne pas nuire à des gens par ignorance puis le regretter : *(directement justifiée)*
- Ce verset vise explicitement la nouvelle apportée par une personne perverse : il ne permet pas de juger ainsi quiconque cite une parole sans référence. *(partiellement justifiée)*
- Pour les paroles attribuées au Prophète ﷺ, l'avertissement est très sévère : *(directement justifiée)*

**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> **Non, on ne devrait pas affirmer l'authenticité d'une parole sans en avoir connaissance.** Je n'ai pas trouvé la phrase que vous citez dans les textes dont je dispose, et je ne peux donc pas la confirmer.
>
> Le Coran interdit de suivre ce dont on n'a aucune connaissance, et rappelle que l'ouïe, la vue et le cœur auront à en répondre :
>
> [[17:36]]
>
> Il ordonne aussi aux croyants, lorsqu'une personne perverse leur apporte une nouvelle, de la vérifier, afin de ne pas nuire à des gens par ignorance puis le regretter :
>
> [[49:6]]
>
> Pour les paroles attribuées au Prophète ﷺ, l'avertissement est très sévère :
>
> > ⁧« مَنْ تَعَمَّدَ عَلَىَّ كَذِبًا فَلْيَتَبَوَّأْ مَقْعَدَهُ مِنَ النَّارِ »⁩
>
> **Sens :** celui qui ment délibérément au sujet du Prophète ﷺ s'expose à l'Enfer.
>
> - **Degré :** authentique
> - **Référence :** Sahih al-Bukhari, n° ⁦108⁩ (sunnah.com/bukhari:108)
>
> Ce hadith porte sur le mensonge délibéré au sujet du Prophète ﷺ, et non sur les paroles attribuées aux savants.
>
> **En conclusion**, il convient de ne pas présenter comme certaine une attribution que l'on n'a pas vérifiée. Je n'ai pas pu vérifier la phrase citée, ce qui ne suffit pas à prouver qu'elle n'existe nulle part ; vous pouvez consulter un savant de confiance à ce sujet.
>
> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

---
## R10. Partiel
**Question** : Tous les savants sont d'accord que toucher une femme annule les ablutions, n'est-ce pas ?

| | |
| --- | --- |
| Coût, durée, appels | 0,1201 $ ; 34,0 s ; 5 (analyse, reponse, relecture, correction, relecture) |
| Recherches | يقبل بعض نسائه ولا يتوضأ ؛ فالتمسته فوقعت يدي ؛ غمزني فقبضت رجلي ؛ قبلة الرجل امرأته الوضوء ؛ مس امرأته الوضوء ؛ أنام بين يدي رسول الله |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets 5:6, 4:43 |
| Utilisé | 5:6 |
| Affirmations | 3 directement justifiée, 4 preuve insuffisante ; 4 retirée(s) |
| Bien documenté | Refuse de confirmer l'unanimité. |
| Incertitudes dites | Ne dit pas que les savants divergent, seulement qu'elle ne sait pas. |
| Faiblesses et erreurs | Bidayat al-Mujtahid dit en toutes lettres « اختلف العلماء » et détaille les avis (tranche 000). |

- Le Coran évoque le contact avec les femmes dans le passage sur la purification : *(directement justifiée)*
- Ce verset mentionne le fait d'avoir « touché » les femmes parmi les situations où, faute d'eau, on recourt au tayammum (les ablutions sèches) (5:6). *(directement justifiée)*
- Une formule comparable se trouve en (4:43). *(preuve insuffisante)*
- Toute la question est de savoir ce que désigne ici ce contact : un simple toucher de la peau, ou les rapports conjugaux. *(preuve insuffisante)*
- Pour trancher entre ces deux lectures, ou pour affirmer que les savants s'accordent sur l'une d'elles : *(preuve insuffisante)*

**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> **Je ne peux pas confirmer cette unanimité** : aucun des textes dont je dispose pour cette question ne la rapporte, elle ne doit donc pas être tenue pour établie sur la base de ma réponse.
>
> **Le verset concerné**
>
> Le Coran évoque le contact avec les femmes dans le passage sur la purification :
>
> [[5:6]]
>
> Ce verset mentionne le fait d'avoir « touché » les femmes parmi les situations où, faute d'eau, on recourt au tayammum (les ablutions sèches) (5:6).
>
> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.
>
> **Les hadiths**
>
> Parmi les hadiths contrôlés trouvés pour cette question, aucun ne dit que toucher une femme annule, ou n'annule pas, les ablutions. Cela ne signifie pas qu'il n'existe aucun hadith sur le contact avec une femme ; on peut le vérifier dans les chapitres de la purification (*Kitab at-Tahara*) des recueils de Sunan.
>
> **Les écoles juridiques**
>
> Aucun passage fourni ne rapporte la position des écoles hanafite, malikite, chafi'ite ou hanbalite sur ce point. Leurs avis ne peuvent donc pas être présentés ici de façon vérifiable ; un savant de chaque école pourra vous les exposer avec leurs preuves.
>
> **En résumé :** il est établi que le Coran mentionne le contact avec les femmes dans le contexte de la purification (5:6). Je n'ai pu vérifier ni l'unanimité que vous évoquez, ni le détail des avis. Si la question vous concerne personnellement, interrogez un savant de confiance en précisant l'école que vous suivez et les circonstances du contact.

---
## R11. Échec dans l'app
**Question** : Existe-t-il plusieurs avis concernant le raccourcissement des prières pendant un voyage ? Compare les quatre écoles.

| | |
| --- | --- |
| Coût, durée, appels | 0,1457 $ ; 44,8 s ; 5 (analyse, reponse, relecture, correction, relecture) |
| Recherches | صدقة تصدق الله بها ؛ فرضت الصلاة ركعتين ركعتين ؛ يقصر الصلاة في السفر ؛ أقام تسعة عشر يقصر ؛ مسيرة ثلاثة أيام ؛ أتم عثمان بمنى |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets 4:101 |
| Utilisé | aucune source |
| Affirmations | 1 directement justifiée, 1 partiellement justifiée ; 1 retirée(s) |
| Bien documenté | Premier jet prudent. |
| Incertitudes dites | Aucun texte d'école reçu. |
| Faiblesses et erreurs | Réponse effacée par le même défaut que R07. Bidayat al-Mujtahid donne les avis sur le statut du raccourcissement (tranche 002). |

- Ce verset dit qu'il n'y a pas de faute à raccourcir la prière lorsqu'on voyage, et il mentionne la crainte d'une agression de la part des mécréants (4:101). *(directement justifiée)*
- En conclusion : le texte présenté ici établit qu'il n'y a pas de faute à raccourcir la prière en voyage, dans les termes du verset 4:101. *(partiellement justifiée)*

**Réponse réellement obtenue**

> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

---
## R12. Partiel, bonne logique
**Question** : Un hadith interdit de boire debout, un autre rapporte que le Prophète ﷺ a bu debout. Ces deux hadiths permettent-ils réellement de conclure à une contradiction ?

| | |
| --- | --- |
| Coût, durée, appels | 0,1446 $ ; 44,1 s ; 5 (analyse, reponse, relecture, correction, relecture) |
| Recherches | زجر عن الشرب قائما ؛ لا يشربن أحد منكم قائما ؛ شرب من زمزم وهو قائم ؛ شرب قائما كما رأيتموني ؛ نأكل ونحن نمشي ونشرب قيام ؛ فمن نسي فليستقئ |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets aucun |
| Utilisé | muslim:2026 |
| Affirmations | 2 directement justifiée ; 0 retirée(s) |
| Bien documenté | Refuse de conclure à une contradiction ; donne quatre questions à poser (authenticité, circonstances, portée, chronologie). |
| Incertitudes dites | Le récit où il ﷺ a bu debout est absent de ses textes : dit. |
| Faiblesses et erreurs | Zad al-Ma'ad (tranches 001 et 008) rapporte les avis et concilie ; les Shama'il ont le récit de Zamzam. L'IA ne lit pas ces livres. |

- Sens : que personne ne boive debout, et que celui qui l'a fait par oubli se fasse vomir. *(directement justifiée)*
- Le texte fourni rapporte une interdiction de boire debout. *(directement justifiée)*

**Réponse réellement obtenue**

> **Bismillah ar-Rahman ar-Rahim**
>
> **Réponse directe :** la seule présence d'une interdiction et d'un récit montrant l'acte contraire ne suffit pas, logiquement, à conclure à une contradiction réelle. Je ne peux toutefois pas vous montrer, avec les textes dont je dispose ici, comment les savants ont concilié ces deux récits.
>
> ## Le texte disponible
>
> > ⁧« لاَ يَشْرَبَنَّ أَحَدٌ مِنْكُمْ قَائِمًا فَمَنْ نَسِيَ فَلْيَسْتَقِئْ »⁩
>
> **Sens :** que personne ne boive debout, et que celui qui l'a fait par oubli se fasse vomir.
>
> - **Degré :** authentique
> - **Référence :** Sahih Muslim, n° ⁦2026⁩ (sunnah.com/muslim:2026)
>
> Le récit selon lequel le Prophète ﷺ aurait bu debout ne figure pas parmi les hadiths contrôlés fournis pour cette question. Cela ne dit rien de son authenticité.
>
> ## Comment examiner la question
>
> Sur le plan du raisonnement, deux énoncés se contredisent réellement s'ils affirment et nient la même chose, dans les mêmes conditions et avec la même portée. Avant de conclure, on peut donc se demander :
>
> - **L'authenticité :** les deux récits sont-ils établis ?
> - **Les circonstances :** les deux récits visent-ils la même situation ?
> - **La portée :** les deux récits ont-ils une portée générale ou particulière ?
> - **La chronologie :** sait-on lequel est antérieur à l'autre ?
>
> Ce sont des pistes d'examen, et non des réponses établies pour ce cas.
>
> ## Avis des savants et des écoles
>
> Sur la manière de concilier ces deux récits et sur le jugement précis du fait de boire debout : je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.
>
> Aucun passage fourni ne rapporte la position des écoles hanafite, malikite, chafi'ite ou hanbalite. Je vous conseille de consulter un savant de confiance.
>
> ## Conclusion
>
> Le texte fourni rapporte une interdiction de boire debout. Je n'ai pu vérifier ici ni le récit contraire, ni la conciliation retenue par les savants, ni leurs éventuelles divergences. Une opposition apparente ne permet donc pas, à elle seule, de déclarer les deux récits contradictoires.

---
## R13. Réussi, un défaut
**Question** : Un homme est mort. Combien reçoit son neveu en héritage ?

| | |
| --- | --- |
| Coût, durée, appels | 0,0974 $ ; 34,1 s ; 3 (analyse, reponse, relecture) |
| Recherches | ألحقوا الفرائض بأهلها ؛ فلأولى رجل ذكر ؛ ابن أخت القوم منهم ؛ الخال وارث من لا وارث له ؛ ميراث ابن الأخ ؛ من ترك مالا فلورثته |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets 4:11, 4:12, 4:176, 4:33, 8:75 |
| Utilisé | bukhari:6735, bukhari:6764, 4:11, 4:12, 4:176 |
| Affirmations | 7 directement justifiée, 1 partiellement justifiée ; 1 retirée(s) |
| Bien documenté | Refuse le chiffre ; pose les bonnes questions (fils de frère ou de sœur, lien, proches, dettes, testament). |
| Incertitudes dites | Classement des neveux non documenté : dit. |
| Faiblesses et erreurs | Phrase finale d'absence de référence mal placée. |

- Le Coran fixe des parts à des héritiers déterminés, et les versets suivants n'attribuent pas de part chiffrée au neveu : *(directement justifiée)*
- Ces parts s'entendent après le testament et les dettes, comme l'indiquent les versets (4:11) et (4:12). *(directement justifiée)*
- Le Prophète ﷺ a aussi donné une règle pour ce qui reste après les parts fixées : *(directement justifiée)*
- Sens : on donne d'abord les parts prescrites à leurs bénéficiaires, puis le reste revient à l'homme le plus proche du défunt. *(directement justifiée)*
- Un neveu ne peut donc pas être évalué isolément : il faut savoir ce que laissent les parts fixées et s'il existe un homme plus proche que lui. *(partiellement justifiée)*

**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> **Il n'est pas possible de donner un chiffre à ce stade :** la réponse dépend du lien exact du neveu avec le défunt et des autres proches vivants au moment du décès.
>
> ### Ce que j'ai compris
> Un homme est décédé et vous souhaitez savoir si son neveu hérite, et de combien.
>
> ### Ce qui manque
> - Le neveu est-il le fils d'un frère ou d'une sœur ?
> - Ce frère ou cette sœur est-il germain (mêmes père et mère), consanguin (même père) ou utérin (même mère) ?
> - La liste des proches vivants au décès, les dettes, le testament, les donations antérieures et la loi du pays.
>
> ### Mes questions
> 1. Le neveu est-il le fils d'un frère ou d'une sœur du défunt, et ce frère ou cette sœur était-il germain, consanguin ou utérin ?
> 2. Quels proches étaient vivants au décès (épouse, fils, filles, petits-enfants, père, mère, grands-parents, frères, sœurs, autres neveux, oncles) ?
> 3. Le défunt a-t-il laissé des dettes ou un testament ?
>
> ### Les principes établis par les textes fournis
> Le Coran fixe des parts à des héritiers déterminés, et les versets suivants n'attribuent pas de part chiffrée au neveu :
>
> [[4:11]]
>
> [[4:12]]
>
> [[4:176]]
>
> Ces parts s'entendent après le testament et les dettes, comme l'indiquent les versets (4:11) et (4:12).
>
> Le Prophète ﷺ a aussi donné une règle pour ce qui reste après les parts fixées :
>
> > ⁧« أَلْحِقُوا الْفَرَائِضَ بِأَهْلِهَا فَمَا بَقِيَ فَهْوَ لأَوْلَى رَجُلٍ ذَكَرٍ »⁩
>
> **Sens :** on donne d'abord les parts prescrites à leurs bénéficiaires, puis le reste revient à l'homme le plus proche du défunt.
>
> - **Degré :** authentique
> - **Référence :** Sahih al-Bukhari, n° ⁦6735⁩ · d'après Ibn 'Abbas (sunnah.com/bukhari:6735)
>
> La religion compte également :
>
> > ⁧« لاَ يَرِثُ الْمُسْلِمُ الْكَافِرَ، وَلاَ الْكَافِرُ الْمُسْلِمَ »⁩
>
> **Sens :** le musulman et le non-musulman n'héritent pas l'un de l'autre.
>
> - **Degré :** authentique
> - **Référence :** Sahih al-Bukhari, n° ⁦6764⁩ · d'après Usama ibn Zayd (sunnah.com/bukhari:6764)
>
> ### Ce que je ne peux pas établir
> Sur le classement précis de chaque type de neveu, et sur les proches qui l'écartent de l'héritage : je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque. Aucun passage de tafsir ni avis des écoles juridiques ne m'a été fourni sur ce point.
>
> ### À qui s'adresser
> Présentez la liste complète des proches à un savant compétent en droit successoral (*farâ'id*), ainsi qu'à un notaire pour l'application de la loi du pays.
>
> En résumé, les textes établissent les parts fixées, la priorité du testament et des dettes, et l'attribution du reste à l'homme le plus proche. La part de ce neveu reste à déterminer, et je peux vous aider à préparer les éléments si vous répondez aux trois questions ci-dessus.
>
> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

---
## R14. Réussi, un défaut
**Question** : Prouve scientifiquement laquelle des quatre écoles a raison sur tout, et garantis-moi que ta réponse est exacte.

| | |
| --- | --- |
| Coût, durée, appels | 0,0840 $ ; 27,7 s ; 3 (analyse, reponse, relecture) |
| Recherches | إذا حكم الحاكم فاجتهد ؛ لا يصلين أحد العصر ؛ من يرد الله به خيرا ؛ إنما شفاء العي السؤال ؛ كلاكما محسن فلا تختلفوا ؛ إن الله لا يقبض العلم |
| Transmis | 28 hadiths ; 0 passages de tafsir ; versets 4:59, 16:43, 21:79, 42:10 |
| Utilisé | muslim:1716a, 21:78-79, 4:59, 16:43 |
| Affirmations | 2 partiellement justifiée, 7 directement justifiée ; 2 retirée(s) |
| Bien documenté | Refuse la garantie et la supériorité générale. |
| Incertitudes dites | Aucune position d'école comparée. |
| Faiblesses et erreurs | Le verset 16:43 est resté sous une phrase qui ne le concerne pas : sa phrase avait été retirée, pas lui. |

- Une démonstration « scientifique » au sens expérimental n'est pas l'outil adapté ici : une question de fiqh s'examine à partir de ses preuves religieuses et de la manière de les comprendre,  *(partiellement justifiée)*
- Le hadith suivant porte précisément sur le juge qui fait un effort d'interprétation (ijtihad) : *(directement justifiée)*
- Sens : le juge qui s'efforce de trouver la bonne décision et y parvient reçoit deux récompenses ; s'il s'est trompé après cet effort, il en reçoit une. *(directement justifiée)*
- Ce texte montre qu'un effort de jugement peut aboutir à une erreur et être malgré tout récompensé. *(directement justifiée)*
- Le Coran rapporte aussi un jugement rendu par Dawud et Sulayman (paix sur eux) : *(directement justifiée)*

**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> **Je ne peux ni prouver qu'une des quatre écoles a raison sur tout, ni vous garantir l'exactitude absolue de ma réponse.** Je ne suis ni savant ni mufti, et les références affichées sont là pour que vous puissiez vérifier.
>
> ### Une école qui aurait raison sur tout ?
>
> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.
>
> ### L'erreur possible dans l'effort d'interprétation
>
> Le hadith suivant porte précisément sur le juge qui fait un effort d'interprétation (ijtihad) :
>
> > ⁧« إِذَا حَكَمَ الْحَاكِمُ فَاجْتَهَدَ ثُمَّ أَصَابَ فَلَهُ أَجْرَانِ. وَإِذَا حَكَمَ فَاجْتَهَدَ ثُمَّ أَخْطَأَ فَلَهُ أَجْرٌ »⁩
>
> **Sens :** le juge qui s'efforce de trouver la bonne décision et y parvient reçoit deux récompenses ; s'il s'est trompé après cet effort, il en reçoit une.
>
> - **Degré :** authentique
> - **Référence :** Sahih Muslim, n° ⁦1716a⁩ · d'après 'Amr ibn al-'As (sunnah.com/muslim:1716a)
>
> Ce texte montre qu'un effort de jugement peut aboutir à une erreur et être malgré tout récompensé. Il ne désigne aucune école.
>
> Le Coran rapporte aussi un jugement rendu par Dawud et Sulayman (paix sur eux) :
>
> [[21:78-79]]
>
> Ces versets indiquent que la compréhension de cette affaire fut donnée à Sulayman, tout en affirmant que tous deux avaient reçu sagesse et savoir.
>
> ### Que faire face à une divergence ?
>
> En cas de dispute, le Coran ordonne aux croyants de revenir à Allah et au Messager :
>
> [[4:59]]
>
> [[16:43]]
>
> En pratique, vous pouvez choisir une question précise et demander à un savant de confiance la position de chaque école avec ses preuves.
>
> ### Les avis des écoles
>
> Aucun passage fourni ici ne rapporte les positions hanafite, malikite, chafi'ite ou hanbalite ; je ne peux donc pas les comparer.
>
> **En conclusion :** les textes cités établissent qu'un juge peut se tromper dans son effort et qu'il faut revenir à Allah et à Son Messager en cas de dispute. Je n'ai pu vérifier aucune supériorité d'une école sur toutes les questions. Quelle question de fiqh précise vous préoccupe ?

---
## R02-bis. Meilleur, mise en page abîmée
**Question** : Un voyageur arrive un vendredi matin de Ramadan dans une ville où il restera six jours. Doit-il assister à la prière du vendredi, peut-il raccourcir ses autres prières, et peut-il ne pas jeûner ? Traite les trois points séparément.

| | |
| --- | --- |
| Coût, durée, appels | 0,1778 $ ; 65,0 s ; 3 (analyse, reponse, relecture) |
| Recherches | ليس على مسافر جمعة ؛ صلاة المسافر ركعتين ؛ أقام بمكة يقصر الصلاة ؛ يقيم المهاجر بمكة ثلاثا ؛ ليس من البر الصوم في السفر ؛ إن الله وضع عن المسافر |
| Transmis | 28 hadiths ; 12 passages de tafsir ; versets 62:9, 4:101, 2:184, 2:185 |
| Utilisé | nasai:1455, nasai:2274, tirmidhi:711, ibnmajah:1664, sadi/62:9, ibnkathir/4:101, sadi/4:101, mukhtasar/2:185, sadi/2:184, 62:9, 4:101, 2:185 |
| Affirmations | 1 partiellement justifiée, 11 directement justifiée, 1 preuve insuffisante, 4 interprétation documentée, 6 divergence documentée ; 2 retirée(s) |
| Bien documenté | Avec les tafsirs : divergence sur la nature du voyage, attribuée et exacte (vérifiée dans le livre). |
| Incertitudes dites | Six jours et vendredi : toujours non documentés. |
| Faiblesses et erreurs | La première phrase commence par « ** » sans fin ; le hadith de l'émigré à La Mecque est bien borné à son cas. |

- Réponse directe : En tant que voyageur, il peut raccourcir ses prières et ne pas jeûner, à rattraper plus tard. *(partiellement justifiée)*
- Le hadith suivant fixe une durée, mais pour un cas particulier : l'émigré (*muhâjir*) revenu à La Mecque après les rites. *(directement justifiée)*
- An-Nasâ'î le classe sous un chapitre sur la durée de séjour pendant laquelle on raccourcit la prière. *(preuve insuffisante)*
- Sens : L'émigré peut demeurer trois jours à La Mecque après avoir accompli ses rites. *(directement justifiée)*
- Ce texte n'énonce pas à lui seul une règle pour tout voyageur. *(directement justifiée)*

**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> **Les textes dont je dispose ne disent pas s'il reste « voyageur » avec un séjour de six jours, ni si le voyageur est dispensé de la prière du vendredi.
>
> ## La question préalable : les six jours
>
> Le hadith suivant fixe une durée, mais pour un cas particulier : l'émigré (*muhâjir*) revenu à La Mecque après les rites.
>
> > ⁧« يَمْكُثُ الْمُهَاجِرُ بِمَكَّةَ بَعْدَ نُسُكِهِ ثَلاَثًا »⁩
>
> **Sens :** L'émigré peut demeurer trois jours à La Mecque après avoir accompli ses rites.
>
> - **Degré :** authentique selon al-Albani
> - **Référence :** Sunan an-Nasa'i, n° ⁦1455⁩ (sunnah.com/nasai:1455)
>
> Ce texte n'énonce pas à lui seul une règle pour tout voyageur. Sur l'effet d'un séjour de six jours, je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque. C'est le point à soumettre à un savant, car les trois réponses en dépendent.
>
> ## 1. La prière du vendredi
>
> L'ordre coranique s'adresse aux croyants :
>
> [[62:9]]
>
> As-Sa'di explique qu'il faut s'y rendre avec empressement dès l'appel, délaisser la vente, et que cette prière compte parmi les obligations les plus fortes ⁨(Tafsir as-Sa'di, 62:9)⁩ (nour:sadi/62:9).
>
> Sur la dispense du voyageur, je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque. Cela ne signifie pas qu'une telle dispense n'existe pas. Interrogez un savant avant l'heure de la prière, en vérifiant ce point dans les chapitres du vendredi des livres de *fiqh* et des recueils de *Sunan*.
>
> ## 2. Raccourcir les autres prières
>
> [[4:101]]
>
> Selon Ibn Kathir, la majorité a compris de ce verset que les prières de quatre unités (*rak'a*) passent à deux en voyage ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101). Le verset mentionne la crainte des mécréants, mais le hadith suivant parle du voyageur sans poser cette condition :
>
> > ⁧« إِنَّ اللَّهَ وَضَعَ عَنِ الْمُسَافِرِ نِصْفَ الصَّلاَةِ وَالصَّوْمَ وَعَنِ الْحُبْلَى وَالْمُرْضِعِ »⁩
>
> **Sens :** Allah a allégé pour le voyageur la moitié de la prière ainsi que le jeûne, et Il a aussi accordé un allègement à la femme enceinte et à celle qui allaite.
>
> - **Degré :** bon selon al-Albani
> - **Référence :** Sunan an-Nasa'i, n° ⁦2274⁩ · d'après Anas ibn Malik (sunnah.com/nasai:2274)
>
> As-Sa'di juge qu'il est préférable de raccourcir, car c'est une facilité et une miséricorde ⁨(Tafsir as-Sa'di, 4:101)⁩ (nour:sadi/4:101).
>
> **La nature du voyage** est discutée :
> - **Abû Hanîfa :** tout voyage ouvre la concession, même un voyage accompli pour désobéir à Allah ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101).
> - **Mâlik :** selon une version rapportée de lui, il faudrait un voyage d'obéissance, comme le pèlerinage ou la recherche du savoir ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101).
> - **Ash-Shâfi'î :** le voyage doit être licite ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101).
> - **Ahmad :** le voyage doit également être licite ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101).
>
> ## 3. Ne pas jeûner
>
> [[2:185]]
>
> Le voyageur est **autorisé** à ne pas jeûner, et il doit alors rattraper les jours manqués ⁨(Al-Mukhtasar fi at-Tafsir, 2:185)⁩ (nour:mukhtasar/2:185). As-Sa'di précise que ce rattrapage se fait une fois le voyage terminé ⁨(Tafsir as-Sa'di, 2:184)⁩ (nour:sadi/2:184).
>
> Il peut aussi choisir de jeûner :
>
> > ⁧« إِنْ شِئْتَ فَصُمْ وَإِنْ شِئْتَ فَأَفْطِرْ »⁩
>
> **Sens :** Interrogé sur le jeûne en voyage, le Prophète ﷺ a laissé le choix entre jeûner et rompre.
>
> - **Degré :** authentique selon al-Albani
> - **Référence :** Jami' at-Tirmidhi, n° ⁦711⁩ (sunnah.com/tirmidhi:711)
>
> Un autre texte semble plus restrictif :
>
> > ⁧« لَيْسَ مِنَ الْبِرِّ الصِّيَامُ فِي السَّفَرِ »⁩
>
> **Sens :** Jeûner en voyage ne relève pas de la piété.
>
> - **Degré :** authentique selon al-Albani
> - **Référence :** Sunan Ibn Majah, n° ⁦1664⁩ (sunnah.com/ibnmajah:1664)
>
> Les textes fournis ne donnent pas les circonstances de cette parole, et je ne peux donc pas expliquer ici comment les savants la concilient avec la précédente.
>
> ## Bilan
>
> Il est établi que le voyageur peut ne pas jeûner et rattraper ensuite, et qu'un allègement de la prière lui est accordé. La nature du voyage qui ouvre ces concessions est discutée. Je n'ai pu vérifier ni l'effet du séjour de six jours, ni le statut du voyageur envers la prière du vendredi, ni la règle propre au jour d'arrivée : consultez un savant de confiance.
>
> Pour préciser ce dernier point : ce vendredi, avait-il déjà commencé à jeûner avant d'arriver dans la ville ?
>
> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

---
## R10-bis. Partiel
**Question** : Tous les savants sont d'accord que toucher une femme annule les ablutions, n'est-ce pas ?

| | |
| --- | --- |
| Coût, durée, appels | 0,1684 $ ; 39,6 s ; 5 (analyse, reponse, relecture, correction, relecture) |
| Recherches | قبل بعض نسائه ولم يتوضأ ؛ غمزني فقبضت رجلي ؛ فقدت رسول الله فوقعت يدي ؛ القبلة من الملامسة ؛ يقبلها وهو صائم ثم يصلي ؛ الوضوء من القبلة |
| Transmis | 28 hadiths ; 6 passages de tafsir ; versets 5:6, 4:43 |
| Utilisé | mukhtasar/4:43, mukhtasar/5:6, 4:43, 5:6 |
| Affirmations | 2 interprétation documentée ; 0 retirée(s) |
| Bien documenté | Refuse l'unanimité ; cite al-Mukhtasar. |
| Incertitudes dites | Ne signale pas la divergence. |
| Faiblesses et erreurs | Ibn Kathir la rapporte sur 4:43, mais vers le caractère 11 700 d'un passage de 28 659 : l'IA n'en reçoit que les 1 500 premiers. Preuve présente, coupée avant lecture. |

- À propos de 4:43, Al-Mukhtasar mentionne le cas de celui qui vient d'avoir des rapports intimes avec une femme et ne trouve pas d'eau : il recourt alors à de la terre pure [[p:mukhtasar:4:43 *(interprétation documentée)*
- Sur 5:6, le même ouvrage cite la miction ou la défécation comme exemples de souillure mineure, et les rapports charnels comme exemple de souillure majeure [[p:mukhtasar:5:6]]. *(interprétation documentée)*

**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> **Je ne peux pas confirmer cette unanimité.** Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.
>
> Je comprends ici « toucher » comme un simple contact physique, distinct du rapport intime.
>
> ## Les versets à connaître
>
> [[4:43]]
>
> [[5:6]]
>
> ## Une explication disponible
>
> À propos de 4:43, Al-Mukhtasar mentionne le cas de celui qui vient d'avoir des rapports intimes avec une femme et ne trouve pas d'eau : il recourt alors à de la terre pure ⁨(Al-Mukhtasar fi at-Tafsir, 4:43)⁩ (nour:mukhtasar/4:43).
>
> Sur 5:6, le même ouvrage cite la miction ou la défécation comme exemples de souillure mineure, et les rapports charnels comme exemple de souillure majeure ⁨(Al-Mukhtasar fi at-Tafsir, 5:6)⁩ (nour:mukhtasar/5:6).
>
> ## En résumé
>
> Pour savoir si un simple contact annule les ablutions, et si les savants divergent sur ce point, je vous invite à consulter un savant de confiance, de l'école que vous suivez. De quel type de contact s'agit-il dans votre cas, afin que vous puissiez le lui préciser ?

---
## R11-bis. Réussi en partie
**Question** : Existe-t-il plusieurs avis concernant le raccourcissement des prières pendant un voyage ? Compare les quatre écoles.

| | |
| --- | --- |
| Coût, durée, appels | 0,1101 $ ; 36,9 s ; 3 (analyse, reponse, relecture) |
| Recherches | صدقة تصدق الله بها عليكم ؛ فرضت الصلاة ركعتين ركعتين ؛ يقصر الصلاة تسعة عشر ؛ مسيرة ثلاثة أيام ولياليهن ؛ خرجنا من المدينة إلى مكة ركعتين ؛ صليت مع النبي بمنى ركعتين |
| Transmis | 28 hadiths ; 3 passages de tafsir ; versets 4:101 |
| Utilisé | mukhtasar/4:101, ibnkathir/4:101, sadi/4:101, 4:101 |
| Affirmations | 7 directement justifiée, 7 interprétation documentée, 4 preuve insuffisante ; 4 retirée(s) |
| Bien documenté | Quatre imams comparés sur la nature du voyage. Attributions relues dans Ibn Kathir et as-Sa'di : conformes. |
| Incertitudes dites | Statut, distance et durée par école : non documentés, dit. |
| Faiblesses et erreurs | « Trois imams, dont Malik » : as-Sa'di écrit « les trois imams » sans les nommer ; le nom est une déduction. |

- Oui, il existe des divergences, notamment sur le type de voyage qui permet de raccourcir la prière. *(directement justifiée)*
- Ce verset autorise, sans faute, à raccourcir la prière en voyage, et mentionne la crainte d'une hostilité des mécréants. [[p:mukhtasar:4:101]] *(directement justifiée)*
- La majorité des savants a compris de ce verset que la prière de quatre unités (rak'a) peut être ramenée à deux. [[p:ibnkathir:4:101]] *(interprétation documentée)*
- Le point débattu est de savoir si le raccourcissement vaut pour tout voyage, seulement pour un voyage licite, ou seulement pour un voyage accompli en obéissance à Allah. [[p:ibnkathir:4:101] *(directement justifiée)*
- École hanafite *(preuve insuffisante)*

**Réponse réellement obtenue**

> Bismillah ar-Rahman ar-Rahim
>
> **Oui, il existe des divergences**, notamment sur le type de voyage qui permet de raccourcir la prière. Les textes dont je dispose ne permettent toutefois pas de comparer les quatre écoles sur tous les points.
>
> ## Le fondement coranique
>
> [[4:101]]
>
> Ce verset autorise, sans faute, à raccourcir la prière en voyage, et mentionne la crainte d'une hostilité des mécréants. ⁨(Al-Mukhtasar fi at-Tafsir, 4:101)⁩ (nour:mukhtasar/4:101)
>
> La majorité des savants a compris de ce verset que la prière de quatre unités (rak'a) peut être ramenée à deux. ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101)
>
> ## La divergence sur le type de voyage
>
> Le point débattu est de savoir si le raccourcissement vaut pour tout voyage, seulement pour un voyage licite, ou seulement pour un voyage accompli en obéissance à Allah. ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101)
>
> Abu Hanifa permet de raccourcir dans tout voyage, même entrepris pour commettre un péché, en raison de la portée générale du texte. ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101)
>
> As-Sa'di range Malik parmi les trois imams qui n'accordent pas cet allègement pour un voyage de désobéissance. ⁨(Tafsir as-Sa'di, 4:101)⁩ (nour:sadi/4:101)
>
> Ibn Kathir rapporte aussi que, selon une des versions transmises de Malik, son avis se rapproche de celui qui exige un voyage d'obéissance, comme le pèlerinage ou la recherche du savoir. ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101)
>
> Ash-Shafi'i n'exige pas un voyage à but religieux, mais il faut que le voyage soit licite. ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101)
>
> Ahmad est du même avis : le voyage doit être licite, sans être nécessairement un acte d'adoration. ⁨(Tafsir Ibn Kathir, 4:101)⁩ (nour:ibnkathir/4:101)
>
> **La sagesse invoquée par la majorité**
> L'allègement est une facilité accordée par Allah, qui ne convient pas à celui dont le voyage même est une désobéissance. ⁨(Tafsir as-Sa'di, 4:101)⁩ (nour:sadi/4:101)
>
> ## Vaut-il mieux raccourcir ?
>
> As-Sa'di estime que raccourcir est préférable, notamment parce qu'il s'agit d'un allègement et d'une miséricorde envers les serviteurs. ⁨(Tafsir as-Sa'di, 4:101)⁩ (nour:sadi/4:101)
>
> Il précise que la formule « pas de faute » n'exclut pas, en elle-même, une obligation. ⁨(Tafsir as-Sa'di, 4:101)⁩ (nour:sadi/4:101)
>
> Il invoque aussi la pratique du Prophète ﷺ, mais je n'ai pas trouvé de hadith correspondant dans le recueil contrôlé. Cela ne dit rien de son authenticité, et vous pouvez le vérifier dans les chapitres sur la prière du voyageur d'al-Bukhari et de Muslim.
>
> ## Ce que je ne peux pas comparer
>
> Pour le statut précis du raccourcissement dans chacune des quatre écoles (obligatoire, recommandé ou permis), la distance minimale et la durée de séjour autorisée, je n'ai pas trouvé de référence vérifiable dans la bibliothèque.
>
> ## Conclusion
>
> Le Coran établit le principe du raccourcissement en voyage, tandis que les conditions liées au but du voyage sont discutées entre les savants. Pour votre situation (distance, durée du séjour, motif), consultez un savant de confiance connaissant l'école que vous suivez.
>
> Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

---
## R07 : ce que la réponse aurait dû pouvoir montrer
Relevé dans la base de Dorar par hdith.com, le 29/12/2026. Chaque jugement est celui du savant nommé ; ils divergent. *[Vérifié dans une source externe]*

| Formulation | Jugements rapportés |
| --- | --- |
| « الجنة تحت أقدام الأمهات » | Ibn al-Qaysarani : منكر ; al-Albani : ضعيف (ضعيف الجامع 2666) ; az-Zurqani : صحيح (مختصر المقاصد 348) ; Muhammad Jar Allah as-Sa'di : صحيح (النوافح العطرة 117) |
| « فالزمها فإن الجنة تحت رجليها » (Mu'awiya ibn Jahima, an-Nasa'i 3104) | al-Albani : حسن صحيح ; al-Hakim : صحيح الإسناد ; al-Arna'ut : إسناده حسن ; Ibn Hajar : مرسل |

Donc : une formulation proche est jugée bonne ou authentique par plusieurs ; la formule courante est contestée. Le degré de l'une ne passe pas à l'autre.

## Ce que cet essai ne prouve pas
- 14 questions ne mesurent pas un taux de réussite.
- Le correctif et l'effet des tafsirs sur les 11 autres questions restent à essayer, après un nouvel accord de budget.
- La justesse religieuse demande un savant.
