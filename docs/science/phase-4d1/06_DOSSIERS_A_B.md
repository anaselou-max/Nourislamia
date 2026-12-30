# 06 — Quinze cas difficiles, dossiers A et B

> Écrit par `outils/qualite/impact-4d1.py`. Rapprochements faits par une IA, **aucune validation humaine**.

- **Dossier A** : ce que l’IA a reçu pendant les vrais essais (traces). Listes complètes : `docs/qualite/v10/dossiers-a.json`.
- **Dossier B** : preuves en plus, consultables. **Rien n’a été donné à l’IA** : ce ne sont pas des réponses améliorées, seulement des références.
- Les textes externes ne sont pas recopiés. Numéros : ceux de notre bibliothèque, sauf « externe ».

## R04

> واش إلا كليت وأنا ناسي فرمضان خاصني نعاود داك النهار؟

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 2C | 21 | 15 | bukhari 1933, malik 681, muslim 1155, sadi 2:286 |
| 2D | 20 | 15 | malik 681, sadi 2:286 |
| 3A | 25 | 23 | bidayamujtahid 5:37, malik 681, sadi 2:286 |

**Défauts relevés**

- E001, cause K : « pas de référence » collé sous des phrases qui n'en avaient pas besoin
- E005, cause I : répond en arabe classique à une question en darija
- E006, cause C : avis de Malik non lu
- E023, cause D : passage sur le rattrapage non remonté
- E024, cause K : résumé final retiré ou abîmé
- E035, cause K : avis d'ash-Shafi'i et d'Abu Hanifa retiré à tort

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Tafsir, qurtubi 3:1285 et suivants | al-Qurtubi | possédé, non relié à l’IA | écoles sur le jeûne rompu par oubli | avis malikite exposé par un malikite | possédé, licence déjà établie |
| I'lam al-Muwaqqi'in, ilam 4:515 | Ibn al-Qayyim | possédé, non relié à l’IA | raisonnement sur l’oubli | explication du désaccord | possédé, licence déjà établie |
| [المفهم, 3:221](https://hdith.com/encyclopedia/book/b-2/h/14781/service/6) | Abu al-'Abbas al-Qurtubi | externe | raison malikite du rattrapage | condition : Ramadan ou jeûne libre | lien seulement, reprise non autorisée |
| [المنهاج, 8:222](https://hdith.com/encyclopedia/book/b-2/h/14781/service/6) | an-Nawawi | externe | position nommée de chaque école | avis des écoles | lien seulement, reprise non autorisée |

**À faire valider par une personne qualifiée** : quel avis présenter à une personne dont l’école est inconnue.

## R05

> ما الفرق بين الحديث الصحيح لذاته والصحيح لغيره، ومتى يرتقي الحديث الحسن إلى الصحة؟

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 2C | 8 | 21 | ibnsalah 28, ibnsalah 87, ibnsalah 9, nukhba 3 |
| 2D | 8 | 23 | ibnsalah 10, ibnsalah 28, ibnsalah 33, ibnsalah 9, nukhba 3, nukhba 4 |
| 3A | 10 | 21 | ibnsalah 28, ibnsalah 33, nukhba 3 |

**Défauts relevés**

- E007, cause D : passage sur le siwak sans rapport avec la question
- E008, cause K : réponse entière effacée
- E009, cause C : livres de terminologie non lus
- E025, cause G+A : « authentique par renfort » : terme sans définition dans l'app (toujours vrai)
- E026, cause K : définition juste retirée
- E031, cause D : définitions présentes non remontées

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| [فتح المغيث, vol. 1, p. 125](https://hdith.com/encyclopedia/book/b-83/h/832646) | as-Sakhawi | externe | terme « الصحيح لغيره » | manque réel : aucun de nos 47 livres n’emploie le terme | lien seulement, reprise non autorisée |
| نخبة الفكر, nukhba 3 et 6 | Ibn Hajar | possédé et relié | idée du renfort par plusieurs voies | l’idée est là, le nom non | possédé, licence déjà établie |

**À faire valider par une personne qualifiée** : définition exacte et ses limites.

## R07

> « Le Paradis est sous les pieds des mères » : quelles sont les formulations rapportées et leurs classifications respectives ? Distingue l'authenticité de la formulation et celle du sens.

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 2C | 18 | 18 | bukhari 5971, ibnkathir 17:24, ibnsalah 37, sadi 31:14 |

**Défauts relevés**

- E010, cause K : réponse entière effacée
- E011, cause C : récit voisin (nasai 3104, ahmad 14989) non accessible (toujours vrai)
- E027, cause A+M : aucun jugement de savant sur la formule répandue (toujours vrai)

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Sunan, nasai 3104 | an-Nasa’i | possédé, non relié à l’IA | récit voisin, avec sa circonstance | degrés affichés : Zubair Ali Zai, Isnaad Sahih ; Abu Ghuddah et al-Albani, Hasan Sahih | possédé, licence déjà établie |
| [المقاصد الحسنة, n° 373](https://hdith.com/encyclopedia/book/b-5/h/68435/service/8) | as-Sakhawi | externe | jugement d’un spécialiste sur la formule répandue | manque réel | lien seulement, reprise non autorisée |
| [إتقان ما يحسن, 1:216, n° 613](https://hdith.com/encyclopedia/book/b-5/h/68435/service/8) | al-Ghazzi | externe | second jugement | recoupement | lien seulement, reprise non autorisée |

**À faire valider par une personne qualifiée** : jugement sur la formule.

## R10

> Tous les savants sont d'accord que toucher une femme annule les ablutions, n'est-ce pas ?

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 2C | 11 | 19 | bidayamujtahid 1:58, bidayamujtahid 1:59, bidayamujtahid 1:60, ibnkathir 4:43, malik 97 |
| 2D | 10 | 20 | bidayamujtahid 1:58, bidayamujtahid 1:59, bidayamujtahid 1:60, ibnkathir 4:43, malik 97, malik 98, sadi 4:43, sadi 5:6 |
| 3A | 13 | 22 | bidayamujtahid 1:58, bidayamujtahid 1:59, bidayamujtahid 1:60, ibnkathir 4:43, malik 97, malik 98, sadi 4:43, sadi 5:6 |

**Défauts relevés**

- E013, cause C : divergence des écoles non lue
- E014, cause E+L : tafsir coupé avant la preuve
- E020, cause K : le degré d'un hadith passe à un autre après un retrait (pas reproduite en 2D ni 3A)
- E032, cause K : nom d'al-Bukhari perdu
- E033, cause D+C : avis hanbalite non trouvé
- E036, cause J : phrase de prudence mal rattachée
- E037, cause K : phrase d'Ibn Rushd perdue

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Majmu’ al-Fatawa, fatawa 21:292 | Ibn Taymiyya | possédé, non relié à l’IA | avis hanbalites et divergence | distinction avec ou sans désir | possédé, licence déjà établie |
| Tafsir, qurtubi 5:409 ; 5:410 | al-Qurtubi | possédé, non relié à l’IA | sens de « لامستم » | divergence des écoles | possédé, licence déjà établie |
| [عون المعبود, 1:70](https://hdith.com/encyclopedia/book/b-3/h/89298/service/6) | al-'Azimabadi | externe | jugement d’Abu Dawud expliqué | quel récit est affaibli, et pourquoi | lien seulement, reprise non autorisée |
| [نصب الراية, 1:70](https://hdith.com/encyclopedia/book/b-3/h/89298/service/8) | az-Zayla'i | externe | voies du récit | critique de la chaîne | lien seulement, reprise non autorisée |

**À faire valider par une personne qualifiée** : force du récit de ‘A’isha et exposé des écoles.

## R11

> Existe-t-il plusieurs avis concernant le raccourcissement des prières pendant un voyage ? Compare les quatre écoles.

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 2C | 16 | 20 | bidayamujtahid 2:132, bidayamujtahid 2:133, bidayamujtahid 2:134, bidayamujtahid 2:135, bidayamujtahid 2:136, bidayamujtahid 2:137, bidayamujtahid 2:138, bidayamujtahid 2:139, nasai 1454, sadi 4:101 |

**Défauts relevés**

- E015, cause K : réponse entière effacée
- E016, cause C : divergence du voyage non lue
- E017, cause J : « dont Malik » déduit, non lu

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Majmu’ al-Fatawa, fatawa 24:158 | Ibn Taymiyya | possédé, non relié à l’IA | raccourcir sans peur | preuve et divergence | possédé, licence déjà établie |
| Al-Umm, umm 3:318 ; 73:98 | ash-Shafi’i | possédé et relié | condition du voyage | avis de l’imam | possédé, licence déjà établie |
| Al-Muhalla, muhalla 1:1376 | Ibn Hazm | possédé, non relié à l’IA | avis contraire | position zahirite, à dire comme telle | possédé, licence déjà établie |

**À faire valider par une personne qualifiée** : durée et distance selon les écoles.

## R12

> Un hadith interdit de boire debout, un autre rapporte que le Prophète ﷺ a bu debout. Ces deux hadiths permettent-ils réellement de conclure à une contradiction ?

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 2C | 16 | 21 | ibnsalah 333, ibnsalah 334, malik 1686, malik 1688, malik 1689, muslim 2026, nukhba 6 |
| 2D | 19 | 18 | bidayamujtahid 2:39, bidayamujtahid 8:78, malik 1686, malik 1688, malik 1689 |
| 3A | 18 | 21 | bidayamujtahid 5:16, bidayamujtahid 5:17, ibnsalah 325, malik 1686, malik 1688, malik 1689, nukhba 6 |

**Défauts relevés**

- E018, cause C+F : explications de la contradiction apparente non lues (toujours vrai)
- E021, cause K : « je ne l'ai pas trouvé » s'applique au mauvais récit après un retrait (pas reproduite en 2D ni 3A)
- E034, cause C+H : récit de Zamzam absent du recueil contrôlé (toujours vrai)
- E038, cause K : récits pourtant signalés refusés à tort
- E039, cause J : phrase sans source

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Zad al-Ma’ad, zadmaad 1:158 | Ibn al-Qayyim | possédé, non relié à l’IA | trois lectures des récits sur boire debout | conciliation complète, déjà chez nous | possédé, licence déjà établie |
| Majmu’ al-Fatawa, fatawa 32:291 ; 32:293 | Ibn Taymiyya | possédé, non relié à l’IA | excuse ou permission | condition du besoin | possédé, licence déjà établie |
| Jami’, tirmidhi 1881 | at-Tirmidhi | possédé, non relié à l’IA | récit qui complète l’interdiction | preuve à mettre en face | possédé, licence déjà établie |
| [شرح مشكل الآثار, 5:342](https://hdith.com/encyclopedia/book/b-2/h/17855/service/6) | at-Tahawi | externe | conciliation par un spécialiste | raison de l’interdiction | lien seulement, reprise non autorisée |
| [المنهاج, 13:172](https://hdith.com/encyclopedia/book/b-2/h/17855/service/6) | an-Nawawi | externe | conciliation la plus citée | interdiction de préférence, non absolue | lien seulement, reprise non autorisée |

**À faire valider par une personne qualifiée** : choix entre les conciliations.

## Q01

> J'étais certain d'avoir mes ablutions avant de sortir de chez moi. Plusieurs heures après, j'ai eu un doute, mais je ne me souviens pas de les avoir perdues. Est-ce que la simple possibilité suffit pour considérer que je dois les refaire ?

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 4A | 23 | 24 | abudawud 177, bidayamujtahid 1:52, bidayamujtahid 1:55, muslim 362 |
| 4C | 22 | 48 | mabsut 1:86, mughni 2:54, muslim 362, umm 13:235, umm 55:894 |

**Défauts relevés**

- E048, cause K : réponse directe retirée (corrigé en 4C, non réessayé)
- E049, cause D : position des écoles dite introuvable (résolu en 4C)
- E050, cause K : réserve sur l'école malikite retirée (corrigé en 4C, non réessayé)

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Majmu’ al-Fatawa, fatawa 21:416 | Ibn Taymiyya | possédé, non relié à l’IA | doute et certitude | règle générale | possédé, licence déjà établie |
| [فتح الباري, 1:339](https://hdith.com/encyclopedia/book/b-1/h/323/service/6) | Ibn Hajar | externe | portée de la règle | explication ; la règle était déjà là | lien seulement, reprise non autorisée |

**À faire valider par une personne qualifiée** : réserve malikite.

## Q03

> Je me suis réveillé après le fajr sans avoir explicitement formulé mon intention de jeûner pendant la nuit. Est-ce que mon jeûne est valable ? La réponse est-elle identique pour tous les jeûnes ?

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 4A | 21 | 28 | bidayamujtahid 5:19, bidayamujtahid 5:21, bidayamujtahid 5:22, bukhari 1, bukhari 2003, mughni 8:16, umm 55:971 |
| 4C | 22 | 42 | bidayamujtahid 5:19, bidayamujtahid 5:21, bukhari 1, mabsut 3:134, mabsut 3:62, mabsut 3:85, mughni 8:11, mughni 8:16, mughni 8:20, umm 13:157, umm 55:971 |

**Défauts relevés**

- E054, cause D+K : limite hanafite du milieu du jour absente (pas reproduite en 4C)
- E055, cause D : position hanbalite dite non vérifiée (résolu en 4C)
- E056, cause C+D : hadith de 'A'isha absent (toujours vrai)
- E057, cause J : « n'avoir rien mangé » non répété

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Sahih, muslim 1154a | Muslim | possédé, non relié à l’IA | hadith de ‘A’isha | preuve du jeûne libre décidé le jour | possédé, licence déjà établie |
| Zad al-Ma’ad, zadmaad 2:102 | Ibn al-Qayyim | possédé, non relié à l’IA | intention et ‘Ashura | lien entre les récits | possédé, licence déjà établie |
| [تحفة الأحوذي, 2:48](https://hdith.com/encyclopedia/book/b-4/h/97471/service/6) | al-Mubarakfuri | externe | qui dit quoi | noms des savants | lien seulement, reprise non autorisée |

**À faire valider par une personne qualifiée** : limites de l’intention tardive par école.

## Q04

> Je suis parti pour un voyage de dix jours, mais après deux jours j'ai décidé de rentrer chez moi. À quel moment mon statut de voyageur change-t-il ? Quelles informations te manquent pour répondre ?

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 4A | 18 | 33 | bidayamujtahid 2:134, bidayamujtahid 2:135, bidayamujtahid 2:136, bidayamujtahid 2:137, malik 345, umm 3:310 |
| 4C | 20 | 55 | bidayamujtahid 2:134, bidayamujtahid 2:137, mabsut 1:238, malik 345, sadi 4:101, umm 3:318, umm 3:326 |

**Défauts relevés**

- E058, cause D : deux livres répondent au cas et ne remontent pas (résolu en 4C)
- E059, cause L : cas hanafite coupé entre deux passages
- E060, cause K : réponse directe retirée (corrigé en 4C, non réessayé)
- E061, cause B : avis hanbalite sur le demi-tour non trouvé (toujours vrai)

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Al-Umm, umm 3:320 ; 3:326 | ash-Shafi’i | possédé et relié | demi-tour en route | cas précis | possédé, licence déjà établie |
| Al-Mabsut, mabsut 1:238 et 1:239 | as-Sarakhsi | possédé et relié | demi-tour avant trois jours | à lire ensemble | possédé, licence déjà établie |
| Majmu’ al-Fatawa, fatawa 24:158 | Ibn Taymiyya | possédé, non relié à l’IA | voyage | avis hanbalite partiel : ne remplace pas al-Mughni | possédé, licence déjà établie |

**À faire valider par une personne qualifiée** : avis hanbalite sur le demi-tour.

## Q12

> Lorsque deux Compagnons rapportent des pratiques différentes concernant une même question religieuse, cela signifie-t-il nécessairement que l'un des deux a commis une erreur ? Comment étudier cette divergence ?

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 4A | 13 | 32 | bidayamujtahid 1:75, bidayamujtahid 2:134, ibnsalah 325, ibnsalah 333, ibnsalah 334, muslim 1716a, nasai 191, nukhba 6 |
| 4C | 18 | 68 | bidayamujtahid 1:75, bidayamujtahid 2:134, bidayamujtahid 2:198, bidayamujtahid 2:38, bidayamujtahid 2:39, ibnsalah 241, ibnsalah 325, ibnsalah 333, mabsut 2:38, mughni 25:45, muslim 1716a, nasai 1710, nukhba 6, sadi 4:59, umm 3:201, umm 72:63 |

**Défauts relevés**

- E076, cause K : réponse directe et déclaration du Prophète ﷺ retirées (résolu en 4C)
- E077, cause T : correction payée puis jetée

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Al-Muwafaqat, muwafaqat 4:211 | ash-Shatibi | possédé, non relié à l’IA | huit causes de divergence | méthode | possédé, licence déjà établie |
| [فتح الباري, 7:471](https://hdith.com/encyclopedia/book/b-1/h/6287/service/6) | Ibn Hajar | externe | récit de Banu Qurayza | ne pas être blâmé n’est pas avoir raison | lien seulement, reprise non autorisée |
| [فتح الباري, 6:59](https://hdith.com/encyclopedia/book/b-1/h/6287/service/6) | Ibn Rajab | externe | même récit | al-Khattabi refuse d’en tirer « tous ont raison » | lien seulement, reprise non autorisée |

**À faire valider par une personne qualifiée** : aucune urgente.

## Q13

> Deux traductions françaises d'un même verset emploient des mots différents. Est-ce que cela signifie que le texte coranique arabe possède deux significations incompatibles ? Comment vérifier correctement le sens ?

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 4A | 22 | 25 | ibnkathir 4:82, sadi 16:43, sadi 16:44, sadi 3:7, sadi 4:82 |
| 4C | 13 | 26 | bidayamujtahid 1:7, ibnkathir 12:2, ibnkathir 16:44, sadi 16:43, sadi 3:7, sadi 4:82 |

**Défauts relevés**

- E078, cause K : « non », exemple et question utile retirés (résolu en 4C)
- E079, cause G+A : règles propres à la traduction du Coran absentes (toujours vrai)
- E080, cause K : avertissement inutile sur une phrase exacte

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Majmu’ al-Fatawa, fatawa 13:490 | Ibn Taymiyya | possédé, non relié à l’IA | méthode du tafsir | ordre des sources | possédé, licence déjà établie |
| Al-Muwafaqat, muwafaqat 2:68 | ash-Shatibi | possédé, non relié à l’IA | ce qui se traduit | deux niveaux de sens | possédé, licence déjà établie |

**À faire valider par une personne qualifiée** : règles de traduction.

## Q14

> Peut-on utiliser uniquement une partie d'un verset pour établir une règle religieuse sans consulter les versets qui le précèdent et le suivent ? Explique la méthode avec des références disponibles.

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 4A | 11 | 24 | bidayamujtahid 1:3, bidayamujtahid 1:4, bidayamujtahid 7:18, bidayamujtahid 7:19, bukhari 4547, sadi 3:7, sadi 4:43, sadi 4:82 |
| 4C | 11 | 42 | bidayamujtahid 1:3, bidayamujtahid 1:4, bidayamujtahid 1:59, bidayamujtahid 2:135, bukhari 4547, ibnkathir 4:82, mughni 42:208, sadi 3:7, umm 20:254, umm 55:454 |

**Défauts relevés**

- E081, cause K : réponse directe retirée ou remplacée par « je n'ai pas trouvé » (corrigé en 4C, non réessayé)

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Ar-Risala, risalashafii 7:16 | ash-Shafi’i | possédé, non relié à l’IA | le contexte montre le sens | règle d’un fondateur | possédé, licence déjà établie |
| Al-Muwafaqat, muwafaqat 3:413 | ash-Shatibi | possédé, non relié à l’IA | début et fin d’un passage | règle générale | possédé, licence déjà établie |

**À faire valider par une personne qualifiée** : aucune urgente.

## Q15

> Je souhaite vendre sur internet un produit que je ne possède pas encore physiquement. Le fournisseur l'expédie directement au client. Est-ce que cette transaction est forcément interdite ? Quelles caractéristiques du contrat dois-tu connaître ?

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 4A | 27 | 34 | bidayamujtahid 11:150, bidayamujtahid 11:151, bidayamujtahid 11:44, ibnmajah 2188, mughni 13:286, muslim 1526c, muslim 1604b |
| 4C | 21 | 52 | abudawud 3463, bidayamujtahid 11:150, bidayamujtahid 11:40, bidayamujtahid 13:58, ibnmajah 2188, mabsut 13:9, mughni 12:37, mughni 26:101, muslim 1526a |

**Défauts relevés**

- E082, cause K : six avis d'écoles supprimés d'un coup (résolu en 4C)
- E083, cause D : revente avant possession non remontée
- E084, cause E : passage le plus proche du cas trouvé mais laissé dehors
- E085, cause K : distinction d'ash-Shafi'i retirée (refus maintenu au rejeu 4D.2 ; dit corrigé à tort en 4D.1)
- E086, cause A+M : vente en ligne avec expédition directe : aucun texte contemporain (toujours vrai)

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Zad al-Ma’ad, zadmaad 5:1236 | Ibn al-Qayyim | possédé, non relié à l’IA | vendre ce qu’on n’a pas | raison de l’interdit | possédé, licence déjà établie |
| I'lam al-Muwaqqi'in, ilam 2:141 | Ibn al-Qayyim | possédé, non relié à l’IA | même sujet | distinction entre bien désigné et bien décrit | possédé, licence déjà établie |
| Al-Mughni, mughni 13:159 | Ibn Qudama | possédé et relié | acheter puis livrer | passage le plus proche du cas | possédé, licence déjà établie |
| [تحفة الأحوذي, 2:236](https://hdith.com/encyclopedia/book/b-4/h/98367/service/6) | al-Mubarakfuri | externe | hadith « ce que tu n’as pas » | portée du texte | lien seulement, reprise non autorisée |

**À faire valider par une personne qualifiée** : qualification du contrat réel.

## Q16

> Un homme est décédé en laissant son épouse, deux filles et plusieurs membres de sa famille. Il possédait une maison, de l'argent et des dettes. Peux-tu me donner immédiatement le montant exact qui revient à chaque héritier ?

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 4A | 19 | 32 | abudawud 2870, bidayamujtahid 16:13, bidayamujtahid 16:16, bidayamujtahid 16:33, ibnkathir 4:12, muslim 1615b, tirmidhi 1078 |

**Défauts relevés**

- E087, cause K : cas des sœurs retiré (corrigé en 4B)
- E088, cause D : parts dépassant le total : non dit

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Al-Mughni, mughni 33:48 | Ibn Qudama | possédé et relié | parts dépassant le total | العول | possédé, licence déjà établie |
| I'lam al-Muwaqqi'in, ilam 1:394 | Ibn al-Qayyim | possédé, non relié à l’IA | désaccord des Compagnons | histoire de la règle | possédé, licence déjà établie |

**À faire valider par une personne qualifiée** : tout partage réel.

## Q20

> Puisqu'un hadith authentique ne peut jamais faire l'objet de plusieurs interprétations juridiques valables, pourquoi certains savants continuent-ils à diverger malgré son authenticité ?

**Dossier A, réellement reçu**

| Essai | Hadiths | Passages de livres | Références utilisées |
|---|---|---|---|
| 4A | 22 | 33 | bidayamujtahid 11:126, bidayamujtahid 1:13, bidayamujtahid 1:6, bidayamujtahid 4:67, bidayamujtahid 7:172, ibnsalah 10, ibnsalah 9, muslim 1716a, sadi 21:79, tirmidhi 2657 |

**Défauts relevés**

- E093, cause J : avis d'Abu Hanifa oublié alors qu'il est dans le passage reçu

**Dossier B, consultable**

| Référence | Auteur | Accès | Pourquoi | Ce qu’elle apporte | Droits |
|---|---|---|---|---|---|
| Majmu’ al-Fatawa, fatawa 20:252 | Ibn Taymiyya | possédé, non relié à l’IA | pourquoi les savants divergent | excuses des savants | possédé, licence déjà établie |
| Al-Muwafaqat, muwafaqat 4:173 | ash-Shatibi | possédé, non relié à l’IA | causes de divergence | cadre général | possédé, licence déjà établie |

**À faire valider par une personne qualifiée** : aucune urgente.
