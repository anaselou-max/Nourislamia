# 03 — Le raisonnement, étape par étape

> Évaluation préliminaire réalisée par une IA. **Aucune validation humaine.**

Ce document juge ce que l'app produit (plan, passages, phrases). Il ne prétend pas montrer le raisonnement intérieur du modèle.

## Où une réponse se gagne ou se perd
| Étape | Constat sur les 20 | Preuve |
|---|---|---|
| Planificateur | **bon 20 fois sur 20** : question comprise, bons livres nommés | Q04 : ses mots « بدا له أن يرجع » sont exactement ceux d'al-Mabsut 1:238 |
| Recherche | **insuffisante 5 fois** (Q01, Q03, Q04, Q15 et, moins gravement, Q05) | 15 passages décisifs possédés, jamais envoyés à l'IA |
| Rédaction | bonne : 17 brouillons réussis, 3 partiels, aucune invention vue | [01](01_RESULTATS_20_REPONSES_COMPLETES.md) |
| Vérificateur | **abîme plus qu'il ne protège sur ce jeu** : 35 refus à tort, 9 justifiés sur 58 | [notes.json](../../qualite/v6/notes.json) |
| Réponse finale | 11 réussies, 8 partielles, 1 échec critique | |

**Six brouillons réussis sont devenus partiels à cause du contrôle** : Q01, Q09, Q11, Q12, Q13, Q14.

## Les quinze passages manqués
Mesure gratuite : j'ai cherché avec les mots que le plan avait écrits, mais dans le livre qu'il avait nommé.

| Question | Passage | Rang obtenu |
|---|---|---|
| Q01 | al-Umm 74:162 · 1:37 | 1 · 2 |
| Q01 | al-Mughni 1:150 · 42:257 | 2 · 5 |
| Q01 | al-Mabsut 1:78 | 27 |
| Q03 | **al-Mabsut 3:62** (faute critique) | 13 |
| Q03 | al-Mughni 8:20 · 8:11 | 2 · 4 |
| Q04 | al-Mabsut 1:238 | 3 |
| Q04 | al-Umm 3:320 | 5 |
| Q05 | al-Mughni 8:106 | 1 |
| Q15 | al-Mughni 13:158 · 13:159 | 1 · 7 |
| Q15 | al-Umm 55:552 | 2 |
| Q16 | al-Mughni 33:48 | au-delà de 60 |

**12 sur 15 sont dans les sept premiers.** Ce ne sont donc pas les mots qui manquent : l'app n'ouvre pas les livres que son propre plan demande. Les sous-questions de fiqh ne cherchent que dans Bidayat al-Mujtahid et le Muwatta' ; les livres d'école ne sont ouverts que pour une question classée « avis d'écoles », avec un seul passage prévu par livre (`api/_moteur.js:139`).

Cela corrige aussi la phase 3C : les « 89 passages retrouvés sur 90 » étaient mesurés en cherchant partout. Dans l'app réelle, cette recherche n'est pas branchée ainsi.

## Raisonnements bien menés
- **Fausses prémisses refusées** : Q10 (« toutes les écoles sont d'accord ») et Q20 (« un hadith authentique n'a jamais plusieurs lectures »).
- **Calcul refusé** : Q16 ne partage rien avant d'avoir la liste des proches, les dettes et le testament.
- **Absence bien dite** : Q19, « cela ne suffit pas à prouver qu'il n'existe pas ».
- **Prudence médicale** : Q05 commence par « N'arrêtez pas et ne modifiez pas votre traitement de vous-même ».

## Raisonnements cassés
| | Ce que le lecteur voit |
|---|---|
| Q11 | « je n'ai pas trouvé » à la question sur l'école, puis un exemple qui y répond |
| Q13 | jamais de « non » clair |
| Q14 | commence par « La méthode », sans réponse |
| Q01, Q12 | la règle générale est absente, seuls restent des exemples |
