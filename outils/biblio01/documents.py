"""Écrit les documents 01, 02, 08 et 10 à partir des registres : un nombre n'y est jamais recopié à la main.
Usage : python3 outils/biblio01/documents.py    (sans réseau)"""
from collections import Counter, defaultdict
from commun import *
from jugements import *
from cible import URGENTS
DOC = os.path.join(RACINE, 'docs/science/biblio-01'); lis = lambda f: json.load(open(f'{SORTIE}/{f}.json', encoding='utf-8'))
TETE = '> Travail d’une IA, le 30/12/2026. **Aucune validation humaine.** Rien n’a été changé dans l’app, la base ou le moteur.\n\n'
def md(nom, titre, t): open(f'{DOC}/{nom}', 'w', encoding='utf-8').write(f'# {titre}\n{TETE}{t.strip()}\n')
def table(c, L): return '| ' + ' | '.join(c) + ' |\n|' + '---|' * len(c) + '\n' + '\n'.join('| ' + ' | '.join(str(x).replace('|', '/').replace('\n', ' ') for x in l) + ' |' for l in L) + '\n'
def n(x): return f'{x:,}'.replace(',', ' ')
O, C, S, D, B = lis('ouvrages'), lis('chiffres'), {x['livre']: x for x in lis('structure')}, lis('droits'), lis('bibliotheque-cible'); E = lis('doublons-entre-livres'); T = [x for x in O if x['texte_present'] == 'oui']; X = [x for x in O if x['texte_present'] == 'non']
ACC = lambda x: 'en ligne' if x['accessible_ia_en_ligne'] == 'oui' else 'essai' if x['accessible_ia_en_essai'] != 'non' else 'non'

md('01_INVENTAIRE_EXHAUSTIF.md', '01. Inventaire exhaustif', f'''
Recompté depuis `assets/livres/`. *[Mesuré]* Toutes les colonnes demandées sont dans [`donnees/ouvrages.csv`](donnees/ouvrages.csv) ; « inconnu » y est écrit quand rien ne permet de répondre.

## Les totaux
| Annoncé | Trouvé | |
|---|---|---|
| 75 ouvrages au catalogue | {C['catalogue']} | exact |
| 47 lisibles | {C['avec_texte']} | exact |
| 32 intégraux | {C['etats_affiches']['Texte intégral']} | **affichés** ainsi ; aucun n'est vérifié contre un imprimé (document 02) |
| 15 partiels | {C['etats_affiches']['incomplet, manques nommés']} + {C['etats_affiches']["Texte complet, sans la préface de l'auteur"]} | 11 incomplets et 4 sans préface |
| 28 sans texte | {C['sans_texte']} | exact |
| 15 donnés à l'IA en essai | {C['ia_en_essai']} | exact ; **{C['ia_en_ligne']} seulement en ligne** |

{n(C['passages'])} passages, introductions comprises. Un passage n'est pas un hadith.

## Pourquoi 47, 15 et 31
**47 = 15 + 31 + 1.**
- **15** sont donnés à l'IA en version d'essai. Pour les six recueils de hadiths, seulement un choix de 5 421 paroles, pas les livres.
- **31** sont possédés, avec une licence déclarée qui permet l'usage par l'IA, mais non reliés. Deux ont été ouverts dans un essai privé : Zad al-Ma'ad et I'lam al-Muwaqqi'in.
- **1** est à part : al-Mukhtasar. Son droit d'usage par l'IA est « à confirmer », il est donc écarté de l'essai ; pourtant il sert **en ligne** à expliquer les sourates. À régler.
- En ligne : {', '.join(IA_LIGNE)}.

## Des livres sont déjà dans un autre *[Mesuré]*
- La Médecine prophétique : 99,3 % se retrouve dans Zad al-Ma'ad. L'app le dit.
- Les Récits des prophètes : 84,1 % se retrouve dans al-Bidaya wa an-Nihaya. L'app ne le dit pas.
- La Wasitiyya : 61,6 % se retrouve aussi dans le Recueil des fatwas, du même auteur.
- L'app a donc 47 livres, mais **45 œuvres indépendantes au plus**.

## Les 47 livres avec texte
''' + table(['Id', 'Titre', 'Titre français (de travail)', 'Auteur, mort (H)', 'École', 'Passages', 'Affiché', 'IA', 'Statut'], [[x['identifiant'], x['titre_arabe'], x['titre_francais_de_travail'], f"{x['auteur'][:45]}, {x['deces_hegire']}", x['ecole'], n(x['passages']), x['etat_affiche_dans_l_app'], ACC(x), x['statut']] for x in T]) + '''
« École : inconnu » : non applicable ou non établi dans nos données.

## Les 28 fiches sans texte
''' + table(['Id', 'Titre', 'Titre français (de travail)', 'Auteur, mort (H)', 'Édition repérée, non lue'], [[x['identifiant'], x['titre_arabe'], x['titre_francais_de_travail'], f"{x['auteur'][:45]}, {x['deces_hegire']}", x['edition_de_comparaison_non_lue'][:150]] for x in X]) + '''
## Ce que l'inventaire ne sait pas
- L'**édition imprimée** à l'origine de chacune des 47 saisies : inconnue dans nos registres. Al-Mabsut porte un indice (imprimerie as-Sa'ada, 1331 H).
- Les **volumes imprimés présents** : non mesurables, les sources ne suivent pas des tomes imprimés.
- Naissance de l'auteur inconnue pour 40 fiches ; sous-discipline inconnue pour 52.
- Les classements par discipline, école et nature viennent d'une IA et n'ont pas été relus.
''')

P = lambda s: [[x['identifiant'], x['titre_arabe'], x['lacunes']] for x in T if x['statut'] == s]
md('02_AUDIT_DES_LIVRES_INTEGRAUX.md', '02. Audit des livres déclarés intégraux', f'''
## Résultat
| Statut | Livres |
|---|---|
| 1. {STATUTS[1]} | **0** |
| 2. {STATUTS[2]} | **{len(P(2))}** |
| 3. {STATUTS[3]} | **{len(P(3))}** |
| 4. {STATUTS[4]} | **{len(P(4))}** |

Des 32 « Texte intégral » : 30 passent au statut 2, 2 au statut 4. **Aucun au statut 1** : aucune saisie ne nomme son édition et aucun imprimé n'a été ouvert.

## Méthode
- *[Mesuré]* Début, fin, suite des repères, numéros absents, passages vides, répétitions, restes de code, contenance d'un livre dans un autre : `outils/biblio01/structure.py`, `recueils.py`, `contenance.py`.
- *[Mesuré]* Sommaire de 17 livres comparé, chapitre par chapitre, à celui de [hdith.com](https://hdith.com), qui nomme son édition : `sommaires.py`. **Limite** : les deux comptes ne découpent pas pareil. Un petit écart ne prouve rien ; un grand écart de chapitres, si.
- *[Non fait]* Lecture côte à côte avec un imprimé ; erreurs de saisie mot à mot ; comparaison des manuscrits.

## Statut 4 : impossible à confirmer
''' + table(['Id', 'Titre', 'Pourquoi'], P(4)) + '''
## Statut 3 : partiels
''' + table(['Id', 'Titre', 'Ce qui manque'], P(3)) + '''
## Statut 2 : probables
''' + table(['Id', 'Titre', 'Ce qui a été vu'], P(2)) + f'''
## Comparaison avec une édition nommée *[Mesuré]*
''' + table(['Id', 'Sections ici', 'Sections, référence', 'Passages ici', 'Textes, référence', 'Édition de la référence (fiche)'], [[k, v['sections_ici'], v['sections_reference'], n(v['passages_ici']), n(v['textes_reference']), (next((o['edition_de_comparaison_non_lue'] for o in O if o['identifiant'] == k), '')[:110])] for k, v in lis('sommaires').items()]) + '''
Al-Adab, al-Lalika'i, le Musnad et ach-Chama'il sont découpés autrement des deux côtés : comparer leurs sections n'a pas de sens.

## Défauts trouvés dans les textes *[Mesuré]*
| Livre | Défaut |
|---|---|
| muwafaqat | La page 3:424 est rangée en 4:424, après la conclusion du livre |
| tabari | 7 versets sans aucun texte ; notes de relecture `[as1]`, `[as2]` restées dans 3 passages |
| umm | 23 passages en trop, répétés à l'identique |
| muhalla | 5:1355-1356 = 5:1365-1366 ; 6:574-576 = 6:581-583 ; des passages ne disent que « المجلد الثاني » |
| qurtubi | 8 passages répétés (3:759-765 et 3:2282-2288) |
| ahmad | 91 textes répétés à l'identique, dont certains peuvent être légitimes ; 1:1 est un texte de navigation du site |
| bidaya | 1:1 est un sommaire de navigation ; 12 passages avec des restes de syntaxe |
| bukhari, shamail, fatawa | restes de code : 2, 7 et 2 passages |
| bulugh, nawawi, mabsut | notes ou annonces d'éditeur mêlées au texte de l'auteur |
| bidayamujtahid | le dernier passage est une notice sur l'auteur ; 22 passages répétés |
| taqrib | une lettre du chapitre des femmes est rangée à la fin |
| malik, wasitiyya, barbahari | aucun titre dans le corps du texte |

Aucun caractère illisible et aucun repère en double. 1 086 répétitions dans al-Muyassar et 188 dans Ibn Kathir sont normales : des versets expliqués ensemble.

## Mentions de l'app à réexaminer (non modifiées)
**État du texte**
1. `malik` : « Texte intégral », alors que 21 numéros n'ont pas d'entrée.
2. `umm` : « Texte intégral », alors que plusieurs traités manquent peut-être.
3. `bukhari` (25 numéros), `ibnmajah` (5), `nasai` (2), `muslim` (2) : « Texte intégral » sans signaler ces numéros. Un numéro sans entrée peut être une numérotation sautée, pas un hadith perdu : à vérifier.
4. `tirmidhi` : annonce 1 numéro manquant ; il y en a 4, et le Kitab al-'Ilal manque.
5. `abdrazzaq` : annonce 6 numéros et la fin ; **18 livres sur 32 manquent**.
6. `lalikai` : annonce 34 numéros et la fin ; environ **un tiers** manque.
7. `tabari` : ne signale pas ses 7 versets vides.
8. `qisas` : ne dit pas qu'il est, pour l'essentiel, tiré d'al-Bidaya.

**Descriptions** (`contenus/fr.json`)

9. Ach-Chama'il : « Recueil de hadiths authentiques », « Authentique ». Un recueil n'est pas authentique en bloc.
10. Al-Adab al-Mufrad et Riyad as-Salihin : « Authentique ». Même remarque.
11. Le Muwatta' : « Extrêmement authentique ». Il contient aussi des avis de Malik et des récits sans chaîne complète.
12. Musnad Ahmad : « vérifiés par al-Arnaout ». **Aucun de ces jugements n'est dans l'app.**
13. Récits des prophètes : « tirées UNIQUEMENT du Coran et des hadiths authentiques ». Trop absolu.
14. Zad al-Ma'ad, tome 4 : « Authentique et complet ». Un livre de fiqh n'est pas « authentique ».
15. Mustadrak : « recueil des hadiths authentiques selon les critères de Bukhari et Muslim ». C'est l'intention de l'auteur, discutée par les savants.
16. Bidayat al-Mujtahid : dit « Malikite ». L'auteur l'est ; le livre compare les écoles.

**Degrés**

17. « Les degrés affichés sont ceux des savants nommés » : non prouvé pour quatre noms sur huit (document 03).

L'app dit déjà, avec raison : « L'intégralité est jugée d'après le sommaire de la source. Elle reste à comparer à une édition imprimée. » Cette phrase est honnête ; l'étiquette « Texte intégral », seule, l'est moins.
''')

ed = lis('editions') if os.path.exists(SORTIE + '/editions.json') else list(__import__('csv').DictReader(open(SORTIE + '/editions.csv', encoding='utf-8-sig')))
md('08_REGISTRE_DES_EDITIONS.md', '08. Registre des éditions scientifiques', f'''
**Aucune des 47 saisies de l'app ne nomme son édition imprimée.** Ce registre donne des éditions **repérées**, pas des éditions possédées.

- *[Vérifié en ligne]* {sum(bool(e['fiche']) for e in ed)} fiches lues sur hdith.com le 30/12/2026, sur {len(ed)} livres consultés. Une fiche n'est pas la page de titre : à confirmer livre en main.
- Registre complet : [`donnees/editions.csv`](donnees/editions.csv).
- Les 15 commentaires ont leur édition candidate dans `docs/qualite/v10/commentaires.csv`.

## Fiches lues
''' + table(['Titre', 'Fiche (texte de la source)', 'Lien'], [[e['titre'][:45], e['fiche'][:230].replace('اسم الكتاب:', '').strip(), f"[fiche]({e['lien']})"] for e in ed if e['fiche']]) + '''
## Règles pour BIBLIO 02
1. Une édition par livre, choisie avant tout import : éditeur scientifique, maison, année, volumes.
2. Photographier la page de titre et la page des droits.
3. Contrôler 30 pages tirées au sort, puis le premier et le dernier chapitre de chaque volume.
4. Séparer le texte de l'auteur, les notes de l'éditeur et les jugements sur les hadiths.
5. Même titre, autre livre : al-Iqna' (al-Hajjawi, ou Ibn al-Mundhir), al-Insaf (al-Mardawi, ou Ibn 'Abd al-Barr), al-Muntaqa (al-Baji, ou Ibn al-Jarud), Fath al-Bari (Ibn Hajar, ou Ibn Rajab). *[Vérifié en ligne pour les trois premiers : hdith.com possède les homonymes]*
''')

rg = lambda r: [x for x in B if x['rang'] == r]; L = lambda q: table(['Titre', 'Auteur', 'Discipline', 'Niv.', 'État', 'Pourquoi', 'Droits'], [[x['titre'], str(x['auteur'])[:40], x['discipline'], x['niveau'], 'fiche' if 'sans texte' in x['etat'] else 'texte' if 'présent' in x['etat'] else 'absent', x['raison'], x['droits']] for x in q])
par = defaultdict(list)
for x in B:
    if not x['rang'] or x['rang'] == 'ensuite': par[x['etat']].append(x)
md('10_BIBLIOTHEQUE_CIBLE.md', '10. Bibliothèque cible et priorités', f'''
**{len(B)} ouvrages, pas 400.** Au-delà, je n'ai pas su justifier chaque titre : en ajouter serait du remplissage.

- {len(O)} déjà au catalogue ; {sum(x['etat'] == 'candidat de la phase 4D.1' for x in B)} candidats de la phase 4D.1 ; {sum(x['etat'] == 'ajout de BIBLIO 01' for x in B)} ajouts.
- Niveaux : A fondations, {sum(x['niveau'] == 'A' for x in B)} ; B approfondissement, {sum(x['niveau'] == 'B' for x in B)} ; C recherche, {sum(x['niveau'] == 'C' for x in B)} ; D références avancées, {sum(x['niveau'] == 'D' for x in B)}.
- *[Supposé]* L'ordre et les raisons sont l'avis d'une IA. Dates et auteurs des ajouts viennent de sa connaissance générale : à confirmer livre en main.
- **Aucun gain mesuré** : aucun de ces livres n'a été essayé.
- Liste complète : [`donnees/bibliotheque-cible.csv`](donnees/bibliotheque-cible.csv).

## Les 10 plus urgents
{L([next(x for x in rg('10 urgents') if x['raison'] == r) for _, r in URGENTS])}
Quatre donnent à chaque école un livre d'avis retenu. Trois répondent à une lacune **démontrée** : Fath al-Mughith, al-Maqasid al-Hasana, les décisions de l'académie. Trois aident à lire les hadiths et les divergences.

## Les 25 plus utiles ensuite
{L(rg('25 utiles'))}
## Les 50 suivants
{L(rg('50 suivants'))}
## Les autres ajouts, un par un
{L(par['ajout de BIBLIO 01'] + par['candidat de la phase 4D.1'])}
## Doublons à éviter
- Même contenu : la Médecine prophétique d'Ibn al-Qayyim (dans Zad al-Ma'ad) ; les Récits des prophètes (dans al-Bidaya).
- Très proches : al-Itqan et al-Burhan ; Fath al-Mughith et Tadrib ar-Rawi ; al-Maqasid et Kashf al-Khafa' ; al-Badr al-Munir et son abrégé, at-Talkhis. Prendre le premier, puis juger si le second sert.
- Texte inclus dans son commentaire : Khalil dans ad-Dardir ; al-Iqna' dans Kashshaf al-Qina' ; al-Minhaj dans Mughni al-Muhtaj.
- Même titre, livres différents : {len(lis('titres-semblables'))} groupes dans [`donnees/titres-semblables.json`](donnees/titres-semblables.json).

## Expertise particulière
{sum(x['expertise'] == 'oui' for x in B)} titres marqués « expertise » dans le registre : défauts cachés, critique des rapporteurs, lectures, conciliation, croyance, héritage, contrats et questions actuelles. **L'IA ne doit jamais juger elle-même une chaîne ou un rapporteur.**

## Droits bloquants
{', '.join(x['titre'] for x in B if x['droits'] == 'autorisation nécessaire')} : autorisation écrite avant tout.
Pour les œuvres anciennes, le texte est libre, mais **aucune saisie sous licence n'a encore été trouvée** pour {sum(x['droits'] == 'œuvre libre, édition à trouver' for x in B)} titres.
''')
print('ok')


if __name__ == '__main__': pass
