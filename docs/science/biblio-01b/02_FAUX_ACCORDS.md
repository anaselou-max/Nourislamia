# 02 — Les faux accords

| Où | Avant | Maintenant (développement) |
|---|---|---|
| Écran du lecteur | jusqu'à cinq noms, dont un ou deux faux | noms établis seulement ; le lecteur sait que des jugements sont tus |
| « Les avis diffèrent » | pouvait opposer al-Albani à lui-même | seulement entre deux auteurs établis |
| Recueil des réponses et des prêches | la règle « aucun autre savant ne le juge faible » comptait les faux noms | les faux noms sont retirés à la lecture ; le fichier du recueil, lui, n'a pas été refabriqué |
| Envoi à l'IA | aucun degré envoyé | inchangé |

- Dans le recueil, 1 464 hadiths des Sunan sur 3 288 reposent sur al-Albani seul. Ce n'est pas une faute, mais ce n'est pas « plusieurs savants ».
- Deux hadiths du recueil possible étaient écartés à cause d'un faux nom seulement. Ils ne sont pas remis : cela demande une nouvelle fabrication du recueil.
- 11 hadiths portaient une réserve perdue ; ils ne sont plus proposés par l'IA : tirmidhi 356, 765, 782, 2326, 2331, 2849 ; nasai 4281 ; ibnmajah 790, 1581, 1640, 3906.

**Règle du module** (`attributions-hadith.js`) : nom inconnu, donnée absente ou mal formée → rien n'est affiché. Aucun accord n'est jamais calculé : la réponse `consensus` vaut toujours `null`.

**Limite** : deux auteurs établis peuvent aussi dépendre l'un de l'autre. Le module compte des noms, il ne prouve pas leur indépendance.
