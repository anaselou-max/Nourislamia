# 10. Bibliothèque cible et priorités
> Travail d’une IA, le 30/12/2026. **Aucune validation humaine.** Rien n’a été changé dans l’app, la base ou le moteur.

**243 ouvrages, pas 400.** Au-delà, je n'ai pas su justifier chaque titre : en ajouter serait du remplissage.

- 75 déjà au catalogue ; 67 candidats de la phase 4D.1 ; 101 ajouts.
- Niveaux : A fondations, 47 ; B approfondissement, 80 ; C recherche, 101 ; D références avancées, 15.
- *[Supposé]* L'ordre et les raisons sont l'avis d'une IA. Dates et auteurs des ajouts viennent de sa connaissance générale : à confirmer livre en main.
- **Aucun gain mesuré** : aucun de ces livres n'a été essayé.
- Liste complète : [`donnees/bibliotheque-cible.csv`](donnees/bibliotheque-cible.csv).

## Les 10 plus urgents
| Titre | Auteur | Discipline | Niv. | État | Pourquoi | Droits |
|---|---|---|---|---|---|---|
| الشرح الكبير مع حاشية الدسوقي | ad-Dardir ; ad-Dasuqi | الفقه المالكي | A | absent | école malikite : aucun livre d’avis retenu | œuvre libre, édition à trouver |
| كشاف القناع | al-Buhuti | الفقه الحنبلي | A | absent | la prière manque à al-Mughni ; avis retenu hanbalite | œuvre libre, édition à trouver |
| منهاج الطالبين وعمدة المفتين | أبو زكريا يحيى بن شرف النووي | fiqh | A | fiche | avis retenu chaféite ; al-Umm donne l’avis du fondateur | œuvre libre, édition à trouver |
| رد المحتار | Ibn 'Abidin | الفقه الحنفي | A | absent | avis retenu hanafite ; al-Mabsut est l’exposé d’un juriste | œuvre libre, édition à trouver |
| المجموع شرح المهذب | أبو زكريا يحيى بن شرف النووي | fiqh | B | fiche | ancien et nouvel avis d’ash-Shafi‘i (Q11) | œuvre libre, édition à trouver |
| فتح المغيث | as-Sakhawi | مصطلح الحديث | B | absent | définition d’« authentique par renfort » : 0 occurrence ici (R05) | œuvre libre, édition à trouver |
| المقاصد الحسنة | as-Sakhawi | التخريج | B | absent | jugement sur les formules répandues (R07) | œuvre libre, édition à trouver |
| قرارات مجمع الفقه الإسلامي الدولي | Académie internationale du fiqh islamiqu | فقه النوازل | B | absent | injections, vente en ligne : aucun texte contemporain (Q05, Q15) | autorisation nécessaire |
| المنهاج شرح صحيح مسلم | an-Nawawi | شرح الحديث | A | absent | explique les récits de R04 et R12 ; aucune preuve absente démontrée | œuvre libre, édition à trouver |
| التلخيص الحبير | Ibn Hajar | التخريج | B | absent | jugements sur les hadiths de droit (Q03, Q15) | œuvre libre, édition à trouver |

Quatre donnent à chaque école un livre d'avis retenu. Trois répondent à une lacune **démontrée** : Fath al-Mughith, al-Maqasid al-Hasana, les décisions de l'académie. Trois aident à lire les hadiths et les divergences.

## Les 25 plus utiles ensuite
| Titre | Auteur | Discipline | Niv. | État | Pourquoi | Droits |
|---|---|---|---|---|---|---|
| أسباب النزول | Al-Wahidi | tafsir | A | fiche | circonstances des versets | œuvre libre, édition à trouver |
| أحكام القرآن | Al-Jassas | tafsir | C | fiche | versets juridiques | œuvre libre, édition à trouver |
| الهداية في شرح بداية المبتدي | Al-Marghinani | fiqh | A | fiche | avis hanafite structuré | œuvre libre, édition à trouver |
| الرسالة | Ibn Abi Zayd al-Qayrawani | fiqh | A | fiche | abrégé court, enseigné au Maroc | œuvre libre, édition à trouver |
| زاد المستقنع في اختصار المقنع | Al-Hajjawi | fiqh | A | fiche | abrégé de l'école | œuvre libre, édition à trouver |
| الأشباه والنظائر | جلال الدين عبد الرحمن بن أبي بكر بن محمد | fiqh | C | fiche | UQU, licence p. 219 | œuvre libre, édition à trouver |
| فتح الباري | Ibn Hajar | شرح الحديث | A | absent | explique Q01, Q12, Q20 ; même réserve | œuvre libre, édition à trouver |
| شرح مشكل الآثار | at-Tahawi | مشكل الحديث | B | absent | conciliation (R12) ; UQU, QS4218 ; même réserve | œuvre libre, édition à trouver |
| معالم السنن | al-Khattabi | شرح الحديث | B | absent | seul des quinze vu en texte libre : à contrôler en premier | œuvre libre, édition à trouver |
| روضة الناظر | Ibn Qudama | أصول الفقه | A | absent | principal, UQU, licence p. 10-62 | œuvre libre, édition à trouver |
| سبل السلام | as-San'ani | أحاديث الأحكام | B | absent | principal, UQU, licence p. 280-313 | œuvre libre, édition à trouver |
| الروض المربع | al-Buhuti | الفقه الحنبلي | A | absent | principal, UQU, licence p. 86-173 | œuvre libre, édition à trouver |
| الإنصاف | al-Mardawi | الفقه الحنبلي | B | absent | choix entre versions ; UQU, FIQH7008 | œuvre libre, édition à trouver |
| مختصر خليل | Khalil ibn Ishaq | الفقه المالكي | A | absent | base du commentaire d'ad-Dardir | œuvre libre, édition à trouver |
| الاستذكار | Ibn 'Abd al-Barr | شرح الحديث | B | absent | droit comparé malikite | œuvre libre, édition à trouver |
| التمهيد | Ibn 'Abd al-Barr | شرح الحديث | B | absent | récits du Muwatta' | œuvre libre, édition à trouver |
| عون المعبود | al-'Azimabadi | شرح الحديث | B | absent | jugements d'Abu Dawud (R10) | œuvre libre, édition à trouver |
| تحفة الأحوذي | al-Mubarakfuri | شرح الحديث | B | absent | savants laissés anonymes par Tirmidhi | œuvre libre, édition à trouver |
| شرح معاني الآثار | at-Tahawi | مختلف الحديث | B | absent | preuves hanafites | œuvre libre, édition à trouver |
| نيل الأوطار | ash-Shawkani | أحاديث الأحكام | B | absent | avis nombreux avec preuves | œuvre libre, édition à trouver |
| جامع العلوم والحكم | Ibn Rajab | شرح الحديث | A | absent | principes généraux | œuvre libre, édition à trouver |
| تدريب الراوي | as-Suyuti | مصطلح الحديث | B | absent | recoupe فتح المغيث ; UQU, QS2204 | œuvre libre, édition à trouver |
| نصب الراية | az-Zayla'i | التخريج | B | absent | UQU, master p. 9 | œuvre libre, édition à trouver |
| الإتقان في علوم القرآن | as-Suyuti | علوم القرآن | A | absent | aucun livre de sciences du Coran (Q13) | œuvre libre, édition à trouver |
| القواعد | Ibn Rajab | القواعد الفقهية | B | absent | UQU, licence p. 219 | œuvre libre, édition à trouver |

## Les 50 suivants
| Titre | Auteur | Discipline | Niv. | État | Pourquoi | Droits |
|---|---|---|---|---|---|---|
| تفسير الجلالين | Al-Mahalli et as-Suyuti | tafsir | A | fiche | court | œuvre libre, édition à trouver |
| السيرة النبوية | أبو محمد عبد الملك بن هشام بن أيوب المعا | sira | A | fiche | récit de base | œuvre libre, édition à trouver |
| إرواء الغليل في تخريج أحاديث منار السبيل | Al-Albani | hadith | D | fiche | protégé | autorisation nécessaire |
| المستدرك على الصحيحين | محمد بن عبد الله بن محمد بن حمدويه بن نع | hadith | C | fiche | jugements discutés | œuvre libre, édition à trouver |
| السنن الكبرى | أبو بكر أحمد بن الحسين بن علي بن عبد الل | hadith | C | fiche | hadiths juridiques | œuvre libre, édition à trouver |
| المصنف | عبد الله بن محمد بن القاضي أبي شيبة إبرا | hadith | C | fiche | avis des Compagnons | œuvre libre, édition à trouver |
| المدونة | Sahnun | fiqh | B | fiche | avis de Malik transmis | œuvre libre, édition à trouver |
| تهذيب الكمال في أسماء الرجال | جمال الدين أبو الحجاج يوسف بن الزكي عبد  | hadith | D | fiche | consultation | œuvre libre, édition à trouver |
| ميزان الاعتدال | أبو عبد الله الذهبي محمد بن أحمد بن عثما | hadith | D | fiche | consultation | œuvre libre, édition à trouver |
| الكفاية في علم الرواية | أبو بكر أحمد بن علي بن ثابت البغدادي | hadith | C | fiche | source ancienne | œuvre libre, édition à trouver |
| عمدة القاري | al-'Ayni | شرح الحديث | C | absent | regard hanafite sur Bukhari | œuvre libre, édition à trouver |
| إرشاد الساري | al-Qastallani | شرح الحديث | C | absent | explication mot à mot | œuvre libre, édition à trouver |
| فتح الباري | Ibn Rajab | شرح الحديث | C | absent | incomplet par son auteur ; autre livre que celui d'Ibn Hajar | œuvre libre, édition à trouver |
| المفهم | Abu al-'Abbas al-Qurtubi | شرح الحديث | C | absent | regard malikite sur Muslim (R04) | œuvre libre, édition à trouver |
| شرح الموطأ | az-Zurqani | شرح الحديث | C | absent | commentaire suivi du Muwatta' | œuvre libre, édition à trouver |
| حاشية السندي على سنن النسائي | as-Sindi | شرح الحديث | C | absent | un des rares sur an-Nasa'i | œuvre libre, édition à trouver |
| فتح المنعم | Musa Shahin Lashin | شرح الحديث | D | absent | protégé | autorisation nécessaire |
| إحكام الأحكام | Ibn Daqiq al-'Id | أحاديث الأحكام | C | absent | complémentaire, UQU | œuvre libre, édition à trouver |
| طرح التثريب | al-'Iraqi | أحاديث الأحكام | C | absent | hadiths juridiques | œuvre libre, édition à trouver |
| فيض القدير | al-Munawi | شرح الحديث | C | absent | paroles courtes | œuvre libre, édition à trouver |
| تأويل مختلف الحديث | Ibn Qutayba | مختلف الحديث | C | absent | principal, UQU, QS4218 | œuvre libre, édition à trouver |
| اختلاف الحديث | ash-Shafi'i | مختلف الحديث | C | absent | complémentaire, UQU, QS4218 | œuvre libre, édition à trouver |
| الاعتبار | al-Hazimi | الناسخ والمنسوخ | C | absent | abrogation dans le hadith | œuvre libre, édition à trouver |
| علل الحديث | Ibn Abi Hatim | علل الحديث | D | absent | pour lire un jugement, jamais pour juger | œuvre libre, édition à trouver |
| العلل | ad-Daraqutni | علل الحديث | D | absent | même règle | œuvre libre, édition à trouver |
| نزهة النظر | Ibn Hajar | مصطلح الحديث | A | absent | explique la Nukhba, déjà présente | œuvre libre, édition à trouver |
| البدر المنير | Ibn al-Mulaqqin | التخريج | D | absent | source du التلخيص | œuvre libre, édition à trouver |
| البيان والتعريف | Ibn Hamza | أسباب ورود الحديث | C | absent | aucun ouvrage dans cette discipline | œuvre libre, édition à trouver |
| الجرح والتعديل | Ibn Abi Hatim | الجرح والتعديل | D | absent | consultation | œuvre libre, édition à trouver |
| تهذيب التهذيب | Ibn Hajar | علم الرجال | D | absent | consultation | œuvre libre, édition à trouver |
| لسان الميزان | Ibn Hajar | الجرح والتعديل | D | absent | consultation | œuvre libre, édition à trouver |
| المستصفى | al-Ghazali | أصول الفقه | C | absent | UQU, master d'usul p. 40 | œuvre libre, édition à trouver |
| شرح تنقيح الفصول | al-Qarafi | أصول الفقه | C | absent | UQU, master d'usul p. 9 | œuvre libre, édition à trouver |
| البحر المحيط | az-Zarkashi | أصول الفقه | C | absent | comparatif | œuvre libre, édition à trouver |
| أصول السرخسي | as-Sarakhsi | أصول الفقه | C | absent | UQU, master d'usul p. 40 | œuvre libre, édition à trouver |
| قواعد الأحكام | al-'Izz ibn 'Abd as-Salam | مقاصد الشريعة | C | absent | finalités | œuvre libre, édition à trouver |
| مقاصد الشريعة الإسلامية | Ibn 'Ashur | مقاصد الشريعة | C | absent | auteur du 20e siècle, droits à vérifier | autorisation nécessaire |
| الفروق | al-Qarafi | القواعد الفقهية | C | absent | cas proches et différents | œuvre libre, édition à trouver |
| بدائع الصنائع | al-Kasani | الفقه الحنفي | C | absent | UQU, doctorat p. 29 | œuvre libre, édition à trouver |
| تبيين الحقائق | az-Zayla'i (Fakhr ad-Din) | الفقه الحنفي | C | absent | UQU, master p. 16 | œuvre libre, édition à trouver |
| مواهب الجليل | al-Hattab | الفقه المالكي | C | absent | UQU, licence p. 184 | œuvre libre, édition à trouver |
| التاج والإكليل | al-Mawwaq | الفقه المالكي | C | absent | rattache Khalil à ses sources | œuvre libre, édition à trouver |
| مغني المحتاج | ash-Shirbini | الفقه الشافعي | C | absent | UQU, master p. 16 | œuvre libre, édition à trouver |
| روضة الطالبين | an-Nawawi | الفقه الشافعي | C | absent | UQU, FIQH7008 | œuvre libre, édition à trouver |
| شرح منتهى الإرادات | al-Buhuti | الفقه الحنبلي | C | absent | UQU, master p. 16 | œuvre libre, édition à trouver |
| أحكام القرآن | Ibn al-'Arabi | التفسير | C | absent | UQU, licence p. 234-271 ; malikite | œuvre libre, édition à trouver |
| البرهان في علوم القرآن | az-Zarkashi | علوم القرآن | C | absent | recoupe الإتقان | œuvre libre, édition à trouver |
| مناهل العرفان | az-Zurqani (20e siècle) | علوم القرآن | C | absent | traite de la traduction du Coran (Q13), à vérifier ; droits | autorisation nécessaire |
| النهاية في غريب الحديث | Ibn al-Athir | غريب الحديث | C | absent | mots rares | œuvre libre, édition à trouver |
| الإشراف على مذاهب العلماء | Ibn al-Mundhir | علم الخلاف | C | absent | avis anciens | œuvre libre, édition à trouver |

## Les autres ajouts, un par un
| Titre | Auteur | Discipline | Niv. | État | Pourquoi | Droits |
|---|---|---|---|---|---|---|
| النشر في القراءات العشر | Ibn al-Jazari | القراءات | B | absent | aucun livre de lectures coraniques ici ; référence des dix lectures | œuvre libre, édition à trouver |
| حرز الأماني (الشاطبية) | ash-Shatibi al-Qasim | القراءات | C | absent | poème de base des sept lectures ; inutile sans commentaire | œuvre libre, édition à trouver |
| السبعة في القراءات | Ibn Mujahid | القراءات | C | absent | premier classement des sept lectures | œuvre libre, édition à trouver |
| التمهيد في علم التجويد | Ibn al-Jazari | التجويد | B | absent | règles de récitation, absentes | œuvre libre, édition à trouver |
| لباب النقول | as-Suyuti | أسباب النزول | C | absent | complète al-Wahidi en nommant ses sources | œuvre libre, édition à trouver |
| الكشاف | az-Zamakhshari | التفسير | C | absent | langue du Coran ; choix mu‘tazilites à signaler par un spécialiste | œuvre libre, édition à trouver |
| المحرر الوجيز | Ibn ‘Atiyya | التفسير | B | absent | exégèse d’al-Andalus, équilibre les tafsirs présents | œuvre libre, édition à trouver |
| مفاتيح الغيب | ar-Razi | التفسير | C | absent | exégèse théologique ash‘arite, tradition absente ici | œuvre libre, édition à trouver |
| التحرير والتنوير | Ibn ‘Ashur | التفسير | C | absent | exégèse de la Zitouna, 20e siècle | auteur récent, durée à vérifier |
| الدر المنثور | as-Suyuti | التفسير | C | absent | rassemble les récits d’exégèse avec leurs sources | œuvre libre, édition à trouver |
| روح المعاني | al-Alusi | التفسير | C | absent | synthèse tardive hanafite | œuvre libre, édition à trouver |
| المفردات في غريب القرآن | ar-Raghib al-Isfahani | غريب القرآن | B | absent | sens des mots du Coran ; aucun lexique ici | œuvre libre, édition à trouver |
| لسان العرب | Ibn Manzur | اللغة | B | absent | dictionnaire de référence ; consultation | œuvre libre, édition à trouver |
| معجم مقاييس اللغة | Ibn Faris | اللغة | C | absent | racines et sens premiers | œuvre libre, édition à trouver |
| المصباح المنير | al-Fayyumi | اللغة | B | absent | mots du fiqh chaféite, court | œuvre libre, édition à trouver |
| قطر الندى | Ibn Hisham al-Ansari | اللغة | B | absent | grammaire courte enseignée dans plusieurs régions | œuvre libre, édition à trouver |
| مغني اللبيب | Ibn Hisham al-Ansari | اللغة | C | absent | particules : utile au contrôle des conditions et exceptions | œuvre libre, édition à trouver |
| السنن الكبرى للنسائي | an-Nasa’i | متون الحديث | C | absent | autre livre que la petite collection : distingue les deux | œuvre libre, édition à trouver |
| المعجم الكبير | at-Tabarani | متون الحديث | D | absent | récits hors des neuf ; seulement pour le takhrij | œuvre libre, édition à trouver |
| سنن الدارقطني | ad-Daraqutni | متون الحديث | C | absent | récits de droit et leurs défauts | œuvre libre, édition à trouver |
| مسند البزار | al-Bazzar | متون الحديث | D | absent | voies isolées, pour spécialistes | œuvre libre, édition à trouver |
| العلل الصغير | at-Tirmidhi | متون الحديث | C | absent | fin du Jami‘, absente de notre texte ; explique les mots de Tirmidhi | œuvre libre, édition à trouver |
| المنتقى من السنن المسندة | Ibn al-Jarud | متون الحديث | C | absent | hadiths de droit choisis ; à ne pas confondre avec al-Baji | œuvre libre, édition à trouver |
| المنتقى شرح الموطأ | al-Baji | شرح الحديث | B | absent | commentaire malikite du Muwatta’, plus bref que le Tamhid | œuvre libre, édition à trouver |
| معالم السنن وتهذيبها | Ibn al-Qayyim | شرح الحديث | C | absent | défauts des récits d’Abu Dawud | œuvre libre, édition à trouver |
| عمدة الأحكام | ‘Abd al-Ghani al-Maqdisi | أحاديث الأحكام | B | absent | hadiths de droit communs aux deux Sahih, court | œuvre libre, édition à trouver |
| المحرر في الحديث | Ibn ‘Abd al-Hadi | أحاديث الأحكام | C | absent | contrôle les choix de Bulugh al-Maram | œuvre libre, édition à trouver |
| تنقيح التحقيق | Ibn ‘Abd al-Hadi | التخريج | C | absent | discute les preuves entre écoles ; UQU, master p. 9 | œuvre libre, édition à trouver |
| المغني عن حمل الأسفار | al-‘Iraqi | التخريج | C | absent | juge les hadiths de l’Ihya’, présent ici sans jugement | œuvre libre, édition à trouver |
| كشف الخفاء | al-‘Ajluni | التخريج | C | absent | formules répandues ; recoupe al-Maqasid | œuvre libre, édition à trouver |
| الموضوعات | Ibn al-Jawzi | الموضوعات | C | absent | récits dits forgés ; jugements parfois sévères, à lire avec as-Suyuti | œuvre libre, édition à trouver |
| معرفة علوم الحديث | al-Hakim | مصطلح الحديث | C | absent | source ancienne de la terminologie ; UQU, master p. 21 | œuvre libre, édition à trouver |
| النكت على كتاب ابن الصلاح | Ibn Hajar | مصطلح الحديث | C | absent | corrige Ibn as-Salah, présent ici ; UQU, QS2204 | œuvre libre, édition à trouver |
| شرح علل الترمذي | Ibn Rajab | مصطلح الحديث | C | absent | méthode des défauts et mots de Tirmidhi | œuvre libre, édition à trouver |
| سير أعلام النبلاء | adh-Dhahabi | علم الرجال | C | absent | biographies des savants, discipline absente | œuvre libre, édition à trouver |
| الإصابة في تمييز الصحابة | Ibn Hajar | علم الرجال | C | absent | identifie les Compagnons | œuvre libre, édition à trouver |
| التاريخ الكبير | al-Bukhari | علم الرجال | D | absent | consultation par un spécialiste | œuvre libre, édition à trouver |
| الكامل في ضعفاء الرجال | Ibn ‘Adi | علم الرجال | D | absent | consultation par un spécialiste ; UQU, master p. 95 | œuvre libre, édition à trouver |
| مختصر القدوري | al-Quduri | الفقه الحنفي | A | absent | texte court de base, commenté par al-Hidaya | œuvre libre, édition à trouver |
| فتح القدير | Ibn al-Humam | الفقه الحنفي | B | absent | preuves d’al-Hidaya ; UQU, licence p. 184 | œuvre libre, édition à trouver |
| الأصل | Muhammad ash-Shaybani | الفقه الحنفي | C | absent | avis transmis des fondateurs ; édition récente à autoriser | œuvre libre, édition récente à autoriser |
| البحر الرائق | Ibn Nujaym | الفقه الحنفي | C | absent | avis et choix de l’école | œuvre libre, édition à trouver |
| شرح عقود رسم المفتي | Ibn ‘Abidin | الفقه الحنفي | C | absent | règles pour dire quel avis est retenu ; UQU, master p. 46 | œuvre libre, édition à trouver |
| الكافي في فقه أهل المدينة | Ibn ‘Abd al-Barr | الفقه المالكي | B | absent | exposé clair, utile avant Khalil | œuvre libre, édition à trouver |
| الذخيرة | al-Qarafi | الفقه المالكي | B | absent | fiqh avec raisons ; UQU, master p. 8 | œuvre libre, édition à trouver |
| المرشد المعين | Ibn ‘Ashir | الفقه المالكي | A | absent | poème enseigné au Maghreb (statut universitaire non confirmé) | œuvre libre, édition à trouver |
| البيان والتحصيل | Ibn Rushd (le grand-père) | الفقه المالكي | C | absent | divergences internes de l’école | œuvre libre, édition à trouver |
| المعيار المعرب | al-Wansharisi | الفقه المالكي | C | absent | fatwas d’Occident musulman ; ne pas généraliser | œuvre libre, édition à trouver |
| الشرح الصغير | ad-Dardir | الفقه المالكي | B | absent | plus simple que le Grand ; lycée azharite | œuvre libre, édition à trouver |
| تحفة المحتاج | Ibn Hajar al-Haytami | الفقه الشافعي | B | absent | une des deux grandes références tardives | œuvre libre, édition à trouver |
| نهاية المحتاج | ar-Ramli | الفقه الشافعي | B | absent | l’autre référence tardive : à lire face à la Tuhfa | œuvre libre, édition à trouver |
| متن أبي شجاع | Abu Shuja‘ | الفقه الشافعي | A | absent | texte court de base ; date de mort discutée | œuvre libre, édition à trouver |
| الحاوي الكبير | al-Mawardi | الفقه الشافعي | C | absent | comparaison développée ; UQU, master p. 8 | œuvre libre, édition à trouver |
| نهاية المطلب | al-Juwayni | الفقه الشافعي | C | absent | versions de l’école ; édition récente à autoriser | œuvre libre, édition récente à autoriser |
| الإقناع | al-Hajjawi | الفقه الحنبلي | B | absent | texte que commente Kashshaf al-Qina‘ ; à ne pas confondre avec d’autres الإقناع | œuvre libre, édition à trouver |
| العمدة في الفقه | Ibn Qudama | الفقه الحنبلي | A | absent | texte court d’un seul avis, même auteur qu’al-Mughni | œuvre libre, édition à trouver |
| المدخل إلى مذهب الإمام أحمد | Ibn Badran | الفقه الحنبلي | C | absent | termes et livres de l’école ; UQU, master p. 47 | œuvre libre, édition à trouver |
| الفروع | Ibn Muflih | الفقه الحنبلي | C | absent | divergences internes | œuvre libre, édition à trouver |
| الإفصاح | Ibn Hubayra | علم الخلاف | B | absent | accords et désaccords des quatre, court ; UQU, master p. 8 | œuvre libre, édition à trouver |
| الإجماع | Ibn al-Mundhir | علم الخلاف | B | absent | consensus déclarés, à lire avec Maratib al-ijma‘ | œuvre libre, édition à trouver |
| مراتب الإجماع | Ibn Hazm | علم الخلاف | C | absent | consensus déclarés ; critiqué par Ibn Taymiyya | œuvre libre, édition à trouver |
| رفع الملام | Ibn Taymiyya | علم الخلاف | B | absent | pourquoi les savants divergent ; UQU, licence p. 73 | œuvre libre, édition à trouver |
| حلية العلماء | al-Qaffal ash-Shashi | علم الخلاف | C | absent | avis des écoles, point de vue chaféite | œuvre libre, édition à trouver |
| الورقات | al-Juwayni | أصول الفقه | A | absent | initiation très courte | œuvre libre, édition à trouver |
| الإحكام في أصول الأحكام | al-Amidi | أصول الفقه | C | absent | comparatif ; UQU, master p. 41 | œuvre libre, édition à trouver |
| المحصول | ar-Razi | أصول الفقه | C | absent | UQU, master p. 9 | œuvre libre, édition à trouver |
| مفتاح الوصول | at-Tilimsani | أصول الفقه | C | absent | malikite : relie la règle au cas ; UQU, master p. 33 | œuvre libre, édition à trouver |
| الأشباه والنظائر لابن نجيم | Ibn Nujaym | القواعد الفقهية | B | absent | maximes hanafites, autre livre que celui d’as-Suyuti | œuvre libre, édition à trouver |
| إيضاح المسالك | al-Wansharisi | القواعد الفقهية | B | absent | maximes malikites ; UQU, master p. 43 | œuvre libre, édition à trouver |
| المنثور في القواعد | az-Zarkashi | القواعد الفقهية | C | absent | maximes chaféites classées par mot | œuvre libre, édition à trouver |
| شرح العقيدة الطحاوية | Ibn Abi al-‘Izz | العقيدة | B | absent | commentaire de la profession présente ici ; lecture salafie, à dire | œuvre libre, édition à trouver |
| الاقتصاد في الاعتقاد | al-Ghazali | العقيدة | B | absent | exposé ash‘arite : équilibre le rayon actuel | œuvre libre, édition à trouver |
| العقائد النسفية وشرحها | an-Nasafi ; at-Taftazani | العقيدة | B | absent | tradition maturidite, absente ici | œuvre libre, édition à trouver |
| جوهرة التوحيد | al-Laqani | العقيدة | B | absent | texte ash‘arite court ; lycée azharite | œuvre libre, édition à trouver |
| الشريعة | al-Ajurri | العقيدة | C | absent | UQU, doctorat p. 8 | œuvre libre, édition à trouver |
| مقالات الإسلاميين | al-Ash‘ari | العقيدة | C | absent | décrit les courants sans les juger tous | œuvre libre, édition à trouver |
| الأسماء والصفات | al-Bayhaqi | العقيدة | C | absent | récits sur les attributs, approche ash‘arite | œuvre libre, édition à trouver |
| دلائل النبوة | al-Bayhaqi | السيرة | B | absent | récits de la sira avec chaînes | œuvre libre, édition à trouver |
| الطبقات الكبرى | Ibn Sa‘d | السيرة | C | absent | biographies anciennes ; récits à trier | œuvre libre, édition à trouver |
| عيون الأثر | Ibn Sayyid an-Nas | السيرة | B | absent | synthèse sourcée, moins longue | œuvre libre, édition à trouver |
| تاريخ الرسل والملوك | at-Tabari | التاريخ | B | absent | histoire ancienne ; il rapporte sans garantir | œuvre libre, édition à trouver |
| الكامل في التاريخ | Ibn al-Athir | التاريخ | C | absent | récit suivi jusqu’à 628 H | œuvre libre, édition à trouver |
| المقدمة | Ibn Khaldun | التاريخ | B | absent | méthode critique de l’histoire, Maghreb | œuvre libre, édition à trouver |
| العواصم من القواصم | Ibn al-‘Arabi | التاريخ | C | absent | conflits entre Compagnons : ne jamais lire sans spécialiste | œuvre libre, édition à trouver |
| وفيات الأعيان | Ibn Khallikan | التراجم | C | absent | biographies générales | œuvre libre, édition à trouver |
| ترتيب المدارك | al-Qadi ‘Iyad | التراجم | C | absent | savants malikites | œuvre libre, édition à trouver |
| طبقات الشافعية الكبرى | as-Subki | التراجم | C | absent | savants chaféites | œuvre libre, édition à trouver |
| نيل الابتهاج | Ahmad Baba at-Tinbukti | التراجم | C | absent | savants du Maghreb et de Tombouctou | œuvre libre, édition à trouver |
| مدارج السالكين | Ibn al-Qayyim | الأخلاق والتزكية | B | absent | étapes du cheminement, critique interne | œuvre libre, édition à trouver |
| الرسالة القشيرية | al-Qushayri | الأخلاق والتزكية | B | absent | termes du soufisme sunnite | œuvre libre, édition à trouver |
| الرعاية لحقوق الله | al-Muhasibi | الأخلاق والتزكية | B | absent | examen de soi, source ancienne | œuvre libre, édition à trouver |
| الأذكار | an-Nawawi | الأخلاق والتزكية | B | absent | invocations sourcées, usage quotidien | œuvre libre, édition à trouver |
| مختصر منهاج القاصدين | Ibn Qudama (Ahmad) | الأخلاق والتزكية | B | absent | abrège l’Ihya’ en ôtant des récits faibles | œuvre libre, édition à trouver |
| الرحبية وشرحها | ar-Rahbi ; Sibt al-Maridini | الفرائض | B | absent | héritage : aucun livre dédié ; Q16 ; UQU, licence p. 201 | œuvre libre, édition à trouver |
| العذب الفائض | Ibrahim ibn ‘Abd Allah al-Faradi | الفرائض | C | absent | calculs détaillés ; UQU, licence p. 201 | œuvre libre, édition à trouver |
| المعايير الشرعية (أيوفي) | AAOIFI | المعاملات | B | absent | contrats actuels (Q15) ; ouvrage collectif protégé | autorisation nécessaire |
| مجلة الأحكام العدلية | commission ottomane | المعاملات | C | absent | droit civil hanafite codifié, 1293 H | œuvre libre, édition à trouver |
| الموسوعة الفقهية الكويتية | ministère des Awqaf du Koweït | القضايا المعاصرة | B | absent | avis des quatre écoles par terme ; accord du ministère | autorisation nécessaire |
| فتاوى دار الإفتاء المصرية | Dar al-Ifta’ d’Égypte | القضايا المعاصرة | C | absent | réponses d’une institution nommée ; droit d’un pays, à dater | autorisation nécessaire |
| قرارات المجمع الفقهي بمكة | Ligue islamique mondiale | القضايا المعاصرة | C | absent | deuxième académie : montre les écarts entre institutions | autorisation nécessaire |
| الأحكام السلطانية | al-Mawardi | السياسة الشرعية | C | absent | cadre historique ; UQU, licence p. 213 ; jamais applicable tel quel | œuvre libre, édition à trouver |

## Doublons à éviter
- Même contenu : la Médecine prophétique d'Ibn al-Qayyim (dans Zad al-Ma'ad) ; les Récits des prophètes (dans al-Bidaya).
- Très proches : al-Itqan et al-Burhan ; Fath al-Mughith et Tadrib ar-Rawi ; al-Maqasid et Kashf al-Khafa' ; al-Badr al-Munir et son abrégé, at-Talkhis. Prendre le premier, puis juger si le second sert.
- Texte inclus dans son commentaire : Khalil dans ad-Dardir ; al-Iqna' dans Kashshaf al-Qina' ; al-Minhaj dans Mughni al-Muhtaj.
- Même titre, livres différents : 7 groupes dans [`donnees/titres-semblables.json`](donnees/titres-semblables.json).

## Expertise particulière
36 titres marqués « expertise » dans le registre : défauts cachés, critique des rapporteurs, lectures, conciliation, croyance, héritage, contrats et questions actuelles. **L'IA ne doit jamais juger elle-même une chaîne ou un rapporteur.**

## Droits bloquants
قرارات مجمع الفقه الإسلامي الدولي, إرواء الغليل في تخريج أحاديث منار السبيل, فتح المنعم, مقاصد الشريعة الإسلامية, مناهل العرفان, الرحيق المختوم, سلسلة الأحاديث الصحيحة, المعايير الشرعية (أيوفي), الموسوعة الفقهية الكويتية, فتاوى دار الإفتاء المصرية, قرارات المجمع الفقهي بمكة : autorisation écrite avant tout.
Pour les œuvres anciennes, le texte est libre, mais **aucune saisie sous licence n'a encore été trouvée** pour 182 titres.
