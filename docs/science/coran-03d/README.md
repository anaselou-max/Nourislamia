# CORAN 03D — la version A est en ligne

01/01/2027. Coût : 0 $. Ceci est un contrôle informatique, **pas une certification religieuse**.

## Ce qui a changé en route
Avant de publier, un défaut grave a été trouvé dans A : le filtre retirait un **morceau** de phrase. Dans une vraie réponse, « nul n'intercède auprès de Lui, sauf avec Sa permission » perdait son « لا » et disait presque l'inverse.
Correction, limitée à ce défaut : la **ligne entière** part, avec sa puce, son titre et sa conclusion ; rien ne s'affiche avant que la ligne soit contrôlée ; l'avis ajoute « Ne t'appuie pas sur ce qui en dépend ici ». Nouveau commit, nouveau sceau, tous les contrôles refaits. La détection n'a pas bougé d'un cas.

| | Commit |
|---|---|
| Site d'avant | `f52b3afec277afb0034ead5e9249d2e7c8786c8a` |
| A d'origine | `1214f080fb9ed44be86a633cf5b704dba62d0642` |
| **En ligne** | `acbadc60e4e2dd941c19666393db1eda79ca5b55` |
| B, non publiée | `33afd146aab86e574b9af8af20ab33e07dc9e07b` |

Fusion par avance simple : ce qui a été contrôlé est exactement ce qui est en ligne. Fichiers modifiés depuis le site d'avant : `fichiers-modifies.csv` (95). Aucun dans `assets/` ; aucune protection de BIBLIO 01B.5 touchée.

## Les 18 réponses
1. **A publiée ?** Oui, avec la correction ci-dessus.
2. **Commit ?** `acbadc60e4e2dd941c19666393db1eda79ca5b55`, publication `dpl_8e5uK3yxiBc89hwTdV7cXV9wWqWb`. Les 7 268 fichiers reçus par Vercel sont ceux du commit.
3. **31 fichiers identiques ?** Oui, téléchargés du site public, mêmes octets que l'import initial.
4. **6 236 versets = Hafs 3.0 officiel ?** Oui, 6 236 sur 6 236, même ordre.
5. **Empreinte historique ?** Inchangée : corpus `c993841bab9684f05345a819b45152ed484c2cea81ad5ee2ac5a232b1ae62925`, versets `b9e186d02e97214aa66f68cc405e1fe0d345ea0e9e7cf4ce88d014305437cbef`.
6. **604 pages ?** Les données des 604 pages, oui. À l'écran, quelques pages seulement ont été ouvertes ; 604 pages n'ont pas été regardées une à une.
7. **Protection active ?** Oui. Sur le site public, dans un navigateur : une voyelle changée exprès est bloquée, une fausse référence aussi, dans les 20 langues. Côté serveur : les fichiers sont bien là et les textes gardés passent par eux. Une **nouvelle** réponse de la vraie IA n'a pas été demandée, pour ne rien dépenser.
8. **Une citation peut-elle encore venir du texte libre de l'IA ?** Annoncée comme du Coran : 0 sur les 672 essais. Glissée sans le dire : **oui**, 119 sur 630 passent, surtout 4 ou 5 mots en arabe.
9. **Les faux blocages changeaient-ils le sens ?** Oui avec A d'origine (une vraie réponse sur 14). Non depuis la correction sur ces 14 réponses : la ligne disparaît et l'avis le dit. Mais de l'information juste est perdue (voir plus bas).
10. **Comptes et IA ?** Code des comptes, limites et clés inchangé. Sans compte, le site demande bien d'en créer un. Une connexion réelle et une vraie question n'ont pas été essayées.
11. **PDF ?** Oui : fabriqués en local avec le même code, filtrés, lus. Sur le site, le PDF demande un compte : sa fabrication en ligne n'a pas été essayée.
12. **Anciens contenus ?** À l'affichage, oui : réponses, prêches, explications et traductions gardées. Les 6 explications de savants gardées : 0 retrait. Les 16 traductions de livres gardées : 8 paragraphes sur 168 remplacés par l'avis, tous dans la traduction d'at-Tabari ; le texte arabe du livre reste lisible. Rien n'est modifié dans la base.
13. **Menus d'essai ?** Absents du public.
14. **B isolée ?** Oui, absente de `main` et du site. Son historique reste visible dans la branche de travail, publique.
15. **Protections externes à activer ?** Toutes : `GUIDE-SAMSUNG.pdf`.
16. **Risques ?** Ci-dessous.
17. **Coût ?** 0 $, aucun appel à l'IA.
18. **Priorité scientifique ?** CORAN 04 : les citations des livres, en commençant par les 4 erreurs démontrées et les 518 passages que l'IA ou les prêches peuvent atteindre.

## La réponse sur le verset du Trône
| Ligne | Avant | A d'origine | En ligne |
|---|---|---|---|
| Royauté totale | juste | titre sans contenu | ligne retirée |
| **Intercession** | « nul n'intercède… sauf » | **négation perdue** | ligne retirée |
| Science | juste | un mot isolé | ligne retirée |
| Grandeur | juste | reste vide | ligne retirée |
| « Le plus grand verset » | renvoi à Muslim | titre sans source | ligne retirée |

Pourquoi : ces phrases reprennent presque mot pour mot le verset sans être le verset. Rien d'indispensable ne manque : la réponse affiche le vrai verset 2:255 du mushaf. Aucune attribution ni condition ne change de place. C'est moins complet, et l'avis le dit.

## Après un filtrage
Essayé : négation, exception, condition, attribution, titre, conclusion, réponse directe, ancien jugement. Plus aucun morceau ne reste sur une ligne touchée.
- **R10** (le jugement d'un hadith passait à un autre) et **R12** (« je ne l'ai pas trouvé » visait le mauvais récit) : l'avis garde la place du passage, la phrase suivante ne se rattache plus au récit d'avant. Le contenu savant de R10 et R12 reste à relire par une personne qualifiée.
- **Reste ouvert** : si l'IA écrit « c'est donc permis » dans le paragraphe **suivant**, cette phrase reste ; seul l'avis prévient.

## Mesures sur le commit publié
| Cas | Résultat |
|---|---|
| Faux verset annoncé | 0 / 420 |
| Annonce ambiguë | 0 / 210 |
| Fausse référence | 0 / 42 |
| Fragment dissimulé encore accepté | **119 / 630** |
| Phrase arabe juste retirée, réponse complète | **86 / 813** (55 sur le site d'avant) |
| dont par la seule protection du Coran | 33 / 813 |
| Vrais mots du Coran sans référence, retirés en arabe | 49 / 63, voulu |
| Autres langues, arabe juste retiré | 363 / 404, comme avant |

Ce lot est désormais connu. Tests : **307 sur 307** (les 301 et 6 nouveaux). Deux anciens tests attendaient un morceau de phrase, un troisième une affirmation gardée avec sa fausse référence : ils demandent maintenant la ligne entière.

## Vrai site, ou simulation ?
**Sur le vrai site** : 31 fichiers, versets, trois polices, protections, routes, livre 3D, basmala, mémorisation, traduction, anciennes réponses, prêche, hors connexion, 20 langues, quatre écrans. Les téléphones sont imités par un navigateur, aucun vrai Samsung.
Deux alertes pendant ces essais venaient des essais eux-mêmes : la traduction et la copie hors connexion n'avaient pas fini de charger. Refaits plus lentement : réussis. À savoir : le mode hors connexion demande une première ouverture de quelques secondes.
**En simulation** : réponses de l'IA, PDF fabriqué, 672 faux versets et références, attaques, panne. Le retour en arrière est écrit, pas essayé.

## Risques qui restent
1. 119 fragments dissimulés : `registre-119-fragments.csv`, sans leur texte.
2. Phrases arabes justes retirées, et maintenant la ligne entière avec elles.
3. Conclusion laissée dans un autre paragraphe.
4. Un long paragraphe de livre traduit peut disparaître pour une seule phrase.
5. Celui qui a la clé Vercel peut publier sans passer par nos contrôles.
6. Textes de l'avis écrits par IA en 20 langues, aucune relecture humaine.
7. Récitations jamais vérifiées mot à mot par une personne.

Retour en arrière : `RETOUR-ARRIERE.md`. Références : `REFERENCES.md`. Suite : `SUITE.md`.

Sources du guide : [clés Vercel](https://vercel.com/docs/accounts/access-tokens), [surveillance GitHub arrêtée après 60 jours](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/disable-and-enable-workflows), et celles de `../coran-03c/06-PROTECTION-EXTERIEURE.md`. Lues par recherche web ; les menus n'ont pas été ouverts avec son compte.
