# 10 — Prototype du Conseil scientifique

**Il fonctionne, sur une machine locale seulement.** Personnes fictives, clairement nommées ainsi à l'écran. Aucune personne n'a été contactée. Aucune base, aucune migration, aucune mise en ligne.

`node outils/conseil/serveur.mjs`, puis ouvrir l'adresse affichée. Les avis d'essai restent dans un dossier temporaire, hors du dépôt.

## Le parcours
1. **Répondre.** La personne lit la question et écrit sa réponse, ses textes, la divergence, ce qu'il faudrait demander.
2. **Lire.** Alors seulement la réponse de l'app s'ouvre. Le blocage est **dans le serveur** : avant, ni la réponse, ni ses passages, ni l'avis des autres ne sont envoyés à la page. Un essai automatique le vérifie.
3. **Examiner.** Toucher une phrase montre son passage arabe d'origine, ce qui précède et ce qui suit.

## Ce qui est demandé, ce qui est fait
| Demandé | Fait |
|---|---|
| Consulter une question, répondre avant de voir l'IA | oui ; la première réponse ne peut plus être changée |
| Texte arabe original, références, contexte | oui, pris dans les livres, jamais réécrits |
| Comparer les formulations d'un hadith | oui, pour les recueils contrôlés (Bukhari, Muslim) |
| Examiner chaque affirmation | oui, une par une |
| Ajouter une référence | oui, marquée « à vérifier » |
| Signaler une mauvaise attribution, une mauvaise interprétation | oui, avec motif obligatoire |
| Proposer une correction | oui |
| Désaccord légitime | oui ; les deux avis restent côte à côte |
| Demander une seconde relecture | oui |
| Les huit statuts | oui |

## Une validation garde
Le nom, la compétence, la date, les trois versions (réponse, sources, moteur), le périmètre exact et les réserves.

- Sans identité vérifiée, sans compétence, hors de son domaine ou sans périmètre : **refusée**.
- Une seule version change : « Nouvelle évaluation nécessaire ».
- Rien ne s'efface : un avis retiré reste visible comme retiré.
- **Le programme ne compte pas les voix** et ne tranche jamais entre deux avis.
- Chaque validation d'essai porte : « Essai avec une personne fictive : ce n'est pas une validation scientifique. »

## Ce qui a été contrôlé
14 essais automatiques ; affichage à 320, 360, 390 et 1 200 px, sans débordement, en français et en arabe. Quatre dossiers réels de la phase 3B, un en anglais, deux en français, un en arabe.

## Ce qui manque
- Pas de vrais comptes ni de contrôle d'identité : aujourd'hui, on choisit une personne fictive dans une liste.
- La page est en français seulement. Un relecteur arabophone aura besoin de l'arabe.
- Le découpage en affirmations est fait par programme : une phrase d'introduction compte parfois comme une affirmation.
- Les avis des imams relevés par programme sont parfois faux (document 09) : la page demande de les contrôler.
- Aucun vrai relecteur ne l'a essayé. Le mettre en ligne demanderait ton accord, des comptes et les migrations 011 et 012.
