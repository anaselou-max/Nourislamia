# Les 2 422 passages (missions 2 et 3)

Registre : `registre-2422.csv` et `.json`. Un numéro stable par passage (`CP-…`), sa place exacte et son empreinte ; **le texte n'est pas recopié**.

**« Examinés » veut dire :** chaque passage a été relu par programme, mot à mot, contre le mushaf et sept textes officiels ou recueils de lectures. Environ 800 citations et 271 cas douteux ont aussi été lus par l'IA. Environ 1 350 passages portant un signe net de hadith ont été classés **par règle, sans lecture un par un**. Aucune personne n'a relu.

## Trois comptes différents
- **Passages signalés** : 2 422, soit 2 069 textes différents et 353 répétitions.
- **Vraies citations du Coran** : 784. Les 1 638 autres sont de fausses pistes, surtout des hadiths.
- **Citations qui diffèrent du mushaf par au moins un mot** : 356.

## Les 16 catégories
| Catégorie | Nombre |
|---|---|
| 1. Citation exacte | 101 |
| 2. Partielle exacte | 161 |
| 3. Graphie | 159 |
| 4. Vocalisation | 9 |
| 5. Codage Unicode | 1 |
| 6. Sans vocalisation | 0 en catégorie principale (notée en second) |
| 7. Variante possible | 21 |
| 8. Variante documentée | 26 |
| 9. Explication mêlée à la citation | 31 |
| 10. Paraphrase | 0 |
| 11. Citation ancienne avec un écart, **non tranchée** | 189 |
| 12. Erreur de numérisation démontrée | 35 |
| 13. Erreur d'importation démontrée | 0 |
| 14. Erreur déjà chez le fournisseur | 39 |
| 15. Fausse correspondance informatique | 1 638 |
| 16. Indéterminé | 12 |

Les catégories 12 et 14 se touchent : les 74 fautes sont **toutes** déjà chez le fournisseur. La 12 est réservée aux 35 cas où une autre saisie du même ouvrage porte le mot du mushaf ; pour les 39 autres, aucune autre saisie ne tranche. Ce sont des erreurs **de copie numérique** : aucun livre imprimé n'a été ouvert, aucun auteur n'est mis en cause.

Un passage n'a qu'une catégorie principale ; les autres sont dans `categories_secondaires`.

## Par ouvrage
« Écart non tranché » : catégories 11 et 16.

| Ouvrage | Passages | Vraies citations | Erreurs démontrées | Écart non tranché | Fausses pistes |
|---|---|---|---|---|---|
| Tafsir at-Tabari | 52 | 52 | 32 | 10 | 0 |
| Majmu' al-Fatawa | 101 | 101 | 15 | 10 | 0 |
| Tafsir as-Sa'di | 138 | 138 | 5 | 70 | 0 |
| Sira Ibn Kathir (Al-Bidaya) | 61 | 60 | 4 | 11 | 1 |
| Tafsir al-Qurtubi | 38 | 38 | 3 | 11 | 0 |
| Bidayat al-Mujtahid (Malikite) | 13 | 13 | 3 | 8 | 0 |
| Qisas al-Anbiya (Ibn Kathir) | 36 | 36 | 3 | 9 | 0 |
| I'lam al-Muwaqqi'in | 5 | 5 | 3 | 1 | 0 |
| Tafsir Ibn Kathir | 34 | 34 | 2 | 10 | 0 |
| Al-Muhalla | 1175 | 47 | 1 | 14 | 1128 |
| Tafsir al-Baghawi | 101 | 100 | 1 | 10 | 1 |
| Zad al-Ma'ad (Tome 4) | 12 | 12 | 1 | 2 | 0 |
| Riyad as-Salihin | 1 | 1 | 1 | 0 | 0 |
| Al-Umm (Shafi'ite) | 24 | 24 | 0 | 10 | 0 |
| Sahih al-Bukhari | 72 | 59 | 0 | 8 | 13 |
| Musnad Ahmad | 10 | 10 | 0 | 6 | 0 |
| Al-Mughni (Hanbalite) | 9 | 8 | 0 | 4 | 1 |
| Sunan Abi Dawud | 10 | 9 | 0 | 2 | 1 |
| Ar-Risala (ash-Shafi'i) | 5 | 5 | 0 | 2 | 0 |
| Sunan ad-Darimi | 1 | 1 | 0 | 1 | 0 |
| Sahih Muslim | 11 | 11 | 0 | 1 | 0 |
| Sunan an-Nasa'i | 9 | 7 | 0 | 1 | 2 |
| Musannaf Abd ar-Razzaq | 3 | 3 | 0 | 0 | 0 |
| Bulugh al-Maram | 390 | 1 | 0 | 0 | 389 |
| Sahih Ibn Hibban | 1 | 1 | 0 | 0 | 0 |
| Sahih Ibn Khuzayma | 4 | 4 | 0 | 0 | 0 |
| Al-Mabsut (as-Sarakhsi) | 102 | 0 | 0 | 0 | 102 |
| Muwatta' Malik | 1 | 1 | 0 | 0 | 0 |
| At-Tibb an-Nabawi (Ibn Qayyim) | 1 | 1 | 0 | 0 | 0 |
| Al-Aqida al-Wasitiyya | 2 | 2 | 0 | 0 | 0 |

Ces nombres ne mesurent pas la qualité d'un livre : un gros tafsir cite beaucoup plus.

## Un angle mort trouvé en route
L'ancienne recherche ignorait les voyelles et les lettres alif, hamza, wâw et yâ'. Un second balayage de 209 731 passages donne **1 358 autres signalements**, comptés à part dans `registre-angle-mort.csv`. Aucun n'est une erreur démontrée.

| Ce que c'est | Nombre |
|---|---|
| Voyelle contraire au mushaf | 571 |
| Bord de citation coupé ou lié | 416 |
| Lettre faible ou petit mot, à relire | 107 |
| Graphie de la hamza | 102 |
| Lecture documentée | 77 |
| Voyelles permutées en série (ancienne police) | 30 |
| Alif final | 29 |
| Faute de saisie probable | 26 |

## Refaire
`python3 outils/coran-citations/classer.py …` ; les sources extérieures et leurs empreintes sont dans `01-FONCTIONS.md`.
