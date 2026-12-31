# Contre-audit des 65 482 degrés

**Méthode différente de la 01B.** Chaque hadith est comparé, par suites de cinq puis de deux mots, aux pages des quatre éditions numériques (Shamela 1726, 1435, 829, 1198). On lit alors l'étiquette du jugement sur la page. Deux témoins de contrôle : une seconde copie sans étiquettes, et une base séparée. Outils : `outils/biblio01b1/`. Registre ligne par ligne : `donnees/registre-des-degres.csv.gz`.

| Certitude | Degrés | Affiché après |
|---|---|---|
| A documentée | 24 677 | oui |
| B probable | 13 585 | oui, avec « attribution probable » |
| C provenance insuffisante | 5 281 | non |
| D contradictoire, ou silence | 807 | non |
| E1 fausse, démontrée à cette ligne | 20 339 | non |
| E2 fausse par le lot | 233 | non |
| E3 ni prouvée ni démentie | 560 | non |

**Un même hadith peut être dans plusieurs groupes.** Sur 19 160 hadiths : 783 ont un faux nom et une contradiction, 628 un faux nom et une réserve, 127 une réserve et une contradiction. Il ne faut donc pas additionner ces chiffres. 18 959 hadiths affichaient au moins un témoin de trop ; 71 n'ont plus aucun jugement ; 1 405 montrent encore une vraie divergence.

## Les cinq personnes

| Nom affiché | Recueil | Degrés | Démontrés faux | Par le lot | Non établis | Auteur réel |
|---|---|---|---|---|---|---|
| Muhyi ad-Din Abd al-Hamid | Abu Dawud | 5 169 | 5 120 | 49 | 0 | al-Albani |
| Ahmad Shakir | at-Tirmidhi | 3 666 | 3 606 | 60 | 0 | al-Albani |
| Abu Ghuddah | an-Nasa'i | 5 606 | 5 535 | 71 | 0 | al-Albani |
| Fu'ad Abd al-Baqi | Ibn Majah | 4 308 | 4 255 | 53 | 0 | al-Albani |
| Bashar Awwad Ma'ruf | at-Tirmidhi | 2 383 | 1 823 | 0 | 560 | at-Tirmidhi lui-même |

- **Aucun jugement confirmé** pour ces cinq noms *dans cette base*. Cela ne dit rien de leurs vrais travaux : une autre source, avec étiquette et référence, reste acceptée par l'app.
- Rôles d'après les fiches Shamela : Ahmad Shakir n'a établi que les tomes 1 et 2 ; Abd al-Baqi le 3, Ibrahim Atwa Awad les 4 et 5. L'édition d'an-Nasa'i est l'édition égyptienne ; Abu Ghuddah y a donné la numérotation. Une fiche d'édition n'a pas pu être lue.
- **Preuve la plus forte** : dans 671 cas, la base donnait deux avis différents à l'éditeur et à al-Albani. La page étiquetée al-Albani porte la valeur « de l'éditeur » 637 fois, l'autre 7 fois.

## Zubair Ali Zai

19 024 degrés, dont les 5 224 d'Abu Dawud. **Aucune source consultable** n'a permis de les contrôler. Ceux d'Abu Dawud ne s'affichent plus. Les 13 248 des trois autres recueils restent, marqués « probable ». Ce choix est à confirmer.

L'erreur est donc dans la **chaîne numérique**. Elle n'a pas été vérifiée sur un imprimé.
