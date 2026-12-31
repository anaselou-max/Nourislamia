# 03. Audit des 5 798 hadiths

Fichier étudié : `assets/imam/hadiths.json.gz`, écrit par `outils/imam/hadiths.py`. Les nombres viennent d'un comptage du fichier le 29/12/2026.

## En bref
- L'IA ne travaille que sur **5 421** hadiths : 377 autres (peines, combats, autres communautés) lui sont interdits ; seul l'imam les trouve. *[Vérifié dans les données]*
- Le recueil ne contient que des **paroles** du Prophète ﷺ. Ses actes, ses approbations et les récits des Compagnons en sont absents par construction. *[Vérifié dans le code]*
- C'est le manque le plus grave du moteur : sur des questions d'adoration, l'IA peut recevoir une preuve et ignorer celle qui la complète. *[Vérifié dans les données]*

## Répartition *[Vérifié dans les données]*
| Recueil | Bibliothèque (passages) | Recueil | Réservés à l'imam | Donnés à l'IA | Part de la bibliothèque |
| --- | --- | --- | --- | --- | --- |
| Sahih al-Bukhari, صحيح البخاري | 7 277 | 1 182 | 76 | 1 106 | 15 % |
| Sahih Muslim, صحيح مسلم | 7 368 | 1 328 | 102 | 1 226 | 17 % |
| Sunan Abi Dawud, سنن أبي داود | 5 276 | 638 | 36 | 602 | 11 % |
| Jami' at-Tirmidhi, جامع الترمذي | 4 053 | 678 | 36 | 642 | 16 % |
| Sunan an-Nasa'i, سنن النسائي | 5 768 | 1 074 | 83 | 991 | 17 % |
| Sunan Ibn Majah, سنن ابن ماجه | 4 345 | 898 | 44 | 854 | 20 % |
| **Total** | **34 087** | **5 798** | **377** | **5 421** | **16 %** |

Part = donnés à l'IA ÷ passages de la bibliothèque. Un passage n'est pas toujours un hadith (introductions, suites) : c'est un ordre de grandeur, pas une couverture de la Sunna.

## Ce qui manque : essai de huit sujets *[Vérifié dans les données]*
Recherche par mots dans les six recueils de la bibliothèque, puis dans le recueil de l'IA.

| Sujet | Présent dans la bibliothèque | Donné à l'IA |
| --- | --- | --- |
| Il ﷺ a bu debout | `bukhari:1637`, `bukhari:5615`, `muslim:2027a` | **aucun**, alors que l'interdiction, `muslim:2026`, est donnée |
| « Une aumône qu'Allah vous a faite » (raccourcir la prière) | `muslim:686a`, `abudawud:1199`, `nasai:1433` | aucun |
| Prier deux unités en voyage | `bukhari:1090`, `bukhari:1102`, `muslim:685a` | aucun |
| Le Paradis sous les pieds de la mère (Jahima) | `nasai:3104` | aucun |
| Lever les mains dans la prière | `bukhari:735`, `abudawud:722`, `tirmidhi:255` | aucun |
| Il ﷺ embrassa une épouse puis pria | `abudawud:179`, `tirmidhi:86`, `ibnmajah:502` | aucun |
| Lézard mangé en sa présence (approbation) | récit entier | la parole seule, `bukhari:5536` |
| Description des ablutions | récit entier | la fin seule, `bukhari:159` |

**Boire debout** montre le danger : une recherche honnête dans ce recueil ne rend que l'interdiction. C'est l'erreur « sélection des preuves favorables », sans intention.

## Provenance et critères *[Vérifié dans le code]*
- Texte, chaîne et numérotation : paquet npm `hadith` 1.3.0, licence MIT déclarée ; il reprend la numérotation de sunnah.com, dont l'accord n'a pas été demandé.
- Degrés : `fawazahmed0/hadith-api`, version 1.
- Al-Bukhari et Muslim : chaîne complète ; aucun degré de savant enregistré, l'appartenance au recueil en tient lieu.
- Quatre Sunan : jugé authentique ou bon par al-Albani, et par aucun autre savant de la liste comme faible ; même texte dans les deux bases.
- La chaîne doit finir par une parole attribuée au Prophète ﷺ. Dix hadiths écartés à la main. Au moindre doute : écarté.

## Chaînes et rapporteurs *[Vérifié dans les données]*
- Chaque hadith porte sa chaîne en un seul texte. Les rapporteurs ne sont pas séparés : aucune étude de chaîne n'est possible.
- Compagnon nommé dans 3 426 fiches ; non affiché dans 2 372, car le programme n'a pas pu l'établir sans doute.
- Les plus fréquents : Abu Hurayra 1 480, Ibn 'Umar 345, Anas 237, Ibn 'Abbas 165, Jabir 162, Abu Sa'id 137, 'A'isha 91.
- Aucun avis sur les rapporteurs (الجرح والتعديل), aucun défaut caché (العلل) dans ce que l'IA reçoit.

## Classifications
- Savants cités par la base pour les quatre Sunan : Al-Albani (les 3 288), Zubair Ali Zai, Shuaib Al Arnaut, Abu Ghuddah, Muhammad Fouad Abd al-Baqi, Ahmad Shakir, Muhyi al-Din Abdul Hamid, Bashar Awad Maarouf. *[Vérifié dans les données]*
- Sur ces 3 288 hadiths, les savants de la base emploient tous la même formule dans 2 262 cas ; dans 482, l'un dit « authentique » et un autre « bon ». **Le lecteur ne voit que le jugement d'al-Albani** (`imam-document.js`). *[Vérifié dans les données et dans le code]*
- **À contrôler** : des degrés sont attribués à Muhammad Fouad Abd al-Baqi, Abu Ghuddah et Muhyi al-Din Abdul Hamid. Le livre et la page manquent, donc rien ne permet ici de confirmer que ces jugements viennent d'eux. *[Non vérifié]*
- Le jugement d'at-Tirmidhi lui-même n'est pas enregistré. *[Vérifié dans les données]*
- Tout repose d'abord sur un seul savant, al-Albani : un choix de méthode, à faire discuter par le Conseil scientifique.

## Variantes et doublons *[Vérifié dans les données]*
- 5 010 textes distincts une fois les voyelles retirées. 495 groupes de texte identique, soit 1 283 fiches ; 421 groupes traversent plusieurs recueils.
- Textes très proches (au moins 70 % de mots communs) : environ 3 705 familles. *[Estimé : méthode par mots]*
- La recherche ne propose qu'une version par famille. Bien pour la lecture, mais l'IA ne sait pas qu'il existe d'autres voies.

## Numérotations et éditions
- Une seule numérotation, celle de sunnah.com. Pas de table vers les autres (Dar as-Salam, Fath al-Bari, al-Alamiyya). *[Vérifié dans les données]*
- Les numéros de Muslim qui ne portent pas le même texte dans les deux bases ont été écartés. *[Vérifié dans le code]*
- Aucune comparaison avec une édition imprimée. *[Vérifié dans les données]*
- Autre total chez hdith.com : al-Bukhari 7 410, Muslim 7 666, an-Nasa'i 5 780, Abu Dawud 5 260, at-Tirmidhi 4 412, Ibn Majah 4 467. Les manières de compter diffèrent ; l'écart n'est pas un manque prouvé. [Source](https://hdith.com/encyclopedia/book/b-1)

## Traductions
Aucune traduction publiée n'accompagne ces hadiths. Le sens est écrit par l'IA, et l'app le dit. *[Vérifié dans le code]*

## Limites de la recherche *[Vérifié par un test local, sans IA]*
Quatorze recherches écrites à la main :
- bonnes : oubli pendant le jeûne (`muslim:1155`), prière oubliée (`nasai:613`), héritage (`muslim:1615b`), cinq piliers (`tirmidhi:2609`) ;
- hors sujet : voyage, lever des mains, vendredi du voyageur, baiser et ablutions. **Le moteur rend toujours des résultats, même quand le bon texte n'existe pas.** Il n'a pas de seuil de pertinence.

## Ce qu'il faut faire
1. Créer un second recueil, « actes, approbations et récits », avec sa propre étiquette, à partir des textes déjà présents. Sans achat ni nouveau droit.
2. Dire à l'IA et au lecteur : « ce recueil ne contient que des paroles ».
3. Ajouter un seuil de pertinence et les autres voies d'un même hadith.
4. Demander au Conseil scientifique : règle de degré, trois noms à contrôler, liste des 377.

L'IA ne fabrique ni chaîne ni jugement : aujourd'hui, le programme refuse les deux. *[Vérifié dans le code et par les tests]*
