-- NourIslamia : prêches de l'Espace Imam, sauvegardés seulement si la personne l'a choisi dans l'app.
-- À coller dans Supabase > SQL Editor > Run. Peut être relancé sans risque. N'ajoute qu'une table et ne touche à aucune autre.
begin;

create table if not exists public.nour_sync_preches (
  user_id uuid   not null references auth.users(id) on delete cascade,
  id      text   not null check (char_length(id) <= 64),
  t       bigint not null,
  d       jsonb  check (d is null or pg_column_size(d) <= 400000),   -- vide : prêche supprimé
  primary key (user_id, id)
);

alter table public.nour_sync_preches enable row level security;
revoke all on public.nour_sync_preches from public, anon, authenticated;
grant select, insert, update, delete on public.nour_sync_preches to authenticated;
drop policy if exists "proprietaire uniquement" on public.nour_sync_preches;
create policy "proprietaire uniquement" on public.nour_sync_preches for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Une personne garde 300 prêches au plus ; les traces de suppression comptent à part
create or replace function public.nour_sync_preches_limite()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (select count(*) filter (where d is not null) >= 300 or count(*) >= 2000 from public.nour_sync_preches where user_id = new.user_id)
     and not exists (select 1 from public.nour_sync_preches where user_id = new.user_id and id = new.id) then
    raise exception 'limite atteinte';
  end if;
  return new;
end $$;
revoke all on function public.nour_sync_preches_limite() from public, anon, authenticated;
drop trigger if exists nour_sync_preches_limite on public.nour_sync_preches;
create trigger nour_sync_preches_limite before insert on public.nour_sync_preches
  for each row execute function public.nour_sync_preches_limite();

commit;
