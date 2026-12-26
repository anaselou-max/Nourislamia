-- NourIslamia : plafonds de stockage par compte, pour qu'un seul compte ne puisse pas remplir la base.
-- À coller dans Supabase > SQL Editor > Run. Peut être relancé sans risque. Ne supprime et ne modifie aucune donnée.
begin;

-- Recherches, dossiers et rangements : très au-delà d'un usage normal
create or replace function public.nour_sync_plafond()
returns trigger language plpgsql security definer set search_path = '' as $$
declare n bigint; deja boolean;
begin
  execute format('select count(*), coalesce(bool_or(id = $2), false) from public.%I where user_id = $1', tg_table_name) into n, deja using new.user_id, new.id;
  if n >= tg_argv[0]::bigint and not deja then raise exception 'limite atteinte'; end if;
  return new;
end $$;
revoke all on function public.nour_sync_plafond() from public, anon, authenticated;

drop trigger if exists nour_sync_recents_plafond on public.nour_sync_recents;
create trigger nour_sync_recents_plafond before insert on public.nour_sync_recents for each row execute function public.nour_sync_plafond('2000');
drop trigger if exists nour_sync_folders_plafond on public.nour_sync_folders;
create trigger nour_sync_folders_plafond before insert on public.nour_sync_folders for each row execute function public.nour_sync_plafond('500');
drop trigger if exists nour_sync_items_plafond on public.nour_sync_items;
create trigger nour_sync_items_plafond before insert on public.nour_sync_items for each row execute function public.nour_sync_plafond('5000');

-- Prêches : la limite de 300 vaut aussi quand une trace vide est remplie de nouveau
create or replace function public.nour_sync_preches_limite()
returns trigger language plpgsql security definer set search_path = '' as $$
declare pleins bigint; lignes bigint;
begin
  select count(*) filter (where d is not null and id <> new.id), count(*) filter (where id <> new.id) into pleins, lignes
    from public.nour_sync_preches where user_id = new.user_id;
  if (new.d is not null and pleins >= 300) or lignes >= 2000 then raise exception 'limite atteinte'; end if;
  return new;
end $$;
revoke all on function public.nour_sync_preches_limite() from public, anon, authenticated;
drop trigger if exists nour_sync_preches_limite on public.nour_sync_preches;
create trigger nour_sync_preches_limite before insert or update on public.nour_sync_preches
  for each row execute function public.nour_sync_preches_limite();

commit;
