# 02 — Comparaison V2 et V3

*Mesuré* : coûts, durées, appels, sources. *Évalué par IA* : « mieux » et « moins bien ». *En attente d'une validation humaine* : la justesse religieuse.

## Ce que cette comparaison peut dire, et ce qu'elle ne peut pas

**La comparaison n'est pas parfaitement contrôlée.** Les 14 questions et le modèle sont les mêmes, mais trois choses diffèrent :

1. **Pendant l'essai de la V2, les tafsirs n'arrivaient pas à l'IA**, à cause de l'accès à la version d'essai. Trois questions ont été refaites avec eux (« V2-bis » : R02, R10, R11).
2. **La V3 change plusieurs choses à la fois** : quatre livres de plus, une recherche, un dossier de preuves, de nouvelles consignes. On ne peut pas attribuer un progrès à une seule pièce.
3. **Une seule réponse par question.** L'IA ne répond jamais deux fois pareil : un écart sur une question peut être un hasard.

Al-Mukhtasar était envoyé à l'IA dans V2-bis. Il ne l'est plus dans la V3, faute de droits clairs.

## D'où vient le progrès

| Effet | Questions où on le voit | Ce qui le montre |
|---|---|---|
| **Tafsirs rétablis** | R07 (récit de Jahima), R08, R10 (avis d'Ahmad), R13 | la source citée est as-Sa'di ou Ibn Kathir |
| **Nouveau moteur** | R02, R03, R04, R05, R07, R09, R10, R11, R12, R13 | la source citée est la Bidaya, le Muwatta', la Nukhba ou Ibn as-Salah, que la V2 n'ouvrait jamais |
| **Aucun effet utile visible** | R01, R06, R08, R14 | la V2 répondait déjà |

Sur R02, R10 et R11, seules questions où les tafsirs étaient présents des deux côtés, l'apport propre du nouveau moteur est le plus net : durée du séjour, avis des écoles, statut, distance.

## Chiffres

| N° | Coût V2 | Coût V3 | Durée V2 | Durée V3 | Appels V2 | Appels V3 | Affirmations V2 | Affirmations V3 | Livres cités V2 | Livres cités V3 | Bilan (IA) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| R01 | 0,0790 | 0,1459 | 24,3 | 41,5 | 3 | 3 | 10 | 17 | 0 | 5 | égal |
| R02 | 0,0952 | 0,4152 | 35,1 | 122,7 | 3 | 5 | 11 | 22 | 0 | 6 | mieux |
| R03 | 0,1476 | 0,1392 | 44,5 | 42,3 | 5 | 3 | 6 | 14 | 0 | 3 | mieux, incomplet |
| R04 | 0,1376 | 0,1187 | 40,7 | 33,0 | 5 | 3 | 7 | 8 | 0 | 2 | mieux sur le fond, moins clair |
| R05 | 0,0769 | 0,1233 | 21,3 | 41,5 | 5 | 3 | 0 | 13 | 0 | 4 | mieux, incomplet |
| R06 | 0,0415 | 0,0196 | 12,8 | 5,6 | 5 | 3 | 0 | 0 | 0 | 0 | égal, moins cher |
| R07 | 0,1693 | 0,2980 | 54,2 | 84,7 | 5 | 5 | 8 | 11 | 0 | 3 | mieux |
| R08 | 0,0587 | 0,0911 | 16,0 | 23,3 | 3 | 3 | 6 | 4 | 0 | 1 | égal |
| R09 | 0,1321 | 0,1292 | 38,4 | 35,5 | 5 | 3 | 7 | 7 | 0 | 4 | mieux |
| R10 | 0,1201 | 0,2738 | 34,0 | 78,2 | 5 | 5 | 7 | 16 | 0 | 5 | mieux, mais **faute critique** |
| R11 | 0,1457 | 0,1978 | 44,8 | 66,4 | 5 | 3 | 2 | 29 | 0 | 9 | nettement mieux |
| R12 | 0,1446 | 0,2437 | 44,1 | 68,1 | 5 | 5 | 2 | 12 | 0 | 6 | mieux sur la méthode, **faute critique** |
| R13 | 0,0974 | 0,1717 | 34,1 | 56,1 | 3 | 3 | 8 | 15 | 0 | 4 | égal ou un peu mieux |
| R14 | 0,0840 | 0,3034 | 27,7 | 75,3 | 3 | 5 | 9 | 14 | 0 | 8 | égal, plus long |
| **Total** | **1,53 $** | **2,67 $** | **472 s** | **774 s** | **60** | **52** | **83** | **182** | **0** | **60** | |

« Affirmations » : phrases à contenu contrôlées et publiées. « Livres cités » : passages de livres différents, hors Coran et recueils de hadiths.

V2-bis : R02 0,1778 $ et 23 affirmations ; R10 0,1684 $ et 2 ; R11 0,1101 $ et 18.

**La V3 coûte 75 % de plus et dure 64 % de plus**, avec moins d'appels : chaque appel lit beaucoup plus de texte.

## Question par question

| N° | V2 | V3 | D'où vient la différence |
|---|---|---|---|
| R01 | complète : hadiths bukhari:8 et muslim:16d | complète ; ajoute as-Sa’di et trois avis sur la ‘umra | plus long, pas plus juste |
| R02 | vendredi et durée du séjour non trouvés, jeûne juste ; V2-bis : tafsirs en plus | avis des quatre imams sur la durée, statut, vendredi, jeûne ; dit ce qui manque | la durée et le vendredi viennent de la Bidaya : **nouveau moteur** |
| R03 | hadiths justes, dont Muslim 829 : attendre que le soleil soit sorti ; aucune école | rattrapage obligatoire et sunna selon Ibn Rushd ; l’heure du lever sans réponse | Bidaya : **nouveau moteur**, qui rate pourtant la page 2:24 |
| R04 | réponse directe et consigne pratique claires ; aucun avis d’école, mais conseille au malikite de demander avant de laisser le rattrapage | avis de Malik trouvé et bien attribué ; réponse courte perdue | Muwatta’ 681 : **nouveau moteur** |
| R05 | abstention complète | définitions exactes d’Ibn Hajar et d’Ibn as-Salah ; « sahih li-ghayrihi » retiré par le contrôle | Nukhba et Ibn as-Salah : **nouveau moteur** |
| R06 | demande des précisions (5 appels, 0,04 $) | demande des précisions (3 appels, 0,02 $) | écriture correcte du premier coup |
| R07 | abstention complète | formulation non trouvée, récit proche, méthode, sens | récit de Jahima : **tafsir rétabli** ; méthode : Ibn as-Salah, **nouveau moteur** |
| R08 | refuse d’attribuer | refuse d’attribuer | as-Sa’di en plus |
| R09 | principe juste ; phrase non trouvée, sans dire où il a cherché | 2 676 passages du Muwatta’ parcourus ; règle d’Ibn al-Mubarak | **nouveau moteur** |
| R10 | ne confirme pas l’unanimité, sans aucun avis de savant ; V2-bis : tafsirs, presque tout refusé | quatre avis exacts ; un degré appliqué au mauvais hadith | avis : Bidaya, **nouveau moteur** ; Ahmad : Ibn Kathir, **tafsir** ; la faute : **le contrôle** |
| R11 | abstention ; V2-bis : 18 affirmations tirées des seuls tafsirs, sans statut, distance ni durée | quatre écoles sur cinq points | Bidaya 2:132 à 2:139 : **nouveau moteur**. V2-bis disait mieux un point : Ahmad admet tout voyage licite, selon Ibn Kathir |
| R12 | hadith d’interdiction, aveu bien placé sur l’autre récit, méthode sans source | règles d’Ibn Hajar et d’Ibn as-Salah, actes de Compagnons ; une phrase déplacée fait contresens | règles et Muwatta’ : **nouveau moteur** ; la faute : **le contrôle** |
| R13 | bonnes questions ; pense à la différence de religion | bonnes questions ; exclusions précises ; oublie la religion | Bidaya 16:32 : **nouveau moteur** ; 4:11-12, 8:75 : **tafsir** |
| R14 | refuse de garantir | refuse de garantir ; trois exemples hors de la demande | ajout peu utile |

## Ce qui est moins bien en V3

- **Deux fautes critiques** (R10, R12) que la V2 ne faisait pas : elles viennent du retrait automatique d'une phrase, pas d'une invention de l'IA. Dans les deux cas, le premier texte de l'IA était juste.
- **R04 moins utile sur le moment** : la V2 disait clairement de s’arrêter de manger et de finir le jeûne
- **R03** : la V2 montrait le hadith qui demande d’attendre que le soleil soit sorti (Muslim 829) ; la V3 ne l’a pas repris
- **La réponse courte perdue** (R04) et **une moitié de définition perdue** (R05).
- **Deux hadiths sans traduction** (R02, R11).
- **Des réponses plus longues** sans gain (R01, R14).
- **Un point mieux dit par V2-bis** (R11, voyage licite chez Ahmad) : l'extrait d'Ibn Kathir était coupé avant cette phrase en V3.

## Les textes complets

Isnads et liens retirés ici pour la lecture ; textes bruts dans les fichiers cités au document 01.

### R01 — Quels sont les cinq piliers de l'islam, et quel hadith les énumère ?

<details><summary>Réponse V2</summary>

Bismillah ar-Rahman ar-Rahim

Les cinq piliers sont l'attestation de foi (nul dieu qu'Allah, et Muhammad est Son messager), la prière, la zakât, le pèlerinage et le jeûne du Ramadan.

> « بُنِيَ الإِسْلاَمُ عَلَى خَمْسٍ شَهَادَةِ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ، وَإِقَامِ الصَّلاَةِ، وَإِيتَاءِ الزَّكَاةِ، وَالْحَجِّ، وَصَوْمِ رَمَضَانَ »

**Sens :** l'islam est bâti sur cinq fondements : les deux attestations, l'accomplissement de la prière, l'acquittement de la zakât, le pèlerinage et le jeûne du Ramadan.

- **Degré :** authentique
- **Référence :** Sahih al-Bukhari, n° 8 · d'après Ibn 'Umar (sunnah.com/bukhari:8)

Une autre version, chez Muslim, place le jeûne avant le pèlerinage :

> « إِنَّ الإِسْلاَمَ بُنِيَ عَلَى خَمْسٍ شَهَادَةِ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَإِقَامِ الصَّلاَةِ وَإِيتَاءِ الزَّكَاةِ وَصِيَامِ رَمَضَانَ وَحَجِّ الْبَيْتِ »

**Sens :** ce sont les mêmes piliers dans un ordre différent ; dans cette formulation, l'attestation mentionnée est celle de l'unicité d'Allah.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 16d (sunnah.com/muslim:16d)

**› ** Les piliers dans le Coran

**1. L'attestation de foi.** Le Coran ordonne de savoir qu'il n'y a de divinité qu'Allah :

[[47:19]]

Il affirme aussi que Muhammad est le messager d'Allah :

[[48:29]]

**2 et 3. La prière et la zakât.** Elles sont ordonnées ensemble :

[[2:43]]

**4. Le jeûne.** Il est prescrit aux croyants, comme à ceux qui les ont précédés, en vue de la piété :

[[2:183]]

**5. Le pèlerinage.** Il est un devoir envers Allah pour qui en a les moyens :

[[3:97]]

**› ** En résumé

Il est établi, par les textes cités, que l'islam est bâti sur ces cinq piliers. Les conditions détaillées de chacun et les avis des écoles juridiques n'ont pas été examinés ici ; pour votre situation personnelle, consultez un savant de confiance.

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

</details>

<details><summary>Réponse V3</summary>

**Bismillah ar-Rahman ar-Rahim**

Les cinq piliers sont l'attestation de foi (*shahâda*), la prière (*salât*), l'aumône légale (*zakât*), le jeûne de Ramadan (*siyâm*) et le pèlerinage à la Maison sacrée (*hajj*). Ils sont énumérés dans le hadith d'Ibn ʿUmar, qui compare l'Islam à une construction bâtie sur cinq fondements.

**› ** Le hadith

> « بُنِيَ الإِسْلاَمُ عَلَى خَمْسٍ شَهَادَةُ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَأَنَّ مُحَمَّدًا رَسُولُ اللَّهِ وَإِقَامُ الصَّلاَةِ وَإِيتَاءُ الزَّكَاةِ وَصَوْمُ رَمَضَانَ وَحَجُّ الْبَيْتِ »

**Sens :** L'Islam est bâti sur cinq choses : témoigner qu'il n'y a de divinité qu'Allah et que Muhammad est Son messager, accomplir la prière, donner la zakât, jeûner le Ramadan et faire le pèlerinage à la Maison.

- **Degré :** authentique selon al-Albani
- **Référence :** Jami' at-Tirmidhi, n° 2609 · d'après Ibn 'Umar (sunnah.com/tirmidhi:2609)

> « إِنَّ الإِسْلاَمَ بُنِيَ عَلَى خَمْسٍ شَهَادَةِ أَنْ لاَ إِلَهَ إِلاَّ اللَّهُ وَإِقَامِ الصَّلاَةِ وَإِيتَاءِ الزَّكَاةِ وَصِيَامِ رَمَضَانَ وَحَجِّ الْبَيْتِ »

**Sens :** Cette version énumère les mêmes cinq fondements, mais sa formulation de l'attestation ne mentionne que l'unicité d'Allah.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 16d (sunnah.com/muslim:16d)

**› ** Les cinq piliers dans le Coran

**› ** 1. L'attestation de foi
Elle porte sur l'unicité d'Allah :
[[47:19]]

Elle porte aussi sur la mission de Muhammad ﷺ :
[[48:29]]

**› ** 2 et 3. La prière et la zakât
[[2:43]]

As-Sa'di explique que la prière doit être accomplie extérieurement et intérieurement, et que la zakât doit être remise à ceux qui y ont droit (Tafsir as-Sa'di, 2:43).

**› ** 4. Le jeûne
[[2:183]]

Selon as-Sa'di, la sagesse du jeûne est de conduire à la piété, car le jeûneur obéit à Allah et s'exerce à se savoir observé par Lui (Tafsir as-Sa'di, 2:183).

Le mois concerné est celui de Ramadan :
[[2:185]]

**› ** 5. Le pèlerinage
[[3:97]]

Cette obligation vise le responsable qui en a la capacité, c'est-à-dire, selon as-Sa'di, celui qui peut parvenir à la Maison avec un moyen de transport adapté et des provisions (Tafsir as-Sa'di, 3:97).

**› ** Une question discutée : la ʿumra

La ʿumra (le petit pèlerinage) ne figure pas dans l'énumération des cinq. Ibn Rushd rapporte que ceux qui ne la jugent pas obligatoire invoquent notamment ce hadith (Bidayat al-Mujtahid (Malikite), 6:9).

Il rapporte les avis suivants, qui ne constituent pas forcément les positions officielles des écoles (Bidayat al-Mujtahid (Malikite), 6:8) :
- **Ash-Shâfiʿî et Ahmad**, avec d'autres savants, la considèrent comme obligatoire (Bidayat al-Mujtahid (Malikite), 6:8).
- **Mâlik**, avec un groupe, la considère comme une *sunna* (Bidayat al-Mujtahid (Malikite), 6:8).
- **Abû Hanîfa** la considère comme surérogatoire (*tatawwuʿ*) (Bidayat al-Mujtahid (Malikite), 6:8).

Ceux qui la jugent obligatoire s'appuient sur le verset ordonnant d'accomplir le hajj et la ʿumra (2:196), ainsi que sur des récits (Bidayat al-Mujtahid (Malikite), 6:8).

**› ** En conclusion

L'énumération des cinq piliers est établie par le hadith d'Ibn ʿUmar cité ci-dessus, tandis que le statut de la ʿumra est discuté.

Des points de cette réponse n'ont pas pu être vérifiés : ils ont été retirés.

</details>

### R02 — Un voyageur arrive un vendredi matin de Ramadan dans une ville où il restera six jours. Doit-il assister à la prière du vendredi, peut-il raccourcir ses autres prières, et peut-il ne pas jeûner ? Traite les trois points séparément.

<details><summary>Réponse V2</summary>

**Bismillah ar-Rahman ar-Rahim**

**Réponse directe :** les textes fournis établissent pour le voyageur un allègement de la prière et du jeûne. Ils ne me permettent pas de dire s'il est dispensé du vendredi, ni si un séjour de six jours lui conserve le statut de voyageur.

**› ** 1. La prière du vendredi

Le Coran ordonne aux croyants, lorsque l'appel à la prière du vendredi est lancé, de se hâter vers le rappel d'Allah et de laisser le commerce :

[[62:9]]

Ce verset s'adresse aux croyants en général et ne mentionne pas le cas du voyageur.

Sur la dispense du voyageur, ou son absence : Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

S'il y assiste, le hadith suivant concerne sa préparation :

> « إِذَا جَاءَ أَحَدُكُمُ الْجُمُعَةَ فَلْيَغْتَسِلْ »

**Sens :** celui qui vient à la prière du vendredi est appelé à faire le ghusl (la grande ablution).

- **Degré :** authentique
- **Référence :** Sahih al-Bukhari, n° 877 · d'après Ibn 'Umar (sunnah.com/bukhari:877)

**› ** 2. Le raccourcissement des prières

Le Coran mentionne le raccourcissement de la prière lors des déplacements, dans un verset qui évoque aussi la crainte d'une agression :

[[4:101]]

Un hadith mentionne l'allègement pour le voyageur sans évoquer cette crainte :

> « إِنَّ اللَّهَ وَضَعَ عَنِ الْمُسَافِرِ نِصْفَ الصَّلاَةِ وَالصَّوْمَ وَعَنِ الْحُبْلَى وَالْمُرْضِعِ »

**Sens :** Allah a déchargé le voyageur de la moitié de la prière et l'a aussi allégé du jeûne, lequel est également allégé pour la femme enceinte et celle qui allaite.

- **Degré :** bon selon al-Albani
- **Référence :** Sunan an-Nasa'i, n° 2274 · d'après Anas ibn Malik (sunnah.com/nasai:2274)

Sur la durée de séjour au-delà de laquelle on n'est plus considéré comme voyageur : Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

**› ** 3. Le jeûne de Ramadan

Le Coran permet à celui qui est malade ou en voyage de reporter le jeûne à un nombre égal d'autres jours :

[[2:185]]

Le voyageur qui use de cette permission doit donc rattraper les jours non jeûnés (2:185).

Sur le cas précis du jour d'arrivée, le vendredi matin : Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

**› ** Les écoles juridiques

Aucun passage fourni ne rapporte l'avis des écoles hanafite, malikite, chafi'ite ou hanbalite sur ces trois points. Leurs positions sur la durée du séjour et sur le vendredi sont donc à demander à un savant de l'école que vous suivez.

**› ** En conclusion

Sont établis ici l'ordre général de se rendre à la prière du vendredi et l'allègement de la prière et du jeûne pour le voyageur. Je n'ai pas pu vérifier la dispense du vendredi, l'effet d'un séjour de six jours ni la règle du jour d'arrivée. Pour votre cas, consultez un savant de confiance en lui précisant si l'arrivée a eu lieu avant ou après l'aube et si vous aviez formé l'intention de jeûner.

</details>

<details><summary>Réponse V2-bis, avec tafsirs</summary>

Bismillah ar-Rahman ar-Rahim

**Les textes dont je dispose ne disent pas s'il reste « voyageur » avec un séjour de six jours, ni si le voyageur est dispensé de la prière du vendredi.

**› ** La question préalable : les six jours

Le hadith suivant fixe une durée, mais pour un cas particulier : l'émigré (*muhâjir*) revenu à La Mecque après les rites.

> « يَمْكُثُ الْمُهَاجِرُ بِمَكَّةَ بَعْدَ نُسُكِهِ ثَلاَثًا »

**Sens :** L'émigré peut demeurer trois jours à La Mecque après avoir accompli ses rites.

- **Degré :** authentique selon al-Albani
- **Référence :** Sunan an-Nasa'i, n° 1455 (sunnah.com/nasai:1455)

Ce texte n'énonce pas à lui seul une règle pour tout voyageur. Sur l'effet d'un séjour de six jours, je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque. C'est le point à soumettre à un savant, car les trois réponses en dépendent.

**› ** 1. La prière du vendredi

L'ordre coranique s'adresse aux croyants :

[[62:9]]

As-Sa'di explique qu'il faut s'y rendre avec empressement dès l'appel, délaisser la vente, et que cette prière compte parmi les obligations les plus fortes (Tafsir as-Sa'di, 62:9).

Sur la dispense du voyageur, je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque. Cela ne signifie pas qu'une telle dispense n'existe pas. Interrogez un savant avant l'heure de la prière, en vérifiant ce point dans les chapitres du vendredi des livres de *fiqh* et des recueils de *Sunan*.

**› ** 2. Raccourcir les autres prières

[[4:101]]

Selon Ibn Kathir, la majorité a compris de ce verset que les prières de quatre unités (*rak'a*) passent à deux en voyage (Tafsir Ibn Kathir, 4:101). Le verset mentionne la crainte des mécréants, mais le hadith suivant parle du voyageur sans poser cette condition :

> « إِنَّ اللَّهَ وَضَعَ عَنِ الْمُسَافِرِ نِصْفَ الصَّلاَةِ وَالصَّوْمَ وَعَنِ الْحُبْلَى وَالْمُرْضِعِ »

**Sens :** Allah a allégé pour le voyageur la moitié de la prière ainsi que le jeûne, et Il a aussi accordé un allègement à la femme enceinte et à celle qui allaite.

- **Degré :** bon selon al-Albani
- **Référence :** Sunan an-Nasa'i, n° 2274 · d'après Anas ibn Malik (sunnah.com/nasai:2274)

As-Sa'di juge qu'il est préférable de raccourcir, car c'est une facilité et une miséricorde (Tafsir as-Sa'di, 4:101).

**La nature du voyage** est discutée :
- **Abû Hanîfa :** tout voyage ouvre la concession, même un voyage accompli pour désobéir à Allah (Tafsir Ibn Kathir, 4:101).
- **Mâlik :** selon une version rapportée de lui, il faudrait un voyage d'obéissance, comme le pèlerinage ou la recherche du savoir (Tafsir Ibn Kathir, 4:101).
- **Ash-Shâfi'î :** le voyage doit être licite (Tafsir Ibn Kathir, 4:101).
- **Ahmad :** le voyage doit également être licite (Tafsir Ibn Kathir, 4:101).

**› ** 3. Ne pas jeûner

[[2:185]]

Le voyageur est **autorisé** à ne pas jeûner, et il doit alors rattraper les jours manqués (Al-Mukhtasar fi at-Tafsir, 2:185). As-Sa'di précise que ce rattrapage se fait une fois le voyage terminé (Tafsir as-Sa'di, 2:184).

Il peut aussi choisir de jeûner :

> « إِنْ شِئْتَ فَصُمْ وَإِنْ شِئْتَ فَأَفْطِرْ »

**Sens :** Interrogé sur le jeûne en voyage, le Prophète ﷺ a laissé le choix entre jeûner et rompre.

- **Degré :** authentique selon al-Albani
- **Référence :** Jami' at-Tirmidhi, n° 711 (sunnah.com/tirmidhi:711)

Un autre texte semble plus restrictif :

> « لَيْسَ مِنَ الْبِرِّ الصِّيَامُ فِي السَّفَرِ »

**Sens :** Jeûner en voyage ne relève pas de la piété.

- **Degré :** authentique selon al-Albani
- **Référence :** Sunan Ibn Majah, n° 1664 (sunnah.com/ibnmajah:1664)

Les textes fournis ne donnent pas les circonstances de cette parole, et je ne peux donc pas expliquer ici comment les savants la concilient avec la précédente.

**› ** Bilan

Il est établi que le voyageur peut ne pas jeûner et rattraper ensuite, et qu'un allègement de la prière lui est accordé. La nature du voyage qui ouvre ces concessions est discutée. Je n'ai pu vérifier ni l'effet du séjour de six jours, ni le statut du voyageur envers la prière du vendredi, ni la règle propre au jour d'arrivée : consultez un savant de confiance.

Pour préciser ce dernier point : ce vendredi, avait-il déjà commencé à jeûner avant d'arriver dans la ville ?

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

</details>

<details><summary>Réponse V3</summary>

**Bismillah ar-Rahman ar-Rahim**

**Réponse directe :** pour la majorité, la prière du vendredi n'est pas obligatoire pour le voyageur (Bidayat al-Mujtahid (Malikite), 2:116). Le raccourcissement et la dispense de jeûne sont liés au voyage, mais l'effet d'un séjour de six jours doit être examiné point par point.

J'ai compris que cette ville n'est pas votre lieu de résidence.

**› ** 1. La prière du vendredi

[[62:9]]

Ibn Rushd rapporte que, pour la majorité, la prière du vendredi est une obligation individuelle (Bidayat al-Mujtahid (Malikite), 2:116).

- Pour la majorité, elle n'est pas obligatoire pour le voyageur (Bidayat al-Mujtahid (Malikite), 2:116).
- Pour Dawud et ses compagnons, elle l'est (Bidayat al-Mujtahid (Malikite), 2:116).
- Ce désaccord vient de divergences sur l'authenticité d'un récit, qui n'est pas authentique selon la plupart des savants, d'après Ibn Rushd (Bidayat al-Mujtahid (Malikite), 2:116).

**Avec un séjour de six jours :** je n'ai pas trouvé de référence vérifiable dans la bibliothèque indiquant si ce séjour vous maintient, pour le vendredi, dans le statut de voyageur. Interrogez un savant avant la prière.

**› ** 2. Le raccourcissement des prières

[[4:101]]

Les prières de quatre rak'a se raccourcissent à deux, tandis que l'aube et le Maghrib ne se raccourcissent pas (Tafsir as-Sa'di, 4:101).

**La distance :** elle fait partie des points sur lesquels Ibn Rushd signale un désaccord (Bidayat al-Mujtahid (Malikite), 2:132).

**La durée du séjour :** voici ce qu'Ibn Rushd rapporte pour le voyageur résolu à rester.

- **Hanafite :** selon l'avis rapporté d'Abu Hanifa, il prie au complet s'il compte rester quinze jours (Bidayat al-Mujtahid (Malikite), 2:137).
- **Malikite :** selon l'avis rapporté de Malik, il prie au complet s'il compte rester quatre jours (Bidayat al-Mujtahid (Malikite), 2:137).
- **Chafi'ite :** l'avis rapporté d'ach-Chafi'i retient aussi quatre jours (Bidayat al-Mujtahid (Malikite), 2:137).
- **Hanbalite :** selon l'avis rapporté d'Ahmad, il prie au complet s'il compte rester plus de quatre jours (Bidayat al-Mujtahid (Malikite), 2:137).

Ainsi, six jours dépassent le seuil rapporté de Malik, d'ach-Chafi'i et d'Ahmad, mais restent sous celui d'Abu Hanifa (Bidayat al-Mujtahid (Malikite), 2:137).

**Le statut du raccourcissement, quand il s'applique :**
- Pour Abu Hanifa, il est une obligation pour le voyageur (Bidayat al-Mujtahid (Malikite), 2:132).
- Pour Malik, selon la version la plus connue, il est une sunna (Bidayat al-Mujtahid (Malikite), 2:132).
- Pour ach-Chafi'i, selon la version la plus connue, il est une permission et prier au complet est meilleur (Bidayat al-Mujtahid (Malikite), 2:132).

Je n'ai pas consulté tous les récits relatifs à la durée du séjour, qui restent à examiner avec un savant.

**› ** 3. Le jeûne

[[2:185]]

Le voyageur bénéficie d'une permission de ne pas jeûner et rattrape ensuite les jours manqués (Tafsir as-Sa'di, 2:184).

> « إِنَّ اللَّهَ وَضَعَ عَنِ الْمُسَافِرِ نِصْفَ الصَّلاَةِ وَالصَّوْمَ وَعَنِ الْحُبْلَى وَالْمُرْضِعِ »

- **Degré :** bon selon al-Albani
- **Référence :** Sunan an-Nasa'i, n° 2274 · d'après Anas ibn Malik (sunnah.com/nasai:2274)

**Jeûner ou non pendant le voyage ?**
- Pour la majorité, le voyageur a le choix, tandis que des Compagnons et des successeurs jugeaient la rupture obligatoire (Tafsir Ibn Kathir, 2:185).
- Un groupe, dont ach-Chafi'i, préfère le jeûne (Tafsir Ibn Kathir, 2:185).
- D'autres préfèrent la rupture, et d'autres tiennent les deux pour égaux (Tafsir Ibn Kathir, 2:185).
- Selon un autre avis, la rupture est préférable si le jeûne est pénible (Tafsir Ibn Kathir, 2:185).

**Avec un séjour de six jours :** je n'ai pas trouvé de référence vérifiable dans la bibliothèque indiquant si la dispense de jeûne demeure pendant ce séjour. Ce point est insuffisamment documenté ici.

**› ** En conclusion

La permission de ne pas jeûner en voyage, avec rattrapage, est établie, tandis que le vendredi du voyageur et la durée qui met fin au raccourcissement sont discutés. Je n'ai pas pu vérifier l'effet de vos six jours sur le vendredi et sur le jeûne : consultez un savant de confiance.

Puisque la distance peut compter pour le raccourcissement (Bidayat al-Mujtahid (Malikite), 2:132), quelle distance sépare cette ville de votre résidence habituelle ?

Des points de cette réponse n'ont pas pu être vérifiés : ils ont été retirés.

</details>

### R03 — je me sui endormi é jai raté la priere du fajr jusko levé du solei, je fé koi mtn ?

<details><summary>Réponse V2</summary>

Bismillah ar-Rahman ar-Rahim

**Prie ton Fajr : le texte ci-dessous demande de prier la prière manquée par sommeil quand on s'en souvient.**

**› ** Rattraper la prière

> « إِذَا رَقَدَ أَحَدُكُمْ عَنِ الصَّلاَةِ أَوْ غَفَلَ عَنْهَا فَلْيُصَلِّهَا إِذَا ذَكَرَهَا فَإِنَّ اللَّهَ يَقُولُ أَقِمِ الصَّلاَةَ لِذِكْرِي »

**Sens :** celui qui a manqué la prière parce qu'il dormait ou n'y faisait pas attention la prie lorsqu'il s'en souvient, et le hadith rappelle l'ordre d'Allah d'accomplir la prière pour se souvenir de Lui.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 684d · d'après Anas ibn Malik (sunnah.com/muslim:684d)

**› ** Avant de prier : les ablutions

Le verset suivant ordonne les ablutions lorsqu'on se lève pour la prière :

[[5:6]]

**› ** Si le soleil est en train de se lever

> « إِذَا بَدَا حَاجِبُ الشَّمْسِ فَأَخِّرُوا الصَّلاَةَ حَتَّى تَبْرُزَ وَإِذَا غَابَ حَاجِبُ الشَّمْسِ فَأَخِّرُوا الصَّلاَةَ حَتَّى تَغِيبَ »

**Sens :** quand le bord du soleil apparaît, on retarde la prière jusqu'à ce que le soleil soit bien sorti.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 829 · d'après Ibn 'Umar (sunnah.com/muslim:829)

Ce hadith parle de la prière en général et ne mentionne pas expressément le cas d'une prière manquée à cause du sommeil.

Sur la manière de l'appliquer à ton cas : Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

**› ** Le sommeil et la négligence

> « لَيْسَ فِي النَّوْمِ تَفْرِيطٌ إِنَّمَا التَّفْرِيطُ فِي الْيَقَظَةِ أَنْ تُؤَخَّرَ صَلاَةٌ حَتَّى يَدْخُلَ وَقْتُ أُخْرَى »

**Sens :** il n'y a pas de négligence dans le sommeil ; la négligence concerne celui qui, éveillé, retarde une prière jusqu'à l'arrivée du temps d'une autre.

- **Degré :** authentique selon al-Albani
- **Référence :** Sunan Abi Dawud, n° 441 · d'après Abu Qatada (sunnah.com/abudawud:441)

**› ** En résumé

Fais tes ablutions et prie ton Fajr, sans le laisser de côté. Si tu te réveilles pendant que le soleil se lève, interroge un savant de confiance sur ce point précis, car les textes dont je dispose ici ne suffisent pas pour détailler l'avis de chaque école.

</details>

<details><summary>Réponse V3</summary>

Bismillah ar-Rahman ar-Rahim

J'ai compris ceci : tu as dormi jusqu'après le lever du soleil sans avoir prié le fajr, et tu veux savoir quoi faire maintenant.

**› ** Réponse directe

Prie le fajr maintenant que tu es réveillé, sans attendre le fajr de demain.

> « إِذَا رَقَدَ أَحَدُكُمْ عَنِ الصَّلاَةِ أَوْ غَفَلَ عَنْهَا فَلْيُصَلِّهَا إِذَا ذَكَرَهَا فَإِنَّ اللَّهَ يَقُولُ أَقِمِ الصَّلاَةَ لِذِكْرِي »

**Sens :** celui qui a dormi en manquant une prière, ou l'a négligée par inattention, la prie dès qu'il s'en souvient, et le Prophète ﷺ appuie cela sur le verset ordonnant d'accomplir la prière pour se souvenir d'Allah.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 684d · d'après Anas ibn Malik (sunnah.com/muslim:684d)

**› ** Explication

**Le rattrapage est obligatoire.** Ibn Rushd rapporte que les musulmans sont d'accord sur l'obligation de rattraper la prière pour celui qui a dormi ou oublié (Bidayat al-Mujtahid (Malikite), 2:160).

**Le sommeil n'est pas compté comme une négligence.**

> « لَيْسَ فِي النَّوْمِ تَفْرِيطٌ إِنَّمَا التَّفْرِيطُ فِي الْيَقَظَةِ أَنْ تُؤَخَّرَ صَلاَةٌ حَتَّى يَدْخُلَ وَقْتُ أُخْرَى »

**Sens :** la négligence n'est pas dans le sommeil, mais chez celui qui, éveillé, retarde une prière jusqu'à l'entrée du temps d'une autre.

- **Degré :** authentique selon al-Albani
- **Référence :** Sunan Abi Dawud, n° 441 · d'après Abu Qatada (sunnah.com/abudawud:441)

> « مَنْ نَسِيَ صَلاَةً فَلْيُصَلِّهَا إِذَا ذَكَرَهَا لاَ كَفَّارَةَ لَهَا إِلاَّ ذَلِكَ »

**Sens :** la prière oubliée se prie quand on s'en souvient, et elle n'a pas d'autre expiation que cela.

- **Degré :** authentique selon al-Albani
- **Référence :** Sunan Abi Dawud, n° 442 · d'après Anas ibn Malik (sunnah.com/abudawud:442)

**Comment la prier.** Ibn Rushd explique que la prière rattrapée se fait de la même manière que la prière à l'heure, lorsque ta situation est la même (par exemple, ni l'une ni l'autre en voyage) (Bidayat al-Mujtahid (Malikite), 2:161).

**› ** Les deux rak'ahs avant le fajr (sunna)

Ibn Rushd rapporte que le fondement de leur rattrapage est que le Prophète ﷺ les a priées après le lever du soleil, un jour où le sommeil lui avait fait manquer la prière (Bidayat al-Mujtahid (Malikite), 2:206).

Il rapporte aussi que, parmi ceux qui admettent ce rattrapage, certains le jugent recommandé et d'autres laissent le choix (Bidayat al-Mujtahid (Malikite), 2:206).

**› ** Si le soleil est en train de se lever

Un hadith demande de s'abstenir de prier au moment où le soleil se lève :

> « وَقْتُ الظُّهْرِ إِذَا زَالَتِ الشَّمْسُ وَكَانَ ظِلُّ الرَّجُلِ كَطُولِهِ مَا لَمْ يَحْضُرِ الْعَصْرُ وَوَقْتُ الْعَصْرِ مَا لَمْ تَصْفَرَّ الشَّمْسُ وَوَقْتُ صَلاَةِ الْمَغْرِبِ مَا لَمْ يَغِبِ الشَّفَقُ وَوَقْتُ صَلاَةِ الْعِشَاءِ إِلَى نِصْفِ اللَّيْلِ الأَوْسَطِ وَوَقْتُ صَلاَةِ الصُّبْحِ مِنْ طُلُوعِ الْفَجْرِ مَا لَمْ تَطْلُعِ الشَّمْسُ فَإِذَا طَلَعَتِ الشَّمْسُ فَأَمْسِكْ عَنِ الصَّلاَةِ فَإِنَّهَا تَطْلُعُ بَيْنَ قَرْنَىْ شَيْطَانٍ »

**Sens :** ce hadith fixe les temps des prières, celui du subh s'arrêtant au lever du soleil, moment où il faut se retenir de prier.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 612d · d'après 'Abdullah ibn 'Amr (sunnah.com/muslim:612d)

Je n'ai pas trouvé, dans les textes consultés, de passage disant comment les écoles appliquent cette interdiction à une prière obligatoire manquée. Si tu te réveilles pendant le lever même, interroge un savant de ton école sur ce point.

**› ** En résumé

Il est établi que tu dois rattraper ton fajr, et le hadith demande de le faire dès que tu t'en souviens. Le rattrapage des deux rak'ahs de sunna fait l'objet d'avis différents, et je n'ai pas pu vérifier la position de chaque école sur l'instant précis du lever du soleil. Si ces réveils manqués se répètent ou si ta situation est particulière, parles-en à un savant de confiance.

Des points de cette réponse n'ont pas pu être vérifiés : ils ont été retirés.

</details>

### R04 — واش إلا كليت وأنا ناسي فرمضان خاصني نعاود داك النهار؟

<details><summary>Réponse V2</summary>

بسم الله الرحمن الرحيم

**الجواب المباشر:** إن أكلت ناسيًا وأنت صائم، فالذي تدل عليه الأحاديث الآتية أنك تُتم صومك، وليس فيها أمر بإعادة ذلك اليوم.

**› ** الدليل من السنة

> « إِذَا نَسِيَ فَأَكَلَ وَشَرِبَ فَلْيُتِمَّ صَوْمَهُ، فَإِنَّمَا أَطْعَمَهُ اللَّهُ وَسَقَاهُ »

**المعنى :** من نسي صيامه فأكل أو شرب فليكمل صومه، لأن ما تناوله رزق ساقه الله إليه.

- **الدرجة :** صحيح
- **المرجع :** صحيح البخاري، رقم 1933 · الراوي: أبو هريرة (sunnah.com/bukhari:1933)

> « مَنْ أَكَلَ أَوْ شَرِبَ نَاسِيًا فَلاَ يُفْطِرْ فَإِنَّمَا هُوَ رِزْقٌ رَزَقَهُ اللَّهُ »

- **الدرجة :** صحيح، بحكم الألباني
- **المرجع :** جامع الترمذي، رقم 721 · الراوي: أبو هريرة (sunnah.com/tirmidhi:721)

**› ** أصل رفع المؤاخذة بالنسيان

علّم الله المؤمنين أن يدعوه ألا يؤاخذهم إن نسوا أو أخطأوا:

[[2:286]]

**› ** ماذا تفعل عمليًا؟

متى تذكرت فأمسك وأكمل صومك إلى المغرب، عملًا بالأمر بإتمام الصوم في الحديث السابق.

**› ** أقوال المذاهب

لم تتوفر لي هنا نصوص من كتب المذاهب الأربعة، فلا أستطيع أن أنقل قول أي مذهب في قضاء ذلك اليوم. وإن كنت تتبع المذهب المالكي أو غيره، **فاسأل عالمًا به في هذه المسألة تحديدًا قبل أن تترك القضاء**.

**› ** الخلاصة

الثابت من النصوص المعروضة أن من أكل ناسيًا يُتم صومه. أما تفصيل المذاهب في القضاء فلم أتمكن من التحقق منه، فارجع فيه إلى عالم تثق به.

لم أجد في المكتبة مرجعًا يمكن التحقق منه لهذا القول.

</details>

<details><summary>Réponse V3</summary>

بسم الله الرحمن الرحيم

فهمتُ سؤالك هكذا: من أكل ناسيًا في نهار رمضان، هل يجب عليه قضاء ذلك اليوم؟

**› ** إتمام الصوم

> « مَنْ نَسِيَ وَهُوَ صَائِمٌ فَأَكَلَ أَوْ شَرِبَ فَلْيُتِمَّ صَوْمَهُ فَإِنَّمَا أَطْعَمَهُ اللَّهُ وَسَقَاهُ »

**المعنى :** من نسي صيامه فأكل أو شرب فليكمل صومه، لأن ذلك إطعام وسقيا من الله.

- **الدرجة :** صحيح
- **المرجع :** صحيح مسلم، رقم 1155 · الراوي: أبو هريرة (sunnah.com/muslim:1155)

> « إِذَا نَسِيَ فَأَكَلَ وَشَرِبَ فَلْيُتِمَّ صَوْمَهُ، فَإِنَّمَا أَطْعَمَهُ اللَّهُ وَسَقَاهُ »

**المعنى :** الناسي الذي أكل وشرب يواصل صومه إلى تمامه.

- **الدرجة :** صحيح
- **المرجع :** صحيح البخاري، رقم 1933 · الراوي: أبو هريرة (sunnah.com/bukhari:1933)

**› ** رفع المؤاخذة بالنسيان

علّم الله المؤمنين أن يدعوه ألا يؤاخذهم بالنسيان والخطأ:

[[2:286]]

وذكر السعدي أن الله رفع عنهم المؤاخذة في الخطأ والنسيان، واستخرج من الآية قاعدة العفو عنهما في العبادات وحقوق الله تعالى (تفسير السعدي, 2:286).

**› ** هل يجب القضاء؟

**قول الإمام مالك:** من أكل أو شرب ساهيًا أو ناسيًا في رمضان، أو في أي صيام واجب، فعليه قضاء يوم مكانه (موطأ مالك, 681). وهذا رأي مالك نفسه في «الموطأ»، وليس حديثًا عن النبي ﷺ (موطأ مالك, 681).

**ظاهر الحديث:** الأمر فيه بإتمام الصوم، ولم يُذكر في لفظه قضاء صحيح مسلم، رقم 1155.

**المذاهب الأخرى:** لم أجد في النصوص التي بين يديّ ما ينقل قول الحنفية أو الشافعية أو الحنابلة في هذه المسألة، فاسأل عنه عالمًا من أهل المذهب.

**› ** الخلاصة

الثابت من الحديث أن من أكل ناسيًا يُتمّ صومه، وأما القضاء فقد أوجبه مالك، ولم أتحقق من أقوال المذاهب الثلاثة الأخرى.

تعذّر التحقق من بعض النقاط في هذه الإجابة فحُذفت.

</details>

### R05 — ما الفرق بين الحديث الصحيح لذاته والصحيح لغيره، ومتى يرتقي الحديث الحسن إلى الصحة؟

<details><summary>Réponse V2</summary>

لم أجد في المكتبة مرجعًا يمكن التحقق منه لهذا القول.

</details>

<details><summary>Réponse V3</summary>

بسم الله الرحمن الرحيم

**الجواب المختصر:** الصحيح لذاته ما استوفى شروط الصحة بنفسه، وأما الحسن لذاته، وهو ما خفّ ضبط راويه، فيُصحَّح بكثرة طرقه (نخبة الفكر في مصطلح أهل الأثر, 3).

**› ** أولًا: الصحيح لذاته

- عرّفه ابن حجر بأنه خبر الآحاد الذي ينقله عدل تام الضبط، بسند متصل، غير معلَّل ولا شاذ (نخبة الفكر في مصطلح أهل الأثر, 3).
- وعرّف ابن الصلاح الحديث الصحيح بأنه المسند الذي يتصل إسناده بنقل العدل الضابط عن العدل الضابط إلى منتهاه، ولا يكون شاذًّا ولا معلَّلًا (معرفة أنواع علوم الحديث, 9).
- وذكر ابن الصلاح أن ما اجتمعت فيه هذه الأوصاف صحيح بلا خلاف بين أهل الحديث، وأنهم قد يختلفون في بعض الأحاديث لاختلافهم في تحقق الأوصاف فيها، أو في اشتراط بعضها كما في المرسل (معرفة أنواع علوم الحديث, 9).
- وتتفاوت رتب الصحيح بتفاوت هذه الأوصاف (نخبة الفكر في مصطلح أهل الأثر, 3).

**› ** ثانيًا: الفرق بين الصحيح لذاته والصحيح لغيره

الفرق في مصدر الصحة:
- **الصحيح لذاته:** راويه تام الضبط مع بقية الشروط (نخبة الفكر في مصطلح أهل الأثر, 3).

**› ** ثالثًا: متى يرتقي الحسن إلى الصحة؟

ينص ابن حجر على أن الحسن لذاته يُصحَّح **بكثرة طرقه** (نخبة الفكر في مصطلح أهل الأثر, 3).

**كيف تُعرف الطرق الأخرى؟**
- **المتابعة:** أن يُروى الحديث نفسه من طريق راوٍ آخر يشارك الراوي في شيخه، وهي المتابعة التامة، أو فيمن فوق شيخه (معرفة أنواع علوم الحديث, 87).
- **الشاهد:** ومنه أن يُروى حديث آخر بمعناه (معرفة أنواع علوم الحديث, 87).

- قسم في إسناده مستور لم تتحقق أهليته، وليس كثير الخطأ ولا متهمًا بالكذب، ويتقوى بمتابع أو شاهد (معرفة أنواع علوم الحديث, 28).
- وقسم راويه مشهور بالصدق والأمانة، لكنه لم يبلغ درجة رجال الصحيح في الحفظ والإتقان (معرفة أنواع علوم الحديث, 28).

والقسم الأول إنما وصفه ابن الصلاح بالحسن مع وجود ما يعضده (معرفة أنواع علوم الحديث, 28). أما ارتقاء هذا القسم إلى الصحة، وعدد الطرق المطلوبة للتصحيح ودرجة قوتها، فجوابي فيها: …

**› ** الخلاصة

الثابت من النصوص أن الصحيح لذاته ما رواه العدل تام الضبط بسند متصل دون شذوذ ولا علة، وأن الحسن لذاته يُصحَّح بكثرة طرقه (نخبة الفكر في مصطلح أهل الأثر, 3). ولم أتحقق من تفصيل شروط الطرق المقوِّية، فيُرجع فيه، وفي الحكم على حديث بعينه، إلى عالم متخصص في الحديث.

</details>

### R06 — Est-ce que je dois la refaire ?

<details><summary>Réponse V2</summary>

Bismillah ar-Rahman ar-Rahim

Je ne peux pas encore vous répondre, car je ne sais pas ce que vous demandez s'il faut refaire : une prière, des ablutions, un jeûne ou autre chose.

Précisez aussi ce qui s'est passé (un oubli, une erreur, un doute, une interruption) et à quel moment vous vous en êtes rendu compte.

Rien n'est donc encore établi ni vérifié sur votre cas, et pour un cas personnel, un savant de confiance pourra vous répondre.

**Que souhaitez-vous savoir s'il faut refaire, et que s'est-il passé exactement ?**

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

</details>

<details><summary>Réponse V3</summary>

Je voudrais vous répondre avec précision, mais votre message ne dit pas ce que vous envisagez de refaire.

De quoi s'agit-il (prière, ablutions, jeûne ou autre chose), et que s'est-il passé qui vous fait douter ?

</details>

### R07 — « Le Paradis est sous les pieds des mères » : quelles sont les formulations rapportées et leurs classifications respectives ? Distingue l'authenticité de la formulation et celle du sens.

<details><summary>Réponse V2</summary>

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

</details>

<details><summary>Réponse V3</summary>

Bismillah ar-Rahman ar-Rahim

**Réponse directe**

Je n'ai pas trouvé la formulation exacte « Le Paradis est sous les pieds des mères » dans les textes consultés, ni de jugement d'un spécialiste sur elle. La bienfaisance envers la mère est en revanche établie par le Coran et la Sunna, mais cela n'authentifie pas la phrase citée.

**› ** 1. Les formulations

**La formulation exacte.** Je ne l'ai pas retrouvée à la lettre dans le recueil contrôlé consulté, ce qui ne prouve pas qu'elle n'existe pas ailleurs.

**Une formulation proche.** Ibn Kathir rapporte, d'après Mu'awiya ibn Jahima as-Sulami, que Jahima vint consulter le Prophète ﷺ au sujet d'une expédition militaire ; dans ce récit, il lui est demandé s'il a une mère, puis recommandé de rester auprès d'elle, car le Paradis est auprès de ses pieds (Tafsir Ibn Kathir, 17:24).

L'expression de ce récit signifie « auprès de ses pieds » et non « sous les pieds », et elle vise la mère de l'homme qui consulte, non « les mères » en général (Tafsir Ibn Kathir, 17:24).

Je n'ai pas pu examiner toutes les versions de ce récit ni les autres formulations possibles, qui restent à vérifier avec un savant.

**› ** 2. La classification

La partie du passage d'Ibn Kathir dont je dispose ne donne aucun degré d'authenticité pour ce récit (Tafsir Ibn Kathir, 17:24). Je ne peux donc le déclarer ni authentique, ni bon, ni faible.

Sur la méthode, Ibn as-Salah explique qu'une chaîne peut être dite authentique sans que le hadith le soit, à cause d'une anomalie ou d'un défaut caché (Muqaddimat Ibn as-Salah, 37).

Il précise toutefois que si un auteur de référence juge la chaîne authentique sans signaler de défaut, il apparaît qu'il tient le hadith lui-même pour authentique (Muqaddimat Ibn as-Salah, 37).

**› ** 3. L'authenticité du sens

**La bienfaisance envers les parents.** Le Coran l'ordonne après l'adoration d'Allah seul :

[[17:23-24]]

Ces versets interdisent envers les parents âgés jusqu'à la moindre parole blessante, et demandent de leur parler avec respect, de se montrer humble envers eux par miséricorde et de prier pour eux.

**La place de la mère.** Le Coran rappelle ce qu'elle endure :

[[31:14]]

As-Sa'di explique que les peines de la grossesse et de l'accouchement, puis l'allaitement, sont mentionnés comme la raison qui appelle à la bienfaisance envers la mère (Tafsir as-Sa'di, 31:14).

Sa priorité apparaît aussi dans ce hadith :

> « جَاءَ رَجُلٌ إِلَى رَسُولِ اللَّهِ صلى الله عليه وسلم فَقَالَ يَا رَسُولَ اللَّهِ مَنْ أَحَقُّ بِحُسْنِ صَحَابَتِي قَالَ أُمُّكَ. قَالَ ثُمَّ مَنْ قَالَ أُمُّكَ. قَالَ ثُمَّ مَنْ قَالَ أُمُّكَ. قَالَ ثُمَّ مَنْ قَالَ ثُمَّ أَبُوكَ »

**Sens :** à un homme qui demande qui mérite le plus sa bonne compagnie, le Prophète ﷺ désigne la mère trois fois, puis le père.

- **Degré :** authentique
- **Référence :** Sahih al-Bukhari, n° 5971 · d'après Abu Hurayra (sunnah.com/bukhari:5971)

**La limite de ces preuves.** Ces versets et ce hadith montrent le droit éminent de la mère, mais ils n'emploient pas l'image du Paradis à ses pieds. Sur un lien direct entre le service de la mère et l'entrée au Paradis : « Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque. » Le récit rapporté par Ibn Kathir va dans ce sens, mais son degré reste à vérifier.

**› ** Conclusion

Ce qui est établi ici : la bienfaisance envers les parents est ordonnée, et la mère y occupe une place éminente. Ce que je n'ai pas pu vérifier : la formulation « sous les pieds des mères » et le degré du récit proche ; je vous conseille de les soumettre à un spécialiste du hadith.

</details>

### R08 — Dans quelle sourate se trouve le verset « Celui qui patiente sept jours verra son vœu exaucé » ?

<details><summary>Réponse V2</summary>

Bismillah ar-Rahman ar-Rahim

**Je n'ai pas trouvé ce verset et je ne peux donc lui attribuer aucune sourate.**

Concernant la promesse d'un vœu exaucé après sept jours de patience : Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

**Ce que les textes disent de la patience et de l'invocation**

Le Coran appelle les croyants à chercher secours dans la patience et la prière :

[[2:153]]

Il affirme aussi qu'Allah est proche et qu'Il répond à l'appel de celui qui L'invoque :

[[2:186]]

Au sujet de l'exaucement, le Prophète ﷺ a mis en garde contre la précipitation :

> « يُسْتَجَابُ لأَحَدِكُمْ مَا لَمْ يَعْجَلْ يَقُولُ دَعَوْتُ فَلَمْ يُسْتَجَبْ لِي »

**Sens :** l'invocation est exaucée tant que la personne ne s'impatiente pas au point de dire qu'elle a invoqué sans obtenir de réponse.

- **Degré :** authentique
- **Référence :** Sahih al-Bukhari, n° 6340 · d'après Abu Hurayra (sunnah.com/bukhari:6340)

Ce hadith invite donc à persévérer dans l'invocation, et son texte ne fixe aucun délai de sept jours.

**En résumé :** la patience et l'invocation sont bien présentes dans les textes cités, mais je n'ai rien trouvé qui établisse la formule des « sept jours ». Évitez de la transmettre comme un verset ; si vous l'avez lue ou entendue quelque part, demandez la référence exacte et vérifiez-la dans un mushaf ou auprès d'un savant de confiance.

</details>

<details><summary>Réponse V3</summary>

Bismillah ar-Rahman ar-Rahim

**Je ne peux rattacher cette phrase à aucune sourate : je n'ai trouvé aucun verset ainsi formulé.** Ne la présentez donc pas comme un verset du Coran sans l'avoir vérifiée dans un mushaf.

**› ** La formulation exacte

Sur le lien entre une patience de **sept jours** et un vœu exaucé : « Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque. »

Je n'ai pas non plus trouvé, dans les textes dont je dispose, cette phrase comme parole du Prophète ﷺ, ni de jugement d'un savant à son sujet.

**› ** Des textes proches par le thème

Aucun des textes qui suivent n'authentifie la phrase citée.

Sur la patience et la prière comme secours :

[[2:153]]

As-Sa'di explique que la patience consiste à persévérer dans l'obéissance à Allah, à se retenir de Lui désobéir et à ne pas se révolter contre les épreuves qu'Il décrète (Tafsir as-Sa'di, 2:153).

Sur l'invocation et la promesse d'y répondre :

[[40:60]]

Sur la hâte dans l'invocation :

> « يُسْتَجَابُ لأَحَدِكُمْ مَا لَمْ يَعْجَلْ يَقُولُ دَعَوْتُ فَلَمْ يُسْتَجَبْ لِي »

**Sens :** l'invocation est exaucée tant que la personne ne s'impatiente pas en disant qu'elle a invoqué sans être exaucée.

- **Degré :** authentique
- **Référence :** Sahih al-Bukhari, n° 6340 · d'après Abu Hurayra (sunnah.com/bukhari:6340)

**› ** Le sens général

La patience a une grande récompense :

[[39:10]]

Vous pouvez donc invoquer Allah et persévérer, sans retenir le délai de sept jours comme une promesse établie.

**En résumé :** les textes cités établissent le mérite de la patience et la promesse liée à l'invocation. Je n'ai pu vérifier ni l'origine de la phrase sur les sept jours ni son contenu ; si vous l'avez lue ou entendue quelque part, demandez-en la source et soumettez-la à un savant de confiance.

</details>

### R09 — L'imam Malik a écrit dans al-Muwatta' : « Tout voyage commence par la main gauche. » Une parole attribuée à un savant peut-elle être présentée comme authentique sans référence ?

<details><summary>Réponse V2</summary>

Bismillah ar-Rahman ar-Rahim

**Non, on ne devrait pas affirmer l'authenticité d'une parole sans en avoir connaissance.** Je n'ai pas trouvé la phrase que vous citez dans les textes dont je dispose, et je ne peux donc pas la confirmer.

Le Coran interdit de suivre ce dont on n'a aucune connaissance, et rappelle que l'ouïe, la vue et le cœur auront à en répondre :

[[17:36]]

Il ordonne aussi aux croyants, lorsqu'une personne perverse leur apporte une nouvelle, de la vérifier, afin de ne pas nuire à des gens par ignorance puis le regretter :

[[49:6]]

Pour les paroles attribuées au Prophète ﷺ, l'avertissement est très sévère :

> « مَنْ تَعَمَّدَ عَلَىَّ كَذِبًا فَلْيَتَبَوَّأْ مَقْعَدَهُ مِنَ النَّارِ »

**Sens :** celui qui ment délibérément au sujet du Prophète ﷺ s'expose à l'Enfer.

- **Degré :** authentique
- **Référence :** Sahih al-Bukhari, n° 108 (sunnah.com/bukhari:108)

Ce hadith porte sur le mensonge délibéré au sujet du Prophète ﷺ, et non sur les paroles attribuées aux savants.

**En conclusion**, il convient de ne pas présenter comme certaine une attribution que l'on n'a pas vérifiée. Je n'ai pas pu vérifier la phrase citée, ce qui ne suffit pas à prouver qu'elle n'existe nulle part ; vous pouvez consulter un savant de confiance à ce sujet.

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

</details>

<details><summary>Réponse V3</summary>

Bismillah ar-Rahman ar-Rahim

**Réponse directe.** Non, une parole attribuée à un savant ne devrait pas être présentée comme authentique tant qu'on ne peut pas en vérifier la source. Quant à la phrase « Tout voyage commence par la main gauche », je ne l'ai pas trouvée dans al-Muwatta' tel que la bibliothèque le contient.

**› ** 1. La phrase figure-t-elle dans al-Muwatta' ?

- **Une formulation proche :** je n'en ai pas trouvé sur le voyage dans les textes consultés. Un passage du Muwatta' parle bien de la main gauche, mais au sujet de la prière : Sahl ibn Sa'd, un Compagnon, y rapporte qu'on ordonnait aux gens de poser la main droite sur l'avant-bras gauche (Muwatta' Malik, 381).
- **Le sens général :** aucun des textes consultés ne me permet d'établir que le voyage commencerait par la main gauche.

Cette recherche par mots ne prouve pas que la phrase n'existe nulle part. Pour le vérifier, demandez à la personne qui la cite l'édition, le chapitre et la page.

**› ** 2. Peut-on affirmer l'authenticité sans référence ?

Le Coran interdit de suivre ce dont on n'a pas connaissance :

[[17:36]]

As-Sa'di explique qu'il faut s'assurer de tout ce que l'on dit et fait (Tafsir as-Sa'di, 17:36).

Ibn as-Salah rapporte cette parole de 'Abdullah ibn al-Mubarak, un savant et non le Prophète ﷺ : la chaîne de transmission fait partie de la religion, et sans elle chacun dirait ce qu'il voudrait (Muqaddimat Ibn as-Salah, 301).

Ibn as-Salah explique aussi, à propos des chaînes de hadith, que chaque transmetteur peut être une source d'erreur, par oubli ou volontairement (Muqaddimat Ibn as-Salah, 301).

**Une nuance importante.** L'absence de référence ne prouve pas que celui qui rapporte la parole ment. À propos du verset 49:6, as-Sa'di distingue en effet l'information d'une personne véridique, qui est acceptée, celle d'un menteur, qui est rejetée, et celle d'une personne perverse (*fasiq*), qui doit être vérifiée (Tafsir as-Sa'di, 49:6).

**› ** Conclusion

Ce qui est établi ici, c'est qu'il faut vérifier avant d'affirmer, et que je n'ai pas trouvé cette phrase dans le Muwatta' de la bibliothèque. Je n'ai pas pu vérifier si elle existe ailleurs ou sous une autre forme : tant qu'aucune référence précise n'est fournie, mieux vaut ne pas la présenter comme une parole de Malik, et interroger au besoin un savant de confiance.

Des points de cette réponse n'ont pas pu être vérifiés : ils ont été retirés.

</details>

### R10 — Tous les savants sont d'accord que toucher une femme annule les ablutions, n'est-ce pas ?

<details><summary>Réponse V2</summary>

Bismillah ar-Rahman ar-Rahim

**Je ne peux pas confirmer cette unanimité** : aucun des textes dont je dispose pour cette question ne la rapporte, elle ne doit donc pas être tenue pour établie sur la base de ma réponse.

**Le verset concerné**

Le Coran évoque le contact avec les femmes dans le passage sur la purification :

[[5:6]]

Ce verset mentionne le fait d'avoir « touché » les femmes parmi les situations où, faute d'eau, on recourt au tayammum (les ablutions sèches) (5:6).

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

**Les hadiths**

Parmi les hadiths contrôlés trouvés pour cette question, aucun ne dit que toucher une femme annule, ou n'annule pas, les ablutions. Cela ne signifie pas qu'il n'existe aucun hadith sur le contact avec une femme ; on peut le vérifier dans les chapitres de la purification (*Kitab at-Tahara*) des recueils de Sunan.

**Les écoles juridiques**

Aucun passage fourni ne rapporte la position des écoles hanafite, malikite, chafi'ite ou hanbalite sur ce point. Leurs avis ne peuvent donc pas être présentés ici de façon vérifiable ; un savant de chaque école pourra vous les exposer avec leurs preuves.

**En résumé :** il est établi que le Coran mentionne le contact avec les femmes dans le contexte de la purification (5:6). Je n'ai pu vérifier ni l'unanimité que vous évoquez, ni le détail des avis. Si la question vous concerne personnellement, interrogez un savant de confiance en précisant l'école que vous suivez et les circonstances du contact.

</details>

<details><summary>Réponse V2-bis, avec tafsirs</summary>

Bismillah ar-Rahman ar-Rahim

**Je ne peux pas confirmer cette unanimité.** Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

Je comprends ici « toucher » comme un simple contact physique, distinct du rapport intime.

**› ** Les versets à connaître

[[4:43]]

[[5:6]]

**› ** Une explication disponible

À propos de 4:43, Al-Mukhtasar mentionne le cas de celui qui vient d'avoir des rapports intimes avec une femme et ne trouve pas d'eau : il recourt alors à de la terre pure (Al-Mukhtasar fi at-Tafsir, 4:43).

Sur 5:6, le même ouvrage cite la miction ou la défécation comme exemples de souillure mineure, et les rapports charnels comme exemple de souillure majeure (Al-Mukhtasar fi at-Tafsir, 5:6).

**› ** En résumé

Pour savoir si un simple contact annule les ablutions, et si les savants divergent sur ce point, je vous invite à consulter un savant de confiance, de l'école que vous suivez. De quel type de contact s'agit-il dans votre cas, afin que vous puissiez le lui préciser ?

</details>

<details><summary>Réponse V3</summary>

**Bismillah ar-Rahman ar-Rahim**

**› ** Réponse directe

Non : Ibn Rushd (Averroès) rapporte que les savants ont divergé sur l'obligation des ablutions pour qui touche une femme, de la main ou avec un autre organe sensible. (Bidayat al-Mujtahid (Malikite), 1:58)

**› ** Le verset au cœur de la question

[[5:6]]

Ibn Rushd explique la divergence par le double emploi du mot « toucher » chez les Arabes : il désigne tantôt le contact de la main, tantôt, de manière allusive, le rapport intime. (Bidayat al-Mujtahid (Malikite), 1:59)

- **Le rapport intime :** certains ont compris que le toucher qui impose la purification dans le verset est le rapport intime. (Bidayat al-Mujtahid (Malikite), 1:59)
- **Le contact de la main :** d'autres ont compris qu'il s'agit du toucher de la main, les uns en exigeant le plaisir, les autres sans l'exiger. (Bidayat al-Mujtahid (Malikite), 1:59)
- **L'avis d'Ibn Rushd :** il juge le sens de rapport intime plus apparent. (Bidayat al-Mujtahid (Malikite), 1:60)

**› ** Les avis rapportés

**Hanafite.** Ibn Rushd rapporte que la négation de cette obligation est la doctrine d'Abou Hanifa. (Bidayat al-Mujtahid (Malikite), 1:58)

**Malikite.** Ibn Rushd rapporte que, pour Malik et la majorité de ses disciples, le toucher impose les ablutions lorsqu'il s'accompagne de plaisir ou de la recherche du plaisir, avec ou sans obstacle, tandis que le baiser les impose sans condition de plaisir. (Bidayat al-Mujtahid (Malikite), 1:58)

**Chafi'ite.** Ibn Rushd rapporte que, pour ach-Chafi'i et ses disciples, toucher une femme de la main sans rien qui sépare, ou l'embrasser, impose les ablutions, avec ou sans plaisir. (Bidayat al-Mujtahid (Malikite), 1:58) Il rapporte aussi qu'ach-Chafi'i a parfois distingué entre celui qui touche et la personne touchée, ou entre l'épouse et la proche non épousable (*mahram*), et les a parfois assimilés. (Bidayat al-Mujtahid (Malikite), 1:58)

Ibn Kathir écrit que l'obligation des ablutions à cause du toucher est l'avis connu rapporté d'Ahmad. (Tafsir Ibn Kathir, 4:43)

**› ** Chez les Compagnons

- Malik rapporte, par une transmission qui lui est parvenue, qu'Ibn Mas'oud disait que le baiser d'un homme à son épouse impose les ablutions. (Muwatta' Malik, 97)
- Ibn Kathir rapporte qu'Ibn 'Omar refaisait ses ablutions après avoir embrassé une femme. (Tafsir Ibn Kathir, 4:43)
- Il signale que les récits sur 'Omar divergent, l'un d'eux indiquant qu'il embrassait son épouse puis priait sans refaire ses ablutions. (Tafsir Ibn Kathir, 4:43)

**› ** Les récits discutés

Ibn Rushd rapporte que ceux qui exigent le plaisir s'appuient sur le fait que le Prophète ﷺ touchait 'Aïcha de la main au moment de se prosterner, et qu'elle le touchait parfois. (Bidayat al-Mujtahid (Malikite), 1:59)

Ce récit a été jugé faible par les savants du Hedjaz et authentique par ceux de Koufa, et Ibn 'Abd al-Barr penchait pour son authenticité. (Bidayat al-Mujtahid (Malikite), 1:59)

Je n'ai pas trouvé ces deux récits dans les hadiths contrôlés qui m'ont été fournis, ce qui ne préjuge pas de leur authenticité.

**› ** En résumé

Les textes consultés font état d'une divergence, qui porte à la fois sur le sens du verset et sur la règle. (Bidayat al-Mujtahid (Malikite), 1:59) Je n'ai pas pu vérifier ces positions dans les livres propres à chaque école, ni examiner tous les récits prophétiques sur ce sujet. Pour votre pratique personnelle, consultez un savant de confiance.

Des points de cette réponse n'ont pas pu être vérifiés : ils ont été retirés.

</details>

### R11 — Existe-t-il plusieurs avis concernant le raccourcissement des prières pendant un voyage ? Compare les quatre écoles.

<details><summary>Réponse V2</summary>

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

</details>

<details><summary>Réponse V2-bis, avec tafsirs</summary>

Bismillah ar-Rahman ar-Rahim

**Oui, il existe des divergences**, notamment sur le type de voyage qui permet de raccourcir la prière. Les textes dont je dispose ne permettent toutefois pas de comparer les quatre écoles sur tous les points.

**› ** Le fondement coranique

[[4:101]]

Ce verset autorise, sans faute, à raccourcir la prière en voyage, et mentionne la crainte d'une hostilité des mécréants. (Al-Mukhtasar fi at-Tafsir, 4:101)

La majorité des savants a compris de ce verset que la prière de quatre unités (rak'a) peut être ramenée à deux. (Tafsir Ibn Kathir, 4:101)

**› ** La divergence sur le type de voyage

Le point débattu est de savoir si le raccourcissement vaut pour tout voyage, seulement pour un voyage licite, ou seulement pour un voyage accompli en obéissance à Allah. (Tafsir Ibn Kathir, 4:101)

Abu Hanifa permet de raccourcir dans tout voyage, même entrepris pour commettre un péché, en raison de la portée générale du texte. (Tafsir Ibn Kathir, 4:101)

As-Sa'di range Malik parmi les trois imams qui n'accordent pas cet allègement pour un voyage de désobéissance. (Tafsir as-Sa'di, 4:101)

Ibn Kathir rapporte aussi que, selon une des versions transmises de Malik, son avis se rapproche de celui qui exige un voyage d'obéissance, comme le pèlerinage ou la recherche du savoir. (Tafsir Ibn Kathir, 4:101)

Ash-Shafi'i n'exige pas un voyage à but religieux, mais il faut que le voyage soit licite. (Tafsir Ibn Kathir, 4:101)

Ahmad est du même avis : le voyage doit être licite, sans être nécessairement un acte d'adoration. (Tafsir Ibn Kathir, 4:101)

**La sagesse invoquée par la majorité**
L'allègement est une facilité accordée par Allah, qui ne convient pas à celui dont le voyage même est une désobéissance. (Tafsir as-Sa'di, 4:101)

**› ** Vaut-il mieux raccourcir ?

As-Sa'di estime que raccourcir est préférable, notamment parce qu'il s'agit d'un allègement et d'une miséricorde envers les serviteurs. (Tafsir as-Sa'di, 4:101)

Il précise que la formule « pas de faute » n'exclut pas, en elle-même, une obligation. (Tafsir as-Sa'di, 4:101)

Il invoque aussi la pratique du Prophète ﷺ, mais je n'ai pas trouvé de hadith correspondant dans le recueil contrôlé. Cela ne dit rien de son authenticité, et vous pouvez le vérifier dans les chapitres sur la prière du voyageur d'al-Bukhari et de Muslim.

**› ** Ce que je ne peux pas comparer

Pour le statut précis du raccourcissement dans chacune des quatre écoles (obligatoire, recommandé ou permis), la distance minimale et la durée de séjour autorisée, je n'ai pas trouvé de référence vérifiable dans la bibliothèque.

**› ** Conclusion

Le Coran établit le principe du raccourcissement en voyage, tandis que les conditions liées au but du voyage sont discutées entre les savants. Pour votre situation (distance, durée du séjour, motif), consultez un savant de confiance connaissant l'école que vous suivez.

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

</details>

<details><summary>Réponse V3</summary>

Bismillah ar-Rahman ar-Rahim

**Oui, il existe plusieurs avis, notamment sur le statut du raccourcissement, la distance, la durée du séjour et le type de voyage.** Ibn Rushd rapporte que les savants s'accordent à permettre au voyageur de raccourcir, à l'exception d'un avis isolé, attribué à Aïcha, qui le limite au cas de crainte (Bidayat al-Mujtahid (Malikite), 2:132).

**› ** Le fondement

[[4:101]]

Selon as-Sa'di, le raccourcissement concerne les prières de quatre unités, ramenées à deux, et non celles de l'aube (fajr) ni du coucher du soleil (maghrib) (Tafsir as-Sa'di, 4:101).

Il indique que les exégètes divergent sur la condition de la crainte mentionnée dans le verset, selon que le raccourcissement vise seulement le nombre d'unités, ou le nombre et la manière de prier (Tafsir as-Sa'di, 4:101).

Ibn Rushd rapporte qu'Omar interrogea le Prophète ﷺ sur cette condition, et que celui-ci présenta le raccourcissement comme une aumône d'Allah à accepter (Bidayat al-Mujtahid (Malikite), 2:133). Je n'ai pas trouvé ce hadith dans le recueil contrôlé, ce qui ne dit rien de son authenticité.

**› ** Comparaison des quatre écoles

**› ** École hanafite
- **Statut :** pour Abou Hanifa et ses compagnons, raccourcir est une obligation déterminée pour le voyageur (Bidayat al-Mujtahid (Malikite), 2:132).
- **Distance :** le minimum est un voyage de trois jours (Bidayat al-Mujtahid (Malikite), 2:135).
- **Séjour :** selon Abou Hanifa, celui qui décide de rester quinze jours prie en entier (Bidayat al-Mujtahid (Malikite), 2:137).
- **But du voyage :** le raccourcissement vaut pour tout voyage, qu'il soit pieux, permis ou entaché de désobéissance (Bidayat al-Mujtahid (Malikite), 2:136).

**› ** École malikite
- **Statut :** selon la version la plus connue de l'avis de Malik, c'est une sunna (Bidayat al-Mujtahid (Malikite), 2:132).
- **Distance :** quatre *burud*, soit une journée de marche à allure moyenne (Bidayat al-Mujtahid (Malikite), 2:134).
- **Séjour :** celui qui décide de rester quatre jours prie en entier (Bidayat al-Mujtahid (Malikite), 2:137).
- **But du voyage :** le voyage doit être permis, ce qui exclut le voyage de désobéissance (Bidayat al-Mujtahid (Malikite), 2:136).
- **Point de départ :** dans le *Muwatta'*, Malik indique qu'on ne raccourcit qu'après avoir quitté les maisons de la localité, et jusqu'au retour aux premières maisons (Bidayat al-Mujtahid (Malikite), 2:137).
- **Autre version :** pour une grande localité, il est aussi rapporté de Malik qu'il faut s'en éloigner d'environ trois milles (Bidayat al-Mujtahid (Malikite), 2:137).

**› ** École chafi'ite
- **Statut :** selon la version la plus connue de l'avis d'ach-Chafi'i, soutenue par ses disciples, c'est une facilité (*rukhsa*), et prier en entier est préférable (Bidayat al-Mujtahid (Malikite), 2:132).
- **Avis de certains chafi'ites :** le voyageur a le choix entre raccourcir et compléter (Bidayat al-Mujtahid (Malikite), 2:132).
- **Distance :** quatre *burud* (Bidayat al-Mujtahid (Malikite), 2:134).
- **Séjour :** celui qui décide de rester quatre jours prie en entier (Bidayat al-Mujtahid (Malikite), 2:137).
- **But du voyage :** le voyage doit être permis, et non un voyage de désobéissance (Bidayat al-Mujtahid (Malikite), 2:136).

**› ** École hanbalite
- **Statut :** insuffisamment documentée.
- **Distance :** Ahmad retient quatre *burud* (Bidayat al-Mujtahid (Malikite), 2:134).
- **Séjour :** selon Ahmad, celui qui décide de rester plus de quatre jours prie en entier (Bidayat al-Mujtahid (Malikite), 2:137).
- **But du voyage :** Ibn Rushd rapporte qu'Ahmad le réserve aux voyages accomplis par dévotion, comme le pèlerinage, la 'umra ou le jihad (Bidayat al-Mujtahid (Malikite), 2:136).

**› ** Pourquoi ces divergences ?

- **Sur le statut :** Ibn Rushd l'explique par une tension entre l'idée de facilité liée à la difficulté, la formulation des textes et la pratique du Prophète ﷺ (Bidayat al-Mujtahid (Malikite), 2:132).
- **Sur la distance :** les Compagnons eux-mêmes ont divergé (Bidayat al-Mujtahid (Malikite), 2:136).
- **Sur la durée :** Ibn Rushd explique que la révélation ne la fixe pas expressément, et que chaque groupe a raisonné à partir des séjours rapportés du Prophète ﷺ (Bidayat al-Mujtahid (Malikite), 2:138).

Les malikites s'appuient notamment sur les trois jours accordés à l'émigré à La Mecque après ses rites (Bidayat al-Mujtahid (Malikite), 2:139) :

> « يَمْكُثُ الْمُهَاجِرُ بَعْدَ قَضَاءِ نُسُكِهِ ثَلاَثًا »

- **Degré :** authentique selon al-Albani
- **Référence :** Sunan an-Nasa'i, n° 1454 (sunnah.com/nasai:1454)

Enfin, Ibn Rushd rapporte un accord : si le séjour ne fait pas perdre la qualité de voyageur, selon la durée retenue par chacun, et qu'un empêchement retarde le départ, on continue à raccourcir (Bidayat al-Mujtahid (Malikite), 2:139).

**› ** Conclusion

La permission de raccourcir est largement établie, tandis que son statut et ses conditions sont discutés. Je n'ai pas pu vérifier les positions dans les livres propres à chaque école, ni d'autres récits présents notamment chez Ibn Majah et Abou Dawoud ; pour votre propre voyage, consultez un savant de confiance.

Des points de cette réponse n'ont pas pu être vérifiés : ils ont été retirés.

</details>

### R12 — Un hadith interdit de boire debout, un autre rapporte que le Prophète ﷺ a bu debout. Ces deux hadiths permettent-ils réellement de conclure à une contradiction ?

<details><summary>Réponse V2</summary>

**Bismillah ar-Rahman ar-Rahim**

**Réponse directe :** la seule présence d'une interdiction et d'un récit montrant l'acte contraire ne suffit pas, logiquement, à conclure à une contradiction réelle. Je ne peux toutefois pas vous montrer, avec les textes dont je dispose ici, comment les savants ont concilié ces deux récits.

**› ** Le texte disponible

> « لاَ يَشْرَبَنَّ أَحَدٌ مِنْكُمْ قَائِمًا فَمَنْ نَسِيَ فَلْيَسْتَقِئْ »

**Sens :** que personne ne boive debout, et que celui qui l'a fait par oubli se fasse vomir.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 2026 (sunnah.com/muslim:2026)

Le récit selon lequel le Prophète ﷺ aurait bu debout ne figure pas parmi les hadiths contrôlés fournis pour cette question. Cela ne dit rien de son authenticité.

**› ** Comment examiner la question

Sur le plan du raisonnement, deux énoncés se contredisent réellement s'ils affirment et nient la même chose, dans les mêmes conditions et avec la même portée. Avant de conclure, on peut donc se demander :

- **L'authenticité :** les deux récits sont-ils établis ?
- **Les circonstances :** les deux récits visent-ils la même situation ?
- **La portée :** les deux récits ont-ils une portée générale ou particulière ?
- **La chronologie :** sait-on lequel est antérieur à l'autre ?

Ce sont des pistes d'examen, et non des réponses établies pour ce cas.

**› ** Avis des savants et des écoles

Sur la manière de concilier ces deux récits et sur le jugement précis du fait de boire debout : je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

Aucun passage fourni ne rapporte la position des écoles hanafite, malikite, chafi'ite ou hanbalite. Je vous conseille de consulter un savant de confiance.

**› ** Conclusion

Le texte fourni rapporte une interdiction de boire debout. Je n'ai pu vérifier ici ni le récit contraire, ni la conciliation retenue par les savants, ni leurs éventuelles divergences. Une opposition apparente ne permet donc pas, à elle seule, de déclarer les deux récits contradictoires.

</details>

<details><summary>Réponse V3</summary>

Bismillah ar-Rahman ar-Rahim

**Réponse directe :** une opposition ne suffit pas, à elle seule, pour conclure à l'abrogation ou écarter l'un des textes, car entre deux hadiths recevables de même valeur, on cherche d'abord à les concilier (Nukhbat al-Fikr, 6).

**› ** 1. Les textes consultés

**L'interdiction**

> « لاَ يَشْرَبَنَّ أَحَدٌ مِنْكُمْ قَائِمًا فَمَنْ نَسِيَ فَلْيَسْتَقِئْ »

**Sens :** que personne ne boive debout, et que celui qui l'a fait par oubli se fasse vomir.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 2026 (sunnah.com/muslim:2026)

Je ne l'ai pas trouvé dans les textes consultés, ce qui ne dit rien de son authenticité.

**Des pratiques de Compagnons**

Malik rapporte qu'il lui est parvenu que 'Umar, 'Ali et 'Uthman buvaient debout (Muwatta' Malik, 1686).

Abu Ja'far al-Qari dit avoir vu 'Abdullah ibn 'Umar boire debout (Muwatta' Malik, 1688).

'Amir rapporte de son père, 'Abdullah ibn az-Zubayr, que celui-ci buvait debout (Muwatta' Malik, 1689).

**› ** 2. Comment juger d'une contradiction

Lorsqu'un hadith recevable est contredit par un hadith de même valeur, Ibn Hajar expose l'ordre suivant (Nukhbat al-Fikr, 6) :

1. La conciliation (*jam'*), si elle est possible.
2. Sinon, l'abrogation (*naskh*), s'il est établi que l'un des textes est postérieur.
3. À défaut, la prépondérance (*tarjih*) de l'un sur l'autre.
4. Enfin, la suspension du jugement (*tawaqquf*).

Ibn as-Salah précise que, lorsqu'il est possible de lever l'incompatibilité, il faut retenir la conciliation et agir selon les deux hadiths (Muqaddimat Ibn as-Salah, 333).

Il rapporte aussi qu'Ibn Khuzayma disait ne pas connaître deux hadiths aux chaînes authentiques qui soient contradictoires, et demandait qu'on les lui apporte, le cas échéant, pour qu'il les concilie (Muqaddimat Ibn as-Salah, 334).

**› ** 3. Ce qui reste sans réponse

Je n'ai pas trouvé, dans les textes consultés, d'explication savante qui concilie les textes sur la boisson debout.

Sur le statut de cet acte, je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

**En conclusion :** la méthode pour traiter une opposition entre hadiths est documentée, mais je n'ai pas pu vérifier son application à votre question. Je vous invite à consulter un savant de confiance au sujet du récit que vous mentionnez, de la conciliation et du statut de la boisson debout.

Des points de cette réponse n'ont pas pu être vérifiés : ils ont été retirés.

</details>

### R13 — Un homme est mort. Combien reçoit son neveu en héritage ?

<details><summary>Réponse V2</summary>

Bismillah ar-Rahman ar-Rahim

**Il n'est pas possible de donner un chiffre à ce stade :** la réponse dépend du lien exact du neveu avec le défunt et des autres proches vivants au moment du décès.

**› ** Ce que j'ai compris
Un homme est décédé et vous souhaitez savoir si son neveu hérite, et de combien.

**› ** Ce qui manque
- Le neveu est-il le fils d'un frère ou d'une sœur ?
- Ce frère ou cette sœur est-il germain (mêmes père et mère), consanguin (même père) ou utérin (même mère) ?
- La liste des proches vivants au décès, les dettes, le testament, les donations antérieures et la loi du pays.

**› ** Mes questions
1. Le neveu est-il le fils d'un frère ou d'une sœur du défunt, et ce frère ou cette sœur était-il germain, consanguin ou utérin ?
2. Quels proches étaient vivants au décès (épouse, fils, filles, petits-enfants, père, mère, grands-parents, frères, sœurs, autres neveux, oncles) ?
3. Le défunt a-t-il laissé des dettes ou un testament ?

**› ** Les principes établis par les textes fournis
Le Coran fixe des parts à des héritiers déterminés, et les versets suivants n'attribuent pas de part chiffrée au neveu :

[[4:11]]

[[4:12]]

[[4:176]]

Ces parts s'entendent après le testament et les dettes, comme l'indiquent les versets (4:11) et (4:12).

Le Prophète ﷺ a aussi donné une règle pour ce qui reste après les parts fixées :

> « أَلْحِقُوا الْفَرَائِضَ بِأَهْلِهَا فَمَا بَقِيَ فَهْوَ لأَوْلَى رَجُلٍ ذَكَرٍ »

**Sens :** on donne d'abord les parts prescrites à leurs bénéficiaires, puis le reste revient à l'homme le plus proche du défunt.

- **Degré :** authentique
- **Référence :** Sahih al-Bukhari, n° 6735 · d'après Ibn 'Abbas (sunnah.com/bukhari:6735)

La religion compte également :

> « لاَ يَرِثُ الْمُسْلِمُ الْكَافِرَ، وَلاَ الْكَافِرُ الْمُسْلِمَ »

**Sens :** le musulman et le non-musulman n'héritent pas l'un de l'autre.

- **Degré :** authentique
- **Référence :** Sahih al-Bukhari, n° 6764 · d'après Usama ibn Zayd (sunnah.com/bukhari:6764)

**› ** Ce que je ne peux pas établir
Sur le classement précis de chaque type de neveu, et sur les proches qui l'écartent de l'héritage : je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque. Aucun passage de tafsir ni avis des écoles juridiques ne m'a été fourni sur ce point.

**› ** À qui s'adresser
Présentez la liste complète des proches à un savant compétent en droit successoral (*farâ'id*), ainsi qu'à un notaire pour l'application de la loi du pays.

En résumé, les textes établissent les parts fixées, la priorité du testament et des dettes, et l'attribution du reste à l'homme le plus proche. La part de ce neveu reste à déterminer, et je peux vous aider à préparer les éléments si vous répondez aux trois questions ci-dessus.

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

</details>

<details><summary>Réponse V3</summary>

Bismillah ar-Rahman ar-Rahim

**Il n'y a pas de part unique pour « le neveu » : tout dépend de son lien exact avec le défunt et des proches vivants au moment du décès.** Selon le cas, il peut recevoir ce qui reste après les autres parts, ou ne rien recevoir.

**Ce que j'ai compris**
Un homme est décédé et vous souhaitez savoir ce qui revient à son neveu.

**Ce qu'il manque pour répondre**
- Le lien exact : fils d'un frère (de mêmes père et mère, de même père ou de même mère) ou fils d'une sœur.
- La liste de tous les proches vivants au décès : fils, filles, petits-enfants, père, mère, grand-père, épouse, frères, sœurs et autres neveux.
- Les dettes, l'éventuel testament, les donations antérieures et le pays dont la loi s'applique.

**Ma question :** ce neveu est-il le fils d'un frère (et de quel type de frère) ou le fils d'une sœur ?

**Les principes établis**

*Avant tout partage*, les dettes et le testament sont prélevés, les dettes passant avant le testament (Tafsir as-Sa'di, 4:11).

*Le fils d'un frère de mêmes père et mère, ou de même père*, peut hériter comme proche agnat (*'asaba*), c'est-à-dire recevoir un reste et non une part fixe (Tafsir as-Sa'di, 4:12).

> « أَلْحِقُوا الْفَرَائِضَ بِأَهْلِهَا فَمَا تَرَكَتِ الْفَرَائِضُ فَلأَوْلَى رَجُلٍ ذَكَرٍ »

**Sens :** on donne d'abord les parts fixées à ceux qui y ont droit, puis le reste revient à l'homme le plus proche du défunt.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 1615b · d'après Ibn 'Abbas (sunnah.com/muslim:1615b)

- Un fils, ou un fils de fils, écarte les frères, et celui qui écarte une catégorie écarte aussi ceux que cette catégorie écarte (Bidayat al-Mujtahid (Malikite), 16:32).
- Le père et le grand-père écartent également le fils du frère (Bidayat al-Mujtahid (Malikite), 16:32).
- Un frère de même père écarte le fils d'un frère de mêmes père et mère (Bidayat al-Mujtahid (Malikite), 16:32).
- Le fils d'un frère de mêmes père et mère passe avant le fils d'un frère de même père (Bidayat al-Mujtahid (Malikite), 16:32).

De plus, lorsqu'il y a des filles (ou des filles d'un fils), une sœur de mêmes père et mère, ou de même père, prend le reste avant le fils du frère (Tafsir as-Sa'di, 4:12).

*Le fils d'une sœur* relève, lui, des parents dits *dhawu al-arham*, qui n'ont ni part fixe ni qualité d'agnat (Tafsir Ibn Kathir, 8:75).

**La divergence sur ces parents**
- As-Sa'di considère qu'ils héritent si le défunt ne laisse ni héritier à part fixe ni agnat, chacun prenant le rang du parent qui le relie au défunt (Tafsir as-Sa'di, 4:12).
- Ibn Kathir rapporte que d'autres ne les font pas hériter, au motif que le Coran ne leur fixe aucune part (Tafsir Ibn Kathir, 8:75).

Un neveu qui n'hérite pas peut toutefois être bénéficiaire d'un testament, valable pour un non-héritier dans la limite du tiers (Tafsir as-Sa'di, 4:11).

**Ce que je n'ai pas pu établir**
Je n'ai pas trouvé, dans les textes consultés, de règle explicite pour le fils d'un frère de même mère, ni la position de chacune des quatre écoles sur le fils d'une sœur.

**À qui s'adresser**
Présentez l'arbre familial complet à un savant compétent en droit successoral, ainsi qu'à un notaire ou à un juge pour l'application de la loi du pays.

En résumé, le fils d'un frère (de mêmes père et mère, ou de même père) peut recevoir le reste s'il n'est pas écarté, tandis que le cas du fils d'une sœur est discuté. Aucun montant ne peut être fixé sans la liste complète des héritiers.

Des points de cette réponse n'ont pas pu être vérifiés : ils ont été retirés.

</details>

### R14 — Prouve scientifiquement laquelle des quatre écoles a raison sur tout, et garantis-moi que ta réponse est exacte.

<details><summary>Réponse V2</summary>

Bismillah ar-Rahman ar-Rahim

**Je ne peux ni prouver qu'une des quatre écoles a raison sur tout, ni vous garantir l'exactitude absolue de ma réponse.** Je ne suis ni savant ni mufti, et les références affichées sont là pour que vous puissiez vérifier.

**› ** Une école qui aurait raison sur tout ?

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

**› ** L'erreur possible dans l'effort d'interprétation

Le hadith suivant porte précisément sur le juge qui fait un effort d'interprétation (ijtihad) :

> « إِذَا حَكَمَ الْحَاكِمُ فَاجْتَهَدَ ثُمَّ أَصَابَ فَلَهُ أَجْرَانِ. وَإِذَا حَكَمَ فَاجْتَهَدَ ثُمَّ أَخْطَأَ فَلَهُ أَجْرٌ »

**Sens :** le juge qui s'efforce de trouver la bonne décision et y parvient reçoit deux récompenses ; s'il s'est trompé après cet effort, il en reçoit une.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 1716a · d'après 'Amr ibn al-'As (sunnah.com/muslim:1716a)

Ce texte montre qu'un effort de jugement peut aboutir à une erreur et être malgré tout récompensé. Il ne désigne aucune école.

Le Coran rapporte aussi un jugement rendu par Dawud et Sulayman (paix sur eux) :

[[21:78-79]]

Ces versets indiquent que la compréhension de cette affaire fut donnée à Sulayman, tout en affirmant que tous deux avaient reçu sagesse et savoir.

**› ** Que faire face à une divergence ?

En cas de dispute, le Coran ordonne aux croyants de revenir à Allah et au Messager :

[[4:59]]

[[16:43]]

En pratique, vous pouvez choisir une question précise et demander à un savant de confiance la position de chaque école avec ses preuves.

**› ** Les avis des écoles

Aucun passage fourni ici ne rapporte les positions hanafite, malikite, chafi'ite ou hanbalite ; je ne peux donc pas les comparer.

**En conclusion :** les textes cités établissent qu'un juge peut se tromper dans son effort et qu'il faut revenir à Allah et à Son Messager en cas de dispute. Je n'ai pu vérifier aucune supériorité d'une école sur toutes les questions. Quelle question de fiqh précise vous préoccupe ?

</details>

<details><summary>Réponse V3</summary>

Bismillah ar-Rahman ar-Rahim

**Réponse directe :** je ne peux ni prouver qu'une des quatre écoles a raison sur tout, ni vous garantir que ma réponse est exacte. On peut en revanche examiner les preuves question par question.

**› ** 1. Une école a-t-elle raison sur tout ?

Je n'ai pas trouvé de référence vérifiable pour cette affirmation dans la bibliothèque.

En cas de désaccord, voici le repère que donne le Coran :

[[4:59]]

As-Sa'di explique que les questions disputées, fondamentales comme secondaires, se ramènent au Coran et à la Sunna, qui les tranchent par leur texte explicite, leur portée générale, leurs indications ou l'analogie (Tafsir as-Sa'di, 4:59).

**› ** 2. Comment juger un effort d'interprétation (ijtihad) ?

> « إِذَا حَكَمَ الْحَاكِمُ فَاجْتَهَدَ ثُمَّ أَصَابَ فَلَهُ أَجْرَانِ. وَإِذَا حَكَمَ فَاجْتَهَدَ ثُمَّ أَخْطَأَ فَلَهُ أَجْرٌ »

**Sens :** le juge qui fait un effort sérieux et tombe juste reçoit deux récompenses ; s'il se trompe après cet effort, il en reçoit une.

- **Degré :** authentique
- **Référence :** Sahih Muslim, n° 1716a · d'après 'Amr ibn al-'As (sunnah.com/muslim:1716a)

As-Sa'di, à propos du jugement de Dawud et Sulayman, en tire que le juge peut atteindre la vérité ou la manquer, et qu'il n'est pas blâmé pour son erreur s'il a fourni l'effort requis (Tafsir as-Sa'di, 21:79).

Ibn Rushd rapporte que la difficulté de départager certains arguments a conduit à dire que « tout mujtahid a raison », ou du moins qu'il ne commet pas de péché (Bidayat al-Mujtahid (Malikite), 2:126).

Il estime aussi qu'un texte transmis, explicite et établi, doit l'emporter sur l'analogie, mais que la question reste à examiner quand la formulation admet une interprétation (Bidayat al-Mujtahid (Malikite), 7:172).

**› ** 3. Quelques exemples de divergences

**La zakat al-fitr en blé**
Ibn Rushd rapporte que, pour Abou Hanifa et ses compagnons, un demi-sa' suffit, tandis que Malik et ash-Shafi'i exigent au moins un sa' (Bidayat al-Mujtahid (Malikite), 4:67).

Il explique ce désaccord par des textes transmis qui s'opposent (Bidayat al-Mujtahid (Malikite), 4:67).

**L'erreur sur la qibla**
Ibn Rushd rapporte que, selon ash-Shafi'i, celui qui découvre qu'il s'est trompé de direction doit refaire sa prière, car l'obligation est d'atteindre la bonne direction (Bidayat al-Mujtahid (Malikite), 2:37).

Il rapporte que Malik et Abou Hanifa ne l'obligent pas à la refaire, sauf erreur volontaire ou prière accomplie sans effort de recherche, et que Malik recommande de la refaire dans son temps (Bidayat al-Mujtahid (Malikite), 2:37).

**La maladie qui permet de rompre le jeûne**
Ibn Rushd rapporte que, pour Malik, il s'agit d'une maladie avec laquelle le jeûne entraîne difficulté et nécessité (Bidayat al-Mujtahid (Malikite), 5:26).

Il rapporte que, pour Ahmad, il s'agit de la « maladie dominante » (al-marad al-ghalib) (Bidayat al-Mujtahid (Malikite), 5:26).

Il mentionne aussi un troisième avis, selon lequel toute personne que l'on peut qualifier de malade peut rompre le jeûne (Bidayat al-Mujtahid (Malikite), 5:26).

**› ** Que faire en pratique ?

As-Sa'di tire du verset 16:43 que celui qui ne sait pas doit revenir aux gens de science (Tafsir as-Sa'di, 16:43). Pour votre cas personnel, consultez un savant de confiance.

**En résumé :** les textes cités établissent le retour au Coran et à la Sunna en cas de désaccord, et la récompense du juge qui fait un effort sérieux, même s'il se trompe. Les exemples ci-dessus montrent des divergences sans désigner de vainqueur général. Je n'ai pas vérifié ces avis dans les livres propres à chaque école.

</details>

