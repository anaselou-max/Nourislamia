# Publier : A d'abord

| | **A, prioritaire** | **B, avancée** |
|---|---|---|
| Commit exact | `1214f080fb9ed44be86a633cf5b704dba62d0642` | `33afd146aab86e574b9af8af20ab33e07dc9e07b` |
| Fichiers de l'app changés par rapport au site | 39 | 39 |
| Sceau des protections | `code-03C-A.json` | `code-03C-B.json` |
| Tests, dans un environnement propre | 301 sur 301 | 306 sur 306 |
| Coran | identique, 31 fichiers | identique, 31 fichiers |
| Dépend de l'autre | non | contient A |

## Ce que chacune change pour le lecteur (lot jamais vu, chemin complet)
| | Site actuel | A | B |
|---|---|---|---|
| Verset altéré annoncé, affiché (420) | **158** | **0** | 0 |
| Annonce ambiguë, affichée (210) | 128 | 0 | 2 |
| Altéré glissé sans annonce (630) | 418 | 119 | 51 |
| Fausse référence affichée (42) | **42** | **0** | 0 |
| Texte arabe juste retiré (813) | 55 | 86 | 90 |
| Texte juste retiré, autres langues (404) | 363 | 363 | 363 |
| Vraies réponses de Nour du 26/12 touchées (14) | 0 pour ces protections | 1 | 1 |

La réponse touchée est un commentaire arabe du verset du Trône qui en reprend les mots : cinq lignes remplacées par l'avis.

## A
- **Présent** : un verset ne vient que du mushaf ; fausses citations annoncées retirées dans les réponses, savants, traductions, prêches et PDF ; anciens prêches revus ; références vérifiées ; publication arrêtée si le Coran change ; clés masquées.
- **Absent** : avis « autre lecture », relecture du verset une fois affiché, détection fine en arabe sans annonce.
- **Régressions** : environ 31 textes arabes justes de plus retirés sur 813.
- **Corrigé pendant 03C** : un hadith réellement cité par Nour (« remettez la question à Allah : … ») était retiré à tort ; un texte piégé occupait le serveur 30 secondes, 4 à présent.
- **Nouvelle dépendance** : aucune. **Nouvelle panne possible** : si le mushaf ne se charge pas, l'arabe est retiré et la référence reste.

## B
- **En plus** : statut « autre lecture », relecture après affichage, signes du mushaf, détection fine en arabe.
- **Régressions** : deux annonces ambiguës sur 210 passent, alors que A les arrête ; quatre textes justes de plus retirés.
- **Phrase nouvelle en 20 langues, sans relecture humaine.**
- Prototype structuré : présent dans l'essai seulement, jamais dans une publication.

## Effets
- **IA** : ni appel ni coût en plus. Aucun vrai modèle n'a été essayé avec ces versions.
- **Espace Imam** : un prêche ancien peut montrer un avis ; il faut alors le corriger et le valider de nouveau.
- **PDF** : même contrôle. **Vitesse** : environ 5 millièmes de seconde par texte.
- **Base** : aucune migration.

## Revenir en arrière
Republier la production actuelle, `dpl_91ssA3xp1seUC23WC5UHZ3YBhCEB`, depuis Vercel. Sur l'offre gratuite, seulement la publication **juste avant**. Cela remettrait les fausses citations visibles : à n'utiliser que pour une vraie panne.

## Conditions
- **A** : ton accord ; fusion dans `main` puis publication ; les deux sceaux donnés par toi ; contrôle du site en ligne juste après. La protection extérieure n'est **pas** exigée d'abord : attendre laisserait les 158 et 42 défauts en ligne.
- **B** : A en ligne ; phrase « autre lecture » relue au moins en arabe ; essai sur de vraies réponses de l'IA (petit coût, donc ton accord) ; décision sur les 2 cas ambigus.
