# Traçabilité des jugements

**Principe** : les données d'origine ne changent jamais ; les corrections sont à part.

| Étage | Fichier |
|---|---|
| Origine, intacte | `assets/livres/<recueil>/ar`, `assets/imam/hadiths.json.gz` |
| Corrections | `attributions-donnees.js`, écrit par `outils/biblio01b1/donnees.py` |
| Règle d'affichage | `attributions-hadith.js` |
| Registre | `donnees/registre-des-degres.csv.gz` |
| Garde à l'import | `outils/bibliotheque/garde_degres.py`, `degres-empreintes.json` |

**Dans le registre aujourd'hui** : identifiant, recueil, numéro, nom et valeur en ligne, fournisseur, source, étiquette et jugement d'origine, auteur proposé, réserve, certitude, affichage, relecture humaine.
**Prévu, pas encore rempli** : compilateur, éditeur, variante, page imprimée, date de récupération, version et historique par ligne.

**Contre le retour des erreurs** : un import s'arrête si un nom apparaît, disparaît, ou si une valeur change. Les cinq noms restent refusés depuis cette base. Essayé sur des données simulées, pas sur un vrai nouvel import. La garde ne juge aucun hadith.
