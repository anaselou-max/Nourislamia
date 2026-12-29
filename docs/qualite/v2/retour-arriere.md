# Revenir en arrière

Version de départ : `1174944`, celle de `main` avant la V2. Sa photographie : `reference-avant.json`.

- **Aujourd'hui** : rien à faire, la production n'a pas changé. La V2 n'existe que sur sa branche.
- **Après une mise en ligne** : dans Vercel, projet `nimax`, rouvrir la publication précédente (« Promote »). Ou, dans le dépôt : `git revert` de la fusion sur `main`, puis `python3 outils/deployer.py production`.
- **Base** : la migration 011 n'ajoute que deux tables et des fonctions ; l'ancien code les ignore. Pour les retirer : `supabase/011_mesures_retour.sql`, essayé sur PostgreSQL 16 local. Les mesures sont alors perdues.
- **Phase 2** : éteinte par défaut, ignorée en production même si `NOUR_PHASE2=1`.
- Une page ouverte avant la mise en ligne continue de marcher : les nouveaux messages du serveur sont ignorés par l'ancienne page.

## Qui dépend de qui
- `api/chat.js` → `_preuves`, `_verifier`, `_sensible`, `_niveaux`, `_mesures`, `_couts`, `_livres`.
- `api/imam.js` → `_imam`, `_verifier` (`contredire`, `controlerPreche`), `_mesures`, `_couts`.
- `api/savants.js`, `api/livres.js` → `_tafsirs`, `_traduire`, `_droits`, `_mesures`, `_couts`.
- `_verifier.js` → `_lexique`, `_imam` (textes contrôlés), `_ia`. Il lit `assets/coran`, `assets/livres`, `langues` : `includeFiles` de `vercel.json` les liste.
- `index.html` → événements `nour_etape` et `nour_erreur` de `chat.js`.

## L'échec de `tests/export.test.mjs`
Le test comptait sur `api/pdf.js` pour charger `langues.js`. Sans `npm install`, `pdf.js` ne s'ouvre pas, les langues manquaient et le test accusait à tort la note de traduction. L'app n'y était pour rien. Il charge maintenant `langues.js` lui-même et passe avec ou sans les paquets.
