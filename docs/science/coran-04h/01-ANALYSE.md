# Les 466, les 13, et ce que chaque règle apporte

`analyse-466.csv` : une ligne par constat (468 pour 466 cas), sans texte fautif. Causes, gravité et exposition sont rangées par programme, pas relues une à une par une personne.

| Ce qui arrive | Nombre | Cause |
|---|---|---|
| Le texte fautif part à l'IA | 179 | un mot différent, comparaison perdue, dont 17 négations |
| Numéro imposé ou faux | 122 | plusieurs versets possibles (82), texte altéré (36), passage voisin (4) |
| Mauvaise identification | 116 | ressemblance, répétition, autre graphie |
| Citation coupée | 51 | paragraphes, réponses ou lignes séparés |

Gravité si le cas était réel : 67 graves, 161 moyennes, 240 faibles. 458 cas en arabe, 8 en français. Aucun faux positif, aucune erreur d'attribution ni de divergence dans ces 466 : cet examen ne les cherchait pas ; l'examen du sens s'en charge.

## Ablation de l'expérimentale (on retire une règle à la fois)
| Règle retirée | Critiques (13 avec toutes) | Cas avec perte (55) | Verdict |
|---|---|---|---|
| Numéro seulement si certain | 115 | 55 | **garder** |
| Citation entre signes prise comme un tout | 114 | 68 | **garder** |
| Passages ressemblants mis à part | 37 | 51 | garder ; 4 pertes |
| Accolades à cheval sur deux paragraphes | 31 | 55 | garder |
| Regroupement des morceaux | 16 | 51 | garder ; 4 pertes |
| Lecture des répétitions | 13 | 58 | garder : évite 3 pertes |
| Mémoire entre lignes, étendue | 13 | 51 | **abandonner** : aucun gain, 4 pertes |

Toutes sont gratuites. Aucune ne demande une IA. Les deux premières seules ne suffisent pas : 207 cas ont besoin de plusieurs règles à la fois. Ce qui demanderait une IA : savoir si une phrase **dépend** d'une autre sans mot de liaison.

## Les 13
| Cas | Cause | Hybride |
|---|---|---|
| exact-078, ambig-152, alter-122, 506, 059, 099, 179, 443 (8) | citation entre « », que l'expérimentale ne lisait pas comme des signes | corrigés |
| fragm-221 | trois morceaux, numéro d'une partie seulement | corrigé |
| ambig-159 | cinq mots courants, sans signe ni annonce | **reste** |
| fragm-250, 055, 151 | deux ou trois mots par réponse, dans des réponses séparées | **restent** ; rassembler toutes les réponses accuserait du texte juste |

Une réponse vidée n'est jamais comptée comme réussie : voir « inutilisables » dans `02-EXAMEN.md`.
