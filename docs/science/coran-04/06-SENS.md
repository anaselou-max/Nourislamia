# Garder le sens après un retrait (mission 7)

**Aujourd'hui, en ligne, rien ne le fait** : quand une ligne est retirée, la ligne suivante reste telle quelle, même si elle en dépendait.

Prototype : `outils/coran-citations/prototype/coherence.mjs`. Il cherche ce qui dépend d'une ligne retirée (condition, exception, opposition, conclusion, « cet avis », « ce récit », titre, liste, tableau, résumé), dans les 20 langues. La ligne dépendante est **suspendue** ou **signalée** ; le reste est gardé.

## Deux mesures très différentes
| | Réponses encore trompeuses | Lignes saines perdues |
|---|---|---|
| Lot fabriqué, 80 cas, sans contrôle | 65 | |
| Lot fabriqué, avec contrôle | **1** | 0 |
| Vraies anciennes réponses, 70 retraits, première version | **20** | 5 |
| Vraies anciennes réponses, 70 autres, version corrigée | **6** | 6 |

Le lot fabriqué est flatteur : la même IA a écrit les règles et les cas. **Le chiffre à retenir est le dernier : 6 dépendances manquées sur 70**, jugées par l'IA, sans relecture humaine. Le détail est dans `coherence-vraies-reponses.csv`.

Les 140 retraits sont **simulés** sur 16 réponses des questions R10, R12, Q03, Q04, Q14 et Q15. Aucune question réservée n'a été ouverte.

## Ce que les vraies réponses ont montré
- **Q04** : « Il l'explique ainsi : cette décision annule… » reste après le retrait de la précision qu'elle explique.
- **Q03** : une citation perd la phrase qui disait qu'on l'invoque **en sens inverse**.
- **Q14** : un titre finissant par deux-points est suivi de « Je n'ai pas trouvé ».
- **Q15** : « elle est exigée » sans savoir de quoi on parle.
- **R10** : « Pour trancher entre ces deux lectures : » puis plus rien.
- **R12** : une conclusion résume un passage retiré.

## Limites
Un programme repère des mots de liaison, pas un raisonnement. Une dépendance sans mot de liaison lui échappe. En cas de doute, il suspend. **Ce n'est pas assez sûr pour être mis en ligne seul.**
