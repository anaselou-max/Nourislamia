# 01 — Causes des erreurs
> Évaluation préliminaire faite par une IA. **Aucune validation humaine.**

## Comment c'est compté
- Une ligne = un défaut **visible dans une réponse réelle**. 70 réponses : V2 (14), 2C (14), 2D (6), 3A (4), 3B (4), 4A (20), 4C (8), plus trois reprises de la V2, marquées *.
- Même question, même défaut, plusieurs essais : **une seule ligne**. Total : **93**.
- Une cause principale par ligne : les pourcentages font 100 %. Les causes en plus sont à part, jamais ajoutées au total.
- Les 174 mauvais passages (document 02) ne sont pas dans ce total : un mauvais passage reçu n'est pas une erreur dans la réponse.
- « Démontrée » : la trace technique montre le mécanisme (82). « Probable » : déduite (11).

## Par cause
| Code | Cause | Principale | % | En plus |
|---|---|---|---|---|
| A | ouvrage absent | 5 | 5,4 | 3 |
| B | ouvrage présent mais incomplet | 1 | 1,1 | 0 |
| C | ouvrage présent, inaccessible à l'IA | 13 | 14,0 | 1 |
| D | passage présent, non retrouvé | 16 | 17,2 | 1 |
| E | passage retrouvé, non transmis | 2 | 2,2 | 0 |
| F | commentaire scientifique manquant | 0 | 0,0 | 2 |
| G | ouvrage méthodologique manquant | 3 | 3,2 | 0 |
| H | preuve contraire absente du dossier | 0 | 0,0 | 3 |
| I | mauvaise compréhension linguistique | 2 | 2,2 | 0 |
| J | erreur de raisonnement de l'IA | 13 | 14,0 | 1 |
| K | erreur introduite par le vérificateur | 34 | 36,6 | 1 |
| L | contexte insuffisant | 1 | 1,1 | 1 |
| M | validation humaine nécessaire | 0 | 0,0 | 4 |
| N | indéterminée | 0 | 0,0 | 0 |
| T | défaut technique, hors de la liste demandée | 3 | 3,2 | 0 |

17 lignes ont plusieurs causes : E+L (1), C+F (1), G+A (3), A+M (4), D+C (1), C+H (3), D+K (1), C+D (1), A+F (1), I+J (1).

## Par famille
| Famille | Codes | Nombre | % | Sans les fautes mineures (66) | Critiques (3) |
|---|---|---|---|---|---|
| vérificateur | K | 34 | 36,6 | 29 | 2 |
| recherche et transmission | D E L | 19 | 20,4 | 16 | 1 |
| livre présent, fermé à l’IA | C | 13 | 14,0 | 12 | 0 |
| raisonnement et langue | I J | 15 | 16,1 | 3 | 0 |
| absence documentaire réelle | A B F G H | 9 | 9,7 | 6 | 0 |
| technique ou indéterminée | M N T | 3 | 3,2 | 0 | 0 |

## Par essai
Une ligne vue dans deux essais compte dans chacun : ne pas additionner les colonnes.

| Famille | V2 | 2C | 2D | 3A | 3B | 4A | 4C |
|---|---|---|---|---|---|---|---|
| vérificateur | 5 | 4 | 4 | 3 | 1 | 15 | 6 |
| recherche et transmission | 2 | 2 | 2 | 0 | 4 | 8 | 1 |
| livre présent, fermé à l’IA | 8 | 0 | 2 | 0 | 1 | 2 | 1 |
| raisonnement et langue | 3 | 2 | 0 | 2 | 2 | 5 | 1 |
| absence documentaire réelle | 0 | 2 | 1 | 0 | 0 | 6 | 3 |
| technique ou indéterminée | 1 | 0 | 1 | 0 | 0 | 1 | 1 |

## Ce que les chiffres ne disent pas
- **Biais contre l'hypothèse.** Une IA voit mal ce qu'elle ne connaît pas : un avis absent de tous nos livres peut manquer sans être remarqué. La part documentaire est donc un **minimum**.
- **Biais pour l'hypothèse.** Un livre fermé se voit tout de suite dans les traces ; une faute de raisonnement discrète, non.
- **Effet de masque.** Le vérificateur abîme des réponses avant qu'on puisse juger le reste. Sans lui, l'absence documentaire passe de 9,7 % à 15 % (9 sur 59).
- Plusieurs causes « livre fermé » datent de la V2 : le Muwatta', Bidayat al-Mujtahid, la Nukhba et Ibn as-Salah ont été ouverts ensuite. **Sept** restent vraies.
- Les corrections de la 4B et de la 4C ne sont pas toutes essayées : « corrigé » veut dire corrigé dans le code.

## Une correction de nos rapports passés
La 4A disait le repère Irak / Égypte absent de tous nos livres (Q11). **C'est faux** : il est dans `ilam 4:557`, `muhalla 6:700` et `fatawa 35:337`, trois livres que l'IA ne lit pas.

Registre complet : `docs/qualite/v10/erreurs.csv` et `.json`.
