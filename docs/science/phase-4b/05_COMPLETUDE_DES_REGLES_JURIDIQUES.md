# 05 — Une règle et ses conditions

`api/_conditions.js` construit, pour chaque règle de la réponse, une fiche de 18 champs : `rule_id`, `subject`, `ruling`, `source_ids`, `passage_ids`, `scholar`, `school`, `legal_scope`, `applicability`, `prerequisites`, `conditions`, `exceptions`, `time_limits`, `relevant_context`, `opposing_views`, `dependencies`, `verification_status`, `missing_information`.

## Ce que le programme distingue
| Distinction | État |
|---|---|
| règle générale, condition, condition de validité, exception, limite de temps | reconnues par des tournures arabes (إلا، ما لم، حتى، قبل، بشرط، لا يصح إلا…) |
| divergence, avis rapporté, avis de l'auteur, attribution incertaine | par les outils des phases précédentes (`_attributions.js`, `_moteur.js`) |
| **empêchement, dispense** | **non distingués** : vus au mieux comme une condition ou une exception |

Un champ que le programme ne sait pas remplir reste « non précisé ». Il n'est jamais deviné.

## Le contrôle
1. Le programme situe les mots montrés comme preuve et lit la limite écrite juste à côté.
2. Il lit aussi l'autre livre de la même école, s'il a été reçu : c'est ce qui manquait en Q03.
3. Si la réponse n'en parle pas, elle est renvoyée une fois à la correction. Si cela ne suffit pas, le lecteur lit un avertissement, dans sa langue.

## Précision
Sur les 20 réponses de la 4A : 83 règles, 3 alertes. À ma lecture, une est fausse (Q09), une sans doute fausse (Q03, al-Umm 55:970) et une discutable (Q20). L'alerte utile de Q03 n'apparaît qu'avec al-Mabsut 3:62, maintenant reçu.

Le programme **reconnaît des mots**. Il ne comprend pas une condition dite autrement, ou trois pages plus loin.
