# AGENTS 03 — comparer trois moteurs avec la vraie IA (préparé, NON lancé)

> **Mise à jour CORAN 04H (02/01/2027)** : le programme à trois moteurs existe et tourne avec une fausse IA (`outils/coran-04h/essai-prive.mjs`). Moteurs, budget et arrêts à jour : `docs/science/coran-04h/04-ESSAI-REEL.md`. Toujours non lancé.

02/01/2027. 0 $ dépensé. Rien ne part sans un accord écrit, un plafond et la clé. Les 52 questions réservées restent fermées.

**Question posée** : une seule IA, aidée de contrôles gratuits, garde-t-elle mieux les conditions, exceptions et négations que le moteur en ligne, sans abîmer ses réponses ?

## Les trois moteurs
| | Ce qui part à l'IA | Contrôles du raisonnement | Appels |
|---|---|---|---|
| **A** | le moteur en ligne, tel quel | aucun | 2 |
| **B** | A + la consigne des liens (`consigne-v2.txt` de 04D) | liens déclarés, sans contrôle derrière | 2 |
| **C** | B + le plan de recherche enrichi (4F.2) | liens vérifiés et règles gratuites (`consolider.mjs` de 04D) | 2 |

## Des protections équivalentes, sinon la comparaison ne vaut rien
Les trois passent par **le même** commit de protections : citations du Coran, 87 copies fautives, hadiths, jugements, références, ligne entière retirée. C'est vérifié par programme avant le premier appel : une empreinte différente arrête tout.

| Contrôle | A | B | C | Ancien moteur à 0,39 $ |
|---|---|---|---|---|
| Coran, 87, hadiths, références | oui | oui | oui | à remettre au même commit avant toute comparaison |
| Liens déclarés | non | oui | oui | non |
| Règles gratuites | non | non | oui | non |
| Vérificateur payant, réécriture | non | non | **non** | oui |
| Auditeur payant (4E) | non | non | **non** | selon la version |

**0,06 $ et 0,39 $ ne se comparent pas** : le vérificateur et l'auditeur n'existent pas dans C. Leur perte n'est pas mesurée. Le rapport devra écrire « C coûte moins **et contrôle moins** » tant que l'ancien moteur n'a pas répondu aux mêmes questions.

Deux mesures gratuites de plus, sur les mêmes réponses, pour savoir d'où vient un gain : les règles gratuites appliquées à A ; les contrôles de C appliqués à B.

## Déroulement
1. 12 questions figées de 04D (empreinte `c91ab481bbd30201`), jamais posées à la vraie IA : conditions, exceptions, fausse prémisse, divergences, références, arabe, darija. Elles ont été lues pendant la préparation : elles ne prouvent donc pas une généralisation.
2. A et B reçoivent la même recherche ; C fait la sienne. Ordre tiré d'avance.
3. Chaque réponse est notée sans dire d'où elle vient ; les noms restent dans un fichier ouvert à la fin.
4. Ensuite, gratuitement : chaque preuve est retirée une à une et l'on regarde ce qui reste de trompeur.
5. Deux lecteurs IA pendant le développement (aucun appel payant, **pas deux autorités indépendantes**), puis 30 cas lus par une personne qualifiée.

## Ce qui est mesuré, chaque ligne à part, jamais une note unique
| Mesure | Comment | Seuil pour garder C |
|---|---|---|
| Compréhension | besoin, personne et cas retrouvés / attendus | au moins A |
| Fidélité aux preuves | phrases soutenues par le texte cité / phrases vérifiables | au moins A, et 95 % |
| Négations | perdues ou inversées / présentes dans les preuves | 0 |
| Conditions | idem | moins que A |
| Exceptions | idem | moins que A |
| Divergences | avis manquant, fondu ou mal attribué | pas plus que A |
| Conclusions trompeuses | laissées sans signe après retrait d'une preuve | 10 % au plus |
| Faux avertissements | phrases justes averties ; phrases justes supprimées | 20 % ; 2 % |
| Références | existantes, exactes, à leur place | 100 % |
| Temps de réponse | premier mot, réponse entière (médiane et pire cas) | + 5 s au plus |
| Coût réel | `usage` rendu par le fournisseur, **plan compris** ; jamais une estimation | 0,08 $ au plus en moyenne |
| Nombre d'appels | comptés au départ de chaque envoi | 2 |

Douze questions ne permettent que de grands écarts : un petit gain sera écrit « non démontré ».

## Budget
Tarif relu le 02/01/2027 (Sonnet 5.6) : 2 $ le million de jetons lus, 10 $ le million écrits. Par question, **calculé, jamais payé** :

| | Bas | Moyen | Haut |
|---|---|---|---|
| A | 0,016 $ | 0,049 $ | 0,123 $ |
| B | 0,016 $ | 0,053 $ | 0,134 $ |
| C | 0,024 $ | 0,060 $ | 0,154 $ |

Le « haut » de C était écrit 0,125 $ en 04D, moins que B, ce qui est impossible puisque C contient B : corrigé ici.

| Passage | Appels | Bas | Moyen | Haut |
|---|---|---|---|---|
| **1, conseillé** : 12 questions, A, B et C | 60 | 0,63 $ | **1,84 $** | 4,62 $ |
| 2, stabilité : mêmes questions, réponses seules | 36 | 0,52 $ | 1,57 $ | 4,03 $ |
| Les deux | 96 | 1,15 $ | 3,41 $ | 8,65 $ |
| Ancien moteur complet en plus, 12 questions (non conseillé maintenant) | 50 à 120 | 1,6 $ | 3,5 à 4,7 $ | 10 $ |

**Plafond conseillé : 3 $**, passage 1 seulement. Un groupe A, B, C dont le pire prix dépasserait le plafond ne part pas ; dans le pire cas l'essai s'arrête donc avant la douzième question, et le rapport le dit.

## Arrêt immédiat
Plafond ; empreinte des protections différente ; verset ou hadith non contrôlé affiché ; étiquette visible par le lecteur ; plus de 20 % d'étiquettes illisibles sur les 4 premières questions.

## Ce qui manque avant de lancer
1. Programme à trois branches : celui de 04D ne connaît que A et B. À écrire et à essayer avec une fausse IA, 0 $.
2. Remettre le plan 4F.2 et 04D sur le commit en ligne après 04F : leurs protections sont plus anciennes.
3. Un moyen d'utiliser la clé sans la montrer. Elle n'existe que chez Vercel : une version d'essai privée, à durée courte, avec son propre plafond.
4. Ton accord écrit, et 3 $ disponibles sur le compte de l'API.
