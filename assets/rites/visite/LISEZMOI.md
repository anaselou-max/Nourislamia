# La visite à 360° (guides Hajj et Omra)

Dix vues panoramiques composées avec Higgsfield (27/12/2026) d'après de vraies photographies des lieux. Ce sont des illustrations réalistes, sans échelle, pas des reportages : les personnes n'existent pas, et le décor autour de chaque photographie est inventé par l'outil. L'app le dit sous la visite.

- `<lieu>.webp` : panorama complet (8192 × 2048, bords raccordés). `<lieu>-leger.webp` : aperçu montré en attendant. `<lieu>-relief.webp` : distance de chaque point (clair : près), calée sur le sol, calculée par `outils/rites/visite.py` avec Depth Anything V2 Small (Apache 2.0).
- Ces fichiers restent 30 jours dans le navigateur : si une image change, changer aussi son nom.

## Règle : aucune écriture inventée
Un générateur d'images invente les lettres, et peut faire apparaître un visage dans un reflet : regarder chaque image agrandie avant de la publier.

| Vue | Ce qui vient d'une vraie photographie | Auteur, licence |
|---|---|---|
| `parvis` | broderies de la Kaaba | Saudi Press Agency, CC BY-SA 4.0 (voir `../photos/LISEZMOI.md`) |
| `maqam`, `terrasse`, et le rideau de la porte dans `pierre` | broderies de la Kaaba | M sh شراونة محمد, CC BY-SA 4.0 |
| `pierre` | la Pierre noire dans son cadre (`The Blackstone.jpg`) | Amerrycan Muslim, CC BY-SA 3.0 |

- `hijr` : le bandeau est un motif géométrique, à la place de l'écriture. `pierre` et `yemenite` : tissu uni ; les vraies lettres ton sur ton ne sont pas montrées.
- `hijr` a été composée d'après `Hajr Ismail, Makkah.jpg` (معتز توفيق اغبارية, CC BY-SA 3.0) ; `safa`, `reperes` et `marwa` d'après les photographies du sa'y citées dans `../photos/LISEZMOI.md`.

Les images de ce dossier sont modifiées et partagées sous [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Les auteurs sont nommés dans l'app, sous « D'où viennent ces textes ? ».
