# Une mise à jour peut-elle ramener les erreurs ?

Avant toute publication, `outils/deployer.py` lance `publier-degres.mjs --verifier` sur la branche elle-même. Une seule différence arrête l'envoi. `--rapport <fichier.csv>` écrit la liste des différences.

| Contrôle | Ce qui l'assure | Erreur remise exprès | Résultat |
|---|---|---|---|
| Provenance du jugement | table des attributions, par recueil et par ligne | protection retirée | vue |
| Identité du spécialiste | les cinq faux noms refusés partout | faux nom remis ; savant inventé | vus |
| Éditeur ou auteur du jugement | idem (éditeur d'un livre ≠ auteur du degré) | nom d'éditeur remis | vu |
| Réserve | `reserves.json`, marque dans le fichier | prudence effacée | vue |
| Texte et chaîne | empreinte de chaque texte | texte déplacé, texte changé sous le même numéro | vus |
| Numéro portant deux récits | table `DOUBLES`, comparaison lecteur et recueil | degré de l'un prêté à l'autre | vu |
| Probable ou documenté | marque dans le fichier | « probable » effacé | vu |
| Quarantaine | avis cachés comptés, marque `m`, filtre du serveur | IA simulée qui réclame les 15 numéros | rien n'est donné |
| Fournisseur changé | empreinte de la source | fichier fournisseur modifié | arrêt, différences montrées |
| Droits | registre et `retirer.py` | **aucun essai** | **partiel : le contrôle de publication ne relit pas les droits** |

Limites : le contrôle couvre les quatre Sunan et le recueil des réponses. Il garantit qu'une ancienne erreur ne revient pas, pas qu'un jugement est juste. Une personne peut encore forcer (`--accepter`) après avoir lu la liste.
