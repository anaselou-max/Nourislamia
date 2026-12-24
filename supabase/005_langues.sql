-- NourIslamia : les 22 choix de langue, pour les réglages du compte et les explications des savants.
-- À coller dans Supabase > SQL Editor > Run, après 004_savants.sql. Peut être relancé sans risque.
-- Aucune donnée n'est modifiée : seules les listes de langues admises s'allongent. Même liste que langues.js (vérifiée par les tests).
begin;

alter table public.nour_sync_settings drop constraint if exists nour_sync_settings_lang_check;
alter table public.nour_sync_settings add constraint nour_sync_settings_lang_check
  check (lang in ('fr','en','ar','es','pt','id','ur','bn','ms','ha','hi','tr','fa','sw','bm','snk','zh-Hans','zh-Hant','ru','de','nl','it'));

alter table public.nour_savants drop constraint if exists nour_savants_langue_check;
alter table public.nour_savants add constraint nour_savants_langue_check
  check (langue in ('fr','en','ar','es','pt','id','ur','bn','ms','ha','hi','tr','fa','sw','bm','snk','zh-Hans','zh-Hant','ru','de','nl','it'));

commit;
