# 06 — Le vérificateur à quatre niveaux

**Il protège un peu mieux, sur un point étroit : les avertissements inutiles. Il ne sauve aucune phrase.** Aucune affirmation fausse n'a été vue dans les six réponses sorties, d'après une IA seule.

## Dans les vrais essais
| | Brouillons | Refus | Correction | Phrases perdues avec un refus |
|---|---|---|---|---|
| R12 A | 1 | 0 | non | 0 |
| R12 B | 1 | 0 | non | 0 |
| Q14 A | 2 | 3, puis 0 | oui | 0 |
| Q14 B | 2 | 2, puis 0 | oui | 0 |
| Q15 A | 1 | 0 | non | 0 |
| Q15 B | 1 | 1 | non, plus de jetons | **7 questions au lecteur** |

Brouillons, sources, avis, phrases retirées et textes finaux : `docs/qualite/v12/essais/essai-4d3.json`.

## Mêmes brouillons, trois contrôles, sans IA
| | Ancien (4C) | Quatre niveaux (4D.2) | Aujourd'hui (4D.3) |
|---|---|---|---|
| Refus | les mêmes | les mêmes | **un de moins** (Q15 B) |
| Avertissements inutiles « Le texte cité pose aussi une condition… » | **6** | 0 | 0 |
| Réponse directe de Q15 B | perdue | perdue | **gardée** |

Les six avertissements : Q15 A 3, Q15 B 2, Q14 B 1. Les 28 réponses des phases 4A et 4C ne changent pas entre les deux derniers.

**Limite du rejeu** : la trace ne garde pas les liens entre phrases donnés par la seconde lecture. Au rejeu, les sept questions de Q15 B ne partent donc jamais, même avec le contrôle essayé. Leur correction n'est prouvée que par un test.

## Suppressions
| Refus | Jugement |
|---|---|
| Q15 B, réponse directe | **abusif en partie** : la phrase refuse de généraliser, elle n'accorde rien |
| Q15 B, sept questions | **abusif** : elles n'affirment rien |
| Q14 A et B, règle générale | **défendable** : aucune source reçue ne la dit |

## Prudence et affirmations fausses
- « Je ne peux pas dire… », « selon lui », « les textes lus ne le disent pas » : gardés partout.
- « Ne connaît pas d'avis contraire » reste attribué à Ibn Qudama : jamais changé en consensus.
- Point faible : le contrôle a noté « réponse essentielle gardée » en Q15 B alors qu'elle était partie. Son propre bilan peut donc se tromper.

## Corrigé après la campagne, sans dépense
1. Une question posée au lecteur ne part plus avec une phrase d'une autre partie.
2. Une phrase qui **refuse seulement de généraliser** est gardée si une preuve partielle la soutient.
3. Une consigne demande une phrase entière quand la réponse directe manque de preuve. **Jamais essayée avec la vraie IA.**

Retour au contrôle essayé : `NOUR_CONTROLE=4d2`. Rien n'est en ligne.
