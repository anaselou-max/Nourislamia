# 13 — Architecture recommandée, V5

## Les sept réponses
1. **Quelle technologie améliore réellement la recherche ?** La recherche par le sens, quand la question arrive brute : **59 % avec BGE-M3**, contre 10 % pour notre moteur. Avec les termes arabes de l'IA, mots et racines **sans seuil** font presque aussi bien, gratuitement (10 contre 11 sur 14, quatre questions).
2. **Quel composant aide à comprendre un concept inconnu ?** L'IA. Elle nomme en arabe ce que le dictionnaire ignore. Ensuite le sens : 13 sujets inconnus sur 23 avec BGE-M3, contre 1.
3. **Quelle technologie est inutile ?** Les lemmes CAMeL (pas mieux que les racines, base sous GPL v2), les reclasseurs essayés (aucun gain net). Qwen3 en 8 bits est faible, mais sa forme complète n'a pas été essayée, la suite exacte, le graphe et la limite par livre dans la recherche. Le dictionnaire, ajouté au meilleur modèle de sens, le dégrade (59 → 50 %).
4. **Garder BM25 ?** Oui, sans son seuil. Il est rapide, explicable, gratuit, et bon dès que la demande est en arabe. Seul, il ne suffit pas.
5. **Un fournisseur d'embeddings externe est-il nécessaire ?** Non. Des modèles libres tournent sur un simple processeur, sans envoyer un livre à personne.
6. **Un deuxième LLM justifie-t-il une expérimentation ?** Pas maintenant. Les fautes vues viennent de la recherche et de notre contrôle, pas de l'intelligence de l'IA. Aucun deuxième modèle n'a été essayé : on ne peut rien en dire de plus.
7. **Trois priorités avant de présenter l'app à des savants :**
   1. Une **évaluation neuve, écrite par quelqu'un d'autre**, avec le vrai plan de l'IA (environ 0,80 $ pour 100 questions).
   2. Une **relecture humaine** des réponses existantes. Il n'y en a eu aucune.
   3. Un **vrai livre malikite**, avec droits écrits, et la numérotation des hadiths réglée.

## Chaîne proposée
1. L'IA analyse la question et propose un plan : termes arabes, variantes, avis contraires.
2. Le programme nettoie le plan : ni référence, ni règle.
3. Recherche, en deux listes **séparées** : mots et racines sur les termes arabes de l'IA ; BGE-M3 sur la question du lecteur. Prendre les premiers de chacune, sans additionner leurs notes. À confirmer par un essai.
4. Silence : sujet non reconnu **et** ressemblance trop faible.
5. L'IA rédige avec des repères. Le programme place les textes.
6. Contrôle final actuel. Puis statuts, sans pourcentage.
7. Ce qui reste sans réponse va au registre du Conseil.

## Bilan par technologie
| | Gain mesuré | Régressions | Complexité | Coût | Où | Recommandation |
|---|---|---|---|---|---|---|
| Mots sans seuil + racines | 7 → 12 passages sur 14 dans le moteur | passages hors sujet, 34 % de texte en plus | faible | 1 à 2 centimes par question, estimé | actuel | **essayer d'abord** |
| Sens, **BGE-M3** (MIT) | 10 % → 59 %, question brute ; presque rien de plus quand l'IA a traduit | ne sait pas se taire ; seuil à régler ; faible en science du hadith (25 %) | moyenne | mémoire de 1,1 Go ; prix de l'hébergement non établi | grande fonction Vercel, jamais essayée | **deuxième étape** |
| Planificateur | non mesuré | inconnues | faible | même appel | actuel | essayer avec la vraie IA |
| Dictionnaire | sujets connus surtout | fausses correspondances | faite | nul | actuel | garder, ne plus en attendre de progrès |
| CAMeL | aucun | licence GPL de la base | moyenne | nul | — | **écarter** |
| Reclasseurs essayés | négatif | 1 à 4 s de plus ou davantage | moyenne | mémoire | — | **écarter** |
| Contrôle structuré | fautes fabriquées vues ; 0 sur 26 en raisonnement neuf | aucune vue | faible | nul | — | garder débranché |
| Graphe V3 | aucun sur la recherche | davantage de faux | moyenne | nul | — | outil pour le Conseil |

## Ordre proposé, chaque étape avec ton accord
1. Essai réel : recherche fondue et planificateur, sur 100 questions neuves pour l'analyse, une dizaine pour la réponse entière.
2. BGE-M3 en version d'essai chez l'hébergeur actuel.
3. Conseil scientifique : première remise de dossiers.
