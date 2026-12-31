# 11. Correspondance entre erreurs de l'IA et ouvrages
> Travail d’une IA, le 30/12/2026. **Aucune validation humaine.** Rien n’a été changé dans l’app, la base ou le moteur.

**Acheter ou ajouter des livres ne corrigera pas l'essentiel.** Sur 93 erreurs de 70 vraies réponses *[classement d'IA, phase 4D.1, repris et relu ici, non recalculé]* :

| Cause principale | Nombre | Part | Un livre de plus aide ? |
|---|---|---|---|
| Vérificateur | 34 | 36,6 % | non |
| Recherche et transmission | 19 | 20,4 % | non |
| Raisonnement et langue | 15 | 16,1 % | non |
| Livre possédé, fermé à l'IA | 13 | 14,0 % | ouvrir, pas acquérir |
| **Absence documentaire** | **9** | **9,7 %** | oui |
| Technique | 3 | 3,2 % | non |

La part documentaire est un **minimum** : une IA voit mal ce qu'elle ne connaît pas.
Des 34 fautes du vérificateur, 13 restaient après la phase 4D.3 ; 3 ont été corrigées en 4D.4, par rejeu seulement.

## Les dix questions
| Question | Source absente | Incomplète | Fermée à l'IA | Non retrouvée | Mal comprise | Altérée par le vérificateur | Personne nécessaire |
|---|---|---|---|---|---|---|---|
| **R04** jeûne, oubli | | | Malik, n° 681 (E006) | E023 | E005, langue | E001, E024, E035 | |
| **R05** termes du hadith | **« par renfort » (E025)** | | Nukhba, Ibn as-Salah (E009), ouverts depuis | E007, E031 | | E008, E026 | |
| **R07** formule sur les mères | **jugement de la formule (E027)** | | Nasa'i 3104, Ahmad 14989 (E011) | | | E010 | oui, E027 |
| **R12** boire debout | | | Zad 1:158 (E018) ; récit de Zamzam (E034) | | E039 | E021 critique, E038 | conciliation |
| **Q03** intention du jeûne | | | récit de 'A'isha (E056) | E054 critique, E055 | E057 | en partie, E054 | limite hanafite |
| **Q04** prière | | **Al-Mughni, parties 3 à 5 (E061)** | | E058, E059 | | E060 | |
| **Q05** jeûne et soins | **injections, inhalateurs (E063)** | | | E062 | | | oui, E063 |
| **Q14** portée d'un propos | | | Al-Muwafaqat 3:413-415 | | | E081 | portée de la règle |
| **Q15** vente avant possession | **vente en ligne (E086)** | | | E083, E084 | | E082, E085 | oui, E086 |
| **Q16** héritage | | | | E088 | | E087 | relire le calcul |

Codes : `docs/qualite/v10/erreurs.csv`. Pour Q14, le livre fermé a été identifié en phase 4D.3, après le classement.

## Les neuf absences réelles, et le livre qui les éclairerait
| Erreur | Question | Livre utile | Possédé ? | Sûr ? |
|---|---|---|---|---|
| E025 | R05 | Fath al-Mughith, Tadrib ar-Rawi | non | démontré : terme absent des 47 livres |
| E069 | Q07, Q08 | les mêmes | non | démontré |
| E027 | R07 | Al-Maqasid al-Hasana | non | démontré : formule absente |
| E063 | Q05 | décisions de l'Académie du fiqh | non | démontré ; autorisation nécessaire |
| E086 | Q15 | décisions de l'Académie ; normes AAOIFI | non | démontré ; autorisation nécessaire |
| E061 | Q04 | Al-Mughni complet ; Kashshaf al-Qina' | en partie | démontré |
| E074 | Q11 | Al-Majmu', Al-Minhaj | fiches | démontré |
| E079 | Q13 | Al-Itqan, Manahil al-'Irfan | non | probable |
| E092 | Q19 | un catalogue de manuscrits | non | probable |

« Démontré » porte sur l'**absence**, pas sur la correction : aucun de ces livres n'a été essayé.

## Quatre leçons
1. Un livre bien choisi peut compter : Zad al-Ma'ad a aidé R12. Il était déjà là.
2. Un livre ouvert peut ne servir à rien : pour Q15, dix passages reçus, aucun cité.
3. Plus de texte apporte plus de passages trompeurs. Ouvrir **un** livre à la fois.
4. Tant que le vérificateur retire du juste, un nouveau livre ne se voit pas dans la réponse.
