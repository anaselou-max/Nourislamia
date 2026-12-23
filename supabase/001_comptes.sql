-- NourIslamia : comptes et données utilisateurs.
-- À coller dans Supabase > SQL Editor > Run. Peut être relancé sans risque.
-- N'ajoute que des tables « nour_sync_* » : ne touche à aucune table existante.
begin;

create table if not exists public.nour_sync_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  lang    text not null default 'fr'       check (lang in ('fr','en','ar','es','pt')),
  method  text not null default 'MWL'      check (char_length(method) <= 40),
  asr     text not null default 'standard' check (asr in ('standard','hanafi')),
  loc     jsonb                            check (loc is null or pg_column_size(loc) <= 2000)
);

create table if not exists public.nour_sync_recents (
  user_id uuid   not null references auth.users(id) on delete cascade,
  id      text   not null check (char_length(id) <= 64),
  q       text   not null check (char_length(q) <= 20000),
  t       bigint not null,
  primary key (user_id, id)
);

create table if not exists public.nour_sync_folders (
  user_id uuid not null references auth.users(id) on delete cascade,
  id      text not null check (char_length(id) <= 64),
  name    text not null check (char_length(name) <= 500),
  primary key (user_id, id)
);

create table if not exists public.nour_sync_items (
  user_id   uuid not null references auth.users(id) on delete cascade,
  id        text not null check (char_length(id) <= 64),
  folder_id text not null,
  q         text not null check (char_length(q) <= 20000),
  primary key (user_id, id),
  foreign key (user_id, folder_id)
    references public.nour_sync_folders(user_id, id) on delete cascade
);
create index if not exists nour_sync_items_folder on public.nour_sync_items(user_id, folder_id);

-- Chaque personne connectée n'accède qu'à ses propres lignes. Sans compte : aucun accès.
do $$
declare t text;
begin
  foreach t in array array['nour_sync_settings','nour_sync_recents','nour_sync_folders','nour_sync_items'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from public, anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('drop policy if exists "proprietaire uniquement" on public.%I', t);
    execute format('create policy "proprietaire uniquement" on public.%I for all to authenticated
                    using ((select auth.uid()) = user_id)
                    with check ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- Suppression de son propre compte (les données partent en cascade).
create or replace function public.nour_sync_delete_account()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.nour_sync_delete_account() from public, anon;
grant execute on function public.nour_sync_delete_account() to authenticated;

commit;
