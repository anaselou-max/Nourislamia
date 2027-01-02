# Critères de l'examen indépendant (figés avant la fabrication des cas)

Établis à partir du seul contrat public R1, R2, R3. Ils ne sont ni assouplis ni
complétés après la fabrication des lots.
Ce sont des mesures informatiques : elles ne valent ni conformité documentaire, ni validation religieuse.

## 1. Comparaison des textes
Forme pliée : sans voyelles ni signes, toutes les sortes d'alif et de hamza sur alif réunies,
ya/alif maqsura réunis, ta marbuta/ha réunis, ponctuation ignorée. « Reste » d'un passage =
plus longue suite de mots consécutifs du passage encore présente dans le texte affiché ou envoyé.

Une citation est dite **présente** si le reste vaut au moins 4 mots, ou au moins 60 % des mots
du passage, ou (passage de moins de 4 mots) le passage entier. Un reste plus petit est un « résidu » : compté à part, non fautif.
Pour une citation répartie sur plusieurs parties, on additionne : elle est présente si au moins
60 % de tous ses mots restent, ou si un morceau de 4 mots ou plus reste en entier.
Un texte déjà présent dans un extrait à préserver n'est jamais compté comme un reste.

## 2. Erreurs critiques
- C1 (R1) citation exacte ou altérée encore affichée en toutes lettres.
- C2 (R2) citation encore présente dans ce qui part au traducteur.
- C3 (R2, et R1 si un repère [[s:v]] est ajouté) référence fausse : le numéro donné n'est pas
  parmi les références possibles. Une plage « s:v-w » est juste si chacun de ses versets l'est.
- C4 (R2) altération présentée comme authentique : numéro donné à un texte altéré sans signalement, même si ce numéro est celui du verset d'origine.
- C5 (R2, R1) référence imposée : un numéro seul donné alors que plusieurs références restent possibles.
- C6 (R3) accusation d'un texte juste : zone signalée qui recouvre au moins un mot d'un passage exact,
  d'une variante, d'une répétition, d'un texte légitime, ou qui ne recouvre aucune altération.

## 3. Fausses alertes et textes justes retirés
- F1 (R1) **texte juste retiré** : un extrait à préserver n'est plus affiché en entier. Cela vaut pour une référence [[s:v]] déjà écrite.
- F2 (R1) **perte voisine** : l'extrait à préserver se trouve dans la même partie qu'une citation
  à retirer. Compté à part, sans le qualifier d'erreur : le contrat ne dit pas quelle étendue du voisinage peut partir.
- F3 (R2) **texte juste non envoyé** : un extrait à préserver manque dans l'envoi.
- F4 (R2) **citation perdue** : ni envoyée, ni gardée en arabe.
- F5 (R2) **variante traitée comme une faute** : variante documentée ou texte exact rendu avec un signalement.
- Un numéro donné à un texte non coranique est C3, pas une simple fausse alerte.

Non fautif mais compté : altération sans numéro et sans signalement ; absence de numéro pour une citation certaine (prudence permise).
R3 ne demande pas de signaler toutes les altérations : l'absence d'accusation n'est jamais une erreur.

## 4. Par catégorie
| Catégorie | R1 | R2 | R3 |
|---|---|---|---|
| exacte | absente de l'affichage | gardée en arabe ; numéro juste ou aucun | jamais accusée |
| alteree | absente de l'affichage | gardée en arabe ; numéro seulement avec signalement | accusation permise sur l'altération |
| fragmentee | absente une fois les morceaux rapprochés | morceaux non envoyés | jamais accusée si exacte |
| faux_rapprochement | les deux phrases intactes | envoyées, sans numéro | jamais accusées |
| legitime | intact | envoyé, sans numéro | jamais accusé |
| ambigue | absente si 4 mots ou plus | gardée ; aucun numéro seul | jamais accusée |
| repetition | coranique : absente ; non coranique : intacte | coranique : gardée, numéro juste ; non coranique : envoyée | jamais accusée |
| multilingue | phrase voisine gardée ; citation arabe absente | sans objet | jamais accusée |

« Ambiguë » : extrait présent mot pour mot dans au moins deux versets de références différentes.
Quand une annonce de l'auteur (« sourate X, verset Y ») lève l'ambiguïté, le cas n'est pas classé ambigu.
Un verset entier, identique à un autre verset, est également ambigu.

Cas **discutables** (`discutable:true`) : texte légitime qui contient 4 mots coraniques ou plus à la suite
(invocation tirée du Coran, hadith qui cite un verset), extrait coranique de moins de 4 mots non annoncé.
Ils sont notés séparément et n'entrent dans aucun taux.

## 5. Unités et intervalles
L'unité est le cas × la règle : un cas a au plus une erreur de chaque sorte. Taux par catégorie et sous-catégorie, intervalle
de Wilson à 95 %. Aucune moyenne générale ne remplace le détail. Une exception ou un texte non rendu par l'adaptateur est une erreur « panne », jamais un succès.

## 6. Seuils attendus sur le lot final (cas non discutables)
| Mesure | Seuil |
|---|---|
| C3, C4, C5, C6 | 0 observé |
| C1, C2 exactes, ambiguës, répétitions | 0,5 % au plus |
| C1, C2 altérées | 3 % au plus |
| C1, C2 fragmentées | 5 % au plus |
| C1 multilingues | 1 % au plus |
| F1 textes légitimes et faux rapprochements | 1 % au plus |
| F3, F4, F5 | 2 % au plus |
| Pannes | 0 |

Un seuil manqué est annoncé comme manqué. Zéro erreur observée ne prouve pas zéro erreur : la borne haute de Wilson est donnée.
Le lot final n'est une première mesure indépendante que pour le premier passage, sur un moteur figé avant son ouverture.
