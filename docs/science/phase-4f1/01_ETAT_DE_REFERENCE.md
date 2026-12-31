# 01. État de référence des moteurs

*Écrit par une IA, mesuré par programme. Aucune personne qualifiée n'a relu. Rien n'est en ligne.*

| | A. En ligne | B. Essai 4E | C. Écrit, éteint | 4F.1 |
|---|---|---|---|---|
| Choix des versets | l'IA, cinq au plus, de mémoire | l'IA, dans son plan | | cherchés dans le mushaf ; ceux de l'IA gardés et signalés |
| Contrôle | le numéro existe | le numéro existe | | texte comparé à la lettre |
| Citation du lecteur | non | non | | dix états |
| Contexte | non | tafsir du verset | étiquette « proche, à vérifier » | voisins nécessaires |
| Livres des écoles | aucun | oui | suites de pages (`NOUR_PREUVES`) | inchangé |
| Auditeur | non | non | `NOUR_AUDIT` | inchangé |

La recherche dans le texte existait déjà, mais seulement dans l'Espace Imam.

**D. Règles de la charte (R-01 à R-08, Coran)**

| Règle | En ligne | Avec 4F.1 |
|---|---|---|
| R-02 texte jamais écrit par l'IA | imposée | inchangée |
| R-03 chercher dans le Coran | absente | **faite, en essai** |
| R-04 ce qui entoure le verset | absente | **en partie, en essai** : voisins, bornes, liens |
| R-01, R-05, R-06, R-07, R-08 | absentes, consigne ou partielles | inchangées |

Les 58 autres règles ne sont pas touchées. La charte reste un document de travail, sans validation.

## Protections gardées
- La branche part de `main` ; l'ancien moteur d'essai a été ajouté dessus, jamais l'inverse.
- `tests/protections.test.mjs` contrôle : les 91 hadiths exclus restent dehors, aucun nom de juge dans `assets/corpus`, fichiers publics des versions A et B identiques octet pour octet, faux consensus absents.
- L'ancien moteur apporte aussi quelques messages d'étape à l'écran (`index.html`, `theme.css`). Ils datent de 4E ; 4F.1 ne change aucun écran.

## Le test d'export
La vraie cause : les dépendances n'étaient pas installées. `api/pdf.js` ne se chargeait pas, et trois tests placés après n'étaient jamais comptés. D'où **280 avec un échec, contre 283 sur 283** après `npm ci`. Aucun test n'a été affaibli.

Aujourd'hui : **728 tests sur 728**.
