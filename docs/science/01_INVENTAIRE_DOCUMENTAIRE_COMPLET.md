# 01. Inventaire documentaire complet

Compté dans les fichiers le 29/12/2026. *[Vérifié dans les données]*
Registre complet, 39 champs par ouvrage : `ouvrages.csv` et `ouvrages.json`. Un champ inconnu dit « inconnu ».

## En bref
| Fonds | Contenu | L'IA le lit en conversation |
| --- | --- | --- |
| Coran, mushaf de Médine | 604 pages, 6 236 versets | Par numéro de verset |
| Traductions du Coran | 20 choix de lecture | Celle de la langue choisie |
| Bibliothèque | 75 ouvrages : 47 avec texte, 28 notices seules ; 218 094 passages | 3 tafsirs, 5 versets au plus |
| Recueil contrôlé de hadiths | 5 798, tirés de six livres | 5 421 |
| Droit et principes, préparés pour la phase 2 | 10 livres, 59 518 passages avec le zahirite | Non, éteint |
| Dictionnaire arabe | CC BY-SA 4.0 | Non |
| Guides de la Omra et du Hajj | Textes rédigés, sources nommées | Non |
| hdith.com, Quran.com, QuranEnc | Services extérieurs | Non ; liens ou outils d'atelier |
| Connaissances internes du modèle | Non contrôlables, sans édition ni page | Présentes, filtrées par le contrôle |

« Passage » : hadith, verset commenté ou paragraphe selon le livre. Ces nombres ne s'additionnent pas en « nombre de hadiths ».

## Ce que personne n'a encore établi
- **Édition critique (المحقق)** : nommé pour 13 ouvrages sur 75, dont 0 seulement ont un texte ici. Statut I (édition contrôlée page à page) : 0.
- **Validation par une personne qualifiée** : 0 ouvrage sur 75.
- **Numérisation** : aucun taux d'erreur mesuré par ouvrage.

## Lecture des statuts
A notice ; B couverture et métadonnées ; C texte partiel ; D texte intégral ; E indexé ; F accessible à la recherche de l'IA ; G transmis dans un essai réel ; H cité dans un essai réel ; I édition contrôlée ; J validation humaine.
D veut dire « aucun manque connu », pas « conforme à une édition imprimée ». G et H ont été observés sur 17 essais, pas sur tous les passages.


## Hadith, sciences et rapporteurs
| Titre | Translittération | Auteur, décès H | Passages | Manque | Statuts | Copie : indexer, montrer, IA |
| --- | --- | --- | --- | --- | --- | --- |
| صحيح البخاري | Sahih al-Bukhari | Muhammad ibn Isma'il al-Bukhari, 256 | 7 277 | aucun connu | A B D E F G H | oui, oui, oui |
| صحيح مسلم | Sahih Muslim | Muslim ibn al-Hajjaj, 261 | 7 368 | aucun connu | A B D E F G H | oui, oui, oui |
| سنن أبي داود | Sunan Abi Dawud | Abu Dawud as-Sijistani, 275 | 5 276 | aucun connu | A B D E F G H | oui, oui, oui |
| جامع الترمذي | Jami' at-Tirmidhi | Muhammad ibn 'Isa at-Tirmidhi, 279 | 4 053 | 1 numéro | A B C E F G H | oui, oui, oui |
| سنن النسائي | Sunan an-Nasa'i | Ahmad ibn Shu'ayb an-Nasa'i, 303 | 5 768 | aucun connu | A B D E F G H | oui, oui, oui |
| سنن ابن ماجه | Sunan Ibn Majah | Muhammad ibn Yazid Ibn Majah, 273 | 4 345 | aucun connu | A B D E F G H | oui, oui, oui |
| موطأ مالك | Muwatta' Malik | Malik ibn Anas, 179 | 1 861 | aucun connu | A B D E | oui, oui, oui |
| الأربعون النووية | Al-Arba'in an-Nawawiyya | Yahya ibn Sharaf an-Nawawi, 676 | 42 | aucun connu | A B D E | oui, oui, oui |
| نخبة الفكر في مصطلح أهل الأثر | Nukhbat al-Fikr | Ibn Hajar al-Asqalani, 852 | 28 | aucun connu | A B D E | oui, oui, oui |
| معرفة أنواع علوم الحديث | Muqaddimat Ibn as-Salah | Ibn as-Salah, 643 | 488 | aucun connu | A B D E | oui, oui, oui |
| مسند الإمام أحمد بن حنبل | Musnad Ahmad | Imam Ahmad ibn Hanbal, 241 | 26 349 | 25 numéros | A B C E | oui, oui, oui |
| تقريب التهذيب | Taqrib at-Tahdhib | Ibn Hajar al-Asqalani, 852 | 1 965 | aucun connu | A B D E | oui, oui, oui |
| سنن الدارمي | Sunan ad-Darimi | Ad-Darimi, 255 | 3 368 | aucun connu | A B D E | oui, oui, oui |
| صحيح ابن خزيمة | Sahih Ibn Khuzayma | Ibn Khuzayma, 311 | 3 448 | 3 numéros, fin | A B C E | oui, oui, oui |
| صحيح ابن حبان | Sahih Ibn Hibban | Ibn Hibban, 354 | 838 | 53 parties | A B C E | oui, oui, oui |
| المصنف | Musannaf Abd ar-Razzaq | Abd ar-Razzaq as-San'ani, 211 | 9 793 | 6 numéros, fin | A B C E | oui, oui, oui |
| إرواء الغليل في تخريج أحاديث منار السبيل | Irwa al-Ghalil | Al-Albani, 1420 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| المستدرك على الصحيحين | Mustadrak al-Hakim | Al-Hakim an-Naysaburi, 405 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| السنن الكبرى | Sunan al-Kubra (al-Bayhaqi) | Al-Bayhaqi, 458 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| المصنف | Musannaf Ibn Abi Shayba | Ibn Abi Shayba, 235 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| تهذيب الكمال في أسماء الرجال | Tahdhib al-Kamal | Al-Mizzi, 742 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| ميزان الاعتدال | Mizan al-I'tidal | Adh-Dhahabi, 748 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| الكفاية في علم الرواية | Al-Kifaya fi Ilm ar-Riwaya | Al-Khatib al-Baghdadi, 463 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| سلسلة الأحاديث الصحيحة | Silsilat al-Ahadith as-Sahiha | Al-Albani, 1420 | 0 | tout le texte | A | inconnu, inconnu, inconnu |

## Exégèse
| Titre | Translittération | Auteur, décès H | Passages | Manque | Statuts | Copie : indexer, montrer, IA |
| --- | --- | --- | --- | --- | --- | --- |
| المختصر في التفسير | Al-Mukhtasar fi at-Tafsir | Centre Tafsir pour les études coraniques, inconnu | 6 236 | aucun connu | A B D E F G H | à confirmer, oui, à confirmer |
| التفسير الميسر | At-Tafsir al-Muyassar | Complexe du Roi Fahd, inconnu | 6 236 | aucun connu | A B D E | oui, oui, oui |
| تفسير السعدي | Tafsir as-Sa'di | 'Abd ar-Rahman as-Sa'di, 1376 | 6 236 | préface | A B C E F G H | oui, oui, oui |
| تفسير ابن كثير | Tafsir Ibn Kathir | Isma'il ibn 'Umar Ibn Kathir, 774 | 6 236 | préface | A B C E F G H | oui, oui, oui |
| تفسير الطبري | Tafsir at-Tabari | Muhammad ibn Jarir at-Tabari, 310 | 6 236 | préface | A B C E | oui, oui, oui |
| تفسير البغوي | Tafsir al-Baghawi | Al-Husayn ibn Mas'ud al-Baghawi, 516 | 6 236 | 4 passages coupés, préface | A B C E | oui, oui, oui |
| الجامع لأحكام القرآن | Tafsir al-Qurtubi | Al-Qurtubi, 671 | 4 636 | 109 parties | A B C E | oui, oui, oui |
| تفسير الجلالين | Tafsir al-Jalalayn | Al-Mahalli et as-Suyuti, 911 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| أسباب النزول | Asbab an-Nuzul (al-Wahidi) | Al-Wahidi, 468 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| أحكام القرآن | Ahkam al-Quran (al-Jassas) | Al-Jassas, 370 | 0 | tout le texte | A | inconnu, inconnu, inconnu |

## Droit et principes
| Titre | Translittération | Auteur, décès H | Passages | Manque | Statuts | Copie : indexer, montrer, IA |
| --- | --- | --- | --- | --- | --- | --- |
| بلوغ المرام | Bulugh al-Maram | Ibn Hajar al-'Asqalani, 852 | 1 770 | 41 numéro | A B C E | oui, oui, oui |
| المغني | Al-Mughni (Hanbalite) | Ibn Qudama, 620 | 6 278 | 32 parties | A B C E | oui, oui, oui |
| المبسوط | Al-Mabsut (as-Sarakhsi) | As-Sarakhsi, 483 | 6 577 | aucun connu | A B D E | oui, oui, oui |
| الأم | Al-Umm (Shafi'ite) | Imam ash-Shafi'i, 204 | 7 050 | aucun connu | A B D E | oui, oui, oui |
| بداية المجتهد ونهاية المقتصد | Bidayat al-Mujtahid (Malikite) | Ibn Rushd / Averroès, 595 | 1 713 | aucun connu | A B D E | oui, oui, oui |
| المحلى بالآثار | Al-Muhalla | Ibn Hazm, 456 | 8 625 | aucun connu | A B D E | oui, oui, oui |
| إعلام الموقعين عن رب العالمين | I'lam al-Muwaqqi'in | Ibn al-Qayyim, 751 | 2 883 | aucun connu | A B D E | oui, oui, oui |
| مجموع الفتاوى | Majmu' al-Fatawa | Ibn Taymiyya, 728 | 22 761 | aucun connu | A B D E | oui, oui, oui |
| الرسالة | Ar-Risala (ash-Shafi'i) | Ash-Shafi'i, 204 | 457 | aucun connu | A B D E | oui, oui, oui |
| الموافقات في أصول الشريعة | Al-Muwafaqat (ash-Shatibi) | Ash-Shatibi, 790 | 1 313 | aucun connu | A B D E | oui, oui, oui |
| الهداية في شرح بداية المبتدي | Al-Hidaya (Hanafite) | Al-Marghinani, 593 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| المدونة | Al-Mudawwana (Malikite) | Sahnun, 240 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| المجموع شرح المهذب | Al-Majmu' (Shafi'ite) | Imam an-Nawawi, 676 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| الرسالة | Al-Risala (Ibn Abi Zayd) | Ibn Abi Zayd al-Qayrawani, 386 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| منهاج الطالبين وعمدة المفتين | Minhaj at-Talibin (an-Nawawi) | Imam an-Nawawi, 676 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| زاد المستقنع في اختصار المقنع | Zad al-Mustaqni | Al-Hajjawi, 968 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| الأشباه والنظائر | Al-Ashbah wa an-Naza'ir | As-Suyuti, 911 | 0 | tout le texte | A | inconnu, inconnu, inconnu |

## Croyance
| Titre | Translittération | Auteur, décès H | Passages | Manque | Statuts | Copie : indexer, montrer, IA |
| --- | --- | --- | --- | --- | --- | --- |
| العقيدة الطحاوية | Al-Aqida at-Tahawiyya | Imam at-Tahawi, 321 | 38 | aucun connu | A B D E | oui, oui, oui |
| العقيدة الواسطية | Al-Aqida al-Wasitiyya | Ibn Taymiyya, 728 | 36 | aucun connu | A B D E | oui, oui, oui |
| كتاب التوحيد | Kitab at-Tawhid | Muhammad ibn Abd al-Wahhab, 1206 | 167 | aucun connu | A B D E | oui, oui, oui |
| لمعة الاعتقاد | Lum'at al-I'tiqad | Ibn Qudama, 620 | 55 | aucun connu | A B D E | oui, oui, oui |
| شرح أصول اعتقاد أهل السنة والجماعة | Sharh Usul al-I'tiqad | Al-Lalika'i, 418 | 1 638 | 34 numéros, fin | A B C E | oui, oui, oui |
| شرح السنة | Sharh as-Sunna (al-Barbahari) | Al-Barbahari, 329 | 50 | aucun connu | A B D E | oui, oui, oui |
| أم البراهين | As-Sanusiyya | As-Sanusi, 895 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| الإبانة عن أصول الديانة | Al-Ibana (al-Ash'ari) | Abu al-Hasan al-Ash'ari, 324 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| السنة | As-Sunna (Abdullah ibn Ahmad) | Abdullah ibn Ahmad ibn Hanbal, 290 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| كتاب التوحيد وإثبات صفات الرب | At-Tawhid (Ibn Khuzayma) | Ibn Khuzayma, 311 | 0 | tout le texte | A | inconnu, inconnu, inconnu |

## Sira et histoire
| Titre | Translittération | Auteur, décès H | Passages | Manque | Statuts | Copie : indexer, montrer, IA |
| --- | --- | --- | --- | --- | --- | --- |
| الشمائل المحمدية | Ash-Shama'il al-Muhammadiyya | Muhammad ibn 'Isa at-Tirmidhi, 279 | 402 | aucun connu | A B D E | oui, oui, oui |
| الطب النبوي | At-Tibb an-Nabawi (Ibn Qayyim) | Ibn al-Qayyim, 751 | 680 | aucun connu | A B D E | oui, oui, oui |
| زاد المعاد في هدي خير العباد | Zad al-Ma'ad | Ibn al-Qayyim, 751 | 4 225 | aucun connu | A B D E | oui, oui, oui |
| البداية والنهاية | Al-Bidaya wa an-Nihaya | Ibn Kathir, 774 | 19 953 | aucun connu | A B D E | oui, oui, oui |
| قصص الأنبياء | Qisas al-Anbiya (Ibn Kathir) | Ibn Kathir, 774 | 1 223 | aucun connu | A B D E | oui, oui, oui |
| السيرة النبوية | Sira Ibn Hicham | Ibn Hicham, 218 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| الرحيق المختوم | Le Nectar Cacheté (Rahiq al-Makhtum) | Safi ar-Rahman al-Mubarakfuri, inconnu | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| الشفا بتعريف حقوق المصطفى | Ash-Shifa | Qadi Iyad, 544 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| الطب النبوي | At-Tibb an-Nabawi (adh-Dhahabi) | Adh-Dhahabi, 748 | 0 | tout le texte | A | inconnu, inconnu, inconnu |

## Éthique
| Titre | Translittération | Auteur, décès H | Passages | Manque | Statuts | Copie : indexer, montrer, IA |
| --- | --- | --- | --- | --- | --- | --- |
| رياض الصالحين | Riyad as-Salihin | Yahya ibn Sharaf an-Nawawi, 676 | 1 896 | préface | A B C E | oui, oui, oui |
| الأدب المفرد | Al-Adab al-Mufrad | Muhammad ibn Isma'il al-Bukhari, 256 | 1 326 | aucun connu | A B D E | oui, oui, oui |
| إحياء علوم الدين | Ihya' Ulum ad-Din | Imam al-Ghazali, 505 | 2 659 | 12 parties | A B C E | oui, oui, oui |
| مكارم الأخلاق | Makarim al-Akhlaq | At-Tabarani, 360 | 0 | tout le texte | A | inconnu, inconnu, inconnu |
| الزهد | Kitab az-Zuhd | Imam Ahmad ibn Hanbal, 241 | 0 | tout le texte | A | inconnu, inconnu, inconnu |

## Droits
« oui » vient de `docs/bibliotheque/droits.csv` : licence déclarée par la source. Ce n'est pas un avis juridique. Le point ouvert : l'accord de sunnah.com sur la numérotation. Une notice sans texte est « inconnu » : ne rien importer.
