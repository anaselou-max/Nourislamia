# CORAN 04H : rapport décisionnel

02/01/2027. 0 $ dépensé, aucun appel à la vraie IA, rien en ligne, `main` intact, 52 questions réservées fermées.

**Décision conseillée**
1. Publier **le correctif 101 seul**, après ton accord (`correctif-101/`).
2. **Ne pas publier l'hybride.** Il est nettement meilleur, mais manque l'objectif de moins de 1 % (2,22 %) et avertit trop souvent (67 % de fausses alertes).
3. Ensuite seulement, l'essai réel privé, à 3 $ au plus.

| | A en ligne | B minimale 04G | C expérimentale | D hybride, au gel | D retouchée* |
|---|---|---|---|---|---|
| Erreurs critiques, examen neuf (2 209 cas) | 29,2 % | 29,2 % | 9,6 % | **3,21 %** | 2,22 % |
| Textes justes supprimés | 4,44 % | 4,44 % | 4,57 % | 5,79 % | 5,25 % |
| Parole voisine perdue | 1,54 % | 1,54 % | 2,76 % | 5,57 % | 5,57 % |
| Réponses inutilisables | 4,21 % | 4,21 % | 5,34 % | 0,27 % | 0,27 % |
| Ancien examen 04G (2 495 cas) | 466 | 466 | 13 | 4 | 4 |
| Sens trompeur sans aucun signe (1 232 cas) | 86,8 % | 86,8 % | 86,8 % | 0 %** | 0 %** |

\* Retouchée **après** ouverture de l'examen : ce chiffre n'est plus indépendant. Le résultat qui compte est 3,21 %.
\** Grâce à un avis général en tête de réponse. Sans cet avis : 17,6 % (D seulement). Le sens est **signalé**, pas réparé.

## Les 22 réponses
1. **Pourquoi 466 erreurs ?** 459 sur 468 constats viennent de « Traduire ce passage ». Si un seul mot diffère du mushaf, la comparaison échoue et le texte part tel quel (179). Sinon : numéro imposé sans certitude (122), passage mal identifié (116), citation coupée (51). Cas par cas : `analyse-466.csv`.
2. **Combien dangereuses en production ?** Les 466 sont des cas fabriqués ; aucun n'a été observé dans une vraie réponse. Le mécanisme existe en ligne pour les 466. 67 constats seraient graves s'ils arrivaient. Exposition établie dans nos livres : les 101 connues et les 155.
3. **Pourquoi 13 avec l'expérimentale ?** Surtout deux règles : numéro donné seulement s'il est certain, et citation entre signes traitée comme un tout. Sans l'une ou l'autre, on remonte à 115 ou 114 (`01-ANALYSE.md`).
4. **Combien de textes légitimes supprimés ?** Expérimentale : 55 cas avec perte contre 50, dont 12 nouveaux ; examen neuf : 101 contre 98. Hybride : 116 (128 au gel). **C'est une régression**, due aux phrases retirées entières.
5. **Combien des 155 sont protégées ?** Par l'hybride : 152 ne partent plus à l'IA et aucune n'est plus montrée en entier comme un verset numéroté. Les 31 moyennes : 31 sur 31. Par le correctif 101 : aucune, c'est voulu.
6. **Combien restent ?** 3, toutes faibles, avec l'hybride. 155 tant qu'il n'est pas en ligne.
7. **Les 111 sont-elles mieux classées ?** Oui, par programme : 28 graphies, 14 variantes de lecture possibles, 14 paraphrases, 12 citations partielles, 5 différences éditoriales, **38 impossibles à trancher**. Aucune n'est devenue une faute démontrée. Rien n'est attribué à un auteur.
8. **Les 46 changements de sens sont-ils corrigés ?** Ils sont tous signalés, pas tous réparés. Le lot refait en compte 47 (trois exemples de livres ont été repris). 47 portent l'avis général ; dans 36, chaque phrase restante porte aussi son propre avis ou est partie.
9. **Combien subsistent ?** 11 où une phrase reste sans avis à côté d'elle, seulement sous l'avis général. Souvent cette phrase est juste seule ; ce n'est pas garanti.
10. **« Traduire ce passage » est-il sécurisé ?** Pas en ligne. Dans l'hybride, 720 fautes simulées : aucune montrée. En ligne : 350 montrées. Pas encore essayé avec la vraie IA.
11. **Dans les 20 langues ?** Mécaniquement oui (360 traductions simulées, sauvegardées et rouvertes sans changement). La qualité des traductions n'est pas mesurée. Les avis sont écrits par IA, sans relecture humaine.
12. **Une citation officielle peut-elle encore être modifiée ?** Le corpus, non : aucun fichier changé. Dans l'hybride, un verset numéroté est copié du mushaf. Il reste un faux numéro sur 415 textes exacts (22:7 donné 22:7-8), et des citations écrites par l'IA encore visibles si elles sont cassées par un titre, un tableau ou des points de suspension.
13. **Un hadith peut-il être pris pour un verset ?** Aucun cas sur 399 textes légitimes. Mais 9 de ces textes sont abîmés ou retirés à tort.
14. **Une divergence peut-elle devenir un consensus ?** Oui, en ligne : un avis perd sa preuve et l'autre reste seul. L'hybride avertit. Il ne comprend pas le fond.
15. **Les compétences les plus utiles ?** Critique indépendante, traduction, références, cohérence des conclusions (`03-COMPETENCES.md`).
16. **Consolidées dans le moteur ?** Huit sont devenues du code gratuit. Rien n'a été « appris » par le modèle : ce sont des règles, des données et des consignes.
17. **Combien d'appels nécessaires ?** 2 par question, comme aujourd'hui. 0 de plus.
18. **Coût par question ?** Environ 0,05 $ calculé, jamais payé. L'hybride n'ajoute rien. Une traduction refusée puis refaite coûte un second appel ; la fréquence réelle est inconnue.
19. **Le correctif peut-il être publié séparément ?** Oui. Essayé seul sur la version en ligne : 311 tests réussis, 101 sur 101 arrêtées, aucun autre passage contrôlé n'a changé.
20. **Prêts pour l'essai réel privé ?** Le programme, oui. Il manque ton accord, la clé et un relecteur (`04-ESSAI-REEL.md`).
21. **Quels points demandent des savants ?** Les 38 impossibles à trancher et les 14 variantes ; « phrase retirée ou ligne retirée » ; les avis en 20 langues ; 30 réponses de l'essai réel.
22. **Le prochain chantier ?** Réduire les fausses alertes et les 30 citations coupées restantes, avec un examen neuf ; puis l'essai réel.

## Deux défauts nouveaux, présents en ligne aujourd'hui
- **Preuve remplacée par « … » sans avis.** L'IA écrit « sauf…, car Allah dit : (arabe) ». L'arabe non contrôlé devient « … » et la conclusion reste : 47 des 140 réponses pièges. Les bilans précédents mesuraient la dernière porte seule et ne pouvaient pas le voir. Corrigé dans l'hybride seulement.
- **La lettre allongée « ـ »** empêche de reconnaître un mot. Corrigé dans l'hybride seulement.

## Un choix qui t'appartient
Ta règle dit : la **ligne entière** part. Dans un paragraphe, l'hybride retire la **phrase entière** et garde les phrases voisines. Jamais un morceau de phrase. C'est un écart à ta règle : à accepter ou à refuser.

## Limites
- Examens fabriqués par des IA, même indépendantes : pas des avis de savants.
- Une phrase peut dépendre d'une autre sans aucun mot qui le montre.
- Avec la version hybride, une ligne peut être vue un instant avant la relecture finale.
- `api/_preuves.js`, `api/chat.js`, `api/_traduire.js` et les fichiers du correctif ne sont pas couverts par le sceau des protections ; c'était déjà le cas.
- Aucun essai sur un vrai téléphone.

## Empreintes
- Corpus, inchangé : référence `25deb086…`.
- Hybride, candidate **non validée** : `229d90dd5d9eb03fa54f578801963e4ff38bd075bd4336a95fc9b09535e45d04`.
- Correctif 101 : `b5fe03850f02c0185fa2a1f6359ad74542e0c40302e928b51875a0e40c57823d` (liste dans `correctif-101/empreintes.sha256`).

## Regarder sur le Samsung
Ouvrir le lien privé, se connecter au compte Vercel du projet, puis ajouter `/essai/`. La page montre « en ligne » et « version d'essai » l'un sous l'autre. L'IA y est coupée.

## Refaire
`node --test` · `node outils/coran-04h/registre.mjs <sortie.csv> <sept lectures>` · `NOUR_HYBRIDE=1 PART=0/4 node outils/coran-04h/parcours.mjs` · `node outils/coran-04h/essai-prive.mjs` · `python3 outils/coran-04h/apercu.py dossier <sortie>`. Les examens et leurs cas restent hors de ce dépôt public.
