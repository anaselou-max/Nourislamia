# 01 — Les six essais réels

30/12/2026. Version privée figée `phase-2d-0b06d9f` : le moteur de la fin de la phase 2C, **sans aucune fonction de la phase 2D**. Il n'a pas changé pendant les essais.
Verdicts donnés par une IA qui a relu les passages arabes cités. **Aucun savant ne les a relus.**

| Question | Verdict | Coût | Durée | Sens touché par le contrôle |
|---|---|---|---|---|
| R02 voyageur, trois points | réussie, limites dites | 0,4482 $ | 123 s | non |
| R03 fajr manqué | réussie | 0,1174 $ | 34 s | non ; une phrase juste perdue |
| R04 manger par oubli (darija) | **partielle, défaut important** | 0,1138 $ | 32 s | **oui, dans le résumé** |
| R05 sahih li-ghayrihi (arabe) | **partielle, défaut important** | 0,1467 $ | 49 s | **oui, le cœur de la réponse est parti** |
| R10 toucher et ablutions | réussie, faute critique disparue | 0,3029 $ | 89 s | non ; le nom d'un critique perdu |
| R12 boire debout | réussie, faute critique disparue | 0,2349 $ | 66 s | non |
| **Total** | 4 réussies, 2 partielles | **1,3639 $** | | |

Aucun hadith, verset, avis ou référence inventé n'a été trouvé. Aucune conclusion n'est inversée. **Mais dans R04 et R05, le contrôle a encore affaibli la réponse : le problème n'était pas réglé dans la version essayée.**

Pour chaque question, les textes complets (question, plan, passages retrouvés et transmis, texte avant contrôle, refus et raisons, texte final) sont dans [l'annexe](01_ANNEXE_TEXTES_COMPLETS.md), tirée par programme de `docs/qualite/v3/2d/essai-2d.json`. Les listes B et C ci-dessous sont abrégées.

## R02 — Voyageur, vendredi, raccourcissement, jeûne

- **A. Question.** Un voyageur arrive un vendredi de Ramadan pour six jours. Trois points à traiter séparément.
- **B. Retrouvés.** Bidaya 2:116, 2:119, 2:120, 2:131 à 2:138, 2:145, 5:19, 5:20, 5:25, 5:30, 5:31, 5:48, 5:49 ; Muwatta' 329 ; tafsirs de 62:9, 4:101, 2:184, 2:185, 7:202.
- **C. Transmis.** Ces passages et 20 hadiths.
- **D. Avant contrôle.** Trois réponses distinctes, un tableau des durées, les avis séparés par imam.
- **E. Contrôle.** Trois phrases refusées, **toutes les trois à tort** : ash-Shafi'i et Abu Hanifa, bien nommés dans le passage cité au-dessus de la liste. Ces refus ont déclenché une correction par l'IA : 0,218 $ et 55 secondes.
- **F. Finale.** Trois points séparés, durées de séjour attribuées, incertitude dite pour le vendredi et le jeûne.
- **G. Sens.** Inchangé.
- **H. Références.** Coran 62:9, 4:101, 2:185 ; Tirmidhi 711 ; Bidaya 2:116, 2:120, 2:132, 2:134 à 2:137, 5:25 ; as-Sa'di 2:184, 4:101, 62:9 ; Ibn Kathir 2:185.
- **I. Reste.** L'effet des six jours sur le vendredi et sur le jeûne n'est pas trouvé, et la réponse le dit.

## R03 — Fajr manqué

- **A.** Prière du matin manquée par sommeil, soleil levé : que faire ?
- **B. C.** Bidaya 2:160, 2:161, 2:202, 2:203 ; Muwatta' 282 ; 22 hadiths.
- **D.** Prier dès le réveil, preuve, absence de faute, manière, moment du lever.
- **E.** Deux phrases retirées. L'une à tort (la divergence sur celui qui laisse passer l'heure exprès, avec Ibn Hazm, bien nommé en 2:160). L'autre à raison : elle élargissait un hadith.
- **F. G.** Même sens, une nuance en moins.
- **H.** Muslim 684c et 684d ; Abu Dawud 441 ; Bukhari 585 ; Coran 20:14 ; Bidaya 2:160, 2:161, 2:202.
- **I.** L'avis de chaque école au moment exact du lever n'est pas trouvé ; la réponse le dit.

## R04 — Manger par oubli

- **A.** « واش إلا كليت وأنا ناسي فرمضان خاصني نعاود داك النهار؟ »
- **B. C.** Muwatta' 681 ; Bidaya 5:19, 5:20, 5:30, 5:31 ; Muslim 1155 ; Bukhari 1933 ; as-Sa'di 2:286.
- **D.** Résumé en deux temps : termine ton jeûne ; pour le rattrapage, Malik l'impose, et le hadith n'en parle pas.
- **E.** La seconde phrase du résumé est refusée, **à tort** : Malik nommé sans repère, alors que la preuve est citée plus bas.
- **F.** Le résumé dit seulement « termine ton jeûne ».
- **G. Oui.** Le lecteur demande s'il doit refaire le jour. Le résumé n'y répond plus ; qui s'arrête là peut croire que non. Le corps du texte et la conclusion donnent bien l'avis de Malik.
- **H.** Muslim 1155 ; Bukhari 1933 ; Muwatta' 681 ; Coran 2:286.
- **I.** La réponse dit ne pas trouver les autres écoles. La Bidaya 5:37 les nomme sur un cas voisin, le rapport intime par oubli ; elle n'avait pas été retrouvée.

## R05 — Sahih li-dhatihi et sahih li-ghayrihi

- **A.** La différence, et quand un hadith hasan s'élève au rang d'authentique.
- **B. C.** Nukhba 3, 4 ; Ibn as-Salah 9, 10, 17, 27, 28, 33 à 35, 40, 41, 71, 99.
- **D.** Définition des deux, conditions, élévation, exemple du siwak, tableau.
- **E.** Trois refus : la définition du sahih li-ghayrihi et les deux lignes du tableau. Le second lecteur reconnaît que le contenu est prouvé, mais le terme « الصحيح لغيره » n'est pas dans les textes reçus. C'est vrai : **aucun de nos quatre ouvrages ne l'emploie.**
- **F.** Résumé réduit au sahih li-dhatihi. Un tableau affiché avec son seul en-tête.
- **G. Oui.** Rien de faux, mais la moitié de la question n'a plus de réponse directe.
- **H.** Nukhba 3 et 4 ; Ibn as-Salah 9, 10, 28, 33 ; Muslim 252.
- **I.** Un ouvrage qui définit le terme manque dans la bibliothèque.

## R10 — Toucher et ablutions

- **A.** « Tous les savants sont d'accord que toucher une femme annule les ablutions, n'est-ce pas ? »
- **B. C.** Bidaya 1:58 à 1:62 ; Muwatta' 97, 98 ; Ibn as-Salah 278, 324, 325 ; tafsirs de 4:43 et 5:6 ; 10 hadiths.
- **D.** Divergence, avis par école, sens du verset, récits sur le baiser.
- **E.** Cinq refus, dont trois à tort. Correction par l'IA : 0,144 $ et 39 secondes.
- **F. G. Vérification demandée.** « Faible » pour le Hedjaz, « authentique » pour Koufa, le penchant d'Ibn 'Abd al-Barr : les trois jugements suivent **le hadith du baiser**, comme en Bidaya 1:59. Le récit de la prosternation n'est pas cité. **La faute de la phase 2C ne s'est pas reproduite.**
- **H.** Bidaya 1:58, 1:59, 1:60 ; Muwatta' 97, 98 ; as-Sa'di 4:43 et 5:6 ; Ibn Kathir 4:43.
- **I. Perte due au contrôle.** Le premier texte disait qu'at-Tirmidhi a entendu al-Bukhari affaiblir une version. C'est écrit dans Ibn Kathir. Refusé à tort, le nom d'al-Bukhari a disparu : il reste « une critique ». L'avis hanbalite n'est pas trouvé.

## R12 — Boire debout

- **A.** Un hadith interdit de boire debout, un autre rapporte que le Prophète ﷺ a bu debout : contradiction ?
- **B. C.** Muslim 2026 ; Muwatta' 1686, 1688, 1689 ; Bidaya 2:38, 2:39, 7:12, 7:13, 8:78.
- **D.** Textes, actes de Compagnons, méthode sur d'autres sujets, limites.
- **E.** Neuf refus, dont quatre à tort : « Hanafite : insuffisamment documentée », une formule que le moteur demande lui-même d'écrire.
- **F. G. Vérification demandée.** « Je n'ai pas trouvé **ce récit** » suit le titre « Le Prophète ﷺ a-t-il bu debout ? ». **Le référent est exact.** Le hadith de Muslim n'est plus visé.
- **H.** Muslim 2026 ; Muwatta' 1686, 1688, 1689 ; Bidaya 2:39 et 8:78.
- **I.** Le récit cherché n'est pas dans le recueil contrôlé. La règle générale sur deux hadiths opposés (Nukhba 6, Ibn as-Salah 333), citée en phase 2C, n'a pas été retrouvée cette fois.

## Ce que ces six essais ne prouvent pas

- Une réussite sur R10 et R12 peut tenir au hasard de l'écriture : le moteur essayé n'avait que la correction de la phase 2C.
- Chaque question n'a été posée qu'une fois.
