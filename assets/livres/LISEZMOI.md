# Les livres de la bibliothèque

Écrits par `outils/bibliotheque/importer.py`, jamais à la main : chaque bloc porte une empreinte, et un fichier modifié serait refusé par Nour.
Relancer l'outil redonne les mêmes fichiers. Sources, versions et droits : `outils/bibliotheque/editions.json`, `docs/bibliotheque/droits.csv`.

- `registre.json` : les livres lisibles, leur état exact, leurs langues ; et ceux que l'app cite sans les contenir (« Pas encore ici »).
- `<livre>/index.json.gz` : sommaire et identifiants des passages. `<livre>/<langue>/NNN.json.gz` : le texte, par blocs.
- `retraits.json` : livres et passages retirés. `textes/` : textes de l'écran, 20 langues, écrits par IA, sans relecture humaine.

## Ce que disent les mots
- « Texte intégral » : aucun manque connu dans l'édition importée. « Sans la préface » et « Texte incomplet » : la fiche dit ce qui manque. Rien n'est complété de mémoire.
- Ces mots parlent du texte, pas de l'authenticité de chaque hadith. Un degré n'apparaît qu'avec le nom du savant qui l'a donné.
- Aucun texte de cette bibliothèque n'a encore été relu par une personne pour NourIslamia.

## Sources
- Hadiths : paquet npm `hadith` 1.3.0, licence MIT déclarée. Ce dépôt reprend la numérotation de sunnah.com, dont l'accord n'a pas été demandé.
- Tafsirs : données du Centre Tafsir (`tafsircenter/tafsir-mcp-data`), CC BY 4.0.
- Al-Mukhtasar et ses traductions : QuranEnc.com, sans modification, version écrite dans chaque fiche.
- As-Sa'di en russe, turc, indonésien, ourdou et persan : QuranEnc.com. Cinq passages y sont vides, l'app le dit.
- Nukhba, Ibn as-Salah, at-Tahawiyya, al-Wasitiyya, at-Tibb an-Nabawi (Ibn al-Qayyim) et l'introduction de Muslim : Wikisource en arabe, CC BY-SA 4.0, révisions notées dans `imports.json`. Saisie de contributeurs, sans relecture signalée ; les intertitres peuvent venir d'eux. Leurs « § » sont comptés ici, ce ne sont pas des numéros d'édition.
- `vues/` : images tirées de la 3D par `outils/bibliotheque/vues.mjs`.

## Degrés des quatre Sunan
Ces fichiers ne portent que les degrés affichables, tirés de `outils/bibliotheque/sources/` par `node outils/bibliotheque/publier-degres.mjs`. Jamais à la main : la publication s'arrête à toute différence.

## Retirer un texte
`python3 outils/bibliotheque/retirer.py sadi/14:7` (un passage) ou `sadi` (le livre entier), puis publier. La page, la recherche et Nour l'oublient ensemble ; `middleware.js` refuse les fichiers d'un livre retiré.
