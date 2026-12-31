# Originaux du fournisseur — ne pas publier, ne pas citer

Les degrés tels que la base importée (hadith-api, recopiée par quranlab) les donne, **erreurs comprises** : 20 942 portent un faux nom. Gardés pour l'audit, jamais servis par le site ni donnés à l'IA. Preuves : `docs/science/biblio-01b1/README.md`.

- `degres-<recueil>.json.gz` : `{ numéro: [[nom, degré], …] }`, 65 482 degrés.
- `degres-imam.json.gz` : les mêmes, pour les 5 798 hadiths du recueil de l'IA.
- `textes-<recueil>.json.gz` : l'empreinte du texte de chaque récit, pour qu'un degré ne suive pas un numéro dont le texte a changé.

Les fichiers publics en sont tirés par `node outils/bibliotheque/publier-degres.mjs`, qui s'arrête à la moindre différence.
