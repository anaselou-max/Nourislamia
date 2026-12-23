# NourIslamia

Application web islamique : page unique (`index.html`), IA via `api/chat.js`, comptes facultatifs avec Supabase.

## Activer les comptes
1. Supabase > SQL Editor : coller `supabase/001_comptes.sql`, puis Run.
2. Vercel > Settings > Environment Variables : `SUPABASE_URL` et `SUPABASE_PUBLISHABLE_KEY` (clé `sb_publishable_…`, jamais `sb_secret_…`).
3. Supabase > Authentication > URL Configuration : adresse du site dans Site URL et dans Redirect URLs (avec `/` à la fin).
4. Avant l'ouverture au public : Supabase > Authentication > SMTP, avec un service d'email.
5. Redéployer.

Sans ces réglages, l'app fonctionne normalement et le bouton « Mon compte » reste caché.

## Fichiers
- `account.js` : écran de compte et synchronisation (dossiers, recherches, langue, réglages de prière).
- `api/config.js` : transmet l'adresse et la clé publique ; refuse une clé secrète.
- `supabase/001_comptes.sql` : tables `nour_sync_*`, accès limité au propriétaire, suppression de compte.

## Apparence
- `theme.css` : polices, mise en page et palette. Toutes les couleurs de l'interface se règlent dans `:root`, en haut du fichier. `theme.js` : icônes et chargement de la scène d'accueil.
- `assets/moucharabieh.js` : relief de calcaire en 3D, compilé (Three.js r188). Source dans `scene/` : `npm install && npm run build`.
- `assets/moucharabieh.webp` et `moucharabieh-large.webp` : images fixes du même cadrage. À refaire si la caméra ou la lumière change.
