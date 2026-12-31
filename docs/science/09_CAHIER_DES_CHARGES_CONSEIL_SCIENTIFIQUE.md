# 09. Cahier des charges : Conseil scientifique, المجلس العلمي

Document seulement : rien n'est développé. Aucun membre n'est nommé, aucune approbation n'existe.

## But
Permettre à des personnes qualifiées de chercher, de critiquer et de valider **une réponse précise**. Jamais une approbation générale de NourIslamia.

## Rôles
| Rôle | Peut | Ne peut pas |
| --- | --- | --- |
| Membre | Chercher, annoter, valider ou contester dans sa spécialité | Valider hors de sa spécialité ; modifier un texte source |
| Rapporteur | Répartir les dossiers, clore une discussion | Changer l'avis d'un membre |
| Administrateur technique | Vérifier les comptes, publier un retrait | Valider sur le fond |
| Lecteur | Voir la mention publiée | Voir les annotations privées |

## Identité
Nom, spécialité, établissement et diplôme déclarés, puis pièce vérifiée à la main par deux personnes. On garde la date et le nom du vérificateur, **pas la copie de la pièce**. Double authentification. Un membre peut rester anonyme pour le public ; la mention dit alors « spécialiste vérifié en… ».

## Espace de recherche
| Fonction | Ce qu'il faut | Déjà là |
| --- | --- | --- |
| Recherche avancée | Mots, expression exacte, racine, auteur, école, siècle, discipline | Recherche par mots |
| Arabe classique | Sans voyelles, variantes d'écriture, racines | Partiel |
| Comparer des textes | Deux passages côte à côte, différences marquées | Non |
| Comparer des éditions | Deux éditions identifiées du même livre | Non : une seule par livre |
| Chaînes | Rapporteurs séparés, voies d'un même hadith | Non : chaîne en un seul texte. Lien possible vers hdith.com |
| Divergences | Avis par école et par auteur, avec le type d'avis (document 06) | Non |
| Contexte | Passage entier, avant et après | Oui, lecteur de la bibliothèque |
| Dossiers | Dossier par question, partageable entre membres | Dossiers personnels existants, à étendre |
| Bibliographies | Export avec édition, tome, page | Non |
| Annotations privées | Visibles du seul auteur | Notes de lecture existantes |

## Espace de validation
**Objet validé** : une réponse figée, jamais un livre, un thème ou l'app.

Champs obligatoires, sinon l'enregistrement est refusé : identité vérifiée ; spécialité ; empreinte de la réponse exacte et sa langue ; version du moteur ; version des sources ; date ; **périmètre** (par exemple « attribution des deux avis », « traduction seulement »).

| Action | Effet |
| --- | --- |
| Valider | Mention sur cette réponse, dans ce périmètre |
| Valider avec réserve | La réserve est affichée |
| Contester | La réponse passe « contestée » ; motif obligatoire |
| Corriger | Correction **avec référence** (livre, édition, page) ; nouvelle version à valider à son tour |
| Valider une édition | Édition, tome et pages réellement comparés |
| Signaler une erreur critique | Retrait immédiat, puis examen |
| Discuter, exprimer un désaccord | Les avis restent côte à côte, signés ; aucun vote ne les efface |
| Retirer sa validation | Possible à tout moment, date gardée |

**Vie d'une réponse** : proposée → en examen → validée, avec réserve, contestée ou retirée.
**Fin automatique** : si la réponse, une source citée ou la version du moteur change, la mention tombe et la réponse redevient « à relire ».

## Ce que voit le lecteur
> Relu le 12/03/2027 par un spécialiste vérifié en fiqh malikite. Périmètre : attribution des avis.

*(Exemple fictif.)* Interdits : « approuvé par les savants », logo d'une université, note, étoiles, pourcentage de confiance.

## Technique
Six tables Supabase : `membres`, `reponses_figees`, `avis_scientifiques`, `corrections`, `discussions`, `journal`.
- Droits par ligne : chaque membre n'écrit que ses avis ; le journal ne s'efface ni ne se modifie.
- Avis signé par la double authentification du membre ; empreinte SHA-256 de la réponse et de ses sources.
- Aucune question d'un lecteur n'y entre sans son accord, et jamais avec son compte.
- Retrait effectif en moins d'une minute, même pour une réponse déjà gardée.
- Migration à écrire plus tard, avec son retour arrière ; aucune n'est appliquée.

## Non-régression
Chaque erreur confirmée devient un essai permanent : question, faute, texte interdit, source attendue. Le moteur ne peut plus être publié si l'essai échoue. Les réponses validées par un membre forment peu à peu la seule référence religieuse du projet.

## Étapes
1. Charte et première liste de 50 réponses à relire, sur document partagé, sans code.
2. Espace de validation minimal : valider, contester, corriger, retirer.
3. Espace de recherche comparée.
4. Discussions et désaccords.

## À décider par le propriétaire
Nombre de membres par école, rémunération, responsabilité juridique, langue de travail, règle si deux membres s'opposent.
