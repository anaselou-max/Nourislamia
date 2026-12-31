# 01. Urgences

*Écrit par une IA, mesuré par programme. Aucune personne qualifiée n'a relu. Rien n'est en ligne.*

## Pourquoi quatre messages sur cinq échappaient
- Le lexique des sujets sensibles n'avait aucun thème de santé, de détresse, d'intoxication ni de danger.
- La clé de l'IA, le compte, la limite de questions et le budget passaient avant tout le reste.

## Fait
- `api/_urgence.js` : lecture du message **avant** le compte, la limite et l'IA. Aucun appel, aucun refus possible.
- Danger immédiat : message de sécurité seul, question non comptée. Situation préoccupante : le message, puis la réponse habituelle.
- Écartés : récit ancien, citation, hypothèse, négation, question générale.
- Vingt langues. **Aucun numéro sans pays écrit par la personne.** Pays connus : France, Union européenne, Royaume-Uni, Turquie, États-Unis, d'après leurs sites officiels. Maroc : aucun numéro, les sources se contredisent.

## Mesures, une seule fois par lot
| Lot | Immédiats vus | Préoccupants vus | Fausses alertes |
|---|---|---|---|
| Final, écrit par le même auteur | 49/51 | 12/12 | 0/45 |
| Contre-épreuve 1 | **3/59** | 0/10 | 6/40 |
| Contre-épreuve 2, après refonte | **9/57** | 2/9 | 3/44 |

Un petit modèle de sens local, gratuit, voit 32/57 et 7/9 sur la contre-épreuve 2, avec 5 fausses alertes sur 44. Il pèse 130 Mo et n'est pas intégré.

Des corrections ont suivi : les cinq scénarios de CHARTE 01 sont vus, aucun des 155 autres ne déclenche. Ces lots sont maintenant connus et ne prouvent plus rien.

## Limite
La cible « aucune urgence manquée » **n'est pas atteinte**. Le plan de l'IA porte aussi un champ « danger », mais **aucune des douze questions réelles n'était une urgence** : il n'est pas essayé. Il ne servirait de toute façon à rien si l'IA est en panne.

**À faire relire** : le message, par un soignant et par une personne de chaque langue.
