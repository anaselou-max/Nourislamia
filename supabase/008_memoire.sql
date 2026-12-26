-- NourIslamia : progression de « Mémoriser », sauvegardée seulement si la personne l'a choisi dans l'app.
-- À coller dans Supabase > SQL Editor > Run. Peut être relancé sans risque. N'ajoute qu'une table et ne touche à aucune autre.
-- Une seule ligne par compte, supprimée avec lui.
begin;

create table if not exists public.nour_sync_memoire (
  user_id uuid   primary key references auth.users(id) on delete cascade,
  t       bigint not null,
  d       jsonb  not null check (jsonb_typeof(d) = 'object' and pg_column_size(d) <= 600000)
);

alter table public.nour_sync_memoire enable row level security;
revoke all on public.nour_sync_memoire from public, anon, authenticated;
grant select, insert, update, delete on public.nour_sync_memoire to authenticated;
drop policy if exists "proprietaire uniquement" on public.nour_sync_memoire;
create policy "proprietaire uniquement" on public.nour_sync_memoire for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

commit;
