# 13. Architecture documentaire future
> Travail d’une IA, le 30/12/2026. **Aucune validation humaine.** Rien n’a été changé dans l’app, la base ou le moteur.

**Proposition seulement. Rien n'est construit.**

## Cinq niveaux, jamais mélangés
| Niveau | Exemple | Ce qu'il porte |
|---|---|---|
| Œuvre | le Muwatta' | titre, auteur, école, discipline |
| Recension | par Yahya al-Laythi | qui transmet |
| Édition | une édition nommée, année, volumes | éditeur scientifique, droits |
| Saisie | celle de Wikisource, révision, date | licence, empreinte du fichier |
| Passage | volume, page, chapitre | texte, qui parle, notes à part |

Aujourd'hui, l'app connaît surtout l'œuvre et la saisie. La recension et l'édition manquent : c'est la cause des 47 « édition inconnue ».

## Champs à ajouter
- **Passage** : `qui_parle` (Prophète ﷺ, Compagnon, successeur, auteur, éditeur, inconnu) ; `nature` (parole, acte, approbation) ; `note_editeur`.
- **Degré** : savant, **livre et page**, mot arabe d'origine, date de contrôle. Sans livre ni page : « attribution non vérifiée ».
- **Avis juridique** : école, **rôle du livre** (fondateur, transmis, juriste, retenu, comparé), autorité nommée.
- **Livre** : statut d'intégralité de 1 à 4, preuve, personne qualifiée ou « aucune ».
- **Droits** : une ligne pour chacun de ces usages : lire, traduire, chercher, envoyer à une IA, vendre.

## Trois portes
| Porte | Ouverte si |
|---|---|
| Être lu dans l'app | droits d'affichage prouvés ; statut affiché |
| Être cherché | sommaire contrôlé ; passages trompeurs mesurés |
| Être donné à l'IA | droit d'usage par IA prouvé ; essai contre la version sans ce livre ; accord du propriétaire |

Un livre peut rester derrière la première porte pour toujours.

## Contrôles automatiques
Déjà écrits ici : numéros absents, vides, répétitions, restes de code, contenance, sommaires, attributions trop semblables. À ajouter : pages en désordre, versets comparés au mushaf pour tout nouveau livre, date de chaque licence.

## Ne pas faire
- Ouvrir plusieurs livres à la fois : on ne saurait plus lequel aide ou nuit.
- Fusionner deux éditions pour boucher un trou.
- Donner à l'IA des livres de critique des rapporteurs pour qu'elle juge.
