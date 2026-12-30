# 02 — Performance réelle du planificateur

**Oui, il améliore réellement la recherche, et c'est lui qui fait presque tout le gain.** Même recherche par mots : 14 questions sur 90 sans plan, 89 avec. Aucune question perdue.

Une part de ce gain vient de la traduction en arabe : 49 questions sur 90 ne donnaient rien du tout sans plan, surtout parce que nos livres sont en arabe. Mais sur les seules questions déjà posées en arabe, le plan fait aussi passer de 7 à 23 sur 23.

## Coût
| | Mesuré |
|---|---|
| 100 questions | **1,0302 $** (0,80 $ avaient été annoncés : l'estimation était fausse) |
| Par question | 0,0103 $ |
| Temps | 3,9 s en général, 4,7 s pour les plus lentes |

Accès temporaires révoqués.

## Ce qu'il fait bien
| Point évalué | Résultat |
|---|---|
| Langue reconnue | 100 sur 100 |
| Idée arabe attendue présente dans les recherches | 133 sur 135 |
| Bon livre proposé | 90 sur 90 |
| Prémisse fausse relevée (groupe 7) | 10 sur 10 |
| Sujet récent reconnu (groupe 9) | 10 sur 10, et **aucun** des 90 autres marqué à tort |
| Concepts absents du dictionnaire (groupe 8) | 10 sur 10 retrouvés |

« Idée arabe attendue » : mots choisis d'avance par la même IA. Ce chiffre surestime sans doute.

## Ce qu'il fait mal
| Défaut | Mesure |
|---|---|
| **Question à poser au lecteur dans la mauvaise langue** | 12 fois sur 15 pour un lecteur non francophone : écrite en français |
| **Le champ « prémisse » mélange le vrai et le faux** | rempli 26 fois pour des questions sans piège : il relève une supposition, il ne dit pas si elle est fausse |
| Livres proposés en trop | 2,1 par question en moyenne ; 22 plans sans aucun livre en trop |
| Recherches inutiles | 33 % ne ramènent aucun passage attendu dans leurs dix premiers |
| Discipline différente de la nôtre | 7 sur 100, surtout « hadith » classé en droit, défendable |
| Intention mal classée | 2 vues à la lecture : une définition prise pour une comparaison (g05-04), un récit du Coran pris pour une règle (g04-06) |

## Hypothèses
57 plans en contiennent. À la lecture des 100, **aucune ne change le sens de la question** ; la plupart disent une évidence (« il s'agit d'une éclipse solaire »). Deux doivent rester visibles, car elles décideraient de la réponse : « aucun conjoint survivant » (g08-03) et « fécondation par le mari » (g09-05). Cette lecture a été faite par une IA.

## Combien de recherches faut-il ? (exploratoire, décidé après les résultats)
| Recherches gardées | Par question | 1re place | 5 premiers | 10 premiers |
|---|---|---|---|---|
| Toutes | 12,3 | 75 | 88 | 89 |
| Principales seulement | **6,8** | 71 | 88 | **89** |
| Principales, 4 au plus | 4 | 68 | 84 | 89 |
| La première seulement | 1 | 57 | 75 | 77 |
| Secondaires seulement | 5,5 | 57 | 73 | 77 |

Presque la moitié des recherches peut être retirée sans perdre un passage dans les dix premiers. À confirmer sur un jeu neuf.

## Règle conservée
Le plan ne contient aucune conclusion religieuse et n'en décide aucune. Ses concepts servent à chercher ; ils ne sont pas des connaissances validées et n'entrent pas dans le dictionnaire.
