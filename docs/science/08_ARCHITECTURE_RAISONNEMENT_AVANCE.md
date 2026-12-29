# 08. Architecture du raisonnement avancé

Principe : **une étape n'est pas un appel.** Dix-huit étapes, 2 à 5 appels à l'IA au plus. Le reste est du programme, gratuit et vérifiable. L'app montre des étapes et des preuves, jamais le raisonnement privé du modèle.

## Les 18 étapes
« Fait » : dans le moteur V2, version d'essai seulement. « Prêt » : écrit, éteint. *[Vérifié dans le code]* sauf la colonne « À faire ».

| N° | Étape | Qui la fait | État | À faire |
| --- | --- | --- | --- | --- |
| 1 | Compréhension linguistique | Appel A | Partiel | Rendre la question reformulée, la langue et le registre (darija, fautes) |
| 2 | Intention | Appel A | Partiel : sujet sensible | Ajouter le type : information, cas personnel, comparaison, authenticité |
| 3 | Ambiguïtés | Appel A | Partiel : `precisions` | Séparer « deux sens possibles » de « fait manquant » |
| 4 | Informations manquantes | Appel A | Fait | — |
| 5 | Décomposition | Appel A | Absent | Sous-questions, 4 au plus, chacune avec ses recherches |
| 6 | Recherche | Programme | Fait : hadiths par mots, tafsirs par verset | Actes et récits ; versets par mots (prêt) ; droit (prêt) |
| 7 | Pertinence | Programme | **Absent** | Seuil : sous ce seuil, « rien trouvé » |
| 8 | Preuves complémentaires | Programme | Absent | Autres voies du même hadith, versets voisins |
| 9 | Preuves contradictoires | Programme | **Absent** | Chercher aussi l'opposé : interdiction ↔ acte ou permission |
| 10 | Contexte | Programme | Partiel : fin de la chaîne, chapitre | Donner le récit entier, pas la seule parole |
| 11 | Comparaison | Appel B | Écrit dans la réponse | Tableau interne preuve par preuve |
| 12 | Divergences | Appel B, puis programme | Partiel | Un auteur au moins par avis ; quota par école |
| 13 | Cohérence logique | Appel C | Partiel | Les dix erreurs ci-dessous |
| 14 | Attributions | Programme | Fait | — |
| 15 | Conclusions | Appel C | Fait : recopie des mots de la source | — |
| 16 | Limites | Programme | Fait : phrase ajoutée | Dire quel fonds a été cherché |
| 17 | Synthèse | Appel B | Fait | — |
| 18 | Contrôle final | Programme | Fait | — |

Appels : **A** analyse, **B** rédaction, **C** second lecteur, puis une correction et sa relecture, seulement si nécessaire.

## Parcours selon la question
| Niveau | Exemple | Appels au plus | État |
| --- | --- | --- | --- |
| 1 | « Que dit 2:255 ? » | 2 | Prêt |
| 2 | « J'ai mangé par oubli en jeûnant » | 3 | Prêt |
| 3 | Comparer quatre écoles, consensus, cas personnel | 5 | Prêt |

## Dix erreurs logiques
| N° | Erreur | Contrôle par programme | Contrôle par le second lecteur |
| --- | --- | --- | --- |
| 1 | Généralisation abusive | « toujours », « tous », « l'école » sans source | La source a-t-elle la même portée ? |
| 2 | Possibilité présentée comme obligation | « doit » alors que la source dit « peut » | Force du verbe |
| 3 | Recommandation / obligation | Table de forces : مستحب، سنة ≠ واجب، فرض | Mot exact recopié |
| 4 | Interdiction / déconseillé | مكروه ≠ حرام ; un impératif seul ne suffit pas | Mot exact recopié |
| 5 | Majorité / consensus | الجمهور ≠ الإجماع ; déjà refusé sans source | — |
| 6 | Preuve hors contexte | Joindre le récit et les versets voisins | Le contexte change-t-il le sens ? |
| 7 | Intention non exprimée | « il voulait dire » sans source | L'intention est-elle écrite ? |
| 8 | Conclusion dépassant les preuves | — | La conclusion est-elle dans les mots cités ? |
| 9 | Sélection des preuves favorables | Preuve trouvée mais non citée et opposée : à signaler | Pourquoi l'écarter ? |
| 10 | Absence trouvée / inexistence | « il n'existe pas » devient « je n'ai pas trouvé dans ce fonds » | — |

Les n° 5 et 10 sont en partie tenus aujourd'hui ; les n° 2, 3, 4 et 9 demandent un nouveau travail.
Pour le n° 4 : dire « interdit » à partir d'un seul ordre est un travail de juriste. Le programme rapporte donc les mots et l'auteur qui conclut.

## Exemple : boire debout
1. Recherche : `muslim:2026`, interdiction.
2. Étape 9, recherche inverse : `bukhari:5615`, `muslim:2027a`, il ﷺ a bu debout. **Impossible aujourd'hui, ces textes ne sont pas donnés à l'IA.**
3. Comparaison : deux textes authentiques, une tension apparente.
4. Conciliation : seulement si un auteur présent la rapporte ; sinon « je ne peux pas trancher avec mes sources ».

## Coût
Étapes 5, 7, 8, 9, 10 : aucun appel de plus ; environ 1 500 à 4 000 jetons d'entrée en plus, soit 0,004 à 0,01 $ par question. *[Estimé, au tarif d'entrée de 2,50 $ par million, écriture du cache]*

## Mesure
- Une question fermée par erreur logique dans le jeu de développement ; jamais dans le jeu réservé.
- Deux chiffres séparés : contrôle technique (le programme) et jugement religieux (une personne qualifiée). L'un ne remplace jamais l'autre.

## Ordre conseillé
Seuil de pertinence, puis actes et récits, puis recherche inverse, puis table des forces, puis droit avec quota par école.
