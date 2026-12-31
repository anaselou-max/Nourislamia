# CORAN 02 : le corpus protégé

31/12/2026, 0 $, **pas en ligne**. Aucun des 31 fichiers, ni la police, n'a changé d'un octet. La protection est construite autour.

## La référence
- `reference/corpus.json` : chaque fichier (chemin, taille, SHA-256), chaque verset, chaque sourate, chaque page et ligne, la police.
- D'où elle vient : l'archive officielle Hafs 3.0 du Complexe du Roi Fahd (SHA-256 `6d4b6b2b…f8f4`) et l'import initial `890798b`, **pas** les fichiers courants. Les 6 236 versets y sont identiques.
- Calcul : empreinte globale = SHA-256 des 31 fichiers mis bout à bout, de `01` à `31`. Empreinte des versets = SHA-256 des lignes `sourate:verset⇥texte↵`, en UTF-8. Les trois empreintes annoncées par CORAN 01 sont confirmées.
- 77 432 mots ; les 199 signes ۞ sont comptés à part (77 631 avec eux).

## Contrôler
| Commande (`python3 outils/coran-protection/controle.py …`) | Quand |
|---|---|
| `verifier` | à tout moment |
| `verifier --production` | exige les deux sceaux gardés dehors |
| `heberge https://…` | après une publication : fichiers réellement servis |
| `officiel <archive.zip>` | contre l'original du Complexe |

`outils/deployer.py` appelle ce contrôle avant tout envoi, essai ou production. Au moindre écart, rien ne part et rien n'est corrigé.

Essayé sur des copies en mémoire (`tests/coran-hostile/publication.py`) : lettre, voyelle, octet, signe invisible, mot supprimé, fichier ajouté ou supprimé, versets échangés, rangement, police, rendu, protection débranchée, texte et empreintes changés ensemble : **tous arrêtés**.

**Limite à connaître.** Quelqu'un qui réécrit à la fois le texte, la référence et le contrôle n'est vu que par les sceaux gardés hors du dépôt. Une version d'essai sans sceaux ne le verrait pas ; une production sans sceaux est refusée.

## La basmala
Elle était écrite à la main dans `coran-page.js` et `coran.js`. Même formule que 1:1, mais shadda et voyelle y étaient dans l'ordre inverse. Elle vient maintenant du verset 1:1 du corpus contrôlé.
- 604 pages comparées avant et après : 0 pixel d'écart, 112 ouvertures.
- Al-Fatiha : elle est le verset 1. At-Tawba : aucune. 27:30 : elle fait partie du verset. Aucune règle de numérotation n'a changé.

## Le rendu
- La conversion `lettres()` ne sert qu'à des traductions qui contiennent des lettres arabes déjà liées (ﻻ). Sur les 6 236 versets : 0 caractère concerné. Elle ne touche plus le texte arabe, qui passe par `lireTexte`.
- Une copie altérée, du réseau ou du cache, est supprimée, redemandée une fois, puis suspendue. L'appareil note le fichier et le jour, rien sur la personne. Sans contrôle possible, rien ne s'affiche.
- **Le texte exact ne prouve pas le dessin exact** : voir `CONTROLES-HUMAINS.md`.

Autres documents : `CONSERVATION.md`, `APRES-PUBLICATION.md`, `52-37/README.md`.
