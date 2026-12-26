# Espace Imam : textes, sources et contrôles

Le même recueil sert aux réponses de Nour (`api/_preuves.js`).

**L'IA n'écrit jamais un verset ni un hadith.** Elle pose un repère (`[[2:153]]`, `[[h:bukhari:13]]`, `[[d:aide]]`) choisi dans une liste ; l'app met le texte exact à sa place. Un repère absent de la liste est retiré, et l'imam en est prévenu.

## Recueil (`hadiths.json.gz`)
Écrit par `outils/imam/hadiths.py`, jamais à la main. Au moindre doute, un hadith est laissé de côté : son absence ne dit rien de son authenticité, et l'app le précise.

| Source | Ce qui vient d'elle | Licence |
|---|---|---|
| Paquet npm `hadith` 1.3.0 (faressoft) | texte arabe, chaîne, chapitre, numéro (numérotation de sunnah.com) | MIT |
| `fawazahmed0/hadith-api`, version 1 | degrés nommés par savant, second texte arabe pour recouper les numéros | domaine public (Unlicense), selon son dépôt |

- Al-Bukhari et Muslim : chaîne complète qui finit par une parole du Prophète ﷺ.
- Abu Dawud, at-Tirmidhi, an-Nasa'i, Ibn Majah : jugé authentique ou bon par al-Albani, et par aucun autre savant de la liste jugé faible ; les deux bases donnent le même texte sous le même numéro.
- Quelques hadiths très cités, que la base mêle à leur chaîne, sont découpés entre deux repères relus un par un (`CHOISIS`) ; les règles de degré restent les mêmes. Une dizaine sont écartés à la main (`ECARTES`), et tout texte où un rapporteur ou at-Tirmidhi glisse un commentaire est refusé.
- Marque `m` : environ 380 hadiths sur les peines, les combats ou d'autres communautés, repérés par mots-clés. L'IA ne les reçoit jamais ; l'imam les trouve par la recherche.
- Muslim : des numéros sont décalés dans la base autour de 9, 558, 1469, 1633, 2397, 2641, 2654, 2823, 2847 et 2926. Ils sont écartés, avec leurs voisins.
- Nom du Compagnon : seulement s'il figure dans la table relue du script. Sinon rien n'est affiché, la chaîne complète suffit.
- Il n'y a pas de traduction publiée des hadiths ici : celle du prêche est écrite par l'IA ou par l'imam, et le PDF le dit.

## Formules et règles (`formules.json`)
Paroles rapportées du Prophète ﷺ qui ouvrent et ferment chaque prêche, découpées par le même script. Leur sens est dans `textes/`.

## Textes (`textes/`)
Écrits par IA dans les 20 langues. **Aucune relecture humaine** : ni pour les traductions, ni pour le résumé des quatre écoles, que l'app présente comme tel. À relire d'abord par une personne de science : `regles` et `formules`.

## Contrôles d'un prêche
1. Programme (`api/_imam.js`) : passage du Coran ou texte arabe écrit à la main, parole rapportée sans citation, annonce sans citation, citation inconnue, référence tapée, durée. Les graves empêchent de valider ; le serveur refuse aussi le PDF quand un texte sacré est en cause.
2. Seconde IA, séparée (`relire`, `api/imam.js`) : traduction, attribution, contexte, avis des écoles, invention, ton, langue. Elle peut se tromper.
3. L'imam relit et valide. La moindre modification annule sa validation ; un PDF non validé porte la mention « Brouillon ».

L'app ne vérifie pas que la personne est imam.

## Image d'entrée (`photos/`, `relief/`)
`mosquee.webp` (en hauteur) et `mosquee-large.webp` : images composées avec Higgsfield (26/12/2026) d'après une photo de référence donnée par le propriétaire. Ce n'est pas une mosquée réelle. Le panneau du mihrab, couvert sur la référence d'une écriture illisible, porte un motif géométrique : aucune inscription inventée.
Sol : à la demande du propriétaire (26/12/2026), les tapis de la première version sont remplacés par un marbre blanc coulé d'un seul tenant, sans joint ni carreau, brillant comme un époxy, jusqu'en bas de l'écran.
3D (`salle.js`) : la même prise de vue avec et sans les objets donne une salle complète (`-salle`), le minbar et les lustres découpés (`-objets`). La salle est ensuite reconstruite d'après sa perspective : l'horizon et la focale viennent des points de fuite des deux murs ; murs, plafond, marche et sol sont des plans posés à leur vraie distance, le minbar un volume à deux faces. Une vraie caméra la regarde : aucune ligne droite ne se courbe, et le marbre se comporte en miroir. Les mesures sont dans `VUES_ENTREE` (`imam.js`) et ne valent que pour ces deux photos.
Refaire les images : `python3 outils/imam/salle.py <vue> <photo> <salle vide> <sol>`.
