# IA 4F.1 : chercher directement dans le Coran (31/12/2026)

Branche isolée `claude/ia-4f1-coran`. **Pas en ligne, pas fusionnée, 0 $, aucun appel à une IA payante.** Interrupteur `NOUR_CORAN=1`, éteint par défaut et sans effet en production.

Commence par [00, la synthèse](00_SYNTHESE_DECISIONNELLE.md).

[01 Moteurs](01_ETAT_DE_REFERENCE.md) · [02 Corpus coranique](02_AUDIT_CORPUS_CORANIQUE.md) · [03 Tafsirs](03_AUDIT_TAFSIRS.md) · [04 Recherche](04_ARCHITECTURE_DE_RECHERCHE.md) · [05 Citations imparfaites](05_CITATIONS_IMPARFAITES.md) · [06 Contexte](06_CONTEXTUALISATION.md) · [07 Relations](07_RELATIONS_ENTRE_VERSETS.md) · [08 Applicabilité](08_APPLICABILITE.md) · [09 Intégration](09_INTEGRATION_EXPERIMENTALE.md) · [10 Bancs](10_BANCS_DE_TESTS.md) · [11 Résultats](11_RESULTATS_AVANT_APRES.md) · [12 Régressions](12_REGRESSIONS_HISTORIQUES.md) · [13 Coûts](13_COUTS_ET_PERFORMANCES.md) · [14 Prochain essai](14_PROTOCOLE_PROCHAIN_ESSAI.md) · [15 Feuille de route](15_FEUILLE_DE_ROUTE.md)

Registres : `donnees/`, `bancs/`, `resultats/` (JSON et CSV). Outils : `outils/coran4f1/`. Code : `api/_mushaf.js`, `api/_coran.js`. Tests : `tests/coran4f1.test.mjs`, `tests/protections.test.mjs`.

Refaire : `node outils/coran4f1/audit.mjs`, `mesurer.mjs developpement`, `mesurer.mjs validation`, `sans-guillemets.mjs`, `regressions.mjs`, `scenarios.mjs`, `registres.mjs`. `mesurer.mjs finale` refuse de tourner deux fois.
