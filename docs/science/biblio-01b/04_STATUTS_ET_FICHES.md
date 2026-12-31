# 04 — Cinq statuts indépendants, et la fiche scientifique

Un statut ne se déduit jamais d'un autre : un livre lisible peut être incomplet, et un livre complet sans droit établi.

| Statut | Résultat sur 75 ouvrages |
|---|---|
| A Disponibilité | 34 disponibles, 13 en partie, 28 indisponibles |
| B Intégralité | **0 vérifiée**, 30 probables, 16 partielles, 29 non déterminées |
| C Provenance | 0 entièrement documentée, 47 en partie, 28 inconnues |
| D Droits | quatre usages séparés : lecture, partage, traduction, envoi à l'IA |
| E Validation humaine | **aucune, pour les 75** |

- **Droits des neuf recueils venus du paquet « hadith »** : la licence MIT est déclarée par le dépôt, mais les textes viennent de sunnah.com, dont l'accord n'est pas documenté. La fiche dit donc « À confirmer ». Le registre technique de l'IA (`assets/corpus/registre.json`) dit encore « oui » : le changer couperait l'IA de ces recueils ; à décider.
- Trop prudent plutôt que trop sûr : « intégralité vérifiée » est impossible sans imprimé nommé, « relu » impossible sans personne nommée. Un test l'interdit.

## La fiche
Section repliée en bas de la page d'un livre, chargée seulement à l'ouverture. Les cartes ne changent pas. Champs absents : « Inconnu ».

**Pas encore affichés**, faute de donnée fiable : l'édition de notre saisie (inconnue pour tous), la numérotation suivie, l'historique complet (seule la date du dernier changement est donnée). Le muhaqqiq, la maison et la date sont ceux d'une **édition de comparaison repérée, non lue**, et la fiche le dit.

Données : `assets/livres/fiches.json`, `donnees/statuts-des-ouvrages.csv`. Aperçus : `captures/`.
