# 02 — Les 174 passages hors sujet ou trompeurs
> Évaluation préliminaire faite par une IA. **Aucune validation humaine.**

Sur 378 passages reçus par l'IA en 4C : 154 hors sujet, 16 trompeurs, 4 à risque critique.

## Réponse courte
**Aucun de ces 174 passages n'est venu parce qu'un livre manquait.** Pour les huit questions, le bon texte était déjà dans le même dossier. L'IA a reçu le bon livre **et** du bruit.

## Pourquoi ils sont venus
| Cause technique | Nombre |
|---|---|
| voisin ajouté d’office | 67 |
| verset ajouté par ressemblance | 30 |
| un seul mot, trop général | 20 |
| mots communs, sujet non vérifié | 19 |
| ressemblance faible (moins de 0,60) | 15 |
| nombre imposé par livre (rang au-delà du troisième) | 11 |
| livre nommé, tête de liste | 11 |
| recherche de limite | 1 |

**119 sur 174** viennent d'une règle automatique : voisin ajouté, verset ressemblant, nombre imposé par livre, tête de liste. Avec plus de livres, ces règles auraient ajouté **autant de bruit, sinon plus**. Pour les 55 autres : probable, non mesuré.

## Existait-il mieux ?
| Question | Mauvais passages | Bon texte déjà reçu | Bon texte possédé, non relié | Source absente utile | Vrai manque ? |
|---|---|---|---|---|---|
| Q01 | 38 | mughni 2:54, umm 55:894 | fatawa 21:416, ilam 2:131 | فتح الباري ; عمدة القاري (hdith.com, h/323) : explication, pas une règle nouvelle | non |
| Q03 | 19 | bidayamujtahid 5:21, mughni 8:11, mughni 8:20, mabsut 3:62 | muslim 1154a, nasai 2322, zadmaad 2:102, fatawa 25:151 | تحفة الأحوذي ; التلخيص الحبير (hdith.com, h/97471) | non |
| Q04 | 35 | malik 345, bidayamujtahid 2:137, umm 3:326, mabsut 1:238, umm 3:320, mabsut 1:239 | fatawa 24:158, muhalla 1:1376 | chapitres de la prière d'al-Mughni (parties 3 à 5) ; كشاف القناع | oui, pour l'école hanbalite |
| Q05 | 15 | bidayamujtahid 5:26, mughni 8:106, mabsut 3:137, umm 11:42 | qurtubi 3:1201, tabari 2:185 | avis d'une académie de fiqh sur les traitements modernes | oui, pour injections et inhalateurs |
| Q12 | 25 | nukhba 6, ibnsalah 333 | muwafaqat 4:124, muwafaqat 4:211, fatawa 20:9 | فتح الباري 7:471 (hdith.com, h/6287) : récit de Banu Qurayza | non |
| Q13 | 11 | sadi 3:7, bidayamujtahid 1:7 | fatawa 13:490, fatawa 13:449, muwafaqat 2:68 | un ouvrage de sciences du Coran sur la traduction | oui, pour les règles de traduction |
| Q14 | 13 | sadi 3:7, bidayamujtahid 1:3, bidayamujtahid 1:4, umm 20:254 | muwafaqat 3:413, muwafaqat 3:93, risalashafii 7:16 | روضة الناظر | non |
| Q15 | 18 | bidayamujtahid 11:40, bidayamujtahid 11:41, mughni 12:37, mabsut 13:9 | zadmaad 5:1236, ilam 2:141, fatawa 20:576 | avis d'une académie de fiqh sur la vente à distance | oui, pour la vente en ligne actuelle |

## Limites
- Rapprochement fait par question, pas passage par passage.
- Un « vrai manque » porte sur un **point** de la question (injections, vente en ligne, école hanbalite), pas sur la présence du mauvais passage.
- Autre narration du même hadith : utile pour Q03 (Muslim 1154, an-Nasa'i 2322), déjà dans la bibliothèque.
- Rien ici ne prouve qu'un livre en plus aurait corrigé la réponse.

Détail des 174 : `docs/qualite/v10/passages.csv` et `.json`.
