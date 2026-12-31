# 02. Audit des livres déclarés intégraux
> Travail d’une IA, le 30/12/2026. **Aucune validation humaine.** Rien n’a été changé dans l’app, la base ou le moteur.

## Résultat
| Statut | Livres |
|---|---|
| 1. Intégralité vérifiée relativement à une édition clairement identifiée | **0** |
| 2. Intégralité probable, vérification incomplète | **30** |
| 3. Texte partiel identifié | **15** |
| 4. Intégralité impossible à confirmer | **2** |

Des 32 « Texte intégral » : 30 passent au statut 2, 2 au statut 4. **Aucun au statut 1** : aucune saisie ne nomme son édition et aucun imprimé n'a été ouvert.

## Méthode
- *[Mesuré]* Début, fin, suite des repères, numéros absents, passages vides, répétitions, restes de code, contenance d'un livre dans un autre : `outils/biblio01/structure.py`, `recueils.py`, `contenance.py`.
- *[Mesuré]* Sommaire de 17 livres comparé, chapitre par chapitre, à celui de [hdith.com](https://hdith.com), qui nomme son édition : `sommaires.py`. **Limite** : les deux comptes ne découpent pas pareil. Un petit écart ne prouve rien ; un grand écart de chapitres, si.
- *[Non fait]* Lecture côte à côte avec un imprimé ; erreurs de saisie mot à mot ; comparaison des manuscrits.

## Statut 4 : impossible à confirmer
| Id | Titre | Pourquoi |
|---|---|---|
| malik | موطأ مالك | 21 numéros sans entrée et aucun titre de chapitre, alors que l'app dit « Texte intégral » sans réserve ; 1 861 passages ici, 1 781 comptés autrement dans l'édition de référence |
| umm | الأم | traités absents du sommaire et du texte : جماع العلم, إبطال الاستحسان, بيان فرائض الله, صفة نهي رسول الله ﷺ, اختلاف الحديث ; notre texte renvoie lui-même quatre fois à جماع العلم. Selon l'édition, ils en font partie ou sont imprimés à part : à trancher livre en main |

## Statut 3 : partiels
| Id | Titre | Ce qui manque |
|---|---|---|
| tirmidhi | جامع الترمذي | 4 numéros sans entrée (2089, 2521, 2535, 3273) alors que l'app en annonce 1 ; le Kitab al-'Ilal de la fin est absent (77 textes dans l'édition de référence) |
| riyad | رياض الصالحين | préface absente |
| bulugh | بلوغ المرام | 41 numéros annoncés manquants, dont 1159-1168, 1259-1270 et 1360-1373 à la suite ; renvois de notes [1] mêlés au texte |
| sadi | تفسير السعدي | préface absente |
| ibnkathir | تفسير ابن كثير | préface absente |
| tabari | تفسير الطبري | préface absente ; 7 versets sans explication (4:168, 26:16, 26:205, 37:25, 37:62, 37:103, 50:13), non annoncés |
| baghawi | تفسير البغوي | préface absente ; 4 fins de passage retirées |
| mughni | المغني | 32 parties sur 74 absentes : la prière (3 à 5) et tout ce qui suit le zihar (46 à 74) |
| ahmad | مسند الإمام أحمد بن حنبل | 25 numéros sans entrée, dont 16753 à 16772 à la suite |
| qurtubi | الجامع لأحكام القرآن | sourates 6 à 114 absentes |
| ihya | إحياء علوم الدين | 12 livres sur 41 absents |
| ibnkhuzayma | صحيح ابن خزيمة | 3 numéros et la fin ; le manuscrit connu est lui-même incomplet |
| ibnhibban | صحيح ابن حبان | 55 livres sur 60 absents par rapport à l'édition de référence ; environ 11 % des textes sont là |
| abdrazzaq | المصنف | 18 livres sur 32 absents par rapport à l'édition de référence ; environ 46 % des textes sont là ; l'app annonce seulement « 6 numéros » et la fin |
| lalikai | شرح أصول اعتقاد أهل السنة والجماعة | environ un tiers des textes absent ; l'app annonce « 34 numéros » et la fin |

## Statut 2 : probables
| Id | Titre | Ce qui a été vu |
|---|---|---|
| bukhari | صحيح البخاري | 97 livres sur 97 ; 25 numéros sans entrée non expliqués à l'écran ; 2 restes de code (4196, 4393) |
| muslim | صحيح مسلم | 57 sections, introduction comprise ; numéros 1824 et 2483 sans entrée |
| abudawud | سنن أبي داود | aucun numéro absent de 1 à 5274 |
| nasai | سنن النسائي | 52 livres sur 52 ; numéros 512 et 570 sans entrée ; c'est la petite collection (المجتبى) |
| ibnmajah | سنن ابن ماجه | 5 numéros sans entrée ; 4 345 passages contre 4 467 comptés ailleurs |
| adab | الأدب المفرد | numéros 1 à 1322 continus |
| shamail | الشمائل المحمدية | numéros 1 à 417 continus ; aucun titre dans le corps du texte ; restes de code dans 7 passages |
| nawawi | الأربعون النووية | 42 hadiths et l'introduction ; ajouts d'éditeur entre crochets |
| mukhtasar | المختصر في التفسير | 114 sourates, 6 236 versets |
| muyassar | التفسير الميسر | 114 sourates, 6 236 versets ; versets expliqués ensemble et répétés |
| nukhba | نخبة الفكر في مصطلح أهل الأثر | début et fin cohérents |
| ibnsalah | معرفة أنواع علوم الحديث | 65 types, le dernier est présent |
| tahawiyya | العقيدة الطحاوية | introduction et conclusion présentes |
| wasitiyya | العقيدة الواسطية | début et fin cohérents ; aucun titre |
| tibb | الطب النبوي | extrait de Zad al-Ma'ad : 99,3 % s'y retrouve |
| mabsut | المبسوط | 30 tomes, pages continues ; le tome 30 porte 542 passages pour 241 pages ; édition d'as-Sa'ada, 1331 H, nommée en fin de volume, mais « دار المعرفة » au début |
| bidayamujtahid | بداية المجتهد ونهاية المقتصد | 77 titres de livres, d'at-Tahara à al-Aqdiya ; le dernier passage est une notice sur l'auteur, pas son texte |
| muhalla | المحلى بالآثار | questions 1 à 2312, trois numéros non repérés (1695, 2151, 2219) ; quelques passages répétés |
| ilam | إعلام الموقعين عن رب العالمين | 5 tomes, pages continues |
| zadmaad | زاد المعاد في هدي خير العباد | 5 tomes, pages continues |
| fatawa | مجموع الفتاوى | 35 tomes ; l'édition courante en compte 37 avec les deux tomes d'index (à confirmer) |
| bidaya | البداية والنهاية | 14 parties et le livre des troubles ; passages continus |
| taqrib | تقريب التهذيب | 8 824 notices reconnues sur 8 826 ; une lettre des femmes rangée à la fin |
| darimi | سنن الدارمي | aucun numéro absent de 1 à 3367 ; 3 368 passages contre 3 541 comptés ailleurs |
| qisas | قصص الأنبياء | deux parties ; 84,1 % se retrouve dans al-Bidaya wa an-Nihaya |
| risalashafii | الرسالة | 57 parties, début et fin cohérents |
| muwafaqat | الموافقات في أصول الشريعة | le texte se suit, mais une page du tome 3 (424) est rangée à la fin du tome 4 |
| tawhid | كتاب التوحيد | 66 chapitres et l'ouverture |
| luma | لمعة الاعتقاد | début et fin cohérents |
| barbahari | شرح السنة | début et fin cohérents ; aucun titre |

## Comparaison avec une édition nommée *[Mesuré]*
| Id | Sections ici | Sections, référence | Passages ici | Textes, référence | Édition de la référence (fiche) |
|---|---|---|---|---|---|
| bukhari | 97 | 97 | 7 283 | 7 410 | اسم الكتاب: صحيح البخاري اسم المؤلف: محمد بن إسماعيل أبو عبدالله البخاري الناشر: دار طوق النجاة - بيروت الطبعة |
| muslim | 57 | 56 | 7 391 | 7 666 | اسم الكتاب: صحيح مسلم اسم المؤلف: أبو الحسين مسلم بن الحجاج القشيري النيسابوري الناشر : دار الجيل - بيروت (مصو |
| abudawud | 43 | 37 | 5 276 | 5 260 | اسم الكتاب: سنن أبي داود اسم المؤلف: أبو داود سليمان بن الأشعث السجستاني الناشر: دار الكتاب العربي ـ بيروت - ل |
| tirmidhi | 49 | 52 | 4 053 | 4 412 | اسم الكتاب: جامع الترمذي اسم المؤلف: محمد بن عيسى بن سَوْرة الترمذي الناشر: دار الغرب الإسلامي - بيروت - لبنان |
| nasai | 52 | 52 | 5 768 | 5 780 | اسم الكتاب: سنن النسائي اسم المؤلف: أبو عبد الرحمن أحمد بن شعيب النسائي الناشر: دار المعرفة للطباعة والنشر وال |
| ibnmajah | 38 | 39 | 4 345 | 4 467 | اسم الكتاب: سنن ابن ماجه اسم المؤلف : ابن ماجه أبو عبد الله محمد بن يزيد القزويني الناشر : دار الرسالة العالمي |
| malik | 61 | 53 | 1 861 | 1 781 | اسم الكتاب: موطأ مالك اسم المؤلف: مالك بن أنس الناشر: مؤسسة زايد بن سلطان آل نهيان للأعمال الخيرية والإنسانية  |
| ahmad | 270 | 20 | 26 349 | 28 245 | اسم الكتاب: مسند أحمد اسم المؤلف: أحمد بن محمد بن حنبل الناشر: جمعية المكنز الإسلامي- دار المنهاج الطبعة: الأو |
| darimi | 24 | 25 | 3 368 | 3 541 | اسم الكتاب: مسند الدارمي اسم المؤلف: عبد الله بن عبد الرحمن الدارمي الناشر: دار المغني للنشر والتوزيع - الرياض |
| ibnhibban | 5 | 60 | 838 | 7 499 | اسم الكتاب: صحيح ابن حبان اسم المؤلف: محمد بن حبان البُستي الناشر: مؤسسة الرسالة - بيروت - لبنان الطبعة: الثان |
| ibnkhuzayma | 7 | 7 | 3 448 | 3 413 | اسم الكتاب: صحيح ابن خزيمة اسم المؤلف: أبو بكر محمد بن إسحاق بن خزيمة الناشر: دار الميمان - الرياض - السعودية  |
| abdrazzaq | 14 | 32 | 9 793 | 21 109 | اسم الكتاب: مصنف عبد الرزاق اسم المؤلف: عبد الرزاق بن همام الصنعاني الناشر: المكتب الإسلامي - بيروت - لبنان ال |
| shamail | 57 | 56 | 402 | 415 | اسم الكتاب: شمائل النبي صلى الله عليه وسلم اسم المؤلف: محمد بن عيسى بن سَوْرة الترمذي الناشر: دار الغرب الإسلا |
| adab | 57 | 645 | 1 326 | 1 344 | inconnue |
| lalikai | 53 | 8 | 1 638 | 2 470 | inconnue |
| riyad | 20 | 21 | 1 896 | 2 087 | inconnue |
| bulugh | 16 | 18 | 1 770 | 1 568 | inconnue |

Al-Adab, al-Lalika'i, le Musnad et ach-Chama'il sont découpés autrement des deux côtés : comparer leurs sections n'a pas de sens.

## Défauts trouvés dans les textes *[Mesuré]*
| Livre | Défaut |
|---|---|
| muwafaqat | La page 3:424 est rangée en 4:424, après la conclusion du livre |
| tabari | 7 versets sans aucun texte ; notes de relecture `[as1]`, `[as2]` restées dans 3 passages |
| umm | 23 passages en trop, répétés à l'identique |
| muhalla | 5:1355-1356 = 5:1365-1366 ; 6:574-576 = 6:581-583 ; des passages ne disent que « المجلد الثاني » |
| qurtubi | 8 passages répétés (3:759-765 et 3:2282-2288) |
| ahmad | 91 textes répétés à l'identique, dont certains peuvent être légitimes ; 1:1 est un texte de navigation du site |
| bidaya | 1:1 est un sommaire de navigation ; 12 passages avec des restes de syntaxe |
| bukhari, shamail, fatawa | restes de code : 2, 7 et 2 passages |
| bulugh, nawawi, mabsut | notes ou annonces d'éditeur mêlées au texte de l'auteur |
| bidayamujtahid | le dernier passage est une notice sur l'auteur ; 22 passages répétés |
| taqrib | une lettre du chapitre des femmes est rangée à la fin |
| malik, wasitiyya, barbahari | aucun titre dans le corps du texte |

Aucun caractère illisible et aucun repère en double. 1 086 répétitions dans al-Muyassar et 188 dans Ibn Kathir sont normales : des versets expliqués ensemble.

## Mentions de l'app à réexaminer (non modifiées)
**État du texte**
1. `malik` : « Texte intégral », alors que 21 numéros n'ont pas d'entrée.
2. `umm` : « Texte intégral », alors que plusieurs traités manquent peut-être.
3. `bukhari` (25 numéros), `ibnmajah` (5), `nasai` (2), `muslim` (2) : « Texte intégral » sans signaler ces numéros. Un numéro sans entrée peut être une numérotation sautée, pas un hadith perdu : à vérifier.
4. `tirmidhi` : annonce 1 numéro manquant ; il y en a 4, et le Kitab al-'Ilal manque.
5. `abdrazzaq` : annonce 6 numéros et la fin ; **18 livres sur 32 manquent**.
6. `lalikai` : annonce 34 numéros et la fin ; environ **un tiers** manque.
7. `tabari` : ne signale pas ses 7 versets vides.
8. `qisas` : ne dit pas qu'il est, pour l'essentiel, tiré d'al-Bidaya.

**Descriptions** (`contenus/fr.json`)

9. Ach-Chama'il : « Recueil de hadiths authentiques », « Authentique ». Un recueil n'est pas authentique en bloc.
10. Al-Adab al-Mufrad et Riyad as-Salihin : « Authentique ». Même remarque.
11. Le Muwatta' : « Extrêmement authentique ». Il contient aussi des avis de Malik et des récits sans chaîne complète.
12. Musnad Ahmad : « vérifiés par al-Arnaout ». **Aucun de ces jugements n'est dans l'app.**
13. Récits des prophètes : « tirées UNIQUEMENT du Coran et des hadiths authentiques ». Trop absolu.
14. Zad al-Ma'ad, tome 4 : « Authentique et complet ». Un livre de fiqh n'est pas « authentique ».
15. Mustadrak : « recueil des hadiths authentiques selon les critères de Bukhari et Muslim ». C'est l'intention de l'auteur, discutée par les savants.
16. Bidayat al-Mujtahid : dit « Malikite ». L'auteur l'est ; le livre compare les écoles.

**Degrés**

17. « Les degrés affichés sont ceux des savants nommés » : non prouvé pour quatre noms sur huit (document 03).

L'app dit déjà, avec raison : « L'intégralité est jugée d'après le sommaire de la source. Elle reste à comparer à une édition imprimée. » Cette phrase est honnête ; l'étiquette « Texte intégral », seule, l'est moins.
