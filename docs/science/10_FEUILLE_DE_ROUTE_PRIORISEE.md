# 10. Feuille de route priorisée

Ordre fondé sur les 14 essais réels et l'audit. Durées non données : aucune base pour les estimer. Coûts marqués *[Estimé]*.
**Rien ici n'est lancé.** Chaque ligne « accord » attend le propriétaire.

## 1. Avant toute mise en ligne du moteur V2
| N° | Travail | Pourquoi | Accord |
| --- | --- | --- | --- |
| 1.1 | Réessayer le correctif des réponses effacées avec la vraie IA : les 14 questions, tafsirs lisibles | 3 réponses honnêtes sur 14 effacées | Oui, budget : environ 2 $, plafond 4 $ *[Estimé d'après 0,11 à 0,18 $ par question]* |
| 1.2 | Retirer un verset ou un hadith resté sans sa phrase | R14 | Non |
| 1.3 | Placer ou supprimer la phrase « Je n'ai pas trouvé de référence » | R01, R06, R09, R13 | Non |
| 1.4 | Ne plus retirer une phrase qui annonce seulement un texte contrôlé | R01 | Non |
| 1.5 | Réparer le gras laissé ouvert après un retrait | R02 repris | Non |
| 1.6 | Valider les budgets du jour et du mois | 60 $ et 600 $ sont provisoires | Oui |

## 2. Donner à l'IA les livres déjà présents
Gain le plus grand, sans aucun nouvel ouvrage : 8 questions sur 14 avaient leur preuve dans la bibliothèque.

| N° | Travail | Répond à |
| --- | --- | --- |
| 2.1 | Seuil de pertinence, et recherche dirigée par discipline | R05 |
| 2.2 | Découper les longs tafsirs et choisir le bon morceau | R10 |
| 2.3 | مصطلح : نخبة الفكر et ابن الصلاح, petits et ciblés | R05 |
| 2.4 | الموطأ et بداية المجتهد en version privée | R02, R04, R09, R10, R11 |
| 2.5 | Actes et récits du Prophète ﷺ, avec le même contrôle strict | R07, R12 |
| 2.6 | Recherche de la preuve contraire | R12 |
| 2.7 | Puis الأم, المبسوط, المغني, avec un quota par école | R11 |
| 2.8 | Alléger l'index : 10,6 s et 660 Mo aujourd'hui | Toutes |

La phase 2 reste éteinte en production jusqu'à un accord séparé.

## 3. Conseil scientifique, المجلس العلمي
Étape officielle du projet, cahier des charges au document 09. Aucun membre, aucune approbation à ce jour.

| N° | Travail | Condition |
| --- | --- | --- |
| 3.1 | Trouver trois à cinq relecteurs : hadith, fiqh, langue arabe | Le propriétaire choisit et invite |
| 3.2 | Leur soumettre d'abord R04, R07, R10, R12 et R13 | Sans développement : un document suffit |
| 3.3 | Écrire avec eux les règles de l'avis retenu, école par école | Au moins un juriste par école |
| 3.4 | Décider des textes de croyance ouverts à l'IA | Accord écrit |
| 3.5 | Développer l'espace de recherche et de validation | Après 3.1 à 3.4 et accord ; migration Supabase préparée, non appliquée |

Une validation porte sur une réponse figée, dans un périmètre écrit. Jamais sur l'app entière.

## 4. Compléter le fonds
Chaque ligne demande d'abord un texte libre de droits ou un accord écrit.

| Priorité | Ouvrage | Preuve d'usage |
| --- | --- | --- |
| 1 | الروض المربع ; روضة الناظر | Livres principaux, UQU |
| 1 | المغني : 32 parties absentes | Livre principal, UQU |
| 2 | المجموع ; نصب الراية ; التلخيص الحبير | Complémentaires, UQU |
| 2 | Un livre d'avis retenu par école | À choisir avec le Conseil |
| 3 | القواعد d'Ibn Rajab ; الأشباه d'as-Suyuti | Complémentaires, UQU |
| 3 | سبل السلام ; تأويل مختلف الحديث | Principaux, UQU |

En même temps : identifier l'édition de chaque texte. **Aucun des 47 textes n'a son éditeur scientifique connu.**

## 5. Référentiel universitaire
- Rouvrir l'université Imam, IIUM, la Qarawiyyin et les facultés d'al-Azhar depuis un autre réseau, ou leur écrire.
- Reprendre le doctorat de fiqh d'Umm al-Qura, 108 pages.
- Équilibrer : le référentiel lu est surtout saoudien.

## 6. Mesurer
- 156 questions de développement, 52 réservées, jamais ouvertes.
- Une question fermée par erreur logique du document 08.
- Deux notes séparées : technique, religieuse. La seconde vient d'une personne nommée ou reste vide.

## À ne pas faire
- Dire que l'app est approuvée, « maîtrise » une science, ou dépasse une autre app.
- Laisser l'IA juger une chaîne, un rapporteur, un divorce, une part d'héritage.
- Ajouter des livres avant que l'IA lise ceux qui sont là.
- Augmenter les quotas avant la mesure du coût en 1.1.

## Conseil
Faire 1.2 à 1.5, puis 2.1 à 2.4 en version privée, puis un seul essai payant qui couvre 1.1 et ces progrès. Une dépense au lieu de deux.
