# 08 — Proche ne veut pas dire applicable

**Le moteur ne fait pas encore la différence.** Sur des cas neufs, le programme reconnaît 2 passages trompeurs sur 16. Il pose une étiquette ; il ne supprime rien.

## Mesure, sans IA
| Passages signalés | 4C, connu | 4D, connu | **Jeu neuf** |
|---|---|---|---|
| Trompeurs (à signaler) | 6 / 19 | 5 / 15 | **2 / 16** |
| Hors sujet (à signaler) | 26 / 81 | 36 / 85 | 20 / 53 |
| Preuves (à laisser) | 5 / 72 | 17 / 149 | **0 / 38** |
| Utiles (à laisser) | 9 / 71 | 13 / 91 | 4 / 34 |

Le programme a été réglé sur les deux premiers jeux. Le jeu neuf (N01 à N06) a été noté **avant** la mesure. Limites : même IA pour les questions, les notes et le programme, et seul le début des passages a été lu. Ce jeu est maintenant connu. Les 52 questions réservées n'ont pas été ouvertes.

## Les douze éléments à comparer
Le sujet, la situation, l'acteur, l'acte, les conditions, les exceptions, le temps, l'intention, l'école, l'auteur, le jugement et la portée. Aujourd'hui, le programme n'en voit que trois : l'acte, la notion et la discipline.

## Les dix rôles
Preuve principale, explication complémentaire, condition, exception, contre-argument, divergence, contexte, rapprochement incertain, passage non applicable, passage trompeur.

Ces rôles sont écrits et testés dans `api/_applicabilite.js`, pour une lecture faite par l'IA :
- son avis ne compte que si elle recopie des mots du passage ;
- « trompeur » sans différence nommée devient « rapprochement incertain » ;
- les preuves contraires gardent leur place ;
- rien n'est supprimé.

**Relié à rien, jamais essayé avec la vraie IA.** C'est la piste la plus sérieuse contre les 19 passages trompeurs.

## Pourquoi les mots ne suffisent pas
« Doute après les ablutions » et « doute sur le nombre de rak'as » partagent presque tous leurs mots. La règle est pourtant inverse. Il faut lire, pas compter.

L'étiquette s'allume en essai par `NOUR_APPLICABLE=1`. Éteinte par défaut, ignorée en production.
