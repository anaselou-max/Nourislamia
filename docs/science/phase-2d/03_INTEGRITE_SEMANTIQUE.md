# 03 — Intégrité du sens

**Ce document décrit des fonctions écrites pendant la phase 2D. Elles n'étaient pas dans la version des six essais réels.**

## Le défaut

Dans R10 et R12 (phase 2C), rien n'avait été inventé. Le contrôle avait retiré une phrase, et la suivante s'était mise à parler d'autre chose : le jugement d'un hadith était passé à un autre, et « je ne l'ai pas trouvé » visait un hadith affiché juste au-dessus.

## Ce que fait maintenant le moteur

1. **Relier.** Avant tout retrait, chaque phrase reçoit un numéro et la liste des phrases dont elle dépend (`api/_integrite.js`).
2. **Retirer par blocs.** Une phrase retirée emporte celles qui perdraient leur sens. Une phrase qui se tient seule reste ; seul son « toutefois » devenu faux est enlevé.
3. **Signaler.** Si une condition ou une exception est retirée, la règle qu'elle limitait porte une note : il manque une précision.
4. **Relire le résultat.** Le texte final est comparé au texte d'avant : renvois, négations, conditions, exceptions, personnes, écoles, repères, degrés.
5. **Relire l'affichage.** Une phrase coupée par la mise en forme part, avec ce qui en dépend.
6. **S'abstenir.** Après quatre passages sans texte cohérent, rien de l'ancienne version n'est publié : seule la limite est dite.

Le PDF part du même texte que l'écran ; un test compare les deux.

## Fiche d'une affirmation

`registre()` rend les vingt champs demandés, de `claim_id` à `model_version`. Le registre existe seulement dans la trace d'une version d'essai. Il n'est ni gardé ni montré au lecteur.

| Champ | D'où il vient | Limite |
|---|---|---|
| `claim_text`, `source_ids`, `passage_ids` | texte et repères | exact |
| `subject_id`, `dependencies` | liens entre phrases | estimé par programme, complété par la seconde lecture |
| `scholar`, `school`, `narrator` | noms reconnus | vide si le nom n'est pas dans nos listes |
| `scope`, `conditions`, `exceptions` | mots de la phrase et liens | estimé |
| `contradictions` | seconde lecture | vide si elle ne signale rien |
| `verification_status` | contrôle | n'est jamais une validation humaine |

## Traduction d'une réponse

Une traduction qui perd un repère, une personne, une école ou une négation n'est pas montrée. Un écart plus fin (« certains » devenu « tous ») est seulement signalé : le programme se trompe trop souvent sur ces nuances pour bloquer. Actif avec la V3 seulement.

## Limite principale

Le programme ne comprend pas le texte : il suit des liens et des signes. Le chiffre à retenir est celui des phrases qu'il n'avait jamais vues, dans `05_TESTS_DES_CONTRESENS.md`.

## Ajouté après les six essais

- Un savant, une école ou un recueil nommé dans le passage cité n'est plus refusé.
- Une phrase sans repère est acceptée si le second lecteur montre, mot pour mot, une source de la réponse qui nomme la même personne.
- « Insuffisamment documentée » n'est plus lue comme un avis de l'école.
- « Il n'y a pas accord » peut se prouver par une divergence. « Aucun savant ne conteste » reste refusé.
- Un tableau dont toutes les lignes partent disparaît avec son titre.
- Une réponse dont le cœur est retiré est signalée comme défaut important.

Chaque règle a son test, avec la vraie phrase et une phrase fausse voisine. **Aucune n'a été essayée avec la vraie IA.**
