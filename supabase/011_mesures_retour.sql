-- 011_mesures_retour.sql — Annule 011_mesures.sql. Supprime les mesures et le budget partagé ; ne touche à aucune autre table.
begin;
drop function if exists public.nour_depense_ajouter(bigint);
drop table if exists public.nour_mesures;
drop table if exists public.nour_depense;
commit;
