# Crowdin

Rien n'est encore créé dans Crowdin : le compte est relié, il ne contient aucun projet ni glossaire. `crowdin.yml`, à la racine, est prêt.

## Ce qu'il reste à faire
1. Créer un projet **Nour Islamia**, par fichiers, privé, avec le français comme langue source et 21 langues cibles : anglais, arabe, bambara, bengali, chinois simplifié, chinois traditionnel, espagnol (Amérique latine), haoussa, hindi, indonésien, italien, malais, néerlandais, ourdou, persan, portugais (Brésil), russe, swahili, turc, allemand, et le soninké.
2. Le soninké n'est pas dans la liste de Crowdin : l'ajouter comme langue personnalisée, code `snk`. L'offre nécessaire n'est pas précisée par Crowdin : à vérifier au moment de la création.
3. Donner `CROWDIN_PROJECT_ID` et `CROWDIN_PERSONAL_TOKEN` par l'environnement, jamais dans un fichier ni dans une conversation.
4. `crowdin config lint`, puis `crowdin upload sources`, puis `crowdin upload translations` : les traductions existantes partent avec.
5. Importer `langues/glossaire.json` (28 termes, 22 choix) comme glossaire.

## Volume et coût (prix vus le 24/12/2026 sur crowdin.com/pricing, à revérifier)
Un mot compte une fois par langue cible.

| Textes | Mots français | Mots comptés |
| --- | --- | --- |
| `langues/` (interface) | 1 750 | environ 36 700 |
| `contenus/`, `contenus/fiches/`, `assets/rites/` | 17 800 | environ 339 000 (19 langues) |

- L'interface seule tient dans l'offre gratuite (40 000 mots, un projet privé).
- Le tout demande l'offre Pro, à partir de 75 $ par mois à l'année pour 80 000 mots ; le prix monte avec le volume. À décider avant d'envoyer plus que l'interface.
- L'offre gratuite « open source » demande une licence libre dans le dépôt : il n'y en a pas.

## Pièges
- **Ne pas publier un téléchargement tel quel.** Crowdin suit la structure du français : il efface ce qui n'existe que dans une traduction, comme `noms` dans `contenus/`, ou les pluriels `few` et `many` du russe. Après `crowdin download`, relire `git diff` et garder ces clés.
- Un texte non traduit doit rester absent, jamais vide : la page montre alors le français. C'est le rôle de `skip_untranslated_strings`.
- `contenus/sourates/` n'a pas de source française : hors de Crowdin. `assets/coran/` et `assets/rites/sources.json` n'y vont jamais.
- Garder `{n}`, `{l}`, les balises, ﷺ, l'arabe et les références. `node outils/langues/construire.mjs` refuse un repère perdu.
- Une langue approuvée dans Crowdin n'est pas publiée pour autant : la relecture humaine se note dans `relectures.json`.
