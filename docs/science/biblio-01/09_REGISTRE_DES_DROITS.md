# 09. Registre des droits
> Travail d’une IA, le 30/12/2026. **Aucune validation humaine.** Rien n’a été changé dans l’app, la base ou le moteur.
> Ce n'est pas un avis juridique.

**Un texte ancien est libre. Son édition, sa saisie, ses notes et sa traduction peuvent ne pas l'être.** Une ligne par ouvrage : [`donnees/droits.csv`](donnees/droits.csv).

## Les neuf droits à séparer
| Droit | Question | État pour nos 47 livres |
|---|---|---|
| Œuvre originale | l'auteur est-il ancien ? | 44 anciennes ; 3 récentes (al-Mukhtasar, al-Muyassar, as-Sa'di) |
| Édition scientifique | qui a établi le texte ? | **inconnue pour les 47** |
| Saisie | qui l'a tapée, sous quelle licence ? | licence déclarée pour les 47 |
| Annotations | des notes d'éditeur sont-elles restées ? | repérées dans 4 livres |
| Traductions | de qui ? | automatiques, dites comme telles ; Coran : QuranEnc |
| Scans | en a-t-on utilisé ? | non |
| Redistribution, même payante | permise ? | selon la licence de chaque saisie |
| Indexation | chercher dedans ? | oui selon les licences déclarées |
| Envoi à un fournisseur d'IA | permis ? | 46 « oui » par déduction de la licence ; 1 à confirmer |

Une licence **déclarée** par qui publie un fichier ne prouve pas qu'il en avait le droit.

## Nos quatre origines
| Origine | Livres | Licence déclarée | Doute à lever |
|---|---|---|---|
| Wikisource en arabe | 29 | CC BY-SA 4.0 | partage à l'identique ; édition d'origine non nommée |
| Paquet npm `hadith` 1.3.0 | 12 | MIT, déclarée | d'où viennent les textes ? numérotation de sunnah.com sans accord écrit |
| Centre Tafsir | 5 | licence du dépôt | aucun repéré |
| QuranEnc | 1 (al-Mukhtasar) | conditions du site | envoi à une IA : à demander |

**Point sensible** : al-Mukhtasar est déjà lu par l'IA en ligne, alors que notre registre dit « à confirmer ».

## Les sources consultées
| Source | Ce qu'on sait | Preuve | Conclusion |
|---|---|---|---|
| **QuranEnc** | Republication permise à six conditions : ne rien modifier ; nommer éditeur et source ; donner la version ; signaler les erreurs ; mettre à jour ; pas de publicité inappropriée. Muet sur la vente. Une API est proposée aux agents d'IA | *[Vérifié : [accueil](https://quranenc.com/en/home/) et [API](https://quranenc.com/en/home/api/), lus le 30/12/2026]* | bonne source ; demander par écrit pour l'IA |
| **hdith.com** | API gratuite ; aucun droit de copie repéré | *[Vérifié en partie]* | nombres, fiches et liens seulement |
| **Shamela** | « Les droits sur les livres et les éditions restent à leurs titulaires » ; aucune autorisation de réutiliser. Les conditions portent sur son service de recherche ; la page ne parle pas de vente | *[Vérifié : [conditions](https://shamela.ws/page/terms), version du 19/09/2026, lue le 30/12/2026]* | vérifier un passage, **jamais publier** |
| **Dorar** | Aucune condition lue : le site refuse les lectures automatiques | *[Non vérifié]* | lien seulement |
| **Waqfeya** | Le bas de page dit « جميع الحقوق محفوظة », tous droits réservés ; aucune licence par livre vue | *[Vérifié : [accueil](https://waqfeya.net/), lu le 30/12/2026]* | lien seulement ; un scan libre d'accès n'est pas libre de droits |
| **Bibliothèques universitaires** | aucun catalogue n'a donné de licence de texte | *[Non trouvé]* | une par une |

## Autorisation écrite nécessaire
Décisions de l'Académie internationale du fiqh ; normes AAOIFI ; Encyclopédie du fiqh du Koweït ; fatwas de Dar al-Ifta' ; décisions de l'académie de La Mecque ; Irwa' al-Ghalil et as-Silsila as-Sahiha ; ar-Rahiq al-Makhtum ; Fath al-Mun'im ; Maqasid d'Ibn 'Ashur ; Manahil al-'Irfan. À vérifier : at-Tahrir wa at-Tanwir. Éditions récentes à autoriser : al-Asl, Nihayat al-Matlab.

## Contacts officiels
| À qui | Où |
|---|---|
| QuranEnc | https://quranenc.com/en/home/contact_us |
| hdith.com | https://hdith.com/contact |
| Dorar | https://dorar.net/feedback/contact |
| IslamHouse | https://islamhouse.com |
| Shamela, Waqfeya | rubrique « اتصل بنا » de https://shamela.ws et https://waqfeya.net |
| Académie du fiqh, AAOIFI, ministère du Koweït | adresse officielle **à confirmer** |

## Modèles, **non envoyés**
hdith.com, IslamHouse et éditeurs : [demandes-accord.md](../../bibliotheque/demandes-accord.md). Trois de plus ci-dessous ; l'arabe est écrit par une IA, à relire avant tout envoi.

**QuranEnc, usage par une IA**
> السلام عليكم ورحمة الله وبركاته،
> يعرض تطبيق NourIslamia نصوصًا من موقعكم دون تغيير، مع ذكر المصدر ورقم الإصدار. نرجو أن تبيّنوا لنا كتابةً: هل يجوز إرسال مقاطع من «المختصر في التفسير» إلى مزوّد خدمة ذكاء اصطناعي ليُستشهد بها كما هي؟ وهل يختلف الحكم إن صار في التطبيق خدمة مدفوعة؟
> وجزاكم الله خيرًا.

**Éditeur ou institution : édition récente**
> السلام عليكم ورحمة الله وبركاته،
> نستأذنكم في استعمال نص «…»، طبعة …، بتحقيق … . ونرجو بيان ما تأذنون به من كلٍّ مما يأتي على حدة: العرض الكامل، البحث في النص، الترجمة، الإرسال إلى مزوّد ذكاء اصطناعي، الاستعمال في خدمة مدفوعة. ولن نستعمل النص قبل جواب مكتوب منكم.
> وجزاكم الله خيرًا.

**Bibliothèque universitaire : vérifier une édition**
> السلام عليكم ورحمة الله وبركاته،
> نبحث عن بيانات طبعة كتاب «…» لـ… : المحقق، والناشر، والسنة، وعدد المجلدات. هل يمكن الاطلاع على صفحة العنوان وصفحة الحقوق؟ لا نطلب نسخ الكتاب.
> وجزاكم الله خيرًا.
