# CORAN 03 : les citations

31/12/2026, 0 $, **pas en ligne**.

## La règle
Une IA ne donne qu'une référence, `[[2:255]]` ou `[QURAN:2:255]`. Le texte vient du corpus contrôlé. Tout verset écrit ou annoncé par l'IA est retiré, **même exact**, et remplacé par un avis. Une référence qui n'existe pas n'est ni corrigée ni montrée. Une variante n'est jamais dite fausse : l'avis renvoie à un spécialiste.

## Une seule protection
`coran-garde.js`, appelée par `api/_coran.js` et par la page.

| Parcours | Où |
|---|---|
| Nour (courtes, approfondies, chercheurs, résumés, corrections) et ses traductions | dernière porte de `api/chat.js` |
| Explication des savants, nouvelle ou gardée | `api/savants.js` |
| Traduction d'un livre, nouvelle ou gardée | `api/_traduire.js`, `api/livres.js` |
| Prêche : écriture, réécriture, contrôle | `api/imam.js`, `api/_imam.js` |
| PDF | `api/pdf.js` |
| Anciennes réponses, partage, copie | `index.html` |
| Anciens prêches : vue, impression, partage, minbar | `imam.js` |
| Livres donnés à l'IA | citations douteuses remplacées par […] |

Pendant l'écriture, une ligne qui peut contenir une citation attend d'être finie et contrôlée. Un futur module doit passer par `gardien()` ; `controle.py` vérifie que les modules actuels y passent encore.

Huit sortes de contenu sont séparées (`SORTES`) : Coran, sens, tafsir, citation d'un livre, savant, hadith, question, IA. À l'écran, `data-contenu` marque le Coran, le sens, la citation d'un livre, la question et l'IA. Tafsirs, savants et hadiths ont leur propre présentation avec leur source, sans cette marque.

## Les essais
Lot final de 649 cas, figé avant l'écriture de la protection (`lot-final.sha256`).

| | Résultat |
|---|---|
| **Première mesure, avant tout réglage sur ce lot** | 646 sur 649 : 3 versets coupés en petites lignes, en arabe, passaient |
| Après correction | 649 sur 649 |
| Second lot, autre tirage, jamais vu avant | 649 sur 649 |

Le lot final a donc servi une fois à corriger : ce n'est plus un lot neuf. Les textes altérés sont fabriqués en mémoire et ne sont jamais publiés.

**Ce qui passe encore.** Un verset altéré glissé dans une phrase arabe, sans annonce, ni guillemets, ni signes : 2 sur 90 au dernier tirage de développement. Rien ne l'y présente comme du Coran, mais un lecteur peut le reconnaître.

**Ce qui est bloqué à tort.** Aucun des 84 cas permis du lot. Sur du texte brut de livres : 12 passages sur 600 en réponse arabe, 38 sur 600 (de l'arabe pur) en réponse française, 0 hadith sur 800.

## Les anciens contenus
Base lue seulement. Onze traductions de livres contiennent de l'arabe voyellé (CORAN 01 n'en comptait que quatre) : 1 Bukhari en ourdou, 1 Ibn Kathir en swahili, 9 at-Tabari en français.
- La plupart de cet arabe est dans le champ des versets, repris du livre, pas écrit par l'IA. Le reste : basmala, mots expliqués par at-Tabari, un vers de poésie, et une lecture rapportée de 7:127 qui diffère de Hafs. Cette lecture n'est ni bloquée ni dite fausse : elle est à montrer au spécialiste.
- La protection, essayée dessus, retirait d'abord 30 passages, dont la salutation ﷺ et un hadith entier. Corrigé : il en reste 6, prudents, dans at-Tabari.
- Rien n'a été modifié ni supprimé. Aucun compte n'a été ouvert : les prêches et réponses des personnes n'ont pas été lus, l'essai s'est fait sur des exemples fabriqués.
- Vrai générateur de PDF essayé dans une copie isolée : un verset posé par l'app est imprimé, deux versets altérés sont retirés.
- Un PDF déjà téléchargé ne peut pas être corrigé.
- Dans l'éditeur du prêche, l'imam voit encore son propre texte, tel quel, pour pouvoir le corriger.

## Les passages des livres
`registre-passages.csv` : 2 422 passages, avec leur place, leur empreinte et le verset voisin, sans leur texte.

**Le nombre 1 759 de CORAN 01 n'était pas stable** : le même programme donnait de 1 716 à 1 801, car il choisissait au hasard entre versets à égalité. Le registre essaie toutes les égalités, donne toujours le même résultat, et contient tous les passages trouvés en relançant trois fois le premier calcul. Il est plus large, avec plus de fausses correspondances, dont des hadiths.

Avant l'IA, 2 421 sont écartés ; s'ils ressortaient annoncés comme du Coran, les 2 422 seraient refusés. Le dernier (al-Bulugh) arrive à l'IA, pas au lecteur.

Classement prévu pour CORAN 04 : identique, partielle, graphie, vocalisation, variante possible, commentaire incorporé, numérisation, importation, erreur du fournisseur, fausse correspondance, expertise humaine. La colonne « indice » n'est pas un classement.

### Les anomalies signalées
| Passage | N° du registre | Origine |
|---|---|---|
| Riyad as-Salihin, 23:51 | 2193 | déjà dans le paquet npm « hadith » 1.3.0, mot pour mot |
| At-Tabari, 7:204, deux fois | 2353 et 2354 | déjà dans la base du Centre Tafsir |
| At-Tabari, 34:27 | 2375 | déjà dans la base du Centre Tafsir |

Ce n'est donc pas notre importation. L'imprimé n'a pas été ouvert : on ne peut pas dire si la faute vient de la saisie ou du livre. Les ouvrages n'ont pas été touchés.
