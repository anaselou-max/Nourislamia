# Isolation

**En ligne** : `1174944`, 7 260 fichiers comparés un à un avec la publication `dpl_FaAixMeaa1PJKzC5FR6cxyuijoHR`, identiques. La branche `claude/biblio-01b1-correction` part de là.

| | A en ligne | B branche expérimentale | C branche isolée |
|---|---|---|---|
| Fichiers de `api/` | 16 | 60 | 16 |
| Moteur, planificateur, auditeur, nouvelle recherche, Conseil | non | oui, éteints | **non** |
| Livres donnés à Nour | 9 | 9, 15 en essai | 9 |
| Hadiths proposés à l'IA | 5 421 | corrigé pour 11 | **5 406** |
| Migrations | 001 à 010 | 001 à 012 | 001 à 010 |
| Modèle, quotas, coûts | actuels | réglages ajoutés | inchangés |
| Variables | actuelles | plusieurs `NOUR_…` | une option, éteinte : `NOUR_SANS` |
| Faux noms à l'écran | oui | retirés | retirés |
| Réserves signalées | aucune | 463 repérées | 628 repérées |

Dans `api/`, trois fichiers changent, en quelques lignes : `_imam.js` (tri des jugements), `_livres.js` et `_tafsirs.js` (option `NOUR_SANS`).
Les 166 réserves nouvelles ne sont **pas** reportées dans la branche expérimentale.

## Les 171 fichiers (54 ajoutés, 117 modifiés, 0 supprimés)

```
M CLAUDE.md
M api/_imam.js
M api/_livres.js
M api/_tafsirs.js
M assets/imam/textes/ar.json
M assets/imam/textes/bn.json
M assets/imam/textes/de.json
M assets/imam/textes/en.json
M assets/imam/textes/es.json
M assets/imam/textes/fa.json
M assets/imam/textes/fr.json
M assets/imam/textes/ha.json
M assets/imam/textes/hi.json
M assets/imam/textes/id.json
M assets/imam/textes/it.json
M assets/imam/textes/ms.json
M assets/imam/textes/nl.json
M assets/imam/textes/pt.json
M assets/imam/textes/ru.json
M assets/imam/textes/sw.json
M assets/imam/textes/tr.json
M assets/imam/textes/ur.json
M assets/imam/textes/zh-Hans.json
M assets/imam/textes/zh-Hant.json
A assets/livres/fiches.json
M assets/livres/registre.json
M assets/livres/textes/ar.json
M assets/livres/textes/bn.json
M assets/livres/textes/de.json
M assets/livres/textes/en.json
M assets/livres/textes/es.json
M assets/livres/textes/fa.json
M assets/livres/textes/fr.json
M assets/livres/textes/ha.json
M assets/livres/textes/hi.json
M assets/livres/textes/id.json
M assets/livres/textes/it.json
M assets/livres/textes/ms.json
M assets/livres/textes/nl.json
M assets/livres/textes/pt.json
M assets/livres/textes/ru.json
M assets/livres/textes/sw.json
M assets/livres/textes/tr.json
M assets/livres/textes/ur.json
M assets/livres/textes/zh-Hans.json
M assets/livres/textes/zh-Hant.json
A attributions-donnees.js
A attributions-hadith.js
M contenus/ar.json
M contenus/bn.json
M contenus/de.json
M contenus/en.json
M contenus/es.json
M contenus/fa.json
M contenus/fiches/ar.json
M contenus/fiches/bn.json
M contenus/fiches/de.json
M contenus/fiches/en.json
M contenus/fiches/es.json
M contenus/fiches/fa.json
M contenus/fiches/fr.json
M contenus/fiches/ha.json
M contenus/fiches/hi.json
M contenus/fiches/id.json
M contenus/fiches/it.json
M contenus/fiches/ms.json
M contenus/fiches/nl.json
M contenus/fiches/pt.json
M contenus/fiches/ru.json
M contenus/fiches/sw.json
M contenus/fiches/tr.json
M contenus/fiches/ur.json
M contenus/fiches/zh-Hans.json
M contenus/fiches/zh-Hant.json
M contenus/fr.json
M contenus/ha.json
M contenus/hi.json
M contenus/id.json
M contenus/it.json
M contenus/ms.json
M contenus/nl.json
M contenus/pt.json
M contenus/ru.json
M contenus/sw.json
M contenus/tr.json
M contenus/ur.json
M contenus/zh-Hans.json
M contenus/zh-Hant.json
A docs/science/biblio-01/donnees/ouvrages.json
A docs/science/biblio-01b1/01_ISOLATION.md
A docs/science/biblio-01b1/02_CONTRE_AUDIT.md
A docs/science/biblio-01b1/03_RESERVES_ET_15_HADITHS.md
A docs/science/biblio-01b1/04_CONSENSUS_MENTIONS_LANGUES.md
A docs/science/biblio-01b1/05_TRACABILITE.md
A docs/science/biblio-01b1/06_AL_MUKHTASAR.md
A docs/science/biblio-01b1/07_ESSAIS.md
A docs/science/biblio-01b1/08_PLAN_DE_PUBLICATION.md
A docs/science/biblio-01b1/README.md
A docs/science/biblio-01b1/captures/comparaison-1.webp
A docs/science/biblio-01b1/captures/comparaison-2.webp
A docs/science/biblio-01b1/captures/comparaison-3.webp
A docs/science/biblio-01b1/conseil/LISEZMOI.md
A docs/science/biblio-01b1/conseil/etape-1-a-remplir.csv
A docs/science/biblio-01b1/conseil/etape-2-a-ouvrir-apres.csv
A docs/science/biblio-01b1/donnees/bilan.json
A docs/science/biblio-01b1/donnees/par-personne.csv
A docs/science/biblio-01b1/donnees/registre-des-degres.csv.gz
A docs/science/biblio-01b1/donnees/reserves.csv
A docs/science/biblio-01b1/donnees/traductions-a-relire.csv
M imam-document.js
M index.html
M langues.js
M langues/ar.json
M langues/bn.json
M langues/de.json
M langues/en.json
M langues/es.json
M langues/fa.json
M langues/fr.json
M langues/ha.json
M langues/hi.json
M langues/id.json
M langues/it.json
M langues/ms.json
M langues/nl.json
M langues/pt.json
M langues/ru.json
M langues/sw.json
M langues/tr.json
M langues/ur.json
M langues/zh-Hans.json
M langues/zh-Hant.json
A livres-fiche.js
M livres.css
M livres.js
A outils/biblio01b/appliquer.py
A outils/biblio01b/textes/ar.txt
A outils/biblio01b/textes/bn.txt
A outils/biblio01b/textes/de.txt
A outils/biblio01b/textes/en.txt
A outils/biblio01b/textes/es.txt
A outils/biblio01b/textes/fa.txt
A outils/biblio01b/textes/fr.txt
A outils/biblio01b/textes/ha.txt
A outils/biblio01b/textes/hi.txt
A outils/biblio01b/textes/id.txt
A outils/biblio01b/textes/it.txt
A outils/biblio01b/textes/ms.txt
A outils/biblio01b/textes/nl.txt
A outils/biblio01b/textes/pt.txt
A outils/biblio01b/textes/ru.txt
A outils/biblio01b/textes/sw.txt
A outils/biblio01b/textes/tr.txt
A outils/biblio01b/textes/ur.txt
A outils/biblio01b/textes/zh-Hans.txt
A outils/biblio01b/textes/zh-Hant.txt
A outils/biblio01b1/bilan.py
A outils/biblio01b1/contre_audit.py
A outils/biblio01b1/donnees.py
A outils/biblio01b1/reserves.py
A outils/bibliotheque/degres-empreintes.json
A outils/bibliotheque/garde_degres.py
M outils/bibliotheque/importer.py
M outils/deployer.py
M outils/imam/hadiths.py
M sw.js
A tests/attributions.test.mjs
A tests/attributions/hostiles.json
M tests/imam.test.mjs
M tests/livres.test.mjs
M vercel.json
```
