# 12 — Décision

| Option | Avis | Raison |
|---|---|---|
| A. Dans le planificateur | non | il ne voit pas encore les passages |
| B. Au début de la rédaction | non | la même IA justifierait sa réponse |
| C. Seconde lecture générale | non | coût à chaque question |
| D. Vérificateur local par le sens | non | instable, 1 Go de mémoire |
| E. IA pour les cas à risque | oui, à essayer | seule piste pour les 11 trompeurs restants |
| **F. Programme pour tous, IA pour les cas à risque** | **retenue** | gratuit d'abord, payant seulement si nécessaire |

**À risque** : sujet sensible, passages d'un autre cas, situation personnelle avec des inconnues, sujet que les livres anciens ne nomment pas.

## Réglages

| Réglage | Effet | Défaut |
|---|---|---|
| `NOUR_AUDIT=local` | programme | éteint |
| `NOUR_AUDIT=ia` | programme, puis IA si risque | éteint |
| `NOUR_PREUVES=1` | page sautée ; pages presque aussi pertinentes d’un livre nommé, et celles qui les précèdent | éteint |
| `NOUR_LIVRES=muwafaqat,risalashafii` | les deux livres | éteint |
| `NOUR_CONTROLE=4d3` | retour au contrôle précédent | contrôle 4D.4 en essai |

Tout est ignoré en production. Avec `NOUR_AUDIT=ia`, une question à risque compte un appel de plus.

## Limite connue

Le risque est repéré par programme. Une question dont tous les trompeurs échappent au programme peut ne pas être signalée : c'est le point faible de cette option.
