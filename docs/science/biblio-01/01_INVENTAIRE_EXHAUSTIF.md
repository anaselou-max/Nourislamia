# 01. Inventaire exhaustif
> Travail d’une IA, le 30/12/2026. **Aucune validation humaine.** Rien n’a été changé dans l’app, la base ou le moteur.

Recompté depuis `assets/livres/`. *[Mesuré]* Toutes les colonnes demandées sont dans [`donnees/ouvrages.csv`](donnees/ouvrages.csv) ; « inconnu » y est écrit quand rien ne permet de répondre.

## Les totaux
| Annoncé | Trouvé | |
|---|---|---|
| 75 ouvrages au catalogue | 75 | exact |
| 47 lisibles | 47 | exact |
| 32 intégraux | 32 | **affichés** ainsi ; aucun n'est vérifié contre un imprimé (document 02) |
| 15 partiels | 11 + 4 | 11 incomplets et 4 sans préface |
| 28 sans texte | 28 | exact |
| 15 donnés à l'IA en essai | 15 | exact ; **9 seulement en ligne** |

218 124 passages, introductions comprises. Un passage n'est pas un hadith.

## Pourquoi 47, 15 et 31
**47 = 15 + 31 + 1.**
- **15** sont donnés à l'IA en version d'essai. Pour les six recueils de hadiths, seulement un choix de 5 421 paroles, pas les livres.
- **31** sont possédés, avec une licence déclarée qui permet l'usage par l'IA, mais non reliés. Deux ont été ouverts dans un essai privé : Zad al-Ma'ad et I'lam al-Muwaqqi'in.
- **1** est à part : al-Mukhtasar. Son droit d'usage par l'IA est « à confirmer », il est donc écarté de l'essai ; pourtant il sert **en ligne** à expliquer les sourates. À régler.
- En ligne : bukhari, muslim, abudawud, tirmidhi, nasai, ibnmajah, sadi, ibnkathir, mukhtasar.

## Des livres sont déjà dans un autre *[Mesuré]*
- La Médecine prophétique : 99,3 % se retrouve dans Zad al-Ma'ad. L'app le dit.
- Les Récits des prophètes : 84,1 % se retrouve dans al-Bidaya wa an-Nihaya. L'app ne le dit pas.
- La Wasitiyya : 61,6 % se retrouve aussi dans le Recueil des fatwas, du même auteur.
- L'app a donc 47 livres, mais **45 œuvres indépendantes au plus**.

## Les 47 livres avec texte
| Id | Titre | Titre français (de travail) | Auteur, mort (H) | École | Passages | Affiché | IA | Statut |
|---|---|---|---|---|---|---|---|---|
| bukhari | صحيح البخاري | Le recueil authentique d'al-Bukhari | محمد بن إسماعيل بن إبراهيم بن المغيرة بن بردز, 256 | inconnu | 7 283 | Texte intégral | en ligne | 2 |
| muslim | صحيح مسلم | Le recueil authentique de Muslim | مسلم بن الحجاج بن مسلم القشيري أبو الحسين الن, 261 | inconnu | 7 391 | Texte intégral | en ligne | 2 |
| abudawud | سنن أبي داود | Les Sunan d'Abu Dawud | سليمان بن الأشعث بن إسحاق بن بشير بن شداد الأ, 275 | inconnu | 5 276 | Texte intégral | en ligne | 2 |
| tirmidhi | جامع الترمذي | Le recueil d'at-Tirmidhi | محمد بن عيسى بن سورة بن موسى بن الضحاك السلمي, 279 | inconnu | 4 053 | incomplet, manques nommés | en ligne | 3 |
| nasai | سنن النسائي | Les Sunan d'an-Nasa'i | أحمد بن شعيب بن علي بن سنان بن بحر بن دينار أ, 303 | inconnu | 5 768 | Texte intégral | en ligne | 2 |
| ibnmajah | سنن ابن ماجه | Les Sunan d'Ibn Majah | محمد بن يزيد الربعي القزويني أبو عبد الله بن , 273 | inconnu | 4 345 | Texte intégral | en ligne | 2 |
| malik | موطأ مالك | Le Muwatta' de Malik | مالك بن أنس بن مالك بن أبى عامر بن عمرو الأصب, 179 | maliki | 1 861 | Texte intégral | essai | 4 |
| riyad | رياض الصالحين | Les jardins des vertueux | أبو زكريا يحيى بن شرف النووي, 676 | inconnu | 1 896 | Texte complet, sans la préface de l'auteur | non | 3 |
| adab | الأدب المفرد | Les bonnes manières (à part) | محمد بن إسماعيل بن إبراهيم بن المغيرة بن بردز, 256 | inconnu | 1 326 | Texte intégral | non | 2 |
| shamail | الشمائل المحمدية | Les qualités du Prophète Muhammad ﷺ | محمد بن عيسى بن سورة بن موسى بن الضحاك السلمي, 279 | inconnu | 402 | Texte intégral | non | 2 |
| nawawi | الأربعون النووية | Les quarante hadiths d'an-Nawawi | أبو زكريا يحيى بن شرف النووي, 676 | inconnu | 43 | Texte intégral | non | 2 |
| bulugh | بلوغ المرام | Atteindre le but | أبو الفضل شهاب الدين بن أحمد بن حجر العسقلاني, 852 | inconnu | 1 770 | incomplet, manques nommés | non | 3 |
| mukhtasar | المختصر في التفسير | L'abrégé d'exégèse | Centre Tafsir pour les études coraniques, inconnu | inconnu | 6 236 | Texte intégral | en ligne | 2 |
| muyassar | التفسير الميسر | L'exégèse facilitée | Complexe du Roi Fahd, inconnu | inconnu | 6 236 | Texte intégral | non | 2 |
| sadi | تفسير السعدي | L'exégèse d'as-Sa'di | 'Abd ar-Rahman as-Sa'di, 1376 | inconnu | 6 236 | Texte complet, sans la préface de l'auteur | en ligne | 3 |
| ibnkathir | تفسير ابن كثير | L'exégèse d'Ibn Kathir | أبو الفداء إسماعيل بن عمر بن كثير القرشي البص, 774 | inconnu | 6 236 | Texte complet, sans la préface de l'auteur | en ligne | 3 |
| tabari | تفسير الطبري | L'exégèse d'at-Tabari | محمد بن جرير‌ بن يزيد بن كثير, 310 | inconnu | 6 236 | Texte complet, sans la préface de l'auteur | non | 3 |
| baghawi | تفسير البغوي | L'exégèse d'al-Baghawi | Al-Husayn ibn Mas'ud al-Baghawi, 516 | inconnu | 6 236 | incomplet, manques nommés | non | 3 |
| nukhba | نخبة الفكر في مصطلح أهل الأثر | Le choix de la pensée (termes du hadith) | أبو الفضل شهاب الدين بن أحمد بن حجر العسقلاني, 852 | inconnu | 28 | Texte intégral | essai | 2 |
| ibnsalah | معرفة أنواع علوم الحديث | Connaître les types de sciences du hadith | أبو عمرو عثمان بن عبد الرحمن الشهرزوري, 643 | inconnu | 488 | Texte intégral | essai | 2 |
| tahawiyya | العقيدة الطحاوية | La profession de foi d'at-Tahawi | أبو جعفر أحمد بن محمد بن سلامة الأزدي الطحاوي, 321 | inconnu | 38 | Texte intégral | non | 2 |
| wasitiyya | العقيدة الواسطية | La profession de foi dite al-Wasitiyya | Ibn Taymiyya, 728 | inconnu | 36 | Texte intégral | non | 2 |
| tibb | الطب النبوي | La médecine prophétique | أبو عبد الله محمد بن أبي بكر بن قيم الجوزية, 751 | inconnu | 680 | Texte intégral | non | 2 |
| mughni | المغني | Ce qui dispense du reste (fiqh) | Ibn Qudama, 620 | hanbali | 6 278 | incomplet, manques nommés | essai | 3 |
| mabsut | المبسوط | L'ouvrage étendu | As-Sarakhsi, 483 | hanafi | 6 577 | Texte intégral | essai | 2 |
| umm | الأم | Le livre-mère | Imam ash-Shafi'i, 204 | shafii | 7 050 | Texte intégral | essai | 4 |
| bidayamujtahid | بداية المجتهد ونهاية المقتصد | Le début pour qui fait l'effort d'interprétation | Ibn Rushd / Averroès, 595 | maliki | 1 713 | Texte intégral | essai | 2 |
| muhalla | المحلى بالآثار | L'orné, par les textes transmis | أبو محمد علي بن أحمد بن سعيد بن حزم الأندلسي , 456 | zahiri | 8 625 | Texte intégral | non | 2 |
| ilam | إعلام الموقعين عن رب العالمين | L'information de ceux qui signent au nom du Seigneur | أبو عبد الله محمد بن أبي بكر بن قيم الجوزية, 751 | hanbali | 2 883 | Texte intégral | non | 2 |
| zadmaad | زاد المعاد في هدي خير العباد | Le viatique pour l'au-delà | أبو عبد الله محمد بن أبي بكر بن قيم الجوزية, 751 | inconnu | 4 225 | Texte intégral | non | 2 |
| fatawa | مجموع الفتاوى | Le recueil des fatwas | Ibn Taymiyya, 728 | hanbali | 22 761 | Texte intégral | non | 2 |
| ahmad | مسند الإمام أحمد بن حنبل | Le Musnad de l'imam Ahmad | أحمد بن محمد بن حنبل بن هلال بن أسد الشيباني , 241 | inconnu | 26 349 | incomplet, manques nommés | non | 3 |
| bidaya | البداية والنهاية | Le début et la fin | أبو الفداء إسماعيل بن عمر بن كثير القرشي البص, 774 | inconnu | 19 953 | Texte intégral | non | 2 |
| qurtubi | الجامع لأحكام القرآن | Le recueil des règles du Coran | Al-Qurtubi, 671 | inconnu | 4 636 | incomplet, manques nommés | non | 3 |
| ihya | إحياء علوم الدين | La revivification des sciences de la religion | Imam al-Ghazali, 505 | inconnu | 2 659 | incomplet, manques nommés | non | 3 |
| taqrib | تقريب التهذيب | L'abrégé des rapporteurs | أبو الفضل شهاب الدين بن أحمد بن حجر العسقلاني, 852 | inconnu | 1 965 | Texte intégral | non | 2 |
| darimi | سنن الدارمي | Les Sunan d'ad-Darimi | عبد الله بن عبد الرحمن بن الفضل بن بهرام بن ع, 255 | inconnu | 3 368 | Texte intégral | non | 2 |
| ibnkhuzayma | صحيح ابن خزيمة | Le recueil d'Ibn Khuzayma | محمد بن إسحاق بن خزيمة بن المغيرة بن صالح بن , 311 | inconnu | 3 448 | incomplet, manques nommés | non | 3 |
| ibnhibban | صحيح ابن حبان | Le recueil d'Ibn Hibban | أبو حاتم محمد بن حبان بن أحمد بن حبان بن معاذ, 354 | inconnu | 838 | incomplet, manques nommés | non | 3 |
| abdrazzaq | المصنف | Le Musannaf de 'Abd ar-Razzaq | عبد الرزاق بن همام بن نافع الحميري مولاهم الي, 211 | inconnu | 9 793 | incomplet, manques nommés | non | 3 |
| qisas | قصص الأنبياء | Les récits des prophètes | أبو الفداء إسماعيل بن عمر بن كثير القرشي البص, 774 | inconnu | 1 223 | Texte intégral | non | 2 |
| risalashafii | الرسالة | L'épître d'ash-Shafi'i | Ash-Shafi'i, 204 | shafii | 457 | Texte intégral | non | 2 |
| muwafaqat | الموافقات في أصول الشريعة | Les concordances (fondements de la Loi) | Ash-Shatibi, 790 | maliki | 1 313 | Texte intégral | non | 2 |
| tawhid | كتاب التوحيد | Le livre de l'unicité | Muhammad ibn Abd al-Wahhab, 1206 | inconnu | 167 | Texte intégral | non | 2 |
| luma | لمعة الاعتقاد | L'éclat de la croyance | Ibn Qudama, 620 | inconnu | 55 | Texte intégral | non | 2 |
| lalikai | شرح أصول اعتقاد أهل السنة والجماعة | Commentaire des fondements de la croyance | Al-Lalika'i, 418 | inconnu | 1 638 | incomplet, manques nommés | non | 3 |
| barbahari | شرح السنة | Commentaire de la Sunna | Al-Barbahari, 329 | inconnu | 50 | Texte intégral | non | 2 |

« École : inconnu » : non applicable ou non établi dans nos données.

## Les 28 fiches sans texte
| Id | Titre | Titre français (de travail) | Auteur, mort (H) | Édition repérée, non lue |
|---|---|---|---|---|
| jalalayn | تفسير الجلالين | L'exégèse des deux Jalal | Al-Mahalli et as-Suyuti, 911 | editeur : دار الحديث - القاهرة ; tirage : الأولى ; pages : ٨٢٧ |
| asbab | أسباب النزول | Les causes de la révélation | Al-Wahidi, 468 | responsable : عصام بن عبد المحسن الحميدان ; editeur : دار الإصلاح - الدمام ; tirage : الثانية، ١٤١٢ هـ - ١٩٩٢ م ; pages : ٤٧٤ |
| jassas | أحكام القرآن | Les règles du Coran | Al-Jassas, 370 | responsable : محمد صادق القمحاوي - عضو لجنة مراجعة المصاحف بالأزهر الشريف ; editeur : دار إحياء التراث العربي - بيروت |
| ibnhicham | السيرة النبوية | La biographie prophétique | أبو محمد عبد الملك بن هشام بن أيوب المعافري, 218 | الكتاب: السيرة النبوية لابن هشام المؤلف: عبد الملك بن هشام بن أيوب الحميري المعافري، أبو محمد، جمال الدين (المتوفى: 213هـ) تحقيق: مصطفى السقا وإبراهيم |
| rahiq | الرحيق المختوم | Le nectar cacheté | Safi ar-Rahman al-Mubarakfuri, inconnu | editeur : دار الفكر (طبعة خاصة بدار ومكتبة الهلال) - بيروت ; pages : ٤٥٩ |
| shifa | الشفا بتعريف حقوق المصطفى | La guérison, sur les droits de l'Élu ﷺ | أبو الفضل القاضي عياض بن موسى اليحصبي, 544 | responsable : محمد أمين قرة علي، أسامة الرفاعي، جمال السيروان، نور الدين قرة علي، عبد الفتاح السيد ; editeur : دار الفيحاء، عمان - الأردن ; tirage : ا |
| irwa | إرواء الغليل في تخريج أحاديث منار السبيل | Étancher la soif (recherche des hadiths) | Al-Albani, 1420 | editeur : المكتب الإسلامي - بيروت ; tirage : الثانية ١٤٠٥ هـ - ١٩٨٥ م ; volumes : ٩ (٨ ومجلد للفهارس) |
| hakim | المستدرك على الصحيحين | Le complément aux deux Sahih | محمد بن عبد الله بن محمد بن حمدويه بن نعيم بن, 405 | اسم الكتاب: المستدرك على الصحيحين اسم المؤلف: الإمام الحافظ أبو عبد الله الحاكم النيسابوري الناشر: دار المعرفة - بيروت - لبنان عدد الأجزاء: 5 (الجزء ا |
| bayhaqi | السنن الكبرى | Les grandes Sunan | أبو بكر أحمد بن الحسين بن علي بن عبد الله بن , 458 | اسم الكتاب: السنن الكبرى للبيهقي اسم المؤلف : أبو بكر أحمد بن الحسين بن علي البيهقي الناشر : مجلس دائرة المعارف العمانية بحيدر آباد الدكن - الهند الطب |
| ibnabishayba | المصنف | Le Musannaf d'Ibn Abi Shayba | عبد الله بن محمد بن القاضي أبي شيبة إبراهيم ب, 235 | اسم الكتاب: المصنف لابن أبي شيبة اسم المؤلف : أبو بكر بن أبي شيبة الناشر : دار القبلة - جدة - السعودية ، مؤسسة علوم القرآن - دمشق - سوريا الطبعة: الأو |
| hidaya | الهداية في شرح بداية المبتدي | La guidée | Al-Marghinani, 593 | editeur : دار احياء التراث العربي، بيروت - لبنان ; tirage : الأولى، ١٤٢٥ هـ - ٢٠٠٤ م ; volumes : ٤ |
| mudawwana | المدونة | Le recueil consigné | Sahnun, 240 | editeur : دار الكتب العلمية ; tirage : الأولى، ١٤١٥هـ - ١٩٩٤م ; volumes : ٤ |
| majmu | المجموع شرح المهذب | Le recueil (commentaire d'al-Muhadhdhab) | أبو زكريا يحيى بن شرف النووي, 676 | editeur : (إدارة الطباعة المنيرية، مطبعة التضامن الأخوي) - القاهرة ; volumes : ٩ (أصل النووي فقط) |
| risala | الرسالة | L'épître d'Ibn Abi Zayd | Ibn Abi Zayd al-Qayrawani, 386 | editeur : دار الفكر ; pages : ١٧٠ |
| minhaj | منهاج الطالبين وعمدة المفتين | La voie des étudiants | أبو زكريا يحيى بن شرف النووي, 676 | responsable : عوض قاسم أحمد عوض ; editeur : دار الفكر ; tirage : الأولى، ١٤٢٥هـ/٢٠٠٥م ; pages : ٣٧٠ |
| mustaqni | زاد المستقنع في اختصار المقنع | Le viatique de qui se contente | Al-Hajjawi, 968 | responsable : عبد الرحمن بن علي بن محمد العسكر ; editeur : دار الوطن للنشر - الرياض ; pages : ٢٤٨ |
| ashbah | الأشباه والنظائر | Les cas semblables | جلال الدين عبد الرحمن بن أبي بكر بن محمد السي, 911 | editeur : دار الكتب العلمية ; tirage : الأولى، ١٤٠٣ هـ - ١٩٨٣ م ; pages : ٥٤٢ |
| sanusiyya | أم البراهين | La mère des preuves | As-Sanusi, 895 | inconnue |
| ibana | الإبانة عن أصول الديانة | L'éclaircissement | Abu al-Hasan al-Ash'ari, 324 | responsable : د. فوقية حسين محمود ; editeur : دار الأنصار - القاهرة ; tirage : الأولى، ١٣٩٧ ; pages : ٢٦٠ |
| sunna | السنة | La Sunna | Abdullah ibn Ahmad ibn Hanbal, 290 | responsable : د. محمد بن سعيد بن سالم القحطاني ; editeur : دار ابن القيم - الدمام ; tirage : الأولى، ١٤٠٦ هـ - ١٩٨٦ م ; volumes : ٢ |
| tawhidkhuzayma | كتاب التوحيد وإثبات صفات الرب | Le livre de l'unicité (Ibn Khuzayma) | محمد بن إسحاق بن خزيمة بن المغيرة بن صالح بن , 311 | responsable : عبد العزيز بن إبراهيم الشهوان ; editeur : مكتبة الرشد - السعودية - الرياض ; tirage : الخامسة، ١٤١٤هـ - ١٩٩٤م ; volumes : ٢ |
| makarim | مكارم الأخلاق | Les nobles caractères | أبو القاسم، سليمان بن أحمد بن أيوب بن مطير ال, 360 | editeur : دار الكتب العلمية، بيروت - لبنان ; tirage : الأولى، ١٤٠٩ هـ - ١٩٨٩ م ; pages : ٣٩٥ |
| zuhd | الزهد | Le renoncement | أحمد بن محمد بن حنبل بن هلال بن أسد الشيباني , 241 | editeur : دار الكتب العلمية، بيروت - لبنان ; tirage : الأولى، ١٤٢٠ هـ - ١٩٩٩ م ; volumes : ١ |
| tibbdhahabi | الطب النبوي | La médecine prophétique (adh-Dhahabi) | أبو عبد الله الذهبي محمد بن أحمد بن عثمان بن , 748 | inconnue |
| tahdhib | تهذيب الكمال في أسماء الرجال | Le perfectionnement (rapporteurs) | جمال الدين أبو الحجاج يوسف بن الزكي عبد الرحم, 742 | الكتاب: تهذيب الكمال في أسماء الرجال المؤلف: يوسف بن عبد الرحمن بن يوسف، أبو الحجاج، جمال الدين ابن الزكي أبي محمد القضاعي الكلبي المزي (المتوفى: 742ه |
| mizan | ميزان الاعتدال | La balance de l'équité | أبو عبد الله الذهبي محمد بن أحمد بن عثمان بن , 748 | responsable : علي محمد البجاوي [ت ١٣٩٩ هـ] ; editeur : دار المعرفة للطباعة والنشر، بيروت - لبنان ; tirage : الأولى، ١٣٨٢ هـ - ١٩٦٣ م ; volumes : ٤ |
| kifaya | الكفاية في علم الرواية | Le suffisant, science de la transmission | أبو بكر أحمد بن علي بن ثابت البغدادي, 463 | editeur : جمعية دائرة المعارف العثمانية - حيدر آباد، الدكن ; tirage : الأولى، ١٣٥٧ هـ ; pages : ٤٣٧ |
| sahiha | سلسلة الأحاديث الصحيحة | La série des hadiths authentiques | Al-Albani, 1420 | editeur : مكتبة المعارف للنشر والتوزيع، الرياض ; tirage : الأولى لمكتبة المعارف ; volumes : ٧ |

## Ce que l'inventaire ne sait pas
- L'**édition imprimée** à l'origine de chacune des 47 saisies : inconnue dans nos registres. Al-Mabsut porte un indice (imprimerie as-Sa'ada, 1331 H).
- Les **volumes imprimés présents** : non mesurables, les sources ne suivent pas des tomes imprimés.
- Naissance de l'auteur inconnue pour 40 fiches ; sous-discipline inconnue pour 52.
- Les classements par discipline, école et nature viennent d'une IA et n'ont pas été relus.
