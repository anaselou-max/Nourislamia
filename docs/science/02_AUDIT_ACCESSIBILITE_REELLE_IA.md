# 02. Audit de l'accessibilité réelle de l'IA

Question posée : qu'est-ce que l'IA **lit vraiment** quand elle répond ? Relevé le 29/12/2026.

## Réponse courte
**9 ouvrages sur 75**, et seulement une partie de chacun : six recueils de hadiths, trois tafsirs. *[Vérifié dans le code et par un test réel]*

| Étape | Ouvrages | Preuve |
| --- | --- | --- |
| Dans le catalogue (A) | 75 | Données |
| Avec un texte (C ou D) | 47 | Données |
| Cherchables par le **lecteur** (E) | 47 | Code |
| Cherchables par **l'IA** en conversation (F) | 9 | Code |
| Transmis dans les essais réels (G) | 9 | Test réel |
| Cités dans une réponse affichée (H) | 9 | Test réel |
| Édition contrôlée (I) | 0 | — |
| Validés par une personne qualifiée (J) | 0 | — |

## Ce que chaque fonction reçoit *[Vérifié dans le code]*
| Fonction | Sources lues | Limite |
| --- | --- | --- |
| Question à Nour | Recueil de 5 421 hadiths, par mots | Paroles du Prophète ﷺ seulement ; 28 hadiths au plus dans les essais |
| Question à Nour | Al-Mukhtasar, as-Sa'di, Ibn Kathir | Par numéro de verset ; 5 versets ; 1 500 caractères par passage |
| Question à Nour | Coran | Par repère ; le programme met le texte |
| Explication d'une sourate | Al-Mukhtasar, al-Muyassar, Ibn Kathir, as-Sa'di, at-Tabari, al-Baghawi | Une sourate ouverte par le lecteur |
| Espace Imam | Recueil entier, 5 798 hadiths | Validation par l'imam |
| Traduire un passage | Le passage affiché | Aucune recherche |
| Phase 2, éteinte | 10 livres de droit et de principes, 59 518 passages | Jamais en production |

## Connaissance contrôlée et connaissance interne
| | Documentaire | Interne au modèle |
| --- | --- | --- |
| Origine | Un fichier de l'app | L'entraînement du modèle |
| Édition, page | Parfois connue | Jamais |
| Vérifiable par le lecteur | Oui, par le repère | Non |
| Usage permis | Preuve affichée | Comprendre la question, organiser la réponse |

Exemple réel, R05 : le modèle a nommé de lui-même la Muqaddima d'Ibn as-Salah, Nuzhat an-Nazar et Tadrib ar-Rawi. Ces titres viennent de sa connaissance interne. Le contrôle a refusé d'en faire une preuve, à raison. Mais la Muqaddima **est dans la bibliothèque**, et rien ne la lui a apportée.

## La preuve existait, l'IA ne l'a pas reçue *[Vérifié par un test réel et dans les données]*
| Question | Preuve présente dans la bibliothèque | Pourquoi elle n'est pas arrivée |
| --- | --- | --- |
| R02 | Bidayat al-Mujtahid : vendredi du voyageur, durée de séjour | Livre non lu |
| R04 | Muwatta' : parole de Malik sur celui qui mange par oubli | Livre non lu |
| R05 | Nukhbat al-Fikr ; Ibn as-Salah | Livres non lus |
| R07 | An-Nasa'i, « فالزمها فإن الجنة تحت رجليها » ; Musnad d'Ahmad | Hadith écarté du recueil contrôlé ; Musnad non lu |
| R09 | Muwatta' entier, pour chercher la phrase | Livre non lu |
| R10 | Bidayat al-Mujtahid ; Ibn Kathir sur 4:43 | Livre non lu ; tafsir coupé à 1 500 caractères sur 28 659 |
| R11 | Bidayat al-Mujtahid : statut, distance, durée | Livre non lu |
| R12 | Zad al-Ma'ad ; ash-Shama'il | Livres non lus |

Huit questions sur quatorze. **C'est le résultat principal de cet audit.**

## Autres freins *[Vérifié dans le code]*
- Recherche par mots, sans racines ni synonymes, sans seuil : elle renvoie toujours quelque chose.
- Un tafsir ne vient que si l'IA a pensé au bon numéro de verset.
- Les actes du Prophète ﷺ et les récits des Compagnons sont absents du recueil (document 03).
- Index de droit : 10,6 s de préparation et 660 Mo de mémoire. À alléger avant tout allumage.

## Services extérieurs
| Service | Accès de l'app | Usage dans cette mission |
| --- | --- | --- |
| hdith.com | Lien seulement | Lecture des métadonnées et des jugements, jamais de copie |
| QuranEnc | Traductions et al-Mukhtasar, copiés avec version | Aucun |
| Quran.com | Lien seulement | Aucun |
| Supabase | Compte, limites, textes gardés | Lecture seule ; aucune connaissance religieuse source |
| Crowdin | Aucun projet | Aucun |

## Règle proposée
Dans l'app et dans toute présentation, ne jamais dire « Nour s'appuie sur 82 sources ». Dire ce qui est vrai : « Pour cette réponse, Nour a lu… », puis la liste. Un livre présent n'est ni lu, ni compris, ni maîtrisé.
