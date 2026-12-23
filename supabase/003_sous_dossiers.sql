-- NourIslamia : sous-dossiers.
-- À coller dans Supabase > SQL Editor > Run. Peut être relancé sans risque.
-- Ajoute une colonne facultative : les dossiers existants restent des dossiers principaux, rien n'est modifié ni supprimé.
-- Pas de clé étrangère : si le dossier principal disparaît sur un autre appareil, le sous-dossier est conservé.
alter table public.nour_sync_folders
  add column if not exists parent_id text check (parent_id is null or char_length(parent_id) <= 64);
