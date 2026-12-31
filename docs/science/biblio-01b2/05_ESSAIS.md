# Essais

## 242 contre 654
Deux branches. 654 : la branche expérimentale (60 fichiers de serveur). 242 : la branche partie du site en ligne (16 fichiers).

| | Expérimentale | Celle-ci |
|---|---|---|
| Fichiers d'essais communs | 19 fichiers, 223 essais | 19 fichiers, 242 essais |
| Moteur, Conseil, graphe, audits non publiés | 34 fichiers, 413 essais | sans objet : ce code n'est pas ici |
| BIBLIO 01B, remplacé par `attributions` | 1 fichier, 18 essais | repris et durci (35 au lieu de 16) |
| Nouveaux | 0 | 2 fichiers, 18 essais |
| **Total** | **654** | **260** |

Aucun essai du site en ligne n'a été retiré. Le moteur expérimental n'a pas été réintroduit. Version B : 260 sur 260. Version A : 222 sur 222.

## Lot final
160 hadiths jamais vus, figés avant la mesure (`tests/attributions/lot-01b2.json`), comparés à un témoin séparé : les jugements d'al-Albani de Dorar (dorar.net), lus par hdith.com.

| Classement | Retrouvés | Même sens | Contraire |
|---|---|---|---|
| Documenté (100) | 50 | 50 | 0 |
| Probable (20) | 10 | 10 | 0 |
| Avec réserve (20) | 10 | 7 | 3 |
| Retiré (20) | 8 | 3 | 5 |

- Les 5 contraires parmi les retirés confirment le retrait.
- Parmi les réserves, 2 ne sont contraires qu'en apparence (même jugement, réserve comprise) ; **ibnmajah 1852 reste ouvert** : Dorar rapporte صحيح, notre édition ضعيف لكن الشطر الأول منه صحيح.
- 82 n'ont pas été retrouvés : ce n'est ni une erreur, ni une preuve. Avec 0 sur 50, le vrai taux d'erreur peut encore atteindre environ 6 %.
- La première mesure était fausse (limite du site témoin atteinte) ; elle a été refaite.

## Mesures finales

| | Résultat |
|---|---|
| Faux noms visibles | 0 sur 65 482 lignes |
| Réserves affichées sans mention | 0 connue |
| Probables affichées comme certaines | 0 |
| Inconnus changés en certains | 0 |
| Faux accords | 0 dans les degrés ; 1 187 hadiths disent « L'un d'eux va dans un autre sens » |
| Régression | aucune vue |

Ces zéros comparent l'app à notre registre. Ils ne prouvent pas que le registre est juste.
