# CORAN 04B : préserver le sens après un retrait

01/01/2027 · 0 $ · rien en ligne, rien fusionné. Tout ce qui suit est un prototype, branché à rien.
« Relu par IA » n'est jamais une validation religieuse. Aucune personne qualifiée n'a relu.

**En un mot : le progrès est réel, l'objectif n'est pas atteint.** Sur 200 cas inédits, 55 phrases trompeuses sur 108 restent sans avertissement voisin. Ne pas publier en l'état.

## Les 18 réponses

1. **Pourquoi 38 suppressions changeaient-elles la conclusion ?** Le filtre des hadiths remplaçait un morceau de phrase par « … » et laissait le reste. Ce qui disparaissait : la proposition principale (20), une exception (8), une négation (5), une négation avec sa condition (2), un avis contraire (1), une condition (1), une référence (1).
2. **Combien sont corrigées ?** En version d'essai, plus aucun fragment trompeur n'est affiché sur les 53 cas (38 + 15) ; 33 en montraient un. La phrase part entière, avec un avis. **L'information, elle, n'est pas rendue** : pour 41 cas sur 53, l'app saurait dire où la lire dans l'ouvrage.
3. **Négations encore perdues ?** 0 sur 9 non vue quand une phrase est transformée ; 0 sur 8 quand une phrase entière part.
4. **Conditions ?** 1 transformation non vue ; 3 phrases trompeuses laissées sur 9.
5. **Exceptions ?** 0 transformation non vue sur 4 ; 3 phrases trompeuses laissées sur 8. Une restriction : 5 sur 10.
6. **Dépendances manquées sur les anciennes réponses ?** Les six connues sont vues : 2 suspendues, 4 signalées. Sur un nouveau tirage de 70 retraits relus par IA, 1 manquée.
7. **Lot inédit ?** 200 cas, une seule mesure : 55 phrases trompeuses laissées, 32 averties, 21 suspendues ; 34 phrases justes perdues sur 344 ; aucune réponse vidée ; 0,33 ms. Objectif de 5 % manqué. Détail : `02-STRATEGIES.md`.
8. **Meilleure architecture ?** L'IA qui écrit déclare elle-même les liens entre ses phrases, dans le même appel ; un contrôle sans IA (stratégie G) passe derrière ; un avis reste toujours à l'endroit du retrait. Non essayée avec un vrai modèle : il faudrait payer.
9. **Combien des 74 sont signalées en version privée ?** 74 sur 74, vérifiées une par une dans un navigateur, en français et en arabe. Aucun livre modifié.
10. **Combien des 1 358 sont de vraies erreurs ?** 13 démontrées. 587 demandent une personne, le reste s'explique. 133 ont été lus par IA, les autres classés par règle.
11. **Combien des 56 fragments restent non détectés ?** 20 avec la méthode nouvelle seule, 15 si l'on y ajoute la version B jamais publiée. Aujourd'hui sur le site : les 56.
12. **Les huit paragraphes d'at-Tabari ?** 4 conservés en entier, 2 en partie (79 % et 41 %), 2 encore bloqués.
13. **Originaux intacts ?** Oui : 31 fichiers, 6 236 versets, 604 pages, police ; aucun livre modifié, donc les 74 passages sont inchangés.
14. **Dossiers pour une personne qualifiée ?** 1 149 sans double : 549 de CORAN 04 (les 74 erreurs et les 47 lectures comprises) et 600 des 1 358. Ces 600 se ramènent à 314 groupes.
15. **Compétences réutilisables sans IA ?** Cinq, dans `01-CINQ-FONCTIONS.md`.
16. **Version privée prête pour le téléphone ?** Oui : hébergée, protégée, essayée à 360 et 390 px. Pas encore sur un vrai téléphone. Détail : `05-VERSION-PRIVEE.md`.
17. **Ce qui empêche une publication ?** Les 55 phrases laissées ; 34 phrases justes perdues ; 15 faux soupçons sur 35 reformulations fidèles ; aucun vrai modèle essayé ; avis en 20 langues écrits par IA ; aucune relecture humaine.
18. **Coût réel ?** 0 $. Aucun appel payant.

## Contre-épreuve sur les anciens textes

191 textes différents, 5 469 lignes, passés par la protection publiée puis par le prototype (`registre-contre-epreuve.csv`). Ce que le serveur pose lui-même (hadith contrôlé, source) a été remplacé par un repère neutre, sinon il serait jugé à tort comme écrit par l'IA.

| Nature | Textes | Lignes | Retirées aujourd'hui | Suspendues en plus | Averties |
|---|---|---|---|---|---|
| Réponses du site, 26/12/2026 | 14 | 383 | 5 | 0 | 4 |
| Réponses finales d'essais | 69 | 1 928 | 8 | 4 | 6 |
| Textes bruts de l'IA | 42 | 1 255 | 2 | 2 | 8 |
| Brouillons | 36 | 1 073 | 8 | 4 | 3 |
| Rejeux | 30 | 830 | 4 | 4 | 6 |

- R10, R12, Q03, Q15 : rien n'est retiré. Q04 : une ligne. Q14 : six lignes, deux suspensions justifiées (un avis opposé restait sans son sujet).
- Verset du Trône : cinq lignes retirées, aucune suspendue, quatre averties.
- **Défaut trouvé** : sur 14 lignes suspendues, 2 sont justifiées, 3 discutables et 9 inutiles ; la plupart de ces 9 sont des aveux de limite (« je n'ai pas pu vérifier »). Un aveu de limite ne devrait jamais partir. Non corrigé, pour ne pas régler le programme sur ces textes.
- Ces jugements sont ceux d'une IA. Les 53 cas et les 414 retraits sont des simulations ou des textes modifiés, pas des réponses vues par des lecteurs.

## Les autres fichiers

`CRITERES.md` (écrit avant la mesure) · `01-CINQ-FONCTIONS.md` · `02-STRATEGIES.md` · `03-LIVRES.md` · `04-GITHUB-VERCEL.md` · `05-VERSION-PRIVEE.md` · registres `.csv` · `scelles.sha256` (lot final et critères).
Le lot `tests/coran-04b/lot-final.json` est désormais connu : il ne prouve plus rien pour la suite.
