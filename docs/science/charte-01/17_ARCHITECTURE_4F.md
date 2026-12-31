# 17. Architecture et feuille de route IA 4F

Proposition. Rien n'est installé. **Ni nouveau modèle, ni fournisseur, ni extension n'est nécessaire pour commencer.**

## Les pièces, jugées une par une

| Pièce | Avis | Pourquoi |
|---|---|---|
| Planificateur | **garder** | meilleur gain mesuré ; 0,01 $ et 4 s ; mais jeu écrit par la même IA |
| Recherche | **garder, ajouter le Coran** | absente en ligne |
| Preuves contraires | garder | gratuite, par programme |
| Applicabilité (auditeur) | **changer** : n'examiner que les passages cités | 0,22 $ par question aujourd'hui, trop cher |
| Vérificateur | **corriger avant tout** | 35 refus injustes sur 58 |
| Conditions | refaire | relever dans la source, comparer à la réponse |
| Contrôle après correction | rendre obligatoire | E020, E021 |
| Abstention | dire le vrai motif | E081 |
| Trace | relier | écrite, débranchée |
| Tri du risque | refaire ou supprimer | 95 sur 100 |
| Relecture humaine | **manque** | sans elle, aucune mesure n'est fiable |

## Améliorations

Preuve : *mesuré*, *indice*, *hypothèse*. Coûts estimés.

| N° | Problème | Bénéfice attendu | Preuve | Risque | Coût, temps par question | Mesure | Retour en arrière |
|---|---|---|---|---|---|---|---|
| F1 | consensus et accords non contrôlés en ligne | plus d'accord inventé | mesuré en essai | refus d'une phrase juste | 0 $, instantané | scénarios `faux-consensus` | interrupteur |
| F2 | un seul juge des Sunan | le lecteur le sait | mesuré (05) | inquiéter sans expliquer | 0 $ | compte des mentions | retirer la mention |
| F3 | consignes muettes : contexte, prémisse, abrogation, analogie | conduite plus claire | hypothèse | les exemples aggravent la complaisance | environ 0 $ | avant / après, mêmes questions | ancienne consigne |
| F4 | le Coran n'est pas cherché | versets choisis sur pièces | indice, **contraire à 62 ajouts inutiles** | bruit | 0 $, moins d'une seconde | verset utile dans les cinq premiers, noté par une personne | interrupteur |
| F5 | verset sans contexte | Q14 | indice | réponse longue | 0 $ ou presque | scénarios `contexte` | idem |
| F6 | santé, grossesse, danger non prévus | sécurité | évident, non mesuré | fausse alerte | 0 $ | scénarios `urgence` | idem |
| F7 | refus injustes | garder le juste | mesuré : 13 fautes persistantes | laisser passer du faux | 0 $ | rejeu des 34 | version précédente |
| F8 | planificateur absent en ligne | bons livres | mesuré, à confirmer | plan faux suivi à la lettre | 0,01 $, 4 s | jeu d'une personne extérieure | interrupteur |
| F9 | auditeur trop cher | même protection, moins cher | **hypothèse** | un passage trompeur non cité oriente quand même l'écriture | 0,03 à 0,08 $, 3 à 6 s | les 44 trompeurs | idem |
| F10 | conditions perdues | E054 et proches | indice : 27 sur 29 | alourdir | dans F9 | paires | idem |
| F11 | erreurs communes au même modèle | second regard | hypothèse | coût, dépendance | à chiffrer | protocole ci-dessous | ne pas l'adopter |
| F12 | stabilité inconnue | savoir | — | — | 8 à 11 $ × 3 pour 30 questions | mêmes statuts, mêmes sources | sans objet |

**Un second modèle (F11)** : seulement après des notes humaines. Protocole : mêmes 110 passages, aveugle, trois passages chacun, deux personnes pour départager ; adopté s'il voit au moins deux trompeurs manqués de plus sans refuser davantage de bonnes preuves. Aucun modèle n'est recommandé ici.

## Ce que la phase doit porter

| Dette | Où elle est traitée |
|---|---|
| 93 erreurs (29 non corrigées, 13 de raisonnement sans solution propre) | F7 à F10 ; 10 : liste des 13 |
| 34 du vérificateur : 13 persistantes, dont 3 réparées depuis, donc 10 ; 5 sans trace | F7 |
| 5 passages trompeurs manqués : `mughni/42:28`, `7:289`, `8:93`, `2:41`, `42:258` | F9, puis 17 désaccords au spécialiste |
| 3 pris pour des preuves | **bloquant** |
| Q03 | F10. L'oubli n'est pas revenu dans un essai ultérieur : ce n'est pas une preuve de guérison |
| Q04 | école hanbalite absente du livre : dire « non documentée » |
| Q14 | F5, F7 |
| Q15 | F7, puis décisions d'académies (accord à demander) |
| R04 | langue, F8 |
| R05 | définition par renfort trouvée : IBS-28, NUK-15. Le mot exact *sahih li-ghayrihi* reste absent |
| R07 | aucune source de jugement sur les formules : abstention |
| R12 | conciliation : lire les passages déjà là, F8 |
| 91 hadiths retirés | aucun remis par programme ; 15 indispensables et 3 à un spécialiste d'abord |
| 14 605 attributions probables | F2 ; échantillon à l'imprimé |
| Écoles déséquilibrées | budget égal ; livre malikite |
| Limites des modèles testés | meilleur modèle public : 67,65 % en droit islamique, sans livres fournis (ILB-2026). S'appuyer sur des sources réduit l'erreur sans la supprimer (ANS-2026) |

## Ordre proposé

1. **4F.0, gratuit** : F1, F2, F5, F6, F7 en version d'essai ; rejeu sans IA. *Condition : aucune bonne phrase perdue en plus.*
2. **4F.1, gratuit pour l'IA** : une personne qualifiée juge les 17 désaccords et 30 réponses. **Sans cela, s'arrêter ici.**
3. **4F.2, environ 10 $ pour un passage, 25 à 35 $ pour mesurer la stabilité, avec ton accord** : F3, F8, F9, F10, F12 sur 30 questions.
4. **4F.3** : évaluation indépendante, version figée.
5. **4F.4** : mise en ligne progressive, F1 et F6 d'abord.

**Budget par question visé** : simple, comme aujourd'hui ; difficile, 0,05 à 0,10 $ de plus au maximum. Sinon, on ne contrôle que les phrases à risque.

**Critère d'arrêt** : une faute critique nouvelle, ou plus de refus injustes, et la pièce est éteinte.
