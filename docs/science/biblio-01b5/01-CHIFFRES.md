# Les chiffres, expliqués

**14 629 → 14 605.** 24 attributions probables disparues, aucune ajoutée, aucune changée. Toutes portaient sur un numéro que deux récits différents partagent : notre base collait le même jugement aux deux. Zubair Ali Zai et al-Albani dans at-Tirmidhi (107, 1425, 1455, 2735, 3093, 3723), an-Nasa'i (19, 77) et Ibn Majah (2464, 2476, 2477, 2528). Total affiché : 37 986 → 37 962.

**428 → 561.** Le premier compte ne parlait que de hadiths. Ajouts : 74 des 91 retraits (17 y étaient déjà), les numéros doubles, 11 livres, les guides, 4 passages d'al-Baghawi, 12 réponses, une lecture de preuves, 19 langues. Un dossier garde son identifiant.

| Discipline | Dossiers |
|---|---|
| Hadith | 386 |
| Éditions | 135 |
| Traductions | 19 |
| Fiqh | 9 |
| Chaînes, fondements du droit, tafsir | 4 chacun |

**Les 91 retraits** : 57 par précaution, 9 pour défaut technique, 7 excessifs, soit **73 réexaminables** ; **15 indispensables** ; **3 qui demandent un spécialiste** (at-Tirmidhi 2631, 2669, 2761). 73 + 15 + 3 = 91. Le « 18 » est 15 + 3.

**21 132 et 3 786.** Les 3 786 jugements faux du recueil de l'IA sont tous parmi les 21 132 du lecteur. Ils ne s'ajoutent pas : **21 132 jugements faux distincts, sur 18 849 hadiths**.

**Ibn Majah 2528.** Deux récits sous ce numéro, un seul jugement collé aux deux. L'app n'en affiche aucun (« degré non établi »), l'IA ne reçoit ni l'un ni l'autre. L'original reste dans `outils/bibliotheque/sources/`.

## Un numéro ne prouve pas un récit
`outils/biblio01b5/correspondance.py` compare les textes, plus les numéros : 34 087 récits des six recueils, les 5 798 du recueil de l'IA, les 114 des guides.

| | Récits | Même texte | Autre récit ou proche | Sans équivalent |
|---|---|---|---|---|
| Abu Dawud | 5 276 | 5 272 | 0 | 4 |
| at-Tirmidhi | 4 053 | 3 886 | 37 | 130 |
| an-Nasa'i | 5 768 | 5 670 | 7 | 91 |
| Ibn Majah | 4 345 | 4 331 | 6 | 8 |
| al-Bukhari (aucun degré) | 7 277 | 7 252 | 25 | 0 |
| Recueil de l'IA | 5 798 | 5 798 | 0 | 0 |
| Guides | 114 | 114 | 0 | 0 |

- Muslim (7 368) n'est pas comparable ainsi : l'autre base le numérote autrement. Aucun degré n'y est attaché, donc aucun risque d'attribution.
- Parmi les récits différents, six gardent un avis : at-Tirmidhi 1424 et 1425 (second récit), an-Nasa'i 77 (second), Ibn Majah 2464, 2476, 2477. Pour chacun, la page de l'édition a été reconnue **à son texte**, et porte ce jugement. Aucune erreur trouvée.
- Un essai automatique (`tests/finales.test.mjs`) échoue si un autre récit de ce genre reçoit un avis.
- Limite : seuls les livres dont une seconde copie numérique existe ici ont été comparés, soit les six recueils. Pour les autres livres, qui ne portent aucun degré, seuls les numéros répétés ont été vérifiés.
