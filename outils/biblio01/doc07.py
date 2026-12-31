"""Écrit le document 07. Usage : python3 outils/biblio01/doc07.py    (sans réseau)"""
from documents import *
R = lis('universites'); k = Counter(r['statut'] for r in R)
md('07_REFERENTIEL_UNIVERSITAIRE.md', '07. Référentiel universitaire international', f'''
**Aucune université n'a vu, approuvé ou validé NourIslamia.**

**Le référentiel n'est pas équilibré.** {sum(r['etablissement'] == 'Umm al-Qura' for r in R)} preuves sur {len(R)} viennent d'une seule université, Umm al-Qura. Il ne dit donc pas ce que « les universités » enseignent. Registre : [`donnees/universites.csv`](donnees/universites.csv).

## Établissement par établissement
| Établissement | Livre et page trouvés ? | Ce qui a été fait |
|---|---|---|
| Umm al-Qura | **oui** | Licence, masters et doctorats lus les 29 et 30/12/2026 |
| Al-Azhar | en partie | Lectures de la mosquée et livres du lycée. **Rien pour l'université** |
| Médine | non | [Matières de la licence à distance](https://iu.edu.sa/برنامج-الشريعة-عن-بعد), aucun livre |
| Imam Muhammad ibn Saud | non | Descriptifs repérés (fqh115, fqh264, fqh354) ; le site coupe la connexion |
| Al-Qarawiyyin | non | Site en panne |
| Dar al-Hadith al-Hassania | non | [Formation](https://edhh.ma/نظام-التكوين/) et [102 thèses](https://edhh.ma/ملخص-الأطروحات/) : mentions dans des thèses, pas des manuels |
| Ez-Zitouna | non | Un seul fichier ouvert : une annonce de recrutement |
| IIUM, Malaisie | non | Plans d'études repérés, intitulés seulement ; le site coupe la connexion |
| IIU Islamabad | non | [Matières de la licence 2024](https://www.iiu.edu.pk/wp-content/uploads/2024/09/LLB-Hons-Shariah-Law-New-Scheme-Study-w-e-f-Fall-2024-26092024.pdf), aucun livre |
| Université de Jordanie | non | Descriptif de fiqh comparé repéré (cours 0402453) ; le site refuse la demande |
| Université du Qatar | non | Pages des cours repérées ; elles renvoient à l'accueil |
| Afrique de l'Ouest | en partie | [Étude du CODESRIA](https://books.codesria.org/index.php/pub/en/catalog/download/84/585/1484?inline=1), p. 21, lue : Mukhtasar Khalil et ar-Risala, « les deux textes malikites fondamentaux » enseignés par les Wangara. Une étude, pas un programme |

## Les statuts
''' + table(['Statut', 'Preuves'], [*k.most_common(), ['présence en bibliothèque', '0 : aucun catalogue consulté'], ['mention dans une thèse', 'relevées à Rabat, non comptées ici'], ['résultat de recherche non ouvert', 'non compté : Imam, IIUM, Jordanie, Qatar']]) + '''
## Les livres les plus cités, dans l'app
''' + table(['Ouvrage', 'Cours', 'Dans l’app'], [[t, c, next(r['dans_l_app'] for r in R if r['ouvrage'] == t)] for t, c in Counter(r['ouvrage'] for r in R if r['dans_l_app'] != 'absent').most_common(10)]) + '''
## Les livres absents de l'app
''' + table(['Ouvrage', 'Cadre', 'Cours', 'Statut', 'Page'], [[r['ouvrage'], r['etablissement'] + ', ' + r['diplome'], r['cours'], r['statut'], r['page']] for r in R if r['dans_l_app'] == 'absent']) + '''
« الإقناع » du lycée azharite est le livre chaféite, pas celui d'al-Hajjawi.

## Lecture honnête
- Al-Mughni, I'lam et Bidayat al-Mujtahid sont souvent cités : bon signe pour nos livres, dans **un seul** pays.
- Pour l'école malikite, la preuve la plus nette est ouest-africaine et historique.
- Un livre cité dans un cours n'est pas l'avis retenu d'une école.

## Pour l'équilibrer
Demander les bibliographies par écrit aux facultés, avec ton accord. Priorité : Qarawiyyin et Hassania, Zitouna, Médine, al-Azhar, IIUM. Personne n'a été contacté.
''')
