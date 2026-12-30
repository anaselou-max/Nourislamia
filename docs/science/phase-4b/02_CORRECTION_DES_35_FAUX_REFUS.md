# 02 — Correction des 35 refus à tort

**30 sur 35 sont corrigés par le programme.** Aucun des 23 autres refus n'a été levé, et aucune phrase gardée en 4A n'est perdue.

| Cause profonde | Phrases | Corrigées | Nature |
|---|---|---|---|
| intitulé ou étiquette pris pour une affirmation | n° 5, n° 15, n° 24, n° 39, n° 40 | 5 / 5 | défaut certain du programme |
| savant ou école nommé, sans avis attribué | n° 17, n° 22, n° 31, n° 32, n° 37, n° 43, n° 47, n° 56, n° 57 | 8 / 9 | défaut certain, en partie corrigé |
| Prophète ﷺ nommé, sans parole rapportée | n° 11, n° 14, n° 49, n° 50 | 4 / 4 | défaut certain du programme |
| modèle de phrase pris pour une citation | n° 21 | 1 / 1 | défaut certain du programme |
| « ne suffit pas à conclure » lu comme une conclusion | n° 12, n° 16, n° 58 | 3 / 3 | défaut certain du programme |
| règle générale sur les degrés, écrite dans la source | n° 13 | 1 / 1 | défaut certain du programme |
| arabe recopié du passage reçu, jugé inconnu | n° 18, n° 19, n° 20, n° 55 | 4 / 4 | défaut certain du programme |
| comparaison des deux brouillons trop stricte | n° 23, n° 34 | 2 / 2 | défaut certain du programme |
| aveu de limite traité comme une règle | n° 35, n° 42 | 2 / 2 | défaut certain du programme |
| titre de chapitre du recueil jamais montré au second lecteur | n° 2, n° 3 | 0 / 2 | défaut certain, en partie corrigé |
| jugement du second lecteur, pas du programme | n° 1, n° 25 | 0 / 2 | cas douteux : avis de l’IA |

## Comment
- Une faute est **certaine** (repère faux, verset ou hadith tapé, numéro écrit de mémoire, isnad, « aucun savant »…) ou **probable** (un nom, un mot). Une faute certaine n'est jamais levée.
- Une faute probable tombe seulement si le second lecteur **et** le programme sont d'accord : la phrase n'attribue rien, ou bien les mots montrés viennent vraiment du passage cité.
- Sans second lecteur (une partie de l'Espace Imam), rien n'est levé.
- Les règles portent sur la forme des phrases. Aucune ne vise une question de la 4A.

## Les 5 qui restent
| N° | Pourquoi |
|---|---|
| 1 et 25 | Le second lecteur a jugé la phrase plus large que sa source. Le programme n'a pas à passer outre. |
| 2 et 3 | Le titre de chapitre de Muslim est maintenant montré au second lecteur. L'effet ne se verra qu'avec la vraie IA. |
| 56 | « مقدمة ابن الصلاح » n'est pas le titre inscrit dans notre registre. Refus gardé par prudence. |

## Renforcé en même temps
Refusés maintenant, même si le second lecteur les accepte : « aucun livre de l'islam n'en parle », « cette pratique est interdite » sans source, « ce récit est faible » sans source, un titre qui énonce une règle, et « tous les savants » quand l'accord n'est pas écrit près des mots montrés.

Code : `api/_doutes.js`, `api/_verifier.js`, `api/_lexique.js`.
