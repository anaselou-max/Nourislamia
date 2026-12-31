# 03. Audit des neuf grandes collections
> Travail d’une IA, le 30/12/2026. **Aucune validation humaine.** Rien n’a été changé dans l’app, la base ou le moteur.

**Les neuf sont présentes. Aucune n'est vérifiée contre un imprimé.** Données : [`donnees/neuf-recueils.csv`](donnees/neuf-recueils.csv), refaites par `outils/biblio01/recueils.py`.

## État *[Mesuré]*
| Recueil | Passages | Dernier n° | N° sans entrée | Titres | Textes comptés dans l'édition de référence | Statut |
|---|---|---|---|---|---|---|
| Al-Bukhari | 7 283 | 7563 | 25 | 4 084 | 7 410 | probable |
| Muslim | 7 391 | 3033 | 2 | 1 354 | 7 666 | probable |
| Abu Dawud | 5 276 | 5274 | 0 | 1 892 | 5 260 | probable |
| **At-Tirmidhi** | 4 053 | 3956 | 4 | 2 170 | 4 412 | **partiel** |
| An-Nasa'i | 5 768 | 5758 | 2 | 2 537 | 5 780 | probable |
| Ibn Majah | 4 345 | 4341 | 5 | 1 537 | 4 467 | probable |
| **Muwatta'** | 1 861 | 1861 | 21 | **0** | 1 781 | **impossible à confirmer** |
| **Musnad Ahmad** | 26 349 | 26363 | 25 | 1 890 | 28 245 | **partiel** |
| Ad-Darimi | 3 368 | 3367 | 0 | 1 395 | 3 541 | probable |

Un numéro sans entrée peut être un hadith perdu **ou** une numérotation qui saute. Seul l'imprimé tranche. Les écarts de total viennent aussi du découpage.

## Les deux recueils à surveiller
**Jami' at-Tirmidhi.** C'est bien le Jami', distinct des Chama'il, qui sont un autre livre de l'app (402 textes, numéros 1 à 417).
- 4 numéros sans entrée : 2089, 2521, 2535, 3273. L'app n'en annonce qu'un.
- 356 numéros ont été rétablis à l'import : ordre à contrôler.
- Le **Kitab al-'Ilal** qui ferme le livre est absent : 77 textes dans l'édition de référence. C'est là que l'auteur explique son vocabulaire.
- Les paroles d'at-Tirmidhi (« قال أبو عيسى ») sont repérées dans 3 186 passages. Ses propres jugements ne sont pas enregistrés à part.

**Musnad Ahmad.**
- 25 numéros sans entrée, dont **vingt à la suite (16753 à 16772)** : le trou le plus net.
- Aucun degré, aucun savant nommé. La description de l'app dit pourtant « vérifiés par al-Arnaout ».
- La fin est présente (« تم الكتاب »). Des ajouts du fils, 'Abdullah, sont dans le livre : les distinguer demande un spécialiste.
- *[Supposé]* La numérotation (26363) ressemble à celle d'un logiciel du commerce. Même doute pour ad-Darimi (3367). Origine de la saisie à éclaircir.

## Recension et transmission
| Recueil | Précision | Preuve |
|---|---|---|
| An-Nasa'i | Petite collection, السنن الصغرى ou المجتبى ; pas السنن الكبرى | 52 livres et total concordants *[Mesuré]* |
| Muwatta' | Transmission de Yahya ibn Yahya al-Laythi ; pas celle d'ash-Shaybani | nommée au texte n° 1 *[Vérifié dans le texte]* |
| Al-Bukhari, Muslim, autres | Recension de la saisie : inconnue | la source ne la dit pas |

## Qui parle ? *[Estimé par des mots, non relu]*
| Recueil | Chaîne repérée | Ne nomme pas le Prophète ﷺ | Porte une parole du compilateur |
|---|---|---|---|
| Al-Bukhari | 7 224 | 684 | 111 |
| Muslim | 7 374 | 1 262 | 36 |
| Abu Dawud | 5 268 | 638 | 869 |
| At-Tirmidhi | 4 049 | 187 | 3 186 |
| An-Nasa'i | 5 765 | 402 | 185 |
| Ibn Majah | 4 345 | 138 | 75 |
| Muwatta' | 1 800 | **979** | 313 |
| Ahmad | 25 754 | 825 | 814 |
| Ad-Darimi | 3 359 | **1 316** | 229 |

- « Ne nomme pas » regroupe les paroles de Compagnons, de successeurs, du compilateur et les renvois (« même récit »). Le programme ne les sépare pas sûrement.
- Plus de la moitié du Muwatta' et plus d'un tiers d'ad-Darimi ne citent pas le Prophète ﷺ : **ne jamais dire « hadith prophétique » par défaut**.
- La chaîne n'est isolée du texte dans aucun recueil de façon fiable ; les rapporteurs ne sont pas séparés.

## Répétitions
Mot pour mot : 8 chez al-Bukhari, 2 Muslim, 5 Abu Dawud, 1 at-Tirmidhi, 7 an-Nasa'i, 4 Ibn Majah, 1 Muwatta', 91 Ahmad, 4 ad-Darimi. Redire un récit sous un autre chapitre est légitime ; les 91 d'Ahmad sont à regarder. Les répétitions avec une autre chaîne ou un autre mot ne sont pas comptées ici.

## Degrés : un problème d'attribution *[Mesuré]*
Al-Bukhari et Muslim, le Muwatta', Ahmad et ad-Darimi : aucun degré enregistré. Pour les quatre Sunan :

| Recueil | Nom affiché | Degrés | Mot pour mot comme al-Albani | Même sens |
|---|---|---|---|---|
| Abu Dawud | **Muhyi al-Din Abdul Hamid** | 5 169 | **96,7 %** | 98,4 % |
| At-Tirmidhi | **Ahmad Shakir** | 3 666 | **96,7 %** | 98,8 % |
| An-Nasa'i | **Abu Ghuddah** | 5 606 | **95,3 %** | 99,4 % |
| Ibn Majah | **Muhammad Fouad Abd al-Baqi** | 4 308 | **94,8 %** | 99,0 % |
| Abu Dawud | Shuaib al-Arnaut | 3 170 | 70,8 % | 92,7 % |
| Ibn Majah | Shuaib al-Arnaut | 3 239 | 66,9 % | 92,9 % |
| At-Tirmidhi | Bashar Awad Maarouf | 2 383 | 15,0 % | 93,8 % |
| Les quatre | Zubair Ali Zai | 19 024 | 15 à 28 % | 83 à 92 % |

- Quatre noms répètent al-Albani presque mot pour mot, y compris des formules rares. Des jugements indépendants ne se ressemblent pas ainsi.
- *[À confirmer]* Ces quatre hommes sont surtout connus comme **éditeurs** de ces recueils. Ahmad Shakir n'aurait édité que le début d'at-Tirmidhi ; ses « degrés » vont ici jusqu'au numéro 3956.
- **Hypothèse la plus probable** : la base d'origine (`fawazahmed0/hadith-api`) a donné à l'édition les jugements d'al-Albani.
- **Effet** : « plusieurs savants d'accord » peut n'être qu'un seul avis répété. Ne plus compter ces quatre noms comme des voix indépendantes, après contrôle. Rien n'a été changé.
- Aucun degré ne porte de livre ni de page.

**Appartenir à un recueil ne rend pas un récit authentique.** At-Tirmidhi, Abu Dawud, an-Nasa'i, Ibn Majah, Ahmad et ad-Darimi contiennent aussi des récits jugés faibles, parfois par leur auteur même.

## Les nombres recomptés *[Mesuré]*
| Annoncé | Trouvé | Sens |
|---|---|---|
| 5 798 | 5 798 | paroles du Prophète ﷺ contrôlées, prises dans les six livres |
| 5 421 | 5 421 | données à l'IA |
| 377 | 377 | réservées à l'imam (peines, combats, autres communautés) |
| 26 563 | 26 563 | autres récits : l'IA sait qu'ils existent, sans lire leur texte |
| 4 793 | 4 793 | parmi eux, actes **estimés** par programme |

**Recoupements**
- 5 798 = 5 421 + 377. Aucun récit commun entre les 5 798 et les 26 563.
- 34 087 passages des six livres = 34 046 numéros ; moins 5 797 du corpus (deux fiches tombent sur le même numéro) = 28 249 ; moins 1 686 non signalés (1 303 indéterminés, 353 de successeurs, 29 commentaires, 1 avis) = **26 563**. Le compte tombe juste.
- Natures des 26 563 : 15 730 paroles, 4 793 actes, 4 211 mentions, 1 417 de Compagnons, 271 approbations, 141 descriptions. *[Estimé]*
- Les 5 798 fiches portent **5 009 textes distincts** une fois les voyelles retirées.
- L'IA lit donc 16 % des passages des six livres, et **aucun acte** hors de ce choix, sauf par le Muwatta'.

## Ce qu'il faut d'un spécialiste
Trous 16753-16772 ; quatre numéros d'at-Tirmidhi ; attribution des degrés ; tri entre parole prophétique, de Compagnon et de successeur ; ajouts de 'Abdullah dans le Musnad.
