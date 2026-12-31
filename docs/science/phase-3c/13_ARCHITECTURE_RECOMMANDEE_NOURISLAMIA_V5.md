# 13 — Architecture recommandée, NourIslamia V5

**Proposition, à essayer avant toute mise en ligne.** Rien de ceci n'est actif en production.

```
question
  → plan de l'IA (un appel, 0,01 $, 4 s) : sous-questions, mots arabes, sujet récent ou non
  → recherche par mots, sans seuil, sur les recherches principales du plan
  → [option éteinte] BGE-M3, fondu avec les mots
  → conditions, exceptions, avis opposé : cherchés à part
  → contrôle : il annote chaque passage, il ne supprime plus seul
  → rédaction, puis vérification phrase par phrase (déjà en place)
  → relecture humaine : le Conseil
```

| Pièce | Décision | Pourquoi |
|---|---|---|
| Planificateur | **à intégrer**, après un essai sur des réponses entières | de 16 % à 99 % sur ce jeu |
| Recherche par mots | **garder** ; elle suffit une fois le plan fait | simple, gratuite, aucun modèle à héberger |
| BGE-M3 | **garder éteint** | aucun gain prouvé après le plan, avec cinq livres ni avec six ; double le temps de recherche |
| Contrôle G | **abandonner comme filtre**, garder comme annotation | perd 9 bons passages sur 90 |
| Silence par seuil de ressemblance | **abandonner** | aucun seuil ne sépare les questions sans réponse |
| « Sujet récent » du plan | **garder** | 10 sur 10 ; ne couvre pas les sujets anciens |
| Mots du lecteur cherchés sans plan | **abandonner** comme voie principale | 84 % d'échec |
| Dictionnaire, graphe | garder, ne plus les agrandir pour la recherche | le plan fait mieux sur ce jeu |
| Reclasseurs | rester éteints | dégradaient en 3B |
| Contrôle logique | rester éteint | 17 fautes sur 26 où rien n'est comparé |
| Attributions | indice pour le relecteur seulement | environ une erreur sur vingt |

## Si l'IA tombe en panne
Sans plan, la recherche redevient faible. Deux choix honnêtes : le dire au lecteur, ou garder BGE-M3 en secours (60 % sans plan, contre 16 % par les mots). **C'est aujourd'hui sa meilleure raison d'exister.**

## Dans l'ordre
1. Un jeu neuf, écrit par une personne extérieure, avec des sujets anciens absents de nos livres.
2. Sur ce jeu : D contre F, et les recherches principales seules contre toutes.
3. Corriger la langue de la question de précision, puis l'essayer.
4. Vingt réponses entières avec le plan : environ 4,40 $, **avec ton accord**.
5. Les cinq dossiers de la phase 2D et les quatre du prototype, remis à une personne qualifiée.
6. Seulement ensuite, parler de mise en ligne.

## Retour en arrière
Retirer `NOUR_PLAN`, `NOUR_HYBRIDE` et `NOUR_SENS` : l'app redevient exactement celle d'avant. En production, ces réglages sont ignorés.
