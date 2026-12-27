-- NourIslamia : annule 009_livres.sql. Efface les signalements, les relectures et les repères sauvegardés : exporter ces tables d'abord.
begin;
drop table if exists public.nour_sync_livres;
drop table if exists public.nour_livres_relectures;
drop table if exists public.nour_livres_signalements;
drop function if exists public.nour_est_relecteur();
drop table if exists public.nour_relecteurs;
commit;
