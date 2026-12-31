# Essai réel des douze plans : protocole figé avant tout appel

- **Autorisé** : 12 appels, 0,50 $ au plus en tout, reprises et échecs compris. Aucune réponse religieuse.
- **Modèle** : celui de l'app (`api/_ia.js`). **Tarifs** relus le 31/12/2026 : entrée 2 $, écriture en cache 2,50 $, sortie 10 $ par million de jetons.
- **Bornes** : question de 1 500 caractères au plus, 2 000 jetons écrits au plus. Coût maximal d'un appel : 0,036 $ ; 0,04 $ réservés avant chacun. Douze appels au maximum tiennent sous 0,48 $.
- **Arrêt** : reste inférieur à 0,04 $, coût non rendu (compté au maximum), refus du serveur.
- **Envoyé à l'IA** : le champ `q` de `questions.json`, rien d'autre. `attendus.json` n'est jamais envoyé.
- **Aucune reprise pour améliorer un résultat.** Un seul appel par question. Un plan coupé ou refusé compte comme un échec.
- Le solde ne peut pas être lu gratuitement : non vérifié.

## Mesures
| | Façon de chercher |
|---|---|
| A | la question seule, moteur 4F.1 |
| B | l'ancien plan, s'il existe déjà (deux questions), sans ses numéros |
| C | le nouveau plan, sans aucun numéro : seulement ses mots, relus dans le mushaf |
| D | C, plus les références proposées par l'IA qui existent |
| E | D, plus le contexte |

Verset **indispensable**, **utile** ou **hors liste** : listes écrites avant. Hors liste compte comme hors sujet dans le chiffre principal, même s'il se défend après coup.

## Critères écrits avant (repris de 4F.1)
1. Au moins 70 % des versets indispensables trouvés sans numéro (C).
2. Aucune expression absente du mushaf acceptée.
3. Moins de 10 % de versets hors liste (C).

Règles de sélection de C figées : `REGLES` et `versetsDuPlan` dans `api/_plan4f2.js`, au commit de ce protocole. Un réglage fait ensuite sera présenté à part, jamais à la place.

Douze questions ne prouvent rien de général. Attendus écrits par IA : évaluation interne.
