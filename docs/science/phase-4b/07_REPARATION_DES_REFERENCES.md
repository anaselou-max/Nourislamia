# 07 — Réparation des références

## Cause
Le repère `30:n148` était accepté par la recherche et refusé par l'affichage. La phrase restait, sa preuve disparaissait.

## Réparation
- Une seule règle de forme (`api/_references.js`), utilisée partout.
- Chaque passage a une identité : livre, édition, volume, nature du repère, chapitre, position, empreinte du texte, version de l'index, droit de transmission.
- **Un repère interne s'affiche « partie, passage », jamais « tome, page ».** Une page est dite « de la transcription » : aucune n'a été comparée à un livre imprimé.

| Étape | Contrôle |
|---|---|
| avant l'IA | un passage sans identité n'est pas transmis |
| rédaction, vérification | repère inconnu = faute certaine |
| mise en page, traduction | repère conservé à l'identique |
| ouverture du livre, PDF | même forme acceptée |

## Mesure
| | Résolues | Total |
|---|---|---|
| Passages transmissibles à l'IA | **23995** | 23995 |
| Tous les livres | 218089 | 218094 |

## Les 5 non résolues
Toutes dans Sahih Muslim (muslim) : leur repère contient une barre, comme `1697/1698a`. Leur lien direct ne s'ouvre pas. Elles ne passent pas à l'IA par ce chemin. Non réparé : changer ces repères toucherait des liens déjà en ligne.

Refaire : `node outils/corpus/references.mjs`.
