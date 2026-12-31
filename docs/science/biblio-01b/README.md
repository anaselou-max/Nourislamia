# BIBLIO 01B — intégrité documentaire et attributions

31/12/2026. **0 $**, aucun livre importé, rien en ligne, base intacte, `reserve.json` jamais ouvert, personne contacté. Aucun imprimé n'a été ouvert : tout repose sur des fichiers numériques. Aucune validation humaine.

## Les quinze réponses

1. **Fausses attributions ?** Oui, démontrées. Quatre noms d'éditeurs portaient les jugements d'al-Albani, et un cinquième nom portait les paroles d'at-Tirmidhi.
2. **Combien ?** Sur 65 482 degrés affichés : **20 942 faux noms**, 5 428 sans preuve suffisante, 797 contradictoires. Restent 25 067 documentés et 13 248 probables.
3. **Origine technique ?** Shamela a ajouté « [حكم الألباني] » dans des éditions imprimées. Le fournisseur a gardé le nom de l'éditeur du livre comme s'il était le juge. Notre import l'a recopié. Preuves : [01](01_ORIGINE_DES_DEGRES.md).
4. **Personnes créditées à tort ?** **Cinq** : Muhyi ad-Din Abd al-Hamid, Ahmad Shakir, Abu Ghuddah, Fu'ad Abd al-Baqi, Bashar Awwad Ma'ruf.
5. **L'IA a-t-elle exploité ces données ?** Elle n'a jamais reçu ces noms. Ils ont servi au tri de son recueil, avec presque aucun effet : deux hadiths écartés à cause d'eux seuls. Plus grave : **11 hadiths** lui étaient proposés sans la réserve d'al-Albani.
6. **Faux accord ?** Oui, à l'écran du lecteur : jusqu'à quatre « savants » d'accord là où deux ou trois parlaient. Dans le recueil des réponses, 1 464 hadiths des Sunan sur 3 288 n'ont qu'al-Albani une fois les faux noms retirés.
7. **Mentions corrigées ?** **16 sur 17**, plus 5 trouvées en route, en version de développement. Restent deux points : [03](03_MENTIONS.md).
8. **Combien gardent « Texte intégral » avec une preuve suffisante ?** **Zéro.** Trente n'ont aucun manque connu ; l'app dit cela, et rien de plus.
9. **Lacunes des neuf collections ?** Le **Muwatta' est incomplet** (plusieurs livres presque vides), la fin d'at-Tirmidhi manque, 25 numéros du Musnad manquent. Les six recueils canoniques sont, pour le reste, très proches d'une édition nommée : [05](05_NEUF_COLLECTIONS.md).
10. **Pourquoi 16 % ?** Le recueil ne garde que les paroles courtes du Prophète ﷺ, avec une chaîne simple et un degré sûr. Pour 85 % des hadiths écartés, le premier obstacle est la forme de la chaîne, pas l'authenticité : [06](06_LES_16_POUR_CENT.md).
11. **Proportion ouvrable ?** Aucune aujourd'hui sans nouveau contrôle. Au plus **28 %**, si l'on règle seulement le découpage. Au-delà, il faut donner le texte entier avec sa nature, ce qui demande un essai et une relecture.
12. **À vérifier d'abord sur imprimé ?** Le Muwatta', al-Umm, puis les réserves d'al-Albani dans les quatre Sunan : [08](08_PLAN_BIBLIO_01C.md).
13. **Pour un spécialiste du hadith ?** Les 463 réserves, les 797 contradictions, les 5 224 degrés de Zubair Ali Zai chez Abu Dawud, at-Tirmidhi 237, Muslim 1824 et 2483.
14. **Risques restant en production ?** Tout ce qui précède : **aucune correction n'est en ligne**. S'y ajoute al-Mukhtasar, lu par l'IA alors que ce droit reste à confirmer.
15. **Prochaine étape la plus utile ?** Mettre ces corrections en ligne, avec accord. Ensuite, phase 4F.

## Ce qui change dans l'app (développement seulement)

- Un degré n'a un nom que si son auteur est établi ; sinon l'app dit que des jugements ne sont pas affichés. Les données d'origine sont intactes.
- « Texte intégral » devient « Aucun manque connu » ; le Muwatta' devient « Texte incomplet », al-Umm « Intégralité non établie ».
- Chaque livre a une section repliée « Informations scientifiques » : cinq statuts indépendants, et « Inconnu » quand on ne sait pas.
- Textes neufs dans les 20 langues, écrits par IA, **sans relecture humaine**.

## Limites de ces conclusions

- « Démontré » veut dire : montré par les étiquettes de Shamela. L'imprimé peut encore corriger un cas isolé.
- Le tri A à E est fait par programme ; 60 lignes tirées au hasard sont prêtes à être relues (`donnees/echantillon-aleatoire.csv`). Personne ne les a relues.
- Un texte « retrouvé » partage au moins la moitié de ses suites de mots avec l'édition. Une phrase perdue peut passer inaperçue.
- « B, probable » reste affiché avec la mention « attribution probable » : c'est un choix, à confirmer par une personne qualifiée.
- Le relevé montre d'autres éloges sans source dans les descriptions ; ils sont signalés, pas corrigés.

## Documents et outils

[01](01_ORIGINE_DES_DEGRES.md) degrés · [02](02_FAUX_ACCORDS.md) faux accords · [03](03_MENTIONS.md) mentions · [04](04_STATUTS_ET_FICHES.md) statuts et fiches · [05](05_NEUF_COLLECTIONS.md) neuf collections · [06](06_LES_16_POUR_CENT.md) les 16 % · [07](07_TERMES.md) termes · [08](08_PLAN_BIBLIO_01C.md) suite

Registres : `donnees/`. Scripts : `outils/biblio01b/`. Tests : `tests/biblio01b.test.mjs`. Captures : `captures/`.

**Retour en arrière** : annuler le commit de BIBLIO 01B. Aucun texte de livre n'a changé (1 827 empreintes prises avant, vérifiées par un test).
