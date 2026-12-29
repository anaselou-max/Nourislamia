-- 012_conseil_retour.sql — Annule 012_conseil.sql. Efface toutes les décisions du Conseil : les exporter d'abord. Ne touche à aucune autre table.
begin;
drop table if exists public.nour_conseil_decisions;
drop function if exists public.nour_conseil_controle();
drop table if exists public.nour_conseil_reponses;
drop table if exists public.nour_conseil_membres;
commit;
