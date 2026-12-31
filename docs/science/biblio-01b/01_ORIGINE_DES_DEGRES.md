# 01 — D'où viennent les degrés

## Le chemin
Imprimé → Shamela, qui ajoute « [حكم الألباني] » → hadith-api, qui nomme la personne d'après l'édition → base quranlab → `outils/bibliotheque/importer.py`, fonction `avis()` → `assets/livres/<recueil>/` → l'écran.

La base est identique au fournisseur pour les quatre Sunan. Son propre fichier de références cite les livres Shamela 1726, 1435, 829, 1198 et 33861. Aucune valeur par défaut n'a été ajoutée par notre import : il a recopié l'erreur sans la voir.

## Statuts
A documentée · B probable · C non démontrée · D contradictoire · E démontrée incorrecte

| Recueil | Nom | Affichés avant | A | B | C | D | E | Affichés après |
|---|---|---|---|---|---|---|---|---|
| abudawud | al-Albani | 5 250 | 5 140 | 0 | 0 | 110 | 0 | 5 140 |
| abudawud | Abd al-Hamid | 5 169 | 0 | 0 | 0 | 0 | 5 169 | 0 |
| abudawud | al-Arna'ut | 3 170 | 3 159 | 0 | 11 | 0 | 0 | 3 159 |
| abudawud | Zubair Ali Zai | 5 224 | 0 | 0 | 5 224 | 0 | 0 | 0 |
| tirmidhi | Shakir | 3 666 | 0 | 0 | 0 | 0 | 3 666 | 0 |
| tirmidhi | al-Albani | 3 727 | 3 678 | 0 | 0 | 49 | 0 | 3 678 |
| tirmidhi | Zubair Ali Zai | 3 859 | 0 | 3 691 | 0 | 168 | 0 | 3 691 |
| tirmidhi | Bashar Awwad | 2 383 | 0 | 0 | 190 | 0 | 2 193 | 0 |
| nasai | Abu Ghuddah | 5 606 | 0 | 0 | 0 | 0 | 5 606 | 0 |
| nasai | al-Albani | 5 638 | 5 597 | 0 | 0 | 41 | 0 | 5 597 |
| nasai | Zubair Ali Zai | 5 623 | 0 | 5 464 | 0 | 159 | 0 | 5 464 |
| ibnmajah | al-Albani | 4 302 | 4 257 | 0 | 0 | 45 | 0 | 4 257 |
| ibnmajah | Abd al-Baqi | 4 308 | 0 | 0 | 0 | 0 | 4 308 | 0 |
| ibnmajah | al-Arna'ut | 3 239 | 3 236 | 0 | 3 | 0 | 0 | 3 236 |
| ibnmajah | Zubair Ali Zai | 4 318 | 0 | 4 093 | 0 | 225 | 0 | 4 093 |

## La preuve la plus forte
Quand la base opposait un éditeur à al-Albani (759 cas), la page de Shamela donnait la valeur mise sous le nom de l'éditeur, mais **étiquetée al-Albani** : 740 fois. Ces « désaccords entre savants » étaient deux copies différentes du même avis.

## Réserves perdues
Al-Albani écrit parfois « authentique, sauf telle phrase ». La base ne garde que « authentique » : **463 cas**. L'app signale maintenant qu'une réserve existe. Elle ne dit pas encore laquelle.

## Ce qu'on ne fait pas
On ne remplace jamais un nom douteux par un autre. Les 18 749 lignes ne sont pas réattribuées à al-Albani : elles sont tues, son avis étant déjà affiché à côté.

Dans `origine-editeurs.csv`, la formule arabe de Shamela n'est pas recopiée : Shamela sert à vérifier, jamais à publier.

Registres : `origine-editeurs.csv`, `origine-bashar.csv`, `origine-des-degres.json`, `noms-restants.json`, `reserves-perdues.csv`, `registre-attributions.csv`, `echantillon-aleatoire.csv`.
