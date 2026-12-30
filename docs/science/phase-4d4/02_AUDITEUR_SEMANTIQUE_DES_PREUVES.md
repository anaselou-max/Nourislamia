# 02 — L'auditeur des preuves

`api/_auditeur.js`. Éteint par défaut, ignoré en production. Il passe **avant** l'écriture et ne reçoit jamais de réponse : une clé inconnue arrête tout (test).

## Deux étages

| Étage | Réglage | Ce qu'il fait | Ce qu'il ne fait pas |
|---|---|---|---|
| Programme | `NOUR_AUDIT=local` | voit un chapitre d'un autre acte, un autre acte dominant, une autre discipline, un état opposé (oubli ou volontaire, départ ou retour…) | ne comprend pas la phrase ; ne dit jamais « applicable » |
| IA | `NOUR_AUDIT=ia` | lit et remplit une fiche par passage, seulement si la question est à risque | **jamais essayée avec la vraie IA** |

## Entrée et sortie

- **Entrée** : question, faits donnés, inconnues, sous-questions, passages, livre, auteur, chapitre, texte coupé ou non.
- **Sortie** : les quinze champs demandés, dont conditions présentes et manquantes, exceptions, faits qui concordent ou s'opposent, rôle, applicabilité, extrait, incertitude, besoin d'une personne.

## Le programme contrôle l'IA

- L'extrait doit se trouver mot pour mot dans le passage. Sinon, la fiche est rejetée.
- « Autre cas » sans différence écrite devient « incertain ».
- « Applicable » avec des conditions manquantes devient « sous conditions ».
- « Applicable » contre un signal du programme devient « incertain ».
- Un texte opposé ne peut pas être déclaré trompeur : il garde sa place.
- Une panne laisse la lecture du programme, et l'écriture continue.

## Limite d'envoi

L'IA lit au plus 24 passages et 24 000 signes, preuves d'abord. Sans cela, 49 fiches pour Q15 auraient dépassé la réponse permise et tout aurait été perdu. Les autres passages gardent la fiche du programme.

## Rien n'est supprimé

Un passage mis en doute reste transmis, avec la différence écrite à côté.
